import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (s: string, d?: unknown) => console.log(`[start-trial] ${s}`, d ?? "");

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const { email, full_name, agency_name, phone, county, website, tier: rawTier } = body ?? {};

    // honeypot
    if (website) return new Response(JSON.stringify({ ok: true }), { headers: corsHeaders });

    if (!email || !full_name || !agency_name) {
      return new Response(JSON.stringify({ error: "email, full_name, agency_name required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (email.length > 320 || agency_name.length > 200 || full_name.length > 200) {
      return new Response(JSON.stringify({ error: "field too long" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const tier = (typeof rawTier === "string" ? rawTier : "enterprise").toLowerCase();
    if (!["enterprise", "agency", "professional"].includes(tier)) {
      return new Response(JSON.stringify({ error: "invalid tier" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const tierLabel = tier.charAt(0).toUpperCase() + tier.slice(1);


    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );

    // Dedup: existing active trial for email or agency
    const { data: existing } = await admin
      .from("enterprise_trials")
      .select("id, status")
      .or(`primary_email.ilike.${email},agency_name.ilike.${agency_name}`)
      .in("status", ["trialing", "expired", "converted"])
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({
        error: "A trial already exists for this email or agency. Contact sales: info@focuseddriven.com",
      }), { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Create / find auth user
    let userId: string | null = null;
    const { data: list } = await admin.auth.admin.listUsers();
    const existingUser = list.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      userId = existingUser.id;
    } else {
      const { data: created, error: cErr } = await admin.auth.admin.createUser({
        email,
        email_confirm: true,
        user_metadata: { full_name, agency_name, source: `${tier}_trial` },
      });
      if (cErr || !created.user) throw cErr ?? new Error("user create failed");
      userId = created.user.id;
    }

    // Create trial
    const { data: trial, error: tErr } = await admin
      .from("enterprise_trials")
      .insert({
        agency_name,
        primary_email: email,
        primary_user_id: userId,
        phone: phone ?? null,
        county: county ?? null,
        tier,
      })
      .select()
      .single();
    if (tErr) throw tErr;


    // Add owner member
    await admin.from("enterprise_trial_members").insert({
      trial_id: trial.id,
      user_id: userId,
      invited_email: email,
      role: "owner",
      joined_at: new Date().toISOString(),
    });

    // Send magic link
    const origin = req.headers.get("origin") || "https://focusosapp.com";
    const { data: linkData } = await admin.auth.admin.generateLink({
      type: "magiclink",
      email,
      options: { redirectTo: `${origin}/trial/team` },
    });
    const magicLink = linkData?.properties?.action_link;

    // Send branded onboarding email via Lovable transactional email system
    if (magicLink) {
      try {
        const trialEnd = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
          .toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

        await admin.functions.invoke("send-transactional-email", {
          body: {
            templateName: "trial-onboarding",
            recipientEmail: email,
            idempotencyKey: `trial-onboarding-${trial.id}`,
            templateData: {
              full_name,
              agency_name,
              magic_link: magicLink,
              sign_in_url: `${origin}/auth`,
              trial_end_date: trialEnd,
              tier_label: tierLabel,
            },
          },
        });

      } catch (e) {
        log("onboarding email send failed", e);
      }
    }

    log("trial created", { trial_id: trial.id, user_id: userId });

    return new Response(JSON.stringify({
      ok: true,
      trial_id: trial.id,
      magic_link_sent: !!magicLink,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    log("ERROR", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
