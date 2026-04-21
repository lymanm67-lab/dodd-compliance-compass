import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const {
      client_email,
      client_name,
      zoom_url,
      session_time_est,
      session_time_cst,
      session_title,
      session_number,
    } = await req.json();

    if (!client_email || !client_name) {
      return new Response(JSON.stringify({ error: "client_email and client_name required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

    // Determine if this is a zoom link notification or a general reminder
    const isZoomNotification = !!zoom_url;
    const sessionLabel = session_title || "Platform Orientation & Agency Setup";
    const sessionNum = session_number || 1;

    let subject: string;
    let emailHtml: string;

    if (isZoomNotification) {
      subject = `🎯 Zoom Link Ready — Session #${sessionNum} | Join Your Coaching Session`;
      emailHtml = `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f1729; color: #e2e8f0; padding: 32px; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="color: #60a5fa; margin: 0; font-size: 28px;">✨ FocusOS™</h1>
            <p style="color: #94a3b8; font-size: 14px; margin-top: 4px;">Agency Launch Accelerator</p>
          </div>
          
          <div style="background: #1e293b; border-radius: 8px; padding: 24px; margin-bottom: 20px;">
            <h2 style="color: #f1f5f9; margin: 0 0 16px 0; font-size: 20px;">
              🎯 Your Zoom Link is Ready!
            </h2>
            <p style="color: #cbd5e1; margin: 0 0 16px 0;">
              Hi ${client_name}! 👋
            </p>
            <p style="color: #cbd5e1; margin: 0 0 16px 0;">
              Your coach has created the Zoom meeting for <strong style="color: #60a5fa;">Session #${sessionNum}: ${sessionLabel}</strong>. You're all set to join!
            </p>
          </div>

          <div style="background: linear-gradient(135deg, #1e3a5f, #1e293b); border-radius: 8px; padding: 24px; margin-bottom: 20px; border: 1px solid #3b82f680;">
            <h3 style="color: #60a5fa; margin: 0 0 16px 0; font-size: 18px;">
              📅 Session Schedule
            </h3>
            <div style="display: flex; gap: 12px; margin-bottom: 16px;">
              <div style="background: #0f1729; border-radius: 8px; padding: 16px; flex: 1; text-align: center;">
                <p style="color: #94a3b8; margin: 0 0 4px 0; font-size: 12px; text-transform: uppercase;">Your Time (CST)</p>
                <p style="color: #fbbf24; margin: 0; font-size: 20px; font-weight: 700;">${session_time_cst || 'TBD'}</p>
              </div>
              <div style="background: #0f1729; border-radius: 8px; padding: 16px; flex: 1; text-align: center;">
                <p style="color: #94a3b8; margin: 0 0 4px 0; font-size: 12px; text-transform: uppercase;">Coach Time (EST)</p>
                <p style="color: #60a5fa; margin: 0; font-size: 20px; font-weight: 700;">${session_time_est || 'TBD'}</p>
              </div>
            </div>
          </div>

          <div style="text-align: center; margin-bottom: 20px;">
            <a href="${zoom_url}" 
               style="display: inline-block; background: linear-gradient(135deg, #3b82f6, #6366f1); color: white; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: 700; font-size: 18px; box-shadow: 0 4px 12px rgba(59,130,246,0.4);">
              🎥 Join Zoom Meeting
            </a>
            <p style="color: #94a3b8; font-size: 12px; margin-top: 12px;">
              Or copy this link: <a href="${zoom_url}" style="color: #60a5fa; word-break: break-all;">${zoom_url}</a>
            </p>
          </div>

          <div style="background: linear-gradient(135deg, #1e293b, #1a2e1a); border-radius: 8px; padding: 24px; margin-bottom: 20px; border: 1px solid #22c55e40;">
            <h3 style="color: #4ade80; margin: 0 0 16px 0; font-size: 18px;">
              📋 You Can Also Join Through FocusOS™
            </h3>
            <ol style="color: #cbd5e1; margin: 0; padding-left: 20px; font-size: 14px; line-height: 2;">
              <li>Log into FocusOS™ at <a href="https://focusosapp.com" style="color: #60a5fa;">focusosapp.com</a></li>
              <li>Click <strong style="color: #f1f5f9;">"Learn & Grow"</strong> in the left sidebar</li>
              <li>Select <strong style="color: #f1f5f9;">"Coaching Portal"</strong></li>
              <li>Find <strong style="color: #f1f5f9;">Session ${sessionNum}</strong> and click <strong style="color: #4ade80;">Enter Coaching Room</strong></li>
              <li>Click <strong style="color: #4ade80;">Join Zoom Call</strong> button inside the room</li>
            </ol>
          </div>

          <div style="background: #1e293b; border-radius: 8px; padding: 16px; margin-bottom: 20px; border-left: 3px solid #fbbf24;">
            <p style="color: #94a3b8; margin: 0; font-size: 13px;">
              ⏰ <strong style="color: #fbbf24;">Timezone Reminder:</strong> You are on <strong style="color: #f1f5f9;">CST (Central Time)</strong>. Your coach is on EST (Eastern Time). The times above reflect both timezones.
            </p>
          </div>

          <div style="text-align: center; margin-bottom: 20px;">
            <p style="color: #cbd5e1; font-size: 14px;">
              See you in the session, ${client_name}! 🎉
            </p>
          </div>
          
          <p style="color: #64748b; font-size: 12px; text-align: center; margin-top: 24px;">
            FocusOS™ by Focused Driven Compliance · Agency Launch Accelerator
          </p>
        </div>
      `;
    } else {
      // Original general reminder email
      subject = `🔔 Coaching Session TODAY — Session #${sessionNum} | FocusOS™ Setup Instructions Inside`;
      emailHtml = `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f1729; color: #e2e8f0; padding: 32px; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="color: #60a5fa; margin: 0; font-size: 28px;">✨ FocusOS™</h1>
            <p style="color: #94a3b8; font-size: 14px; margin-top: 4px;">Agency Launch Accelerator</p>
          </div>
          
          <div style="background: #1e293b; border-radius: 8px; padding: 24px; margin-bottom: 20px;">
            <h2 style="color: #f1f5f9; margin: 0 0 16px 0; font-size: 20px;">
              🔔 Coaching Session Reminder — TODAY!
            </h2>
            <p style="color: #cbd5e1; margin: 0 0 16px 0;">Hi ${client_name}! 👋</p>
            <p style="color: #cbd5e1; margin: 0 0 16px 0;">
              Just a friendly reminder — we have our <strong style="color: #60a5fa;">Session #${sessionNum}: ${sessionLabel}</strong> coaching session <strong style="color: #fbbf24;">TODAY</strong>! 🎯
            </p>
            <p style="color: #cbd5e1; margin: 0 0 8px 0;">
              Your coach will confirm the exact time shortly. Remember, your time is <strong style="color: #60a5fa;">CST</strong> (1 hour behind your coach's EST).
            </p>
          </div>

          <div style="background: linear-gradient(135deg, #1e3a5f, #1e293b); border-radius: 8px; padding: 24px; margin-bottom: 20px; border: 1px solid #3b82f680;">
            <h3 style="color: #60a5fa; margin: 0 0 16px 0; font-size: 18px;">🚀 Step 1: Sign Up for FocusOS™</h3>
            <p style="color: #cbd5e1; margin: 0 0 16px 0; font-size: 14px;">Your annual access is already paid for! Click below to create your account:</p>
            <div style="text-align: center; margin: 20px 0;">
              <a href="https://focusosapp.com/auth" style="display: inline-block; background: linear-gradient(135deg, #3b82f6, #6366f1); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 12px rgba(59,130,246,0.3);">🔑 Create Your FocusOS™ Account</a>
            </div>
          </div>

          <div style="background: linear-gradient(135deg, #1e293b, #1a2e1a); border-radius: 8px; padding: 24px; margin-bottom: 20px; border: 1px solid #22c55e40;">
            <h3 style="color: #4ade80; margin: 0 0 16px 0; font-size: 18px;">🎯 Step 2: How to Enter the Coaching Room</h3>
            <ol style="color: #cbd5e1; margin: 0; padding-left: 20px; font-size: 14px; line-height: 2;">
              <li>Log into FocusOS™ at <a href="https://focusosapp.com" style="color: #60a5fa;">focusosapp.com</a></li>
              <li>Click <strong style="color: #f1f5f9;">"Learn & Grow"</strong> in the left sidebar</li>
              <li>Select <strong style="color: #f1f5f9;">"Coaching Portal"</strong></li>
              <li>Find <strong style="color: #f1f5f9;">Session ${sessionNum}: ${sessionLabel}</strong></li>
              <li>Click the <strong style="color: #4ade80;">🎯 Enter Coaching Room</strong> button</li>
              <li>Your Zoom link will be available inside the room!</li>
            </ol>
          </div>

          <div style="background: #1e293b; border-radius: 8px; padding: 16px; margin-bottom: 20px; border-left: 3px solid #fbbf24;">
            <p style="color: #94a3b8; margin: 0; font-size: 13px;">
              ⏰ <strong style="color: #fbbf24;">Timezone Reminder:</strong> You are on <strong style="color: #f1f5f9;">CST (Central Time)</strong>. Your coach is on EST.
            </p>
          </div>

          <div style="text-align: center; margin-bottom: 20px;">
            <p style="color: #cbd5e1; font-size: 14px;">Excited to get started, ${client_name}! See you in the coaching room today! 🎉</p>
          </div>
          
          <p style="color: #64748b; font-size: 12px; text-align: center; margin-top: 24px;">FocusOS™ by Focused Driven Compliance · Agency Launch Accelerator</p>
        </div>
      `;
    }

    const emailResponse = await resend.emails.send({
      from: "FocusOS™ <notifications@notify.montgomerytrustvault.com>",
      to: [client_email],
      cc: ["info@focuseddriven.com", "lymanm67@gmail.com"],
      subject,
      html: emailHtml,
    });

    if ((emailResponse as any)?.error) {
      console.error("Resend error:", (emailResponse as any).error);
      return new Response(
        JSON.stringify({ success: false, error: (emailResponse as any).error }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Email sent successfully:", emailResponse?.data?.id || emailResponse?.id);
    return new Response(
      JSON.stringify({ success: true, email_id: emailResponse?.data?.id || emailResponse?.id }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error sending reminder:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
