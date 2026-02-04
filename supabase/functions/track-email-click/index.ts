import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

// Verify tracking token
async function verifyToken(token: string, email: string): Promise<{ valid: boolean; linkUrl?: string }> {
  try {
    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
    
    // Check if token exists and is valid
    const { data, error } = await supabase
      .from("email_tracking_tokens")
      .select("id, email, link_url, expires_at, used_at")
      .eq("token", token)
      .eq("token_type", "click")
      .single();

    if (error || !data) {
      console.log("Click token not found:", token);
      return { valid: false };
    }

    // Check expiration
    if (new Date(data.expires_at) < new Date()) {
      console.log("Click token expired:", token);
      return { valid: false };
    }

    // Verify email matches
    if (data.email !== email) {
      console.log("Click token email mismatch");
      return { valid: false };
    }

    // Mark token as used
    if (!data.used_at) {
      await supabase
        .from("email_tracking_tokens")
        .update({ used_at: new Date().toISOString() })
        .eq("id", data.id);
    }

    return { valid: true, linkUrl: data.link_url };
  } catch (err) {
    console.error("Click token verification error:", err);
    return { valid: false };
  }
}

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
    const token = url.searchParams.get("tk"); // Signed token for verification

    if (!email || !linkId) {
      return new Response(
        JSON.stringify({ error: "Missing required parameters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let finalUrl = targetUrl ? decodeURIComponent(targetUrl) : "https://dodd-compliance-compass.lovable.app";

    // If token provided, verify it
    if (token) {
      const verification = await verifyToken(token, decodeURIComponent(email));
      
      if (!verification.valid) {
        console.log("Invalid click tracking token - redirecting without logging");
        return new Response(null, {
          status: 302,
          headers: {
            ...corsHeaders,
            "Location": finalUrl,
            "Cache-Control": "no-cache, no-store, must-revalidate",
          },
        });
      }

      // Use URL from token if available (more secure)
      if (verification.linkUrl) {
        finalUrl = verification.linkUrl;
      }

      // Get request metadata
      const userAgent = req.headers.get("user-agent") || "";
      const forwardedFor = req.headers.get("x-forwarded-for");
      // Anonymize IP
      let ipAddress = "unknown";
      if (forwardedFor) {
        const fullIp = forwardedFor.split(",")[0].trim();
        const parts = fullIp.split(".");
        if (parts.length === 4) {
          ipAddress = `${parts[0]}.${parts[1]}.x.x`; // Anonymized
        }
      }

      // Log the click
      const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
      
      const { error } = await supabase
        .from("email_link_clicks")
        .insert({
          email: decodeURIComponent(email),
          link_id: linkId,
          link_url: finalUrl,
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
    } else {
      console.log("No click token provided - redirecting without logging");
    }

    // Redirect to target URL
    return new Response(null, {
      status: 302,
      headers: {
        ...corsHeaders,
        "Location": finalUrl,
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
