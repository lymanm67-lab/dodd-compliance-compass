import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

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

    // Get active enrollments that are due for next step
    const { data: dueEnrollments, error: fetchErr } = await supabase
      .from("outreach_enrollments")
      .select(`
        *,
        outreach_leads!inner(*),
        outreach_sequences!inner(*)
      `)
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
        // Get the current step
        const { data: step } = await supabase
          .from("outreach_steps")
          .select("*")
          .eq("sequence_id", enrollment.sequence_id)
          .eq("step_order", enrollment.current_step + 1)
          .single();

        if (!step) {
          // No more steps, mark as completed
          await supabase
            .from("outreach_enrollments")
            .update({ status: "completed", completed_at: new Date().toISOString() })
            .eq("id", enrollment.id);
          continue;
        }

        const lead = enrollment.outreach_leads;
        let actionStatus = "sent";

        if (step.channel === "email" && lead.email) {
          if (!resendKey) throw new Error("RESEND_API_KEY not configured");
          const resend = new Resend(resendKey);

          let html = step.body || "";
          let subject = step.subject || "Follow-up from FocusOS™";
          // Replace merge tags
          html = html.replace(/\{\{first_name\}\}/g, lead.first_name || "");
          html = html.replace(/\{\{last_name\}\}/g, lead.last_name || "");
          html = html.replace(/\{\{company\}\}/g, lead.company || "");
          subject = subject.replace(/\{\{first_name\}\}/g, lead.first_name || "");

          await resend.emails.send({
            from: "FocusOS™ <notifications@compliancecompassapp.com>",
            to: [lead.email],
            subject,
            html,
          });
        } else if (step.channel === "sms" && lead.phone) {
          if (!accountSid || !authToken || !twilioPhone) {
            throw new Error("Twilio not configured");
          }
          let smsBody = step.body || "Hi, this is a follow-up from Focused Driven Compliance.";
          smsBody = smsBody.replace(/\{\{first_name\}\}/g, lead.first_name || "");

          const twilioBase = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}`;
          const basicAuth = btoa(`${accountSid}:${authToken}`);
          const resp = await fetch(`${twilioBase}/Messages.json`, {
            method: "POST",
            headers: {
              "Authorization": `Basic ${basicAuth}`,
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({ To: lead.phone, From: twilioPhone, Body: smsBody }),
          });
          if (!resp.ok) {
            const errData = await resp.json();
            throw new Error(`SMS failed: ${JSON.stringify(errData)}`);
          }
        } else if (step.channel === "call" && lead.phone) {
          if (!accountSid || !authToken || !twilioPhone) {
            throw new Error("Twilio not configured");
          }
          const twiml = (step.template_data as Record<string, string>)?.twiml ||
            `<Response><Say voice="alice">Hello ${lead.first_name || "there"}, this is a follow-up call from Focused Driven Compliance Advisors.</Say></Response>`;

          const twilioBase = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}`;
          const basicAuth = btoa(`${accountSid}:${authToken}`);
          const resp = await fetch(`${twilioBase}/Calls.json`, {
            method: "POST",
            headers: {
              "Authorization": `Basic ${basicAuth}`,
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({ To: lead.phone, From: twilioPhone, Twiml: twiml }),
          });
          if (!resp.ok) {
            const errData = await resp.json();
            throw new Error(`Call failed: ${JSON.stringify(errData)}`);
          }
        } else {
          console.log(`Skipping step: no ${step.channel} for lead ${lead.id}`);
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
          details: { subject: step.subject, step_order: step.step_order },
        });

        // Check for next step
        const { data: nextStep } = await supabase
          .from("outreach_steps")
          .select("*")
          .eq("sequence_id", enrollment.sequence_id)
          .eq("step_order", step.step_order + 1)
          .single();

        if (nextStep) {
          const nextAt = new Date();
          nextAt.setDate(nextAt.getDate() + nextStep.delay_days);
          await supabase
            .from("outreach_enrollments")
            .update({
              current_step: step.step_order,
              last_step_at: new Date().toISOString(),
              next_step_at: nextAt.toISOString(),
            })
            .eq("id", enrollment.id);
        } else {
          await supabase
            .from("outreach_enrollments")
            .update({
              current_step: step.step_order,
              last_step_at: new Date().toISOString(),
              status: "completed",
              completed_at: new Date().toISOString(),
            })
            .eq("id", enrollment.id);
        }

        processed++;
      } catch (stepErr: unknown) {
        const msg = stepErr instanceof Error ? stepErr.message : "Unknown";
        console.error(`Failed enrollment ${enrollment.id}:`, msg);

        await supabase.from("outreach_activities").insert({
          user_id: enrollment.user_id,
          lead_id: enrollment.lead_id,
          enrollment_id: enrollment.id,
          channel: "system",
          action: "error",
          status: "failed",
          details: { error: msg },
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
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
