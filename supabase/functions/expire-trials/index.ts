import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } }
  );

  const resendKey = Deno.env.get("RESEND_API_KEY");
  const now = Date.now();

  const sendBatch = async (
    members: Array<{ email: string }>,
    subject: string,
    html: string,
  ) => {
    if (!resendKey) return;
    for (const m of members) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: "FocusOS Trials <trials@focusosapp.com>",
            to: [m.email],
            cc: ["lymanm67@gmail.com", "info@focuseddriven.com"],
            subject, html,
          }),
        });
      } catch (_) {/* swallow */}
    }
  };

  // Get all trialing trials
  const { data: trials } = await admin
    .from("enterprise_trials")
    .select("*")
    .eq("status", "trialing");

  let expired = 0;
  let remindersSent = 0;

  for (const t of trials ?? []) {
    const endMs = new Date(t.trial_end).getTime();
    const daysLeft = Math.ceil((endMs - now) / 86_400_000);
    const reminders = (t.metadata?.reminders_sent ?? []) as string[];

    const { data: members } = await admin
      .from("enterprise_trial_members")
      .select("invited_email")
      .eq("trial_id", t.id);
    const recipients = (members ?? []).map((m) => ({ email: m.invited_email }));

    if (endMs <= now) {
      await admin.from("enterprise_trials")
        .update({ status: "expired" })
        .eq("id", t.id);
      if (!reminders.includes("expired")) {
        await sendBatch(recipients,
          `${t.agency_name}'s FocusOS™ trial has ended`,
          `<div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto"><h1>Your trial has ended</h1><p>The 15-day Enterprise trial for ${t.agency_name} has expired. To restore access, upgrade now or talk to sales.</p><p><a href="https://focusosapp.com/pricing" style="background:#0f766e;color:white;padding:14px 24px;border-radius:8px;text-decoration:none">Upgrade to Enterprise</a></p><p>Questions? Reply to this email or write info@focuseddriven.com.</p></div>`);
        await admin.from("enterprise_trials")
          .update({ metadata: { ...t.metadata, reminders_sent: [...reminders, "expired"] } })
          .eq("id", t.id);
        remindersSent++;
      }
      expired++;
      continue;
    }

    if (daysLeft === 7 && !reminders.includes("day8")) {
      await sendBatch(recipients,
        `Halfway through your FocusOS™ trial`,
        `<div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto"><h1>${daysLeft} days left in your trial</h1><p>You're halfway through your 15-day Enterprise trial. Now is a great time to invite the rest of your team and lock in Enterprise pricing.</p><p><a href="https://focusosapp.com/pricing" style="background:#0f766e;color:white;padding:14px 24px;border-radius:8px;text-decoration:none">View Enterprise plans</a></p></div>`);
      await admin.from("enterprise_trials")
        .update({ metadata: { ...t.metadata, reminders_sent: [...reminders, "day8"] } })
        .eq("id", t.id);
      remindersSent++;
    }
    if (daysLeft <= 1 && !reminders.includes("day14")) {
      await sendBatch(recipients,
        `Your FocusOS™ trial ends in 24 hours`,
        `<div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto"><h1>Last day of your trial</h1><p>Your 15-day Enterprise trial ends tomorrow. Upgrade today to keep your team's access without interruption.</p><p><a href="https://focusosapp.com/pricing" style="background:#dc2626;color:white;padding:14px 24px;border-radius:8px;text-decoration:none">Upgrade now</a></p></div>`);
      await admin.from("enterprise_trials")
        .update({ metadata: { ...t.metadata, reminders_sent: [...reminders, "day14"] } })
        .eq("id", t.id);
      remindersSent++;
    }
  }

  return new Response(JSON.stringify({ ok: true, expired, remindersSent, scanned: trials?.length ?? 0 }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
