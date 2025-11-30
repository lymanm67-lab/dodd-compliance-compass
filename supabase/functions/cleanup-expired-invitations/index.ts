import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting expired invitations cleanup...");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Call the existing database function to clean up expired invitations
    const { error: rpcError } = await supabase.rpc("cleanup_expired_invitations");

    if (rpcError) {
      console.error("Error calling cleanup function:", rpcError);
      throw rpcError;
    }

    // Also get count of remaining invitations for logging
    const { count, error: countError } = await supabase
      .from("team_invitations")
      .select("*", { count: "exact", head: true });

    if (countError) {
      console.error("Error counting invitations:", countError);
    }

    console.log(`Cleanup completed. Remaining active invitations: ${count ?? "unknown"}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Expired invitations cleaned up successfully",
        remainingInvitations: count,
        cleanedAt: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in cleanup-expired-invitations:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
