import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// In-memory rate limit (per cold container). Acceptable for low-volume public form.
const recentByIp = new Map<string, number>();
const RATE_WINDOW_MS = 60_000; // 1 min
const MAX_PER_WINDOW = 5;

function isEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 255;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    // Sweep old entries
    for (const [k, t] of recentByIp) if (now - t > RATE_WINDOW_MS) recentByIp.delete(k);
    const hits = [...recentByIp.entries()].filter(([k]) => k.startsWith(ip + ":")).length;
    if (hits >= MAX_PER_WINDOW) {
      return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    recentByIp.set(`${ip}:${now}`, now);

    const body = await req.json().catch(() => ({}));
    const {
      email,
      full_name,
      county,
      service_line,
      signup_source,
      utm_source,
      utm_campaign,
      referrer_user_id,
      website, // honeypot
    } = body ?? {};

    if (website) {
      // Silently accept honeypot to avoid leaking signal to bots
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (typeof email !== "string" || !isEmail(email.trim())) {
      return new Response(JSON.stringify({ error: "Valid email required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (typeof full_name !== "string" || full_name.trim().length < 1 || full_name.length > 120) {
      return new Response(JSON.stringify({ error: "Valid name required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { error } = await supabase.from("aspiring_providers").upsert(
      {
        email: email.trim().toLowerCase(),
        full_name: full_name.trim(),
        county: typeof county === "string" ? county.slice(0, 80) : null,
        service_line: typeof service_line === "string" ? service_line.slice(0, 40) : null,
        signup_source: typeof signup_source === "string" ? signup_source.slice(0, 60) : "landing_page",
        utm_source: typeof utm_source === "string" ? utm_source.slice(0, 80) : null,
        utm_campaign: typeof utm_campaign === "string" ? utm_campaign.slice(0, 80) : null,
        referrer_user_id: typeof referrer_user_id === "string" ? referrer_user_id : null,
      },
      { onConflict: "email" }
    );

    if (error) {
      console.error("lead capture error", error);
      return new Response(JSON.stringify({ error: "Could not save lead" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
