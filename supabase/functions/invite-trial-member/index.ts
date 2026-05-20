import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const auth = req.headers.get("Authorization");
    if (!auth) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: corsHeaders });

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );

    const { data: u } = await admin.auth.getUser(auth.replace("Bearer ", ""));
    if (!u.user) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: corsHeaders });

    const { emails } = await req.json();
    if (!Array.isArray(emails) || emails.length === 0) {
      return new Response(JSON.stringify({ error: "emails required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Find trial where user is owner
    const { data: ownerRow } = await admin
      .from("enterprise_trial_members")
      .select("trial_id, enterprise_trials!inner(id, status, agency_name)")
      .eq("user_id", u.user.id)
      .eq("role", "owner")
      .maybeSingle();

    if (!ownerRow) {
      return new Response(JSON.stringify({ error: "not a trial owner" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const trial = (ownerRow as any).enterprise_trials;
    if (trial.status !== "trialing") {
      return new Response(JSON.stringify({ error: "trial not active" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const origin = req.headers.get("origin") || "https://focusosapp.com";
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const results: Array<{ email: string; ok: boolean; error?: string }> = [];

    const { data: list } = await admin.auth.admin.listUsers();

    for (const raw of emails) {
      const email = String(raw).trim().toLowerCase();
      if (!email || email.length > 320) {
        results.push({ email, ok: false, error: "invalid" });
        continue;
      }
      try {
        let memberUserId: string | null = list.users.find((x) => x.email?.toLowerCase() === email)?.id ?? null;
        if (!memberUserId) {
          const { data: created } = await admin.auth.admin.createUser({
            email, email_confirm: true,
            user_metadata: { source: "trial_invite", trial_id: ownerRow.trial_id },
          });
          memberUserId = created.user?.id ?? null;
        }
        const { error: insErr } = await admin.from("enterprise_trial_members").insert({
          trial_id: ownerRow.trial_id,
          user_id: memberUserId,
          invited_email: email,
          role: "member",
          joined_at: memberUserId ? new Date().toISOString() : null,
        });
        if (insErr && !insErr.message.includes("duplicate")) throw insErr;

        // Magic link
        const { data: linkData } = await admin.auth.admin.generateLink({
          type: "magiclink", email,
          options: { redirectTo: `${origin}/command-center` },
        });
        const link = linkData?.properties?.action_link;

        if (resendKey && link) {
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              from: "FocusOS Trials <trials@focusosapp.com>",
              to: [email],
              cc: ["lymanm67@gmail.com", "info@focuseddriven.com"],
              subject: `You've been invited to ${trial.agency_name} on FocusOS™`,
              html: `
                <div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto">
                  <h1>Join your team's Enterprise trial</h1>
                  <p>${trial.agency_name} added you as a member of their FocusOS™ Enterprise trial.</p>
                  <p>You have full Enterprise access during the trial period.</p>
                  <p style="margin:32px 0"><a href="${link}" style="background:#0f766e;color:white;padding:14px 24px;border-radius:8px;text-decoration:none">Sign in</a></p>
                </div>`,
            }),
          });
        }
        results.push({ email, ok: true });
      } catch (e) {
        results.push({ email, ok: false, error: e instanceof Error ? e.message : String(e) });
      }
    }

    return new Response(JSON.stringify({ ok: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
