import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Default 7-touch aggressive sequence
const DEFAULT_SEQUENCE = [
  { step: 1, channel: "email", delay_days: 0, subject: "Let's talk compliance — {{first_name}}", body: getEmailTemplate(1) },
  { step: 2, channel: "sms", delay_days: 1, subject: null, body: "Hi {{first_name}}, just following up on our email about compliance support. Have questions? Reply here or call us. — Focused Driven Compliance" },
  { step: 3, channel: "email", delay_days: 3, subject: "The #1 mistake agencies make before surveys", body: getEmailTemplate(3) },
  { step: 4, channel: "call", delay_days: 5, subject: null, body: null },
  { step: 5, channel: "sms", delay_days: 7, subject: null, body: "Hi {{first_name}}, we tried reaching you about compliance consulting. Would love to help — reply YES to schedule a quick call. — FDC" },
  { step: 6, channel: "email", delay_days: 10, subject: "Last chance: Free compliance gap analysis", body: getEmailTemplate(6) },
  { step: 7, channel: "call", delay_days: 14, subject: null, body: null },
];

// Scoring labels based on dotdigital model
function getScoreLabel(score: number): string {
  if (score >= 80) return "red_hot";
  if (score >= 60) return "hot";
  if (score >= 40) return "warm";
  if (score >= 20) return "cool";
  return "cold";
}

// Calculate engagement score from metrics
function calculateEngagementScore(lead: Record<string, unknown>): number {
  let score = 0;
  // Email opens: 5 pts each (max 25)
  score += Math.min((lead.email_opens as number || 0) * 5, 25);
  // Email clicks: 15 pts each (max 30)
  score += Math.min((lead.email_clicks as number || 0) * 15, 30);
  // SMS replies: 20 pts each (max 20)
  score += Math.min((lead.sms_replies as number || 0) * 20, 20);
  // Calls answered: 25 pts each (max 25)
  score += Math.min((lead.calls_answered as number || 0) * 25, 25);
  return Math.min(score, 100);
}

function getEmailTemplate(step: number): string {
  switch (step) {
    case 1:
      return `<!DOCTYPE html><html><body style="font-family:'Segoe UI',sans-serif;padding:20px;">
        <div style="max-width:600px;margin:0 auto;">
          <div style="background:#1a365d;color:white;padding:20px;text-align:center;">
            <h1 style="margin:0;font-size:24px;">Focused Driven Compliance Advisors</h1>
          </div>
          <div style="padding:20px;">
            <p>Hi {{first_name}},</p>
            <p>I noticed your agency might benefit from compliance support. With Ohio DODD survey seasons approaching, now is the perfect time to get ahead.</p>
            <div style="background:#f0f9ff;border-left:4px solid #3b82f6;padding:16px;margin:24px 0;">
              <p style="margin:0;"><strong>🎯 What we offer:</strong></p>
              <ul style="margin:8px 0 0 0;">
                <li>Survey-ready compliance audits</li>
                <li>Staff training & certification tracking</li>
                <li>Policy & procedure development</li>
              </ul>
            </div>
            <p><a href="mailto:info@focuseddriven.com" style="display:inline-block;background:#1a365d;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;">Schedule a Free Consultation</a></p>
            <p style="margin-top:24px;">Best,<br><strong>The Focused Driven Compliance Team</strong></p>
          </div>
        </div></body></html>`;
    case 3:
      return `<!DOCTYPE html><html><body style="font-family:'Segoe UI',sans-serif;padding:20px;">
        <div style="max-width:600px;margin:0 auto;">
          <div style="background:#1a365d;color:white;padding:20px;text-align:center;">
            <h1 style="margin:0;font-size:24px;">Focused Driven Compliance Advisors</h1>
          </div>
          <div style="padding:20px;">
            <p>Hi {{first_name}},</p>
            <p>After working with 100+ Ohio DODD agencies, there's one pattern we see again and again:</p>
            <div style="background:#fef2f2;border-left:4px solid #ef4444;padding:16px;margin:24px 0;">
              <p style="margin:0;"><strong>❌ The Mistake:</strong> Waiting until 30 days before a survey to start preparing.</p>
            </div>
            <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:16px;margin:24px 0;">
              <p style="margin:0;"><strong>✅ The Fix:</strong> Treat every day like survey prep day. When compliance becomes culture, surveys become routine.</p>
            </div>
            <p>Our SCALE Effect Blueprint helps agencies achieve exactly this.</p>
            <p><a href="mailto:info@focuseddriven.com" style="display:inline-block;background:#1a365d;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;">Learn About the SCALE Effect</a></p>
          </div>
        </div></body></html>`;
    case 6:
      return `<!DOCTYPE html><html><body style="font-family:'Segoe UI',sans-serif;padding:20px;">
        <div style="max-width:600px;margin:0 auto;">
          <div style="background:#1a365d;color:white;padding:20px;text-align:center;">
            <h1 style="margin:0;font-size:24px;">Focused Driven Compliance Advisors</h1>
          </div>
          <div style="padding:20px;">
            <p>Hi {{first_name}},</p>
            <p>This is my final follow-up. I wanted to offer you a <strong>free compliance gap analysis</strong> — no strings attached.</p>
            <p>In 30 minutes, we'll identify your top 3 compliance risks and give you a clear action plan.</p>
            <div style="background:#fffbeb;border-left:4px solid #f59e0b;padding:16px;margin:24px 0;">
              <p style="margin:0;"><strong>⏰ This offer is available for a limited time.</strong></p>
            </div>
            <p><a href="mailto:info@focuseddriven.com?subject=Free%20Gap%20Analysis" style="display:inline-block;background:#1a365d;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;">Claim Your Free Analysis</a></p>
            <p style="margin-top:24px;">Wishing you compliance success,<br><strong>The Focused Driven Compliance Team</strong></p>
            <p style="font-size:12px;color:#666;">P.S. — This is my last follow-up email. Reply anytime you're ready.</p>
          </div>
        </div></body></html>`;
    default:
      return "";
  }
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const resendKey = Deno.env.get("RESEND_API_KEY");
    const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
    const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
    const twilioPhone = Deno.env.get("TWILIO_PHONE_NUMBER");

    // Get active enrollments due for next step
    const { data: dueEnrollments, error: fetchErr } = await supabase
      .from("outreach_enrollments")
      .select(`*, outreach_leads!inner(*), outreach_sequences!inner(*)`)
      .eq("status", "active")
      .lte("next_step_at", new Date().toISOString())
      .limit(20);

    if (fetchErr) throw fetchErr;

    if (!dueEnrollments || dueEnrollments.length === 0) {
      console.log("No outreach enrollments due");
      return new Response(JSON.stringify({ processed: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Processing ${dueEnrollments.length} outreach enrollments`);
    let processed = 0;
    let failed = 0;

    for (const enrollment of dueEnrollments) {
      try {
        // Get the step from custom sequence or use default
        const { data: customStep } = await supabase
          .from("outreach_steps")
          .select("*")
          .eq("sequence_id", enrollment.sequence_id)
          .eq("step_order", enrollment.current_step + 1)
          .single();

        const stepIndex = enrollment.current_step;
        const defaultStep = DEFAULT_SEQUENCE[stepIndex];
        
        // Use custom step if available, otherwise use default 7-touch
        const step = customStep || (defaultStep ? {
          step_order: defaultStep.step,
          channel: defaultStep.channel,
          delay_days: defaultStep.delay_days,
          subject: defaultStep.subject,
          body: defaultStep.body,
          template_data: {},
        } : null);

        if (!step) {
          await supabase.from("outreach_enrollments")
            .update({ status: "completed", completed_at: new Date().toISOString() })
            .eq("id", enrollment.id);
          continue;
        }

        const lead = enrollment.outreach_leads;
        let actionStatus = "sent";

        // Recalculate engagement score
        const engagementScore = calculateEngagementScore(lead);
        const scoreLabel = getScoreLabel(engagementScore);
        await supabase.from("outreach_leads")
          .update({ engagement_score: engagementScore, score_label: scoreLabel })
          .eq("id", lead.id);

        // For hot/red_hot leads, skip to call steps faster
        const isHotLead = engagementScore >= 60;

        // Merge tags
        const replaceTags = (text: string | null) => {
          if (!text) return text;
          return text
            .replace(/\{\{first_name\}\}/g, lead.first_name || "there")
            .replace(/\{\{last_name\}\}/g, lead.last_name || "")
            .replace(/\{\{company\}\}/g, lead.company || "your agency");
        };

        if (step.channel === "email" && lead.email) {
          if (!resendKey) throw new Error("RESEND_API_KEY not configured");
          const resend = new Resend(resendKey);
          await resend.emails.send({
            from: "FocusOS™ <notifications@compliancecompassapp.com>",
            to: [lead.email],
            subject: replaceTags(step.subject) || "Follow-up from FocusOS™",
            html: replaceTags(step.body) || "",
          });
        } else if (step.channel === "sms" && lead.phone) {
          if (!accountSid || !authToken || !twilioPhone) throw new Error("Twilio not configured");
          const twilioBase = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}`;
          const basicAuth = btoa(`${accountSid}:${authToken}`);
          const resp = await fetch(`${twilioBase}/Messages.json`, {
            method: "POST",
            headers: { "Authorization": `Basic ${basicAuth}`, "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({ To: lead.phone, From: twilioPhone, Body: replaceTags(step.body) || "Follow-up from Focused Driven Compliance." }),
          });
          if (!resp.ok) { const e = await resp.json(); throw new Error(`SMS: ${JSON.stringify(e)}`); }
        } else if (step.channel === "call" && lead.phone) {
          if (!accountSid || !authToken || !twilioPhone) throw new Error("Twilio not configured");
          const twiml = `<Response><Say voice="alice">Hello ${lead.first_name || "there"}, this is a follow-up call from Focused Driven Compliance Advisors. We'd love to discuss how we can help your agency with compliance. Please call us back at your convenience. Thank you.</Say></Response>`;
          const twilioBase = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}`;
          const basicAuth = btoa(`${accountSid}:${authToken}`);
          const resp = await fetch(`${twilioBase}/Calls.json`, {
            method: "POST",
            headers: { "Authorization": `Basic ${basicAuth}`, "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({ To: lead.phone, From: twilioPhone, Twiml: twiml }),
          });
          if (!resp.ok) { const e = await resp.json(); throw new Error(`Call: ${JSON.stringify(e)}`); }
        } else {
          actionStatus = "skipped";
        }

        // Log activity
        await supabase.from("outreach_activities").insert({
          user_id: enrollment.user_id,
          enrollment_id: enrollment.id,
          lead_id: lead.id,
          channel: step.channel,
          action: `step_${step.step_order}`,
          status: actionStatus,
          details: { subject: step.subject, step_order: step.step_order, score: engagementScore, label: scoreLabel },
        });

        // Determine next step
        const nextStepOrder = (step.step_order || stepIndex + 1);
        const maxSteps = 7;
        
        if (nextStepOrder >= maxSteps) {
          await supabase.from("outreach_enrollments").update({
            current_step: nextStepOrder,
            last_step_at: new Date().toISOString(),
            status: "completed",
            completed_at: new Date().toISOString(),
          }).eq("id", enrollment.id);
        } else {
          // For hot leads, reduce delay by 50%
          const nextDefault = DEFAULT_SEQUENCE[nextStepOrder];
          let delayDays = nextDefault?.delay_days || 2;
          if (isHotLead) delayDays = Math.max(1, Math.floor(delayDays * 0.5));

          const nextAt = new Date();
          nextAt.setDate(nextAt.getDate() + delayDays);
          await supabase.from("outreach_enrollments").update({
            current_step: nextStepOrder,
            last_step_at: new Date().toISOString(),
            next_step_at: nextAt.toISOString(),
          }).eq("id", enrollment.id);
        }

        processed++;
      } catch (stepErr: unknown) {
        const msg = stepErr instanceof Error ? stepErr.message : "Unknown";
        console.error(`Failed enrollment ${enrollment.id}:`, msg);
        await supabase.from("outreach_activities").insert({
          user_id: enrollment.user_id, lead_id: enrollment.lead_id,
          enrollment_id: enrollment.id, channel: "system",
          action: "error", status: "failed", details: { error: msg },
        });
        failed++;
      }
    }

    console.log(`Outreach processed: ${processed}, failed: ${failed}`);
    return new Response(JSON.stringify({ processed, failed }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("process-outreach error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
