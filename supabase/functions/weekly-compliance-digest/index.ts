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

    const { data: staffOwners, error: staffError } = await supabase
      .from("staff_members")
      .select("user_id")
      .order("user_id");

    if (staffError) {
      throw new Error(`Failed to fetch staff owners: ${staffError.message}`);
    }

    const uniqueUserIds = [...new Set(staffOwners?.map(s => s.user_id) || [])];
    console.log(`Found ${uniqueUserIds.length} unique users to process`);

    let sentCount = 0;

    for (const userId of uniqueUserIds) {
      const { data: authUser } = await supabase.auth.admin.getUserById(userId);
      if (!authUser?.user?.email) continue;

      const userEmail = authUser.user.email;
      const userName = authUser.user.user_metadata?.first_name || userEmail.split('@')[0];

      const { data: expiringCerts } = await supabase
        .from("staff_certifications")
        .select(`id, expiration_date, staff_members!inner (first_name, last_name, user_id), certification_types (name)`)
        .eq("staff_members.user_id", userId)
        .gte("expiration_date", now.toISOString().split('T')[0])
        .lte("expiration_date", thirtyDaysFromNow.toISOString().split('T')[0])
        .order("expiration_date", { ascending: true });

      const { data: complianceEvents } = await supabase
        .from("compliance_events")
        .select("*")
        .eq("user_id", userId)
        .gte("event_date", now.toISOString().split('T')[0])
        .lte("event_date", twoWeeksFromNow.toISOString().split('T')[0])
        .order("event_date", { ascending: true });

      const { data: trainingReminders } = await supabase
        .from("training_event_reminders")
        .select("training_event_id")
        .eq("user_id", userId);

      const reminderEventIds = trainingReminders?.map(r => r.training_event_id) || [];

      const { data: trainingEvents } = await supabase
        .from("dodd_training_events")
        .select("*")
        .gte("event_date", now.toISOString().split('T')[0])
        .lte("event_date", twoWeeksFromNow.toISOString().split('T')[0])
        .order("event_date", { ascending: true })
        .limit(10);

      const certs = (expiringCerts || []).map((cert: any) => ({
        ...cert,
        daysUntil: Math.ceil((new Date(cert.expiration_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
      }));

      const urgentCerts = certs.filter((c: any) => c.daysUntil <= 7);
      const soonCerts = certs.filter((c: any) => c.daysUntil > 7 && c.daysUntil <= 14);
      const upcomingCerts = certs.filter((c: any) => c.daysUntil > 14);

      const trainings = (trainingEvents || []).map((event: any) => ({
        ...event,
        daysUntil: Math.ceil((new Date(event.event_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
        isSubscribed: reminderEventIds.includes(event.id),
      }));

      const hasContent = certs.length > 0 || (complianceEvents && complianceEvents.length > 0) || trainings.length > 0;
      if (!hasContent) continue;

      // Compliance health score
      const totalCerts = certs.length;
      const healthScore = totalCerts > 0 ? Math.max(0, Math.round(100 - (urgentCerts.length * 25) - (soonCerts.length * 10))) : 100;
      const healthColor = healthScore >= 80 ? '#10b981' : healthScore >= 50 ? '#f59e0b' : '#ef4444';
      const healthLabel = healthScore >= 80 ? 'Healthy' : healthScore >= 50 ? 'Needs Attention' : 'At Risk';

      const generateCertSection = () => {
        if (certs.length === 0) return '';
        const certRows = (certList: any[], urgencyLabel: string, emoji: string, bgColor: string, borderColor: string, iconBg: string) => {
          if (certList.length === 0) return '';
          return `
            <div style="margin-bottom:20px;">
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-left:4px solid ${borderColor};background:${bgColor};border-radius:0 12px 12px 0;margin-bottom:12px;">
                <tr>
                  <td style="padding:14px 18px;">
                    <table cellpadding="0" cellspacing="0" border="0"><tr>
                      <td style="width:36px;height:36px;background:${iconBg};border-radius:50%;text-align:center;line-height:36px;font-size:18px;">${emoji}</td>
                      <td style="padding-left:12px;font-weight:700;color:${borderColor};font-size:15px;">${urgencyLabel} (${certList.length})</td>
                    </tr></table>
                  </td>
                </tr>
              </table>
              ${certList.map((cert: any) => `
                <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid #e5e7eb;border-radius:10px;margin-bottom:8px;background:#fff;">
                  <tr>
                    <td style="padding:14px 18px;">
                      <table cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
                        <td>
                          <div style="font-weight:600;color:#1f2937;font-size:14px;">${cert.staff_members.first_name} ${cert.staff_members.last_name}</div>
                          <div style="color:#6b7280;font-size:13px;margin-top:2px;">${cert.certification_types?.name || 'Certification'}</div>
                        </td>
                        <td align="right" style="vertical-align:middle;">
                          <span style="display:inline-block;background:${cert.daysUntil <= 7 ? '#fef2f2' : '#f0f9ff'};color:${cert.daysUntil <= 7 ? '#dc2626' : '#3b82f6'};padding:4px 12px;border-radius:20px;font-size:13px;font-weight:600;">${cert.daysUntil}d</span>
                        </td>
                      </tr></table>
                    </td>
                  </tr>
                </table>
              `).join('')}
            </div>`;
        };
        return `
          <div style="margin-bottom:32px;">
            <table cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
              <td style="padding-bottom:16px;">
                <table cellpadding="0" cellspacing="0" border="0"><tr>
                  <td style="width:44px;height:44px;background:linear-gradient(135deg,#6366f1,#8b5cf6);border-radius:12px;text-align:center;line-height:44px;font-size:22px;">🎓</td>
                  <td style="padding-left:14px;font-size:18px;font-weight:700;color:#1e3a5f;">Expiring Certifications</td>
                </tr></table>
              </td>
            </tr></table>
            ${certRows(urgentCerts, 'Expires within 7 days', '🔴', '#fef2f2', '#dc2626', '#fee2e2')}
            ${certRows(soonCerts, 'Expires in 8-14 days', '🟡', '#fff7ed', '#ea580c', '#ffedd5')}
            ${certRows(upcomingCerts, 'Expires in 15-30 days', '🔵', '#eff6ff', '#3b82f6', '#dbeafe')}
          </div>`;
      };

      const generateEventsSection = () => {
        if (!complianceEvents || complianceEvents.length === 0) return '';
        return `
          <div style="margin-bottom:32px;">
            <table cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
              <td style="padding-bottom:16px;">
                <table cellpadding="0" cellspacing="0" border="0"><tr>
                  <td style="width:44px;height:44px;background:linear-gradient(135deg,#f59e0b,#ef4444);border-radius:12px;text-align:center;line-height:44px;font-size:22px;">📋</td>
                  <td style="padding-left:14px;font-size:18px;font-weight:700;color:#1e3a5f;">Upcoming Compliance Deadlines</td>
                </tr></table>
              </td>
            </tr></table>
            ${complianceEvents.map((event: ComplianceEvent) => {
              const eventDate = new Date(event.event_date);
              const daysUntil = Math.ceil((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              const urgencyColor = daysUntil <= 3 ? '#ef4444' : daysUntil <= 7 ? '#f59e0b' : '#10b981';
              return `
                <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid #e5e7eb;border-radius:12px;margin-bottom:10px;background:#fff;overflow:hidden;">
                  <tr>
                    <td style="width:6px;background:${urgencyColor};"></td>
                    <td style="padding:16px 18px;">
                      <div style="font-weight:600;color:#1f2937;font-size:15px;">${event.title}</div>
                      <table cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;"><tr>
                        <td style="padding-right:16px;">
                          <span style="color:#6b7280;font-size:13px;">📅 ${eventDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                        </td>
                        <td>
                          <span style="display:inline-block;background:${daysUntil <= 3 ? '#fef2f2' : '#f0fdf4'};color:${urgencyColor};padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;">
                            ${daysUntil === 0 ? '⚡ Today!' : daysUntil === 1 ? '⏰ Tomorrow' : `${daysUntil} days left`}
                          </span>
                        </td>
                      </tr></table>
                    </td>
                  </tr>
                </table>`;
            }).join('')}
          </div>`;
      };

      const generateTrainingSection = () => {
        if (trainings.length === 0) return '';
        const empathyTrainings = trainings.filter((t: any) => t.is_empathy_training);
        const regularTrainings = trainings.filter((t: any) => !t.is_empathy_training);
        return `
          <div style="margin-bottom:32px;">
            <table cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
              <td style="padding-bottom:16px;">
                <table cellpadding="0" cellspacing="0" border="0"><tr>
                  <td style="width:44px;height:44px;background:linear-gradient(135deg,#10b981,#059669);border-radius:12px;text-align:center;line-height:44px;font-size:22px;">📚</td>
                  <td style="padding-left:14px;font-size:18px;font-weight:700;color:#1e3a5f;">DODD Training Opportunities</td>
                </tr></table>
              </td>
            </tr></table>
            ${empathyTrainings.length > 0 ? `
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:linear-gradient(135deg,#fdf2f8,#fce7f3);border-radius:12px;margin-bottom:16px;border:1px solid #fbcfe8;">
                <tr><td style="padding:16px 18px;">
                  <table cellpadding="0" cellspacing="0" border="0"><tr>
                    <td style="width:32px;height:32px;background:#ec4899;border-radius:50%;text-align:center;line-height:32px;font-size:16px;">💗</td>
                    <td style="padding-left:10px;font-weight:700;color:#be185d;font-size:14px;">Empathy Initiative</td>
                  </tr></table>
                  ${empathyTrainings.map((t: any) => `
                    <div style="margin-top:12px;padding:12px;background:rgba(255,255,255,0.7);border-radius:8px;">
                      <div style="font-weight:600;color:#1f2937;">${t.title}</div>
                      <div style="font-size:13px;color:#6b7280;margin-top:4px;">
                        📅 ${new Date(t.event_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}${t.event_time ? ` · 🕐 ${t.event_time}` : ''}
                      </div>
                      ${t.registration_url ? `<a href="${t.registration_url}" style="display:inline-block;margin-top:8px;background:#ec4899;color:#fff;padding:6px 16px;border-radius:6px;text-decoration:none;font-size:13px;font-weight:600;">Register →</a>` : ''}
                    </div>
                  `).join('')}
                </td></tr>
              </table>
            ` : ''}
            ${regularTrainings.slice(0, 5).map((t: any) => `
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid #e5e7eb;border-radius:10px;margin-bottom:8px;background:#fff;">
                <tr><td style="padding:14px 18px;">
                  <div style="font-weight:600;color:#1f2937;">${t.title}</div>
                  <div style="font-size:13px;color:#6b7280;margin-top:4px;">
                    📅 ${new Date(t.event_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}${t.event_time ? ` · 🕐 ${t.event_time}` : ''}
                  </div>
                  ${t.registration_url ? `<a href="${t.registration_url}" style="display:inline-block;margin-top:8px;color:#1e56c1;font-size:13px;font-weight:600;text-decoration:none;">Register →</a>` : ''}
                </td></tr>
              </table>
            `).join('')}
          </div>`;
      };

      const emailHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#f0f2f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:20px;">
    <!-- Preheader -->
    <div style="display:none;max-height:0;overflow:hidden;font-size:1px;color:#f0f2f5;">
      ${urgentCerts.length > 0 ? `⚠️ ${urgentCerts.length} cert(s) expiring this week!` : '✅ Your weekly compliance overview is ready.'}
    </div>
    <div style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.08);">
      
      <!-- Hero Header -->
      <div style="background:linear-gradient(135deg,#0f172a 0%,#1e3a5f 50%,#1e56c1 100%);padding:40px 32px 32px;text-align:center;">
        <!-- Logo Mark -->
        <div style="display:inline-block;width:56px;height:56px;background:rgba(255,255,255,0.15);border-radius:16px;line-height:56px;font-size:28px;margin-bottom:16px;border:2px solid rgba(255,255,255,0.2);">⚡</div>
        <h1 style="margin:0;font-size:26px;color:#fff;font-weight:800;letter-spacing:-0.5px;">Weekly Compliance Digest</h1>
        <p style="margin:8px 0 0;color:rgba(255,255,255,0.7);font-size:14px;">
          Week of ${now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
        <!-- Health Score Badge -->
        <div style="margin-top:24px;display:inline-block;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);border-radius:50px;padding:6px 20px 6px 6px;">
          <table cellpadding="0" cellspacing="0" border="0" style="display:inline-table;"><tr>
            <td style="width:32px;height:32px;background:${healthColor};border-radius:50%;text-align:center;line-height:32px;color:#fff;font-size:14px;font-weight:800;">${healthScore}</td>
            <td style="padding-left:10px;color:rgba(255,255,255,0.9);font-size:13px;font-weight:600;">${healthLabel}</td>
          </tr></table>
        </div>
      </div>

      <!-- Greeting -->
      <div style="padding:28px 32px 0;">
        <p style="color:#4b5563;margin:0 0 24px;font-size:15px;line-height:1.6;">
          Good morning, <strong style="color:#1e3a5f;">${userName}</strong>! Here's your compliance snapshot for this week:
        </p>
      </div>

      <!-- Stats Row -->
      <div style="padding:0 32px;">
        <table cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
          <td width="33%" style="padding:0 6px 0 0;">
            <div style="background:${urgentCerts.length > 0 ? 'linear-gradient(135deg,#fef2f2,#fee2e2)' : 'linear-gradient(135deg,#f0fdf4,#dcfce7)'};padding:20px 16px;border-radius:14px;text-align:center;border:1px solid ${urgentCerts.length > 0 ? '#fecaca' : '#bbf7d0'};">
              <div style="font-size:32px;font-weight:800;color:${urgentCerts.length > 0 ? '#dc2626' : '#10b981'};line-height:1;">${certs.length}</div>
              <div style="font-size:11px;color:#6b7280;margin-top:6px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Expiring</div>
            </div>
          </td>
          <td width="33%" style="padding:0 3px;">
            <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);padding:20px 16px;border-radius:14px;text-align:center;border:1px solid #bfdbfe;">
              <div style="font-size:32px;font-weight:800;color:#2563eb;line-height:1;">${complianceEvents?.length || 0}</div>
              <div style="font-size:11px;color:#6b7280;margin-top:6px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Deadlines</div>
            </div>
          </td>
          <td width="33%" style="padding:0 0 0 6px;">
            <div style="background:linear-gradient(135deg,#fdf2f8,#fce7f3);padding:20px 16px;border-radius:14px;text-align:center;border:1px solid #fbcfe8;">
              <div style="font-size:32px;font-weight:800;color:#db2777;line-height:1;">${trainings.length}</div>
              <div style="font-size:11px;color:#6b7280;margin-top:6px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Trainings</div>
            </div>
          </td>
        </tr></table>
      </div>

      <!-- Divider -->
      <div style="padding:28px 32px 0;">
        <div style="height:1px;background:linear-gradient(to right,transparent,#e5e7eb,transparent);"></div>
      </div>

      <!-- Content Sections -->
      <div style="padding:28px 32px;">
        ${generateCertSection()}
        ${generateEventsSection()}
        ${generateTrainingSection()}
      </div>

      <!-- CTA -->
      <div style="padding:0 32px 32px;text-align:center;">
        <a href="https://dodd-compliance-compass.lovable.app/dashboard" 
           style="display:inline-block;background:linear-gradient(135deg,#1e56c1,#1e3a5f);color:white;padding:16px 40px;text-decoration:none;border-radius:12px;font-weight:700;font-size:15px;box-shadow:0 4px 14px rgba(30,86,193,0.4);">
          Open Dashboard →
        </a>
        <p style="margin:12px 0 0;font-size:12px;color:#9ca3af;">View full details and take action</p>
      </div>

      <!-- Tip of the Week -->
      <div style="padding:0 32px 28px;">
        <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:linear-gradient(135deg,#fefce8,#fef9c3);border-radius:12px;border:1px solid #fde68a;">
          <tr><td style="padding:18px 20px;">
            <table cellpadding="0" cellspacing="0" border="0"><tr>
              <td style="width:32px;height:32px;background:#fbbf24;border-radius:50%;text-align:center;line-height:32px;font-size:16px;">💡</td>
              <td style="padding-left:12px;font-size:14px;color:#92400e;line-height:1.5;">
                <strong>Pro tip:</strong> Renew certifications 30 days before expiry to avoid compliance gaps and keep your agency audit-ready.
              </td>
            </tr></table>
          </td></tr>
        </table>
      </div>

      <!-- Footer -->
      <div style="background:linear-gradient(135deg,#f8fafc,#f1f5f9);padding:24px 32px;border-top:1px solid #e5e7eb;">
        <table cellpadding="0" cellspacing="0" border="0" width="100%">
          <tr><td style="text-align:center;">
            <div style="display:inline-block;width:36px;height:36px;background:linear-gradient(135deg,#1e56c1,#1e3a5f);border-radius:10px;line-height:36px;font-size:18px;margin-bottom:12px;">⚡</div>
            <p style="margin:0;font-size:13px;color:#6b7280;font-weight:600;">FocusOS™ by Focused & Driven Compliance Group</p>
            <p style="margin:8px 0 0;font-size:12px;color:#9ca3af;">
              <a href="https://dodd-compliance-compass.lovable.app/settings" style="color:#6b7280;text-decoration:underline;">Manage preferences</a>
              &nbsp;·&nbsp;
              <a href="https://focusosapp.com" style="color:#6b7280;text-decoration:underline;">focusosapp.com</a>
            </p>
          </td></tr>
        </table>
      </div>
    </div>
  </div>
</body>
</html>`;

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
              from: "FocusOS™ <notifications@focusOSapp.com>",
              to: [userEmail],
              subject: `${urgentCerts.length > 0 ? '⚠️' : '📊'} Weekly Compliance Digest: ${certs.length} Expiring Certs, ${complianceEvents?.length || 0} Deadlines`,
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
      JSON.stringify({ success: true, message: `Weekly compliance digest sent successfully`, emailsSent: sentCount, usersProcessed: uniqueUserIds.length }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in weekly-compliance-digest:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
