import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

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

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { client_name, session_title, session_number, notes_text, type } =
      await req.json();

    if (!notes_text || !session_title) {
      return new Response(
        JSON.stringify({ error: "notes_text and session_title required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

    const isCoachResponse = type === "coach_response";
    const subject = isCoachResponse
      ? `💬 Coach Response — Session #${session_number}: ${session_title}`
      : `📝 New Client Notes — Session #${session_number}: ${session_title}`;

    const heading = isCoachResponse
      ? "Coach Response Submitted"
      : "New Client Notes & Questions";

    const fromLabel = isCoachResponse ? "Coach" : client_name || "Client";

    const emailHtml = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f1729; color: #e2e8f0; padding: 32px; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #60a5fa; margin: 0; font-size: 24px;">✨ FocusOS™</h1>
          <p style="color: #94a3b8; font-size: 14px; margin-top: 4px;">Coaching Review Room</p>
        </div>
        
        <div style="background: #1e293b; border-radius: 8px; padding: 24px; margin-bottom: 20px;">
          <h2 style="color: #f1f5f9; margin: 0 0 16px 0; font-size: 20px;">
            ${isCoachResponse ? "💬" : "📝"} ${heading}
          </h2>
          
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
            <tr>
              <td style="padding: 8px 0; color: #94a3b8; width: 120px;">From:</td>
              <td style="padding: 8px 0; color: #f1f5f9; font-weight: 600;">${fromLabel}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #94a3b8;">Session:</td>
              <td style="padding: 8px 0; color: #f1f5f9; font-weight: 600;">#${session_number} — ${session_title}</td>
            </tr>
          </table>

          <div style="background: #0f172a; border-radius: 6px; padding: 16px; border-left: 3px solid #60a5fa;">
            <p style="color: #94a3b8; font-size: 12px; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 0.5px;">
              ${isCoachResponse ? "Response" : "Notes & Questions"}
            </p>
            <p style="color: #e2e8f0; margin: 0; white-space: pre-wrap; font-size: 14px; line-height: 1.6;">
              ${notes_text}
            </p>
          </div>
        </div>
        
        <div style="background: #1e293b; border-radius: 8px; padding: 16px; margin-bottom: 20px; border-left: 3px solid #60a5fa;">
          <p style="color: #94a3b8; margin: 0; font-size: 13px;">
            💡 <strong style="color: #f1f5f9;">Action:</strong> Log into the FocusOS™ Coaching Review Room to ${isCoachResponse ? "view the response" : "respond to these notes"}.
          </p>
        </div>
        
        <p style="color: #64748b; font-size: 12px; text-align: center; margin-top: 24px;">
          FocusOS™ by Focused Driven Compliance · Coaching Review Room
        </p>
      </div>
    `;

    const emailResponse = await resend.emails.send({
      from: "FocusOS™ <notifications@focuseddrivencompliance.com>",
      to: ["info@focuseddriven.com"],
      subject,
      html: emailHtml,
    });

    return new Response(
      JSON.stringify({ success: true, email_id: emailResponse?.id }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error sending notification:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
