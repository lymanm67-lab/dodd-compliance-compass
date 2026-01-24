import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Milestone days for reminders
const REMINDER_MILESTONES = [30, 15, 5, 1];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const now = new Date();
    let emailsSent = 0;

    // Get all staff certifications with their details
    const { data: certifications, error: certError } = await supabase
      .from("staff_certifications")
      .select(`
        *,
        staff_members (first_name, last_name, email, user_id),
        certification_types (name)
      `);

    if (certError) {
      console.error("Error fetching certifications:", certError);
      throw certError;
    }

    // Process each certification
    for (const cert of certifications || []) {
      const expirationDate = new Date(cert.expiration_date);
      const daysUntil = Math.ceil((expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      // Check if this matches any milestone
      const matchedMilestone = REMINDER_MILESTONES.find(m => daysUntil === m);
      
      if (matchedMilestone && cert.staff_members?.email) {
        const staffName = `${cert.staff_members.first_name} ${cert.staff_members.last_name}`;
        const trainingName = cert.certification_types?.name || "certification";
        
        // Check if we already sent this notification today
        const notificationId = `training_${cert.id}_${matchedMilestone}_${now.toISOString().split('T')[0]}`;
        
        const { data: existingNotification } = await supabase
          .from("notifications")
          .select("id")
          .eq("id", notificationId)
          .maybeSingle();

        if (existingNotification) {
          console.log(`Notification already sent: ${notificationId}`);
          continue;
        }

        // Determine urgency
        const isUrgent = matchedMilestone <= 5;
        const urgencyText = isUrgent ? "🚨 URGENT" : "⏰ Reminder";
        const urgencyColor = isUrgent ? "#dc2626" : "#ca8a04";

        const emailHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: 'Segoe UI', Tahoma, sans-serif; color: #333; }
            </style>
          </head>
          <body style="padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto;">
              <div style="background: #1a365d; color: white; padding: 20px; text-align: center;">
                <h1 style="margin: 0; font-size: 24px;">Focused Driven Compliance</h1>
                <p style="margin: 8px 0 0 0; color: #d69e2e;">Training Expiration Alert</p>
              </div>
              
              <div style="padding: 20px;">
                <div style="background: ${isUrgent ? '#fef2f2' : '#fefce8'}; border-left: 4px solid ${urgencyColor}; padding: 16px; margin-bottom: 20px;">
                  <p style="margin: 0; color: ${urgencyColor}; font-weight: bold; font-size: 18px;">
                    ${urgencyText}: ${matchedMilestone} Day${matchedMilestone !== 1 ? 's' : ''} Until Expiration
                  </p>
                </div>
                
                <p>Hello,</p>
                <p>This is a reminder that the following training certification is expiring soon:</p>
                
                <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0;">
                  <table style="width: 100%;">
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold; width: 120px;">Staff Member:</td>
                      <td style="padding: 8px 0;">${staffName}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold;">Training:</td>
                      <td style="padding: 8px 0;">${trainingName}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; font-weight: bold;">Expires:</td>
                      <td style="padding: 8px 0; color: ${urgencyColor}; font-weight: bold;">
                        ${expirationDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </td>
                    </tr>
                  </table>
                </div>
                
                <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 16px; margin: 16px 0;">
                  <p style="margin: 0;"><strong>Why this matters:</strong> Expired training isn't just a compliance gap — it's a citation waiting to happen, a liability risk, and potential burnout for staff covering gaps.</p>
                </div>
                
                <p>Please ensure this training is completed before the expiration date.</p>
                
                <p style="margin-top: 24px;">Best regards,<br>The Focused Driven Compliance Team</p>
              </div>
              
              <div style="background: #f3f4f6; padding: 16px; text-align: center; font-size: 12px; color: #666;">
                <p style="margin: 0;">© ${now.getFullYear()} Focused Driven Compliance</p>
              </div>
            </div>
          </body>
          </html>
        `;

        try {
          await resend.emails.send({
            from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
            to: [cert.staff_members.email],
            subject: `${urgencyText}: ${trainingName} expires in ${matchedMilestone} day${matchedMilestone !== 1 ? 's' : ''}`,
            html: emailHtml,
          });

          // Record the notification
          await supabase.from("notifications").insert({
            user_id: cert.staff_members.user_id,
            type: "training_reminder",
            title: `Training expires in ${matchedMilestone} day${matchedMilestone !== 1 ? 's' : ''}`,
            message: `${staffName}'s ${trainingName} certification expires on ${expirationDate.toLocaleDateString()}`,
            sent_at: now.toISOString(),
            metadata: { certificationId: cert.id, milestone: matchedMilestone },
          });

          emailsSent++;
          console.log(`Sent ${matchedMilestone}-day reminder to ${cert.staff_members.email} for ${trainingName}`);
        } catch (emailError) {
          console.error(`Failed to send email to ${cert.staff_members.email}:`, emailError);
        }
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Processed reminders. Sent ${emailsSent} emails.`,
        emailsSent 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error in scheduled-reminders function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
