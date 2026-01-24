import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface StaffCertification {
  id: string;
  expiration_date: string;
  staff_members: {
    first_name: string;
    last_name: string;
  };
  certification_types: {
    name: string;
  };
}

interface TrainingEvent {
  id: string;
  title: string;
  event_date: string;
  event_time: string | null;
  location: string | null;
  is_empathy_training: boolean;
  registration_url: string | null;
}

interface ComplianceEvent {
  id: string;
  title: string;
  event_date: string;
  event_type: string;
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

    const now = new Date();
    const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const twoWeeksFromNow = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    console.log("Processing weekly compliance digest emails");

    // Get all users with staff members (these are the agency admins/managers)
    const { data: staffOwners, error: staffError } = await supabase
      .from("staff_members")
      .select("user_id")
      .order("user_id");

    if (staffError) {
      throw new Error(`Failed to fetch staff owners: ${staffError.message}`);
    }

    // Get unique user IDs
    const uniqueUserIds = [...new Set(staffOwners?.map(s => s.user_id) || [])];
    console.log(`Found ${uniqueUserIds.length} unique users to process`);

    let sentCount = 0;

    for (const userId of uniqueUserIds) {
      // Get user email
      const { data: authUser } = await supabase.auth.admin.getUserById(userId);
      if (!authUser?.user?.email) continue;

      const userEmail = authUser.user.email;
      const userName = authUser.user.user_metadata?.first_name || userEmail.split('@')[0];

      // Fetch expiring certifications (within 30 days)
      const { data: expiringCerts, error: certError } = await supabase
        .from("staff_certifications")
        .select(`
          id,
          expiration_date,
          staff_members!inner (
            first_name,
            last_name,
            user_id
          ),
          certification_types (
            name
          )
        `)
        .eq("staff_members.user_id", userId)
        .gte("expiration_date", now.toISOString().split('T')[0])
        .lte("expiration_date", thirtyDaysFromNow.toISOString().split('T')[0])
        .order("expiration_date", { ascending: true });

      // Fetch upcoming compliance events
      const { data: complianceEvents, error: eventError } = await supabase
        .from("compliance_events")
        .select("*")
        .eq("user_id", userId)
        .gte("event_date", now.toISOString().split('T')[0])
        .lte("event_date", twoWeeksFromNow.toISOString().split('T')[0])
        .order("event_date", { ascending: true });

      // Fetch upcoming DODD training events (public data, with user's reminders)
      const { data: trainingReminders } = await supabase
        .from("training_event_reminders")
        .select("training_event_id")
        .eq("user_id", userId);

      const reminderEventIds = trainingReminders?.map(r => r.training_event_id) || [];

      const { data: trainingEvents, error: trainingError } = await supabase
        .from("dodd_training_events")
        .select("*")
        .gte("event_date", now.toISOString().split('T')[0])
        .lte("event_date", twoWeeksFromNow.toISOString().split('T')[0])
        .order("event_date", { ascending: true })
        .limit(10);

      // Process certification data
      const certs = (expiringCerts || []).map((cert: any) => ({
        ...cert,
        daysUntil: Math.ceil(
          (new Date(cert.expiration_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        ),
      }));

      const urgentCerts = certs.filter((c: any) => c.daysUntil <= 7);
      const soonCerts = certs.filter((c: any) => c.daysUntil > 7 && c.daysUntil <= 14);
      const upcomingCerts = certs.filter((c: any) => c.daysUntil > 14);

      // Process training events
      const trainings = (trainingEvents || []).map((event: any) => ({
        ...event,
        daysUntil: Math.ceil(
          (new Date(event.event_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        ),
        isSubscribed: reminderEventIds.includes(event.id),
      }));

      // Only send if there's content
      const hasContent =
        certs.length > 0 ||
        (complianceEvents && complianceEvents.length > 0) ||
        trainings.length > 0;

      if (!hasContent) {
        console.log(`No digest content for ${userEmail}, skipping`);
        continue;
      }

      // Generate email HTML
      const generateCertSection = () => {
        if (certs.length === 0) return '';

        const certRows = (certList: any[], urgencyLabel: string, bgColor: string, borderColor: string) => {
          if (certList.length === 0) return '';
          return `
            <div style="margin-bottom: 16px;">
              <div style="background: ${bgColor}; border-left: 4px solid ${borderColor}; padding: 12px; border-radius: 0 8px 8px 0; margin-bottom: 8px;">
                <strong style="color: ${borderColor};">${urgencyLabel} (${certList.length})</strong>
              </div>
              ${certList.map((cert: any) => `
                <div style="padding: 10px 12px; border: 1px solid #e5e7eb; border-radius: 6px; margin-bottom: 6px; display: flex; justify-content: space-between;">
                  <span><strong>${cert.staff_members.first_name} ${cert.staff_members.last_name}</strong> - ${cert.certification_types?.name || 'Certification'}</span>
                  <span style="color: ${cert.daysUntil <= 7 ? '#dc2626' : '#6b7280'};">${cert.daysUntil} days</span>
                </div>
              `).join('')}
            </div>
          `;
        };

        return `
          <div style="margin-bottom: 32px;">
            <h2 style="color: #1e3a5f; font-size: 18px; margin-bottom: 16px; display: flex; align-items: center;">
              🎓 Expiring Certifications
            </h2>
            ${certRows(urgentCerts, '⚠️ Expires within 7 days', '#fef2f2', '#dc2626')}
            ${certRows(soonCerts, '📅 Expires in 8-14 days', '#fff7ed', '#ea580c')}
            ${certRows(upcomingCerts, '📋 Expires in 15-30 days', '#f0f9ff', '#3b82f6')}
          </div>
        `;
      };

      const generateEventsSection = () => {
        if (!complianceEvents || complianceEvents.length === 0) return '';

        return `
          <div style="margin-bottom: 32px;">
            <h2 style="color: #1e3a5f; font-size: 18px; margin-bottom: 16px;">📋 Upcoming Compliance Deadlines</h2>
            ${complianceEvents.map((event: ComplianceEvent) => {
              const eventDate = new Date(event.event_date);
              const daysUntil = Math.ceil((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              return `
                <div style="padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 8px;">
                  <div style="font-weight: 600; color: #1f2937;">${event.title}</div>
                  <div style="color: #6b7280; font-size: 14px; margin-top: 4px;">
                    ${eventDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    <span style="margin-left: 8px; color: ${daysUntil <= 3 ? '#dc2626' : '#10b981'};">
                      (${daysUntil === 0 ? 'Today!' : daysUntil === 1 ? 'Tomorrow' : `${daysUntil} days`})
                    </span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      };

      const generateTrainingSection = () => {
        if (trainings.length === 0) return '';

        const empathyTrainings = trainings.filter((t: any) => t.is_empathy_training);
        const regularTrainings = trainings.filter((t: any) => !t.is_empathy_training);

        return `
          <div style="margin-bottom: 32px;">
            <h2 style="color: #1e3a5f; font-size: 18px; margin-bottom: 16px;">📚 DODD Training Opportunities</h2>
            ${empathyTrainings.length > 0 ? `
              <div style="margin-bottom: 16px;">
                <div style="background: #fdf2f8; border-left: 4px solid #ec4899; padding: 8px 12px; border-radius: 0 8px 8px 0; margin-bottom: 8px;">
                  <strong style="color: #ec4899;">💗 Empathy Initiative</strong>
                </div>
                ${empathyTrainings.map((t: any) => `
                  <div style="padding: 10px 12px; border: 1px solid #fce7f3; border-radius: 6px; margin-bottom: 6px; background: #fdf2f8;">
                    <div style="font-weight: 600;">${t.title}</div>
                    <div style="font-size: 14px; color: #6b7280; margin-top: 4px;">
                      ${new Date(t.event_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      ${t.event_time ? ` at ${t.event_time}` : ''}
                    </div>
                    ${t.registration_url ? `<a href="${t.registration_url}" style="font-size: 13px; color: #ec4899;">Register →</a>` : ''}
                  </div>
                `).join('')}
              </div>
            ` : ''}
            ${regularTrainings.slice(0, 5).map((t: any) => `
              <div style="padding: 10px 12px; border: 1px solid #e5e7eb; border-radius: 6px; margin-bottom: 6px;">
                <div style="font-weight: 600;">${t.title}</div>
                <div style="font-size: 14px; color: #6b7280; margin-top: 4px;">
                  ${new Date(t.event_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  ${t.event_time ? ` at ${t.event_time}` : ''}
                </div>
                ${t.registration_url ? `<a href="${t.registration_url}" style="font-size: 13px; color: #3b82f6;">Register →</a>` : ''}
              </div>
            `).join('')}
          </div>
        `;
      };

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; background: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <!-- Header -->
              <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2d5a8c 100%); color: white; padding: 24px; text-align: center;">
                <h1 style="margin: 0; font-size: 24px;">📊 Weekly Compliance Digest</h1>
                <p style="margin: 8px 0 0 0; color: #fcd34d; font-size: 14px;">
                  Week of ${now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>

              <!-- Content -->
              <div style="padding: 24px;">
                <p style="color: #4b5563; margin: 0 0 24px 0;">
                  Hello ${userName}, here's your weekly compliance summary:
                </p>

                <!-- Summary Stats -->
                <div style="display: flex; gap: 12px; margin-bottom: 24px; text-align: center;">
                  <div style="flex: 1; background: ${urgentCerts.length > 0 ? '#fef2f2' : '#f0fdf4'}; padding: 16px; border-radius: 8px;">
                    <div style="font-size: 28px; font-weight: bold; color: ${urgentCerts.length > 0 ? '#dc2626' : '#10b981'};">
                      ${certs.length}
                    </div>
                    <div style="font-size: 12px; color: #6b7280;">Expiring Certs</div>
                  </div>
                  <div style="flex: 1; background: #f0f9ff; padding: 16px; border-radius: 8px;">
                    <div style="font-size: 28px; font-weight: bold; color: #3b82f6;">
                      ${complianceEvents?.length || 0}
                    </div>
                    <div style="font-size: 12px; color: #6b7280;">Deadlines</div>
                  </div>
                  <div style="flex: 1; background: #fdf2f8; padding: 16px; border-radius: 8px;">
                    <div style="font-size: 28px; font-weight: bold; color: #ec4899;">
                      ${trainings.length}
                    </div>
                    <div style="font-size: 12px; color: #6b7280;">Trainings</div>
                  </div>
                </div>

                ${generateCertSection()}
                ${generateEventsSection()}
                ${generateTrainingSection()}

                <!-- CTA Button -->
                <div style="text-align: center; margin-top: 24px;">
                  <a href="https://dodd-compliance-compass.lovable.app/dashboard" 
                     style="display: inline-block; background: #1e3a5f; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600;">
                    View Dashboard →
                  </a>
                </div>
              </div>

              <!-- Footer -->
              <div style="background: #f9fafb; padding: 16px 24px; text-align: center; border-top: 1px solid #e5e7eb;">
                <p style="margin: 0; font-size: 12px; color: #9ca3af;">
                  Focused Driven Compliance | DODD Compliance Compass<br>
                  <a href="https://dodd-compliance-compass.lovable.app/settings" style="color: #6b7280;">Manage notification preferences</a>
                </p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      // Send email
      if (resendApiKey) {
        try {
          const emailResponse = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${resendApiKey}`,
            },
            body: JSON.stringify({
              from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
              to: [userEmail],
              subject: `📊 Weekly Compliance Digest: ${certs.length} Expiring Certs, ${complianceEvents?.length || 0} Deadlines`,
              html: emailHtml,
            }),
          });

          if (emailResponse.ok) {
            sentCount++;
            console.log(`Weekly digest sent to ${userEmail}`);
          } else {
            const errorText = await emailResponse.text();
            console.error(`Failed to send digest to ${userEmail}:`, errorText);
          }
        } catch (emailError) {
          console.error(`Error sending digest to ${userEmail}:`, emailError);
        }
      } else {
        console.log(`RESEND_API_KEY not set, would send to ${userEmail}`);
      }
    }

    console.log(`Sent ${sentCount} weekly compliance digest emails`);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Weekly compliance digest sent successfully`,
        emailsSent: sentCount,
        usersProcessed: uniqueUserIds.length,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in weekly-compliance-digest:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
