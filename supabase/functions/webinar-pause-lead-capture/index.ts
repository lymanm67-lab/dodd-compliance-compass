import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 8;
const RATE_WINDOW_MS = 60 * 60 * 1000;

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

const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function s(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  if (!t) return null;
  return t.substring(0, max);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const ok = (body: Record<string, unknown> = { success: true }) =>
    new Response(JSON.stringify(body), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(ip)) return ok();

    const data = await req.json();

    // Honeypot
    if (data.website || data.company_url) return ok();

    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    if (!email || email.length > 320 || !EMAIL_REGEX.test(email)) return ok();

    const first_name = s(data.first_name, 100);
    const last_name = s(data.last_name, 100);
    const provider_type = s(data.provider_type, 100);
    const current_status = s(data.current_status, 100);

    if (!first_name || !last_name || !provider_type || !current_status) return ok();

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // If a logged-in user submits, attach user_id
    let user_id: string | null = null;
    const authHeader = req.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      const { data: userData } = await supabaseAdmin.auth.getUser(token);
      user_id = userData?.user?.id ?? null;
    }

    const row = {
      user_id,
      first_name,
      last_name,
      email,
      phone: s(data.phone, 50),
      provider_type,
      current_status,
      county: s(data.county, 100),
      currently_certified: !!data.currently_certified,
      planned_to_apply: !!data.planned_to_apply,
      biggest_concern: s(data.biggest_concern, 200),
      attendance_reason: s(data.attendance_reason, 200),
      wants_readiness_call: !!data.wants_readiness_call,
      lead_stage: "registered",
    };

    const { error } = await supabaseAdmin
      .from("pause_webinar_registrations")
      .insert(row);

    if (error) {
      console.error("insert failed", error);
    }

    return ok();
  } catch (e) {
    console.error("webinar-pause-lead-capture error", e);
    return ok();
  }
});
