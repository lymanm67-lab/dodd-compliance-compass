import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  console.log("[SITE-VISIT-REMINDER] Function started");

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Get all site visit settings where:
    // - visit_date is within the next 3 days
    // - reminder hasn't been sent yet
    const now = new Date();
    const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    console.log("[SITE-VISIT-REMINDER] Checking for upcoming visits between", now.toISOString(), "and", threeDaysFromNow.toISOString());

    const { data: settings, error: settingsError } = await supabaseAdmin
      .from("site_visit_settings")
      .select("*")
      .eq("reminder_sent", false)
      .not("visit_date", "is", null)
      .gte("visit_date", now.toISOString())
      .lte("visit_date", threeDaysFromNow.toISOString());

    if (settingsError) {
      console.error("[SITE-VISIT-REMINDER] Error fetching settings:", settingsError);
      throw settingsError;
    }

    console.log("[SITE-VISIT-REMINDER] Found", settings?.length || 0, "upcoming visits to remind");

    if (!settings || settings.length === 0) {
      return new Response(
        JSON.stringify({ message: "No reminders to send", count: 0 }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let sentCount = 0;

    for (const setting of settings) {
      // Get user email from auth.users
      const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(setting.user_id);

      if (userError || !userData?.user?.email) {
        console.error("[SITE-VISIT-REMINDER] Error getting user:", userError);
        continue;
      }

      const userEmail = userData.user.email;
      const visitDate = new Date(setting.visit_date);
      const daysUntil = Math.ceil((visitDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      console.log("[SITE-VISIT-REMINDER] Sending reminder to", userEmail, "for visit on", visitDate.toISOString());

      try {
        const emailResponse = await resend.emails.send({
          from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
          to: [userEmail],
          subject: `⏰ Site Visit Reminder: ${daysUntil} day${daysUntil !== 1 ? 's' : ''} away!`,
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <style>
                body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #1e3a5f, #2563eb); color: white; padding: 30px; border-radius: 12px 12px 0 0; text-align: center; }
                .content { background: #f8fafc; padding: 30px; border-radius: 0 0 12px 12px; }
                .countdown { font-size: 48px; font-weight: bold; color: #2563eb; text-align: center; margin: 20px 0; }
                .date { background: white; padding: 15px; border-radius: 8px; text-align: center; margin: 20px 0; border: 1px solid #e2e8f0; }
                .checklist { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
                .checklist-item { padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
                .cta { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 20px; }
                .footer { text-align: center; color: #64748b; font-size: 12px; margin-top: 20px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1 style="margin: 0;">🏢 Site Visit Reminder</h1>
                  <p style="margin: 10px 0 0 0; opacity: 0.9;">Your DODD survey or audit is coming up!</p>
                </div>
                <div class="content">
                  <div class="countdown">${daysUntil} day${daysUntil !== 1 ? 's' : ''}</div>
                  <p style="text-align: center; color: #64748b;">until your site visit</p>
                  
                  <div class="date">
                    <strong>📅 ${visitDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>
                  </div>

                  <div class="checklist">
                    <h3 style="margin-top: 0;">✅ Final Preparation Checklist</h3>
                    <div class="checklist-item">☐ Review all documentation for completeness</div>
                    <div class="checklist-item">☐ Verify staff certifications are current</div>
                    <div class="checklist-item">☐ Ensure all policies are up to date</div>
                    <div class="checklist-item">☐ Check that required postings are visible</div>
                    <div class="checklist-item">☐ Brief staff on survey procedures</div>
                  </div>

                  <p>Take a few moments to complete your Site Visit Prep checklist in Compliance Compass to ensure you're fully prepared.</p>
                  
                  <p style="text-align: center;">
                    <a href="https://compliancecompass.app/site-prep" class="cta">Review Your Checklist →</a>
                  </p>
                </div>
                <div class="footer">
                  <p>© 2025 Compliance Compass App • Part of the CoachLyman Family</p>
                  <p>We SERVE — Stewardship • Excellence • Respect • Vision • Empowerment</p>
                </div>
              </div>
            </body>
            </html>
          `,
        });

        console.log("[SITE-VISIT-REMINDER] Email sent successfully:", emailResponse);

        // Mark reminder as sent
        const { error: updateError } = await supabaseAdmin
          .from("site_visit_settings")
          .update({ reminder_sent: true })
          .eq("id", setting.id);

        if (updateError) {
          console.error("[SITE-VISIT-REMINDER] Error updating reminder_sent:", updateError);
        } else {
          sentCount++;
        }
      } catch (emailError) {
        console.error("[SITE-VISIT-REMINDER] Error sending email:", emailError);
      }
    }

    console.log("[SITE-VISIT-REMINDER] Completed. Sent", sentCount, "reminders");

    return new Response(
      JSON.stringify({ message: "Reminders processed", sent: sentCount, total: settings.length }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("[SITE-VISIT-REMINDER] Error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
