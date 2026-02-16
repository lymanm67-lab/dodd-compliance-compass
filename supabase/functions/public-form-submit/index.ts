import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Simple in-memory rate limiter (per function instance)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 10; // max per window
const RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count++;
  return entry.count > RATE_LIMIT;
}

// Email validation
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    
    if (isRateLimited(ip)) {
      // Return success to prevent enumeration even on rate limit
      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const { form_type, ...data } = body;

    if (!form_type) {
      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Honeypot check
    if (data.website || data.company_url) {
      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Always return success to prevent email enumeration
    const successResponse = new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

    if (form_type === "blog_subscribe") {
      const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
      if (!email || email.length > 255 || !EMAIL_REGEX.test(email)) {
        return successResponse; // Silent fail to prevent enumeration
      }

      try {
        await supabaseAdmin.from("blog_subscribers").insert({
          email,
          source: typeof data.source === "string" ? data.source.substring(0, 100) : "blog-signup",
        });
      } catch {
        // Silently handle duplicates and errors
      }
      return successResponse;
    }

    if (form_type === "webinar_registration") {
      const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
      if (!email || email.length > 255 || !EMAIL_REGEX.test(email)) {
        return successResponse;
      }

      const name = typeof data.name === "string" ? data.name.substring(0, 200) : null;
      const webinar_id = typeof data.webinar_id === "string" ? data.webinar_id.substring(0, 100) : null;
      const webinar_name = typeof data.webinar_name === "string" ? data.webinar_name.substring(0, 500) : null;
      const webinar_url = typeof data.webinar_url === "string" ? data.webinar_url.substring(0, 1000) : "";
      const source = typeof data.source === "string" ? data.source.substring(0, 100) : "website";
      const utm_source = typeof data.utm_source === "string" ? data.utm_source.substring(0, 200) : null;
      const utm_medium = typeof data.utm_medium === "string" ? data.utm_medium.substring(0, 200) : null;
      const utm_campaign = typeof data.utm_campaign === "string" ? data.utm_campaign.substring(0, 200) : null;

      try {
        await supabaseAdmin.from("webinar_registrations").insert({
          email, name, webinar_id, webinar_name, webinar_url,
          source, utm_source, utm_medium, utm_campaign,
        });
      } catch {
        // Silently handle duplicates
      }

      // Update lead behavior segment
      try {
        await supabaseAdmin.from("lead_behavior_segments").upsert({
          email,
          segment: "webinar_registrant",
          webinar_registrations: 1,
          last_webinar_at: new Date().toISOString(),
          last_activity_at: new Date().toISOString(),
        }, { onConflict: "email" });
      } catch {
        // Non-critical
      }

      return successResponse;
    }

    // Unknown form type - still return success
    return successResponse;
  } catch {
    // Always return success to prevent information leakage
    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
