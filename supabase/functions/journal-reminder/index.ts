import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

function escapeHtml(unsafe: string | undefined | null): string {
  if (unsafe === undefined || unsafe === null) return "";
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function sendEmail(to: string, subject: string, html: string) {
  console.log(`Sending email to ${to} with subject: ${subject}`);
  
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "FocusOS™ <notifications@focuseddrivencompliance.com>",
      to: [to],
      subject,
      html,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error(`Resend error: ${error}`);
    throw new Error(`Resend error: ${error}`);
  }

  return response.json();
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, userName, reminderDay } = await req.json();

    if (!email) {
      throw new Error("Email is required");
    }

    const safeName = escapeHtml(userName || "Leader");
    const safeDay = escapeHtml(reminderDay || "Sunday");

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Weekly Transformation Journal Reminder</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); padding: 30px; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">📓 Transformation Journal Reminder</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Your weekly reflection check-in</p>
        </div>
        
        <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
          <p>Hi ${safeName},</p>
          
          <p>It's ${safeDay} - time for your weekly transformation journal entry! Taking a few minutes to reflect on your barriers and actions can accelerate your leadership growth.</p>
          
          <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0;">
            <strong>Remember the Bridge to Action™ Framework:</strong><br>
            Transform your <span style="color: #dc2626;">I CAN'T™</span> barriers into <span style="color: #16a34a;">I WILL™</span> actions!
          </div>
          
          <h3 style="color: #1f2937;">This Week's Reflection Questions:</h3>
          <ul style="color: #4b5563;">
            <li><strong>Barrier:</strong> What held you back this week?</li>
            <li><strong>Action:</strong> What step did you take to overcome it?</li>
            <li><strong>Reflection:</strong> What did you learn from this experience?</li>
          </ul>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="https://focusdrivencompliance.lovable.app/leader-clarity" 
               style="display: inline-block; background: linear-gradient(135deg, #f59e0b, #ea580c); color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
              Open My Journal
            </a>
          </div>
          
          <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">
            <strong>I CAN'T™ → Bridge to Action™ → I WILL™</strong><br>
            <em>Inaction, Cost, Authority, Need, Trust</em> → <em>Intention, Worthiness, Integrity, Learning, Leverage</em>
          </p>
          
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
          
          <p style="color: #6b7280; font-size: 12px;">
            This reminder was sent because you enabled weekly journal reminders.
            <br>To disable reminders, visit your journal settings in the app.
          </p>
        </div>
      </body>
      </html>
    `;

    await sendEmail(email, "📓 Weekly Transformation Journal Reminder", emailHtml);
    console.log(`Journal reminder sent successfully to ${email}`);

    return new Response(
      JSON.stringify({ success: true, message: "Journal reminder sent" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in journal-reminder:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
