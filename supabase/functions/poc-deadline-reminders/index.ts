import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ComplianceEvent {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  event_type: string;
  event_date: string;
  reminder_days: number;
  status: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log("POC Deadline Reminders: Starting check...");

    // Get all upcoming POC deadline events
    const today = new Date();
    const { data: events, error: eventsError } = await supabase
      .from("compliance_events")
      .select("*")
      .eq("event_type", "deadline")
      .eq("status", "upcoming")
      .ilike("title", "%POC Due%");

    if (eventsError) {
      console.error("Error fetching events:", eventsError);
      throw eventsError;
    }

    console.log(`Found ${events?.length || 0} POC deadline events`);

    const remindersToSend: { event: ComplianceEvent; userEmail: string; daysUntilDue: number }[] = [];

    for (const event of events || []) {
      const eventDate = new Date(event.event_date);
      const daysUntilDue = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      // Send reminder if within reminder_days threshold
      if (daysUntilDue > 0 && daysUntilDue <= event.reminder_days) {
        // Get user email
        const { data: userData, error: userError } = await supabase.auth.admin.getUserById(event.user_id);
        
        if (userError || !userData?.user?.email) {
          console.error(`Could not get email for user ${event.user_id}:`, userError);
          continue;
        }

        remindersToSend.push({
          event,
          userEmail: userData.user.email,
          daysUntilDue,
        });
      }
    }

    console.log(`Sending ${remindersToSend.length} POC deadline reminders`);

    // Send email reminders
    for (const reminder of remindersToSend) {
      if (!resendApiKey) {
        console.log("No RESEND_API_KEY, skipping email send");
        continue;
      }

      const urgencyText = reminder.daysUntilDue <= 2 ? "URGENT: " : "";
      const daysText = reminder.daysUntilDue === 1 ? "tomorrow" : `in ${reminder.daysUntilDue} days`;

      try {
        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "FDC Compliance <noreply@focuseddrivencompliance.com>",
            to: [reminder.userEmail],
            subject: `${urgencyText}POC Deadline ${daysText}`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #1e40af, #3b82f6); padding: 20px; text-align: center;">
                  <h1 style="color: white; margin: 0;">POC Deadline Reminder</h1>
                </div>
                <div style="padding: 30px; background: #f8fafc;">
                  <p style="font-size: 16px; color: #334155;">
                    ${reminder.daysUntilDue <= 2 ? '<strong style="color: #dc2626;">⚠️ URGENT</strong><br><br>' : ''}
                    Your Plan of Correction is due <strong>${daysText}</strong>.
                  </p>
                  <div style="background: white; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid ${reminder.daysUntilDue <= 2 ? '#dc2626' : '#3b82f6'};">
                    <h3 style="margin: 0 0 10px 0; color: #1e293b;">${reminder.event.title}</h3>
                    <p style="margin: 0; color: #64748b;">Due Date: <strong>${new Date(reminder.event.event_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong></p>
                    ${reminder.event.description ? `<p style="margin: 10px 0 0 0; color: #64748b; font-size: 14px;">${reminder.event.description}</p>` : ''}
                  </div>
                  <div style="text-align: center; margin-top: 30px;">
                    <a href="https://focuseddrivencompliance.com/poc-helper" 
                       style="display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                      Go to POC Helper
                    </a>
                  </div>
                </div>
                <div style="padding: 20px; text-align: center; color: #94a3b8; font-size: 12px;">
                  <p>Focused Driven Compliance</p>
                </div>
              </div>
            `,
          }),
        });

        if (!emailResponse.ok) {
          const errorText = await emailResponse.text();
          console.error(`Failed to send email to ${reminder.userEmail}:`, errorText);
        } else {
          console.log(`Sent POC deadline reminder to ${reminder.userEmail}`);
        }
      } catch (emailError) {
        console.error(`Error sending email to ${reminder.userEmail}:`, emailError);
      }

      // Create in-app notification
      await supabase.from("notifications").insert({
        user_id: reminder.event.user_id,
        title: `${urgencyText}POC Due ${daysText}`,
        message: reminder.event.title,
        type: "poc_reminder",
        metadata: {
          event_id: reminder.event.id,
          days_until_due: reminder.daysUntilDue,
        },
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        reminders_sent: remindersToSend.length,
        events_checked: events?.length || 0,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("POC Deadline Reminders error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
