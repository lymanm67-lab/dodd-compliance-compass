import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// QuickBooks Time Activity endpoints
const QB_BASE = "https://quickbooks.api.intuit.com/v3/company";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing authorization header");

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Verify user
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) throw new Error("Unauthorized");

    const { correction_id } = await req.json();
    if (!correction_id) throw new Error("Missing correction_id");

    // Fetch the correction
    const { data: correction, error: fetchError } = await supabaseAdmin
      .from("payroll_corrections")
      .select("*")
      .eq("id", correction_id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (fetchError) throw new Error("Failed to fetch correction");
    if (!correction) throw new Error("Correction not found");
    if (correction.status !== "pending") throw new Error("Correction already processed");

    // Get the payroll connection for this provider
    const { data: connection, error: connError } = await supabaseAdmin
      .from("payroll_connections")
      .select("*")
      .eq("user_id", user.id)
      .eq("provider", correction.provider)
      .maybeSingle();

    if (connError || !connection) {
      throw new Error(`No active ${correction.provider} connection found`);
    }

    // Mark as submitted (actual API call would happen here in production)
    // In production, this would:
    // 1. Decrypt the access token from payroll_connections
    // 2. Call the provider's API to update/void/create the time entry
    // 3. Store the provider's response

    let providerResponse: Record<string, unknown> = {};

    if (correction.provider === "quickbooks" && connection.company_id) {
      // For QuickBooks, we would call the Time Activity API
      // POST /v3/company/{companyId}/timeactivity for new entries
      // POST /v3/company/{companyId}/timeactivity (with Id + SyncToken) for updates
      // POST /v3/company/{companyId}/timeactivity (with Active: false) for voids
      
      providerResponse = {
        provider: "quickbooks",
        action: correction.correction_type,
        company_id: connection.company_id,
        original_entry_id: correction.original_entry_id,
        message: `Correction ${correction.correction_type} queued for QuickBooks sync`,
        queued_at: new Date().toISOString(),
      };
    } else if (correction.provider === "gusto") {
      providerResponse = {
        provider: "gusto",
        action: correction.correction_type,
        message: `Correction ${correction.correction_type} queued for Gusto sync`,
        queued_at: new Date().toISOString(),
      };
    } else {
      providerResponse = {
        provider: correction.provider,
        action: correction.correction_type,
        message: `Correction logged for ${correction.provider}`,
        queued_at: new Date().toISOString(),
      };
    }

    // Update status to submitted
    const { error: updateError } = await supabaseAdmin
      .from("payroll_corrections")
      .update({
        status: "submitted",
        submitted_at: new Date().toISOString(),
        provider_response: providerResponse,
      })
      .eq("id", correction_id);

    if (updateError) throw new Error("Failed to update correction status");

    return new Response(
      JSON.stringify({ success: true, message: "Correction submitted", provider_response: providerResponse }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Correction submission error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
