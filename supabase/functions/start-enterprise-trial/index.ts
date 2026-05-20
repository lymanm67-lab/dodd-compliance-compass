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
    const { email, full_name, agency_name, phone, county, website } = body ?? {};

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
        user_metadata: { full_name, agency_name, source: "enterprise_trial" },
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

    // Email via Resend if configured
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (resendKey && magicLink) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "FocusOS Trials <trials@focusosapp.com>",
            to: [email],
            cc: ["lymanm67@gmail.com", "info@focuseddriven.com"],
            subject: `Your 15-day Enterprise trial is live, ${full_name}`,
            html: `
              <div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto">
                <h1 style="color:#0f172a">Welcome to FocusOS™ Enterprise</h1>
                <p>Hi ${full_name},</p>
                <p>Your <strong>15-day Enterprise trial</strong> for ${agency_name} is active. You and your entire team can log in immediately — unlimited seats during the trial.</p>
                <p style="margin:32px 0"><a href="${magicLink}" style="background:#0f766e;color:white;padding:14px 24px;border-radius:8px;text-decoration:none">Sign in to FocusOS</a></p>
                <p><strong>Invite your team:</strong> after signing in, go to Team → invite unlimited employees so everyone can test alongside you.</p>
                <p><strong>Optional kickoff call:</strong> book a 30-min onboarding session: <a href="https://calendly.com/focusosapp/onboarding">Reserve a time</a></p>
                <p>Trial ends in 15 days. We'll send reminders at day 8 and day 14.</p>
                <p style="color:#64748b;font-size:13px;margin-top:32px">FocusOS™ · info@focuseddriven.com</p>
              </div>
            `,
          }),
        });
      } catch (e) {
        log("email send failed", e);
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
