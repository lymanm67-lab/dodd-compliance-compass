import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TrainingReminder {
  id: string;
  user_id: string;
  training_event_id: string;
  reminder_days_before: number;
  reminder_sent: boolean;
  training_event: {
    id: string;
    title: string;
    description: string | null;
    event_date: string;
    event_time: string | null;
    location: string | null;
    registration_url: string | null;
    is_empathy_training: boolean;
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const now = new Date();

    // Fetch all pending reminders with event details
    const { data: reminders, error: fetchError } = await supabase
      .from("training_event_reminders")
      .select(`
        id,
        user_id,
        training_event_id,
        reminder_days_before,
        reminder_sent,
        dodd_training_events!inner (
          id,
          title,
          description,
          event_date,
          event_time,
          location,
          registration_url,
          is_empathy_training
        )
      `)
      .eq("reminder_sent", false);

    if (fetchError) {
      console.error("Error fetching reminders:", fetchError);
      throw fetchError;
    }

    if (!reminders || reminders.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No pending reminders", sent: 0 }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Group reminders by user
    const userReminders: Record<string, { userId: string; events: any[] }> = {};

    for (const reminder of reminders) {
      const event = (reminder as any).dodd_training_events;
      if (!event || !event.event_date) continue;

      const eventDate = new Date(event.event_date);
      const daysUntil = Math.ceil((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      // Check if we should send reminder (within reminder window)
      if (daysUntil <= reminder.reminder_days_before && daysUntil >= 0) {
        if (!userReminders[reminder.user_id]) {
          userReminders[reminder.user_id] = {
            userId: reminder.user_id,
            events: [],
          };
        }
        userReminders[reminder.user_id].events.push({
          ...event,
          daysUntil,
          reminderId: reminder.id,
        });
      }
    }

    let sentCount = 0;
    const sentReminderIds: string[] = [];

    // Get user emails from auth.users
    for (const [userId, userData] of Object.entries(userReminders)) {
      const { data: authUser } = await supabase.auth.admin.getUserById(userId);
      
      if (!authUser?.user?.email) continue;

      const email = authUser.user.email;
      const events = userData.events;

      // Build email content
      const empathyEvents = events.filter((e: any) => e.is_empathy_training);
      const regularEvents = events.filter((e: any) => !e.is_empathy_training);

      const formatEventHtml = (event: any) => `
        <div style="background: ${event.is_empathy_training ? '#fdf2f8' : '#f0f9ff'}; border-left: 4px solid ${event.is_empathy_training ? '#ec4899' : '#3b82f6'}; padding: 16px; margin: 12px 0; border-radius: 0 8px 8px 0;">
          <h3 style="margin: 0 0 8px 0; color: #1f2937; font-size: 16px;">
            ${event.is_empathy_training ? '💗' : '📚'} ${event.title}
          </h3>
          <p style="margin: 4px 0; color: #6b7280; font-size: 14px;">
            <strong>Date:</strong> ${new Date(event.event_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            ${event.event_time ? ` at ${event.event_time}` : ''}
          </p>
          ${event.location ? `<p style="margin: 4px 0; color: #6b7280; font-size: 14px;"><strong>Location:</strong> ${event.location}</p>` : ''}
          ${event.description ? `<p style="margin: 8px 0 0 0; color: #4b5563; font-size: 14px;">${event.description.substring(0, 200)}${event.description.length > 200 ? '...' : ''}</p>` : ''}
          ${event.registration_url ? `
            <a href="${event.registration_url}" style="display: inline-block; margin-top: 12px; background: ${event.is_empathy_training ? '#ec4899' : '#3b82f6'}; color: white; padding: 8px 16px; text-decoration: none; border-radius: 6px; font-size: 14px;">
              Register Now →
            </a>
          ` : ''}
          <p style="margin: 8px 0 0 0; font-size: 12px; color: ${event.daysUntil <= 3 ? '#dc2626' : '#9ca3af'};">
            ${event.daysUntil === 0 ? '⚡ Happening today!' : event.daysUntil === 1 ? '⏰ Tomorrow!' : `📅 ${event.daysUntil} days away`}
          </p>
        </div>
      `;

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #1f2937; }
          </style>
        </head>
        <body style="background: #f3f4f6; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2d5a8c 100%); color: white; padding: 24px; text-align: center;">
              <h1 style="margin: 0; font-size: 24px;">📅 DODD Training Reminder</h1>
              <p style="margin: 8px 0 0 0; color: #fcd34d;">Focused Driven Compliance</p>
            </div>
            
            <div style="padding: 24px;">
              <p style="margin: 0 0 16px 0;">You have ${events.length} upcoming training event${events.length > 1 ? 's' : ''} from Ohio DODD:</p>
              
              ${empathyEvents.length > 0 ? `
                <h2 style="color: #ec4899; font-size: 18px; margin: 24px 0 12px 0; display: flex; align-items: center;">
                  💗 Empathy Initiative Training
                </h2>
                ${empathyEvents.map(formatEventHtml).join('')}
              ` : ''}
              
              ${regularEvents.length > 0 ? `
                <h2 style="color: #3b82f6; font-size: 18px; margin: 24px 0 12px 0;">
                  📚 Training Opportunities
                </h2>
                ${regularEvents.map(formatEventHtml).join('')}
              ` : ''}
              
              <div style="background: #fefce8; border-left: 4px solid #eab308; padding: 16px; margin: 24px 0; border-radius: 0 8px 8px 0;">
                <p style="margin: 0; font-size: 14px; color: #854d0e;">
                  <strong>💡 Why this matters:</strong> Staying current with DODD training helps maintain compliance, improves care quality, and supports your professional development.
                </p>
              </div>
              
              <div style="text-align: center; margin-top: 24px;">
                <a href="https://dodd-compliance-compass.lovable.app/training" style="display: inline-block; background: #1e3a5f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600;">
                  View All Training →
                </a>
              </div>
            </div>
            
            <div style="background: #f9fafb; padding: 16px 24px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; font-size: 12px; color: #9ca3af;">
                Focused Driven Compliance | DODD Compliance Compass<br>
                <a href="https://dodd.ohio.gov/training" style="color: #6b7280;">View full training calendar on DODD website</a>
              </p>
            </div>
          </div>
        </body>
        </html>
      `;

      try {
        const resendApiKey = Deno.env.get("RESEND_API_KEY");
        if (!resendApiKey) {
          console.log(`RESEND_API_KEY not set, skipping email to ${email}`);
          continue;
        }

        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
            to: [email],
            subject: `📅 ${events.length} DODD Training Event${events.length > 1 ? 's' : ''} Coming Up`,
            html: emailHtml,
          }),
        });

        if (emailResponse.ok) {
          sentCount++;
          sentReminderIds.push(...events.map((e: any) => e.reminderId));
          console.log(`Sent reminder to ${email} for ${events.length} events`);
        } else {
          const errorText = await emailResponse.text();
          console.error(`Failed to send email to ${email}:`, errorText);
        }
      } catch (emailError) {
        console.error(`Error sending email to ${email}:`, emailError);
      }
    }

    // Mark reminders as sent
    if (sentReminderIds.length > 0) {
      await supabase
        .from("training_event_reminders")
        .update({ reminder_sent: true })
        .in("id", sentReminderIds);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Sent ${sentCount} reminder emails`,
        sent: sentCount,
        remindersProcessed: sentReminderIds.length,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error) {
    console.error("Error in send-training-event-reminders:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
