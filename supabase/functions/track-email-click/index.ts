import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    
    // Extract tracking parameters
    const email = url.searchParams.get("email");
    const linkId = url.searchParams.get("lid");
    const targetUrl = url.searchParams.get("url");
    const campaign = url.searchParams.get("campaign");
    const utmSource = url.searchParams.get("utm_source");
    const utmMedium = url.searchParams.get("utm_medium");
    const utmCampaign = url.searchParams.get("utm_campaign");

    if (!email || !linkId || !targetUrl) {
      return new Response(
        JSON.stringify({ error: "Missing required parameters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get request metadata
    const userAgent = req.headers.get("user-agent") || "";
    const forwardedFor = req.headers.get("x-forwarded-for");
    const ipAddress = forwardedFor?.split(",")[0].trim() || "unknown";

    // Log the click
    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
    
    const { error } = await supabase
      .from("email_link_clicks")
      .insert({
        email: decodeURIComponent(email),
        link_id: linkId,
        link_url: decodeURIComponent(targetUrl),
        campaign,
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
        ip_address: ipAddress,
        user_agent: userAgent,
      });

    if (error) {
      console.error("Error logging click:", error);
    }

    // Decode and redirect to target URL
    const decodedUrl = decodeURIComponent(targetUrl);
    
    return new Response(null, {
      status: 302,
      headers: {
        ...corsHeaders,
        "Location": decodedUrl,
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (error: any) {
    console.error("Error in track-email-click:", error);
    
    // On error, redirect to homepage
    return new Response(null, {
      status: 302,
      headers: {
        ...corsHeaders,
        "Location": "https://dodd-compliance-compass.lovable.app",
      },
    });
  }
});
