import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const REPLAY_URL = "https://event.webinarjam.com/nkygr/replay/zqgm9sxza1zhl7f24";
const FREE_SIGNUP_URL = "https://dodd-compliance-compass.lovable.app/webinar-next";

const buildEmailHtml = (name: string | null) => {
  const greeting = name ? `Hi ${name},` : "Hi there,";
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;margin-top:20px;margin-bottom:20px;">
  
  <div style="background:linear-gradient(135deg,#16a34a,#15803d);padding:32px 24px;text-align:center;">
    <h1 style="color:#ffffff;margin:0;font-size:24px;">FocusOS™</h1>
    <p style="color:#dcfce7;margin:8px 0 0;font-size:14px;">Your Compliance Command Center</p>
  </div>

  <div style="padding:32px 24px;">
    <p style="font-size:16px;color:#18181b;line-height:1.6;">${greeting}</p>
    
    <p style="font-size:16px;color:#18181b;line-height:1.6;">
      As promised, here's your gift from me. I keep my commitments — and I want to make sure you have everything you need to protect your agency.
    </p>

    <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:20px;margin:24px 0;">
      <p style="margin:0 0 12px;font-weight:bold;color:#15803d;font-size:15px;">🎥 Watch the Webinar Replay</p>
      <p style="margin:0 0 16px;color:#374151;font-size:14px;">Missed anything? Rewatch the full session at your own pace.</p>
      <a href="${REPLAY_URL}" style="display:inline-block;background:#16a34a;color:#ffffff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;font-size:14px;">Watch the Replay →</a>
    </div>

    <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:20px;margin:24px 0;">
      <p style="margin:0 0 12px;font-weight:bold;color:#1d4ed8;font-size:15px;">🚀 Your Free FocusOS Access</p>
      <p style="margin:0 0 16px;color:#374151;font-size:14px;">No credit card. No expiration. Start with your Compliance Snapshot and see exactly where your agency stands.</p>
      <a href="${FREE_SIGNUP_URL}" style="display:inline-block;background:#1d4ed8;color:#ffffff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;font-size:14px;">Get Free Access →</a>
    </div>

    <p style="font-size:16px;color:#18181b;line-height:1.6;">
      This isn't a trial — it's yours to keep. Run your Snapshot, explore the Command Center, and when you're ready for more, you'll know where to find us.
    </p>

    <p style="font-size:16px;color:#18181b;line-height:1.6;margin-top:24px;">
      To your success,<br/>
      <strong>The FocusOS Team</strong>
    </p>
  </div>

  <div style="background:#f4f4f5;padding:16px 24px;text-align:center;font-size:12px;color:#71717a;">
    <p style="margin:0;">© ${new Date().getFullYear()} FocusOS™ — Built for Ohio HCBS Providers</p>
  </div>
</div>
</body>
</html>`;
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { test_email } = await req.json().catch(() => ({}));
    
    // If test_email provided, send a preview to that address
    if (test_email) {
      const resendTest = new Resend(Deno.env.get("RESEND_API_KEY"));
      await resendTest.emails.send({
        from: "FocusOS™ <notifications@compliancecompassapp.com>",
        to: [test_email],
        subject: "As promised — your replay + free FocusOS access 🎁",
        html: buildEmailHtml(null),
      });
      return new Response(
        JSON.stringify({ message: `Test email sent to ${test_email}` }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }
    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get all registrants who haven't received follow-up yet
    const { data: registrants, error: fetchError } = await supabase
      .from("webinar_registrations")
      .select("id, email, name")
      .eq("follow_up_sent", false);

    if (fetchError) throw fetchError;
    if (!registrants || registrants.length === 0) {
      return new Response(
        JSON.stringify({ message: "No pending registrants to email", sent: 0 }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    let sent = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const reg of registrants) {
      try {
        await resend.emails.send({
          from: "FocusOS™ <notifications@compliancecompassapp.com>",
          to: [reg.email],
          subject: "As promised — your replay + free FocusOS access 🎁",
          html: buildEmailHtml(reg.name),
        });

        await supabase
          .from("webinar_registrations")
          .update({ follow_up_sent: true })
          .eq("id", reg.id);

        sent++;
      } catch (e: any) {
        failed++;
        errors.push(`${reg.email}: ${e.message}`);
        console.error(`Failed to send to ${reg.email}:`, e.message);
      }
    }

    console.log(`Webinar replay emails: ${sent} sent, ${failed} failed out of ${registrants.length}`);

    return new Response(
      JSON.stringify({ sent, failed, total: registrants.length, errors: errors.slice(0, 5) }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in send-webinar-replay:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
