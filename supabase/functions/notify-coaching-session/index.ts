import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { client_email, client_name, session_title, session_number, coach_name, session_date, session_time_est, session_time_cst } = await req.json();

    if (!client_email || !client_name) {
      return new Response(JSON.stringify({ error: "client_email and client_name required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

    const emailHtml = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f1729; color: #e2e8f0; padding: 32px; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #60a5fa; margin: 0; font-size: 24px;">✨ FocusOS™</h1>
          <p style="color: #94a3b8; font-size: 14px; margin-top: 4px;">Agency Launch Accelerator</p>
        </div>
        
        <div style="background: #1e293b; border-radius: 8px; padding: 24px; margin-bottom: 20px;">
          <h2 style="color: #f1f5f9; margin: 0 0 16px 0; font-size: 20px;">
            📅 Coaching Session Scheduled
          </h2>
          <p style="color: #cbd5e1; margin: 0 0 16px 0;">
            Hi ${client_name},
          </p>
          <p style="color: #cbd5e1; margin: 0 0 20px 0;">
            Your coaching session has been scheduled! Here are the details:
          </p>
          
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #94a3b8; width: 140px;">Session:</td>
              <td style="padding: 8px 0; color: #f1f5f9; font-weight: 600;">#${session_number} — ${session_title}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #94a3b8;">Date:</td>
              <td style="padding: 8px 0; color: #f1f5f9; font-weight: 600;">${session_date}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #94a3b8;">Your Time (CST):</td>
              <td style="padding: 8px 0; color: #60a5fa; font-weight: 600; font-size: 16px;">${session_time_cst}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #94a3b8;">Coach Time (EST):</td>
              <td style="padding: 8px 0; color: #f1f5f9;">${session_time_est}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #94a3b8;">Coach:</td>
              <td style="padding: 8px 0; color: #f1f5f9;">${coach_name || 'Your Coach'}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #94a3b8;">Duration:</td>
              <td style="padding: 8px 0; color: #f1f5f9;">1 hour</td>
            </tr>
          </table>
        </div>
        
        <div style="background: #1e293b; border-radius: 8px; padding: 16px; margin-bottom: 20px; border-left: 3px solid #60a5fa;">
          <p style="color: #94a3b8; margin: 0; font-size: 13px;">
            ⏰ <strong style="color: #f1f5f9;">Timezone Note:</strong> Times shown in your local timezone (CST/Central). 
            A Zoom link will be shared before the session.
          </p>
        </div>
        
        <div style="background: #1e293b; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
          <p style="color: #cbd5e1; margin: 0 0 8px 0; font-size: 14px;"><strong>📝 Before your session:</strong></p>
          <ul style="color: #94a3b8; margin: 0; padding-left: 20px; font-size: 13px;">
            <li style="margin-bottom: 4px;">Review any homework from your previous session</li>
            <li style="margin-bottom: 4px;">Prepare questions you'd like to discuss</li>
            <li>Log into your FocusOS™ Coaching Portal</li>
          </ul>
        </div>
        
        <p style="color: #64748b; font-size: 12px; text-align: center; margin-top: 24px;">
          FocusOS™ by Focused Driven Compliance · Agency Launch Accelerator
        </p>
      </div>
    `;

    const emailResponse = await resend.emails.send({
      from: "FocusOS™ <notifications@focuseddrivencompliance.com>",
      to: [client_email],
      cc: ["lymanm67@gmail.com"],
      subject: `📅 Coaching Session ${session_number} Scheduled — ${session_date}`,
      html: emailHtml,
    });

    return new Response(
      JSON.stringify({ success: true, email_id: emailResponse?.id }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error sending coaching notification:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
