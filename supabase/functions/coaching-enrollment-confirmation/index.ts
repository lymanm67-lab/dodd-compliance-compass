import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface EnrollmentRequest {
  name: string;
  email: string;
  providerType?: string;
  sessionTitle?: string;
  zoomLink?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email, providerType, sessionTitle, zoomLink }: EnrollmentRequest = await req.json();

    if (!email || !name) {
      throw new Error("Name and email are required");
    }

    const sessionInfo = sessionTitle
      ? `<p style="margin:0 0 8px;"><strong>Session:</strong> ${sessionTitle}</p>`
      : `<p style="margin:0 0 8px;"><strong>Session:</strong> Next Available Cohort</p>`;

    const providerInfo = providerType
      ? `<p style="margin:0 0 8px;"><strong>Provider Type:</strong> ${providerType}</p>`
      : "";

    const zoomSection = zoomLink
      ? `
  <div style="background:#ecfdf5; border:1px solid #6ee7b7; border-radius:12px; padding:20px; margin-bottom:24px; text-align:center;">
    <h2 style="font-size:16px; margin:0 0 12px;">🎥 Your Zoom Link</h2>
    <p style="margin:0 0 12px; color:#666;">Use this link to join all 3 sessions:</p>
    <a href="${zoomLink}" style="display:inline-block; background:#2563eb; color:#ffffff; text-decoration:none; padding:12px 24px; border-radius:8px; font-weight:bold; font-size:14px;">Join Zoom Meeting</a>
    <p style="margin:12px 0 0; font-size:12px; color:#999; word-break:break-all;">${zoomLink}</p>
  </div>`
      : "";

    const emailResponse = await resend.emails.send({
      from: "FocusOS™ <notifications@compliancecompassapp.com>",
      to: [email],
      cc: ["lymanm67@gmail.com"],
      subject: "⚡ You're Enrolled – FAST Start Orientation with Dr. Montgomery",
      html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1a1a1a;">
  <div style="text-align:center; margin-bottom:24px;">
    <h1 style="font-size:24px; margin:0;">⚡ FAST Start Orientation</h1>
    <p style="color:#666; margin:8px 0 0;">FocusOS™ Founding Members Cohort</p>
  </div>

  <div style="background:#f8f9fa; border-radius:12px; padding:24px; margin-bottom:24px;">
    <p style="margin:0 0 12px;">Hi <strong>${name}</strong>,</p>
    <p style="margin:0 0 12px;">You're officially enrolled in the <strong>FocusOS FAST Start Orientation</strong> — a 3-day Lunch &amp; Learn led by <strong>Dr. Lyman Montgomery</strong>.</p>
  </div>

  <div style="background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:20px; margin-bottom:24px;">
    <h2 style="font-size:16px; margin:0 0 12px;">📋 Your Enrollment Details</h2>
    <p style="margin:0 0 8px;"><strong>Name:</strong> ${name}</p>
    <p style="margin:0 0 8px;"><strong>Email:</strong> ${email}</p>
    ${providerInfo}
    ${sessionInfo}
  </div>

  ${zoomSection}

  <div style="background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:20px; margin-bottom:24px;">
    <h2 style="font-size:16px; margin:0 0 12px;">📅 What to Expect</h2>
    <ul style="margin:0; padding-left:20px; line-height:1.8;">
      <li><strong>Day 1 (Tuesday):</strong> Agency Setup &amp; DODD Compliance Foundations</li>
      <li><strong>Day 2 (Thursday):</strong> EVV, Billing &amp; Staffing Essentials</li>
      <li><strong>Day 3 — Bonus (Tuesday):</strong> Go Live — Mock Audit &amp; Optimization</li>
    </ul>
    <p style="margin:12px 0 0; color:#666;"><strong>Time:</strong> 11:00 AM – 12:30 PM (Eastern) via Zoom</p>
  </div>

  <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:12px; padding:16px; margin-bottom:24px;">
    <p style="margin:0; font-size:14px;">🔔 <strong>Next step:</strong> You'll receive your Zoom link and session materials before Day 1. Keep an eye on your inbox!</p>
  </div>

  <div style="text-align:center; color:#999; font-size:12px; margin-top:32px;">
    <p style="margin:0;">FocusOS™ by Focused &amp; Driven Compliance Group</p>
    <p style="margin:4px 0 0;">You're receiving this because you enrolled in the FAST Start Orientation.</p>
  </div>
</body>
</html>
      `,
    });

    console.log("Enrollment confirmation email sent:", emailResponse);

    return new Response(JSON.stringify({ success: true, data: emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending enrollment confirmation:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
