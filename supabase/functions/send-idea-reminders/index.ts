import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

async function sendEmail(to: string, subject: string, html: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: "FDC SCALE <noreply@focuseddrivencompliance.com>",
      to: [to],
      subject,
      html,
    }),
  });
  return response.json();
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};



interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  scheduled_for: string;
  metadata: { idea_id?: string };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const now = new Date().toISOString();

    // Get all due notifications that haven't been sent
    const { data: notifications, error: fetchError } = await supabase
      .from("notifications")
      .select("*")
      .eq("type", "idea_reminder")
      .lte("scheduled_for", now)
      .is("sent_at", null);

    if (fetchError) {
      throw fetchError;
    }

    if (!notifications || notifications.length === 0) {
      console.log("No pending reminders found");
      return new Response(
        JSON.stringify({ success: true, sent: 0, message: "No pending reminders" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Found ${notifications.length} pending reminders`);

    let sentCount = 0;
    const errors: string[] = [];

    for (const notification of notifications as Notification[]) {
      try {
        // Get user email
        const { data: userData, error: userError } = await supabase.auth.admin.getUserById(notification.user_id);
        
        if (userError || !userData?.user?.email) {
          console.error(`Could not get email for user ${notification.user_id}`);
          continue;
        }

        const userEmail = userData.user.email;

        // Get idea details if available
        let ideaName = "your idea";
        if (notification.metadata?.idea_id) {
          const { data: ideaData } = await supabase
            .from("evaluated_ideas")
            .select("idea_name")
            .eq("id", notification.metadata.idea_id)
            .single();
          
          if (ideaData) {
            ideaName = ideaData.idea_name;
          }
        }

        // Send email
        const emailHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #1a1a1a; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #1e40af, #3b82f6); padding: 30px; border-radius: 12px 12px 0 0; text-align: center; }
              .header h1 { color: white; margin: 0; font-size: 24px; }
              .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; }
              .idea-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0; }
              .cta-button { display: inline-block; background: #f59e0b; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin-top: 20px; }
              .footer { background: #f8fafc; padding: 20px; text-align: center; border-radius: 0 0 12px 12px; font-size: 12px; color: #6b7280; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>⏰ Idea Reminder</h1>
              </div>
              <div class="content">
                <p>Hi there,</p>
                <p>This is your scheduled reminder to review:</p>
                
                <div class="idea-card">
                  <h3 style="margin-top: 0; color: #1e40af;">${ideaName}</h3>
                  <p>${notification.message}</p>
                </div>
                
                <p>Don't let this slip! Taking action on your evaluated ideas is key to driving compliance improvements.</p>
                
                <a href="https://scale.focuseddrivencompliance.com/saved-ideas" class="cta-button">View Your Ideas →</a>
              </div>
              <div class="footer">
                <p>Focused Driven Compliance Advisors</p>
                <p>Your Ohio DODD Compliance Partner</p>
              </div>
            </div>
          </body>
          </html>
        `;

        const emailResult = await sendEmail(userEmail, notification.title, emailHtml);

        if (emailResult.error) {
          console.error(`Failed to send email for notification ${notification.id}:`, emailResult.error);
          errors.push(`Email failed for ${notification.id}`);
          continue;
        }

        // Mark notification as sent
        await supabase
          .from("notifications")
          .update({ sent_at: now })
          .eq("id", notification.id);

        sentCount++;
        console.log(`Sent reminder to ${userEmail}`);
      } catch (err) {
        console.error(`Error processing notification ${notification.id}:`, err);
        errors.push(`Error: ${notification.id}`);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        sent: sentCount,
        errors: errors,
        message: `Sent ${sentCount} reminder emails`,
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error) {
    console.error("Error in send-idea-reminders function:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
