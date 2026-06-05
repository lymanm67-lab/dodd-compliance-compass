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

  const json = (status: number, body: Record<string, unknown>) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(ip)) return json(429, { success: false, error: "Rate limited" });

    const data = await req.json();

    // Honeypot
    if (data.website || data.company_url) return json(200, { success: true });

    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    if (!email || email.length > 320 || !EMAIL_REGEX.test(email)) {
      return json(400, { success: false, error: "Valid email required" });
    }

    const first_name = s(data.first_name, 100);
    const last_name = s(data.last_name, 100);
    const appointment_at_str = typeof data.appointment_at === "string" ? data.appointment_at : null;
    if (!first_name || !last_name || !appointment_at_str) {
      return json(400, { success: false, error: "Missing required fields" });
    }
    const appointment_at = new Date(appointment_at_str);
    if (isNaN(appointment_at.getTime())) {
      return json(400, { success: false, error: "Invalid appointment time" });
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    let user_id: string | null = null;
    const authHeader = req.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      const { data: userData } = await supabaseAdmin.auth.getUser(token);
      user_id = userData?.user?.id ?? null;
    }

    const appointmentPatch = {
      appointment_at: appointment_at.toISOString(),
      appointment_topic: s(data.appointment_topic, 200),
      appointment_notes: s(data.appointment_notes, 5000),
      appointment_status: "requested" as const,
      wants_readiness_call: true,
      lead_stage: "call_requested" as const,
    };

    // Find an existing registration by email (most recent)
    const { data: existing } = await supabaseAdmin
      .from("pause_webinar_registrations")
      .select("id")
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existing?.id) {
      const patch: Record<string, unknown> = { ...appointmentPatch };
      const phone = s(data.phone, 50);
      if (phone) patch.phone = phone;
      const { error } = await supabaseAdmin
        .from("pause_webinar_registrations")
        .update(patch)
        .eq("id", existing.id);
      if (error) {
        console.error("update failed", error);
        return json(500, { success: false, error: "Could not save appointment" });
      }
    } else {
      const row = {
        user_id,
        first_name,
        last_name,
        email,
        phone: s(data.phone, 50),
        provider_type: s(data.provider_type, 100) ?? "Other",
        current_status: s(data.current_status, 100) ?? "Not sure",
        county: s(data.county, 100),
        biggest_concern: s(data.biggest_concern, 200),
        ...appointmentPatch,
      };
      const { error } = await supabaseAdmin
        .from("pause_webinar_registrations")
        .insert(row);
      if (error) {
        console.error("insert failed", error);
        return json(500, { success: false, error: "Could not save appointment" });
      }
    }

    return json(200, { success: true });
  } catch (e) {
    console.error("webinar-pause-book-call error", e);
    return json(500, { success: false, error: "Server error" });
  }
});
