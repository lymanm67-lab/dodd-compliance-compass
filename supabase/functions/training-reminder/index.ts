import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TrainingExpiration {
  staffName: string;
  trainingName: string;
  expiresOn: string;
  daysUntilExpiration: number;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: staffCertifications, error: certError } = await supabase
      .from("staff_certifications")
      .select(`*, staff_members (first_name, last_name, email, user_id), certification_types (name)`);

    if (certError) {
      console.error("Error fetching certifications:", certError);
      throw certError;
    }

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const userExpirations: Record<string, { email: string; name: string; expirations: TrainingExpiration[] }> = {};

    for (const cert of staffCertifications || []) {
      const expirationDate = new Date(cert.expiration_date);
      const daysUntil = Math.ceil((expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      if (expirationDate <= thirtyDaysFromNow) {
        const userId = cert.staff_members?.user_id;
        const staffEmail = cert.staff_members?.email;
        if (!userId || !staffEmail) continue;

        if (!userExpirations[userId]) {
          userExpirations[userId] = {
            email: staffEmail,
            name: `${cert.staff_members.first_name} ${cert.staff_members.last_name}`,
            expirations: []
          };
        }

        userExpirations[userId].expirations.push({
          staffName: `${cert.staff_members.first_name} ${cert.staff_members.last_name}`,
          trainingName: cert.certification_types?.name || "Unknown Training",
          expiresOn: cert.expiration_date,
          daysUntilExpiration: daysUntil
        });
      }
    }

    const emailPromises = Object.values(userExpirations).map(async (userData) => {
      const expiredItems = userData.expirations.filter(e => e.daysUntilExpiration < 0);
      const urgentItems = userData.expirations.filter(e => e.daysUntilExpiration >= 0 && e.daysUntilExpiration <= 7);
      const soonItems = userData.expirations.filter(e => e.daysUntilExpiration > 7);

      const renderGroup = (items: TrainingExpiration[], title: string, emoji: string, bgGradient: string, borderColor: string, badgeBg: string, badgeColor: string) => {
        if (items.length === 0) return '';
        return `
          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:20px;">
            <tr><td>
              <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${bgGradient};border-left:4px solid ${borderColor};border-radius:0 12px 12px 0;margin-bottom:12px;">
                <tr><td style="padding:14px 18px;">
                  <table cellpadding="0" cellspacing="0" border="0"><tr>
                    <td style="font-size:20px;line-height:1;">${emoji}</td>
                    <td style="padding-left:10px;font-weight:700;color:${borderColor};font-size:15px;">${title} (${items.length})</td>
                  </tr></table>
                </td></tr>
              </table>
              ${items.map(e => `
                <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid #e5e7eb;border-radius:10px;margin-bottom:8px;background:#fff;">
                  <tr><td style="padding:14px 18px;">
                    <table cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
                      <td>
                        <div style="font-weight:600;color:#1f2937;font-size:14px;">${e.staffName}</div>
                        <div style="color:#6b7280;font-size:13px;margin-top:2px;">${e.trainingName}</div>
                      </td>
                      <td align="right" style="vertical-align:middle;">
                        <span style="display:inline-block;background:${badgeBg};color:${badgeColor};padding:4px 12px;border-radius:20px;font-size:12px;font-weight:700;">
                          ${e.daysUntilExpiration < 0 ? `${Math.abs(e.daysUntilExpiration)}d overdue` : `${e.daysUntilExpiration}d left`}
                        </span>
                      </td>
                    </tr></table>
                  </td></tr>
                </table>
              `).join('')}
            </td></tr>
          </table>`;
      };

      // Progress bar
      const totalItems = userData.expirations.length;
      const okItems = soonItems.length;
      const okPct = totalItems > 0 ? Math.round((okItems / totalItems) * 100) : 100;

      const emailHtml = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f0f2f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:20px;">
    <div style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.08);">
      
      <!-- Hero Header -->
      <div style="background:linear-gradient(135deg,#1a365d 0%,#1e3a5f 50%,#2563eb 100%);padding:40px 32px;text-align:center;">
        <div style="display:inline-block;width:56px;height:56px;background:rgba(255,255,255,0.15);border-radius:16px;line-height:56px;font-size:28px;margin-bottom:16px;border:2px solid rgba(255,255,255,0.2);">🎓</div>
        <h1 style="margin:0;font-size:24px;color:#fff;font-weight:800;">Training Status Report</h1>
        <p style="margin:8px 0 0;color:rgba(255,255,255,0.7);font-size:14px;">Weekly Certification Digest</p>
      </div>

      <div style="padding:28px 32px;">
        <p style="color:#4b5563;margin:0 0 20px;font-size:15px;">Hi <strong style="color:#1e3a5f;">${userData.name}</strong>, here's your training certification summary:</p>

        <!-- Progress Bar -->
        <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:28px;">
          <tr><td>
            <table cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
              <td style="font-size:13px;color:#6b7280;font-weight:600;">Compliance Status</td>
              <td align="right" style="font-size:13px;color:${okPct >= 70 ? '#10b981' : '#ef4444'};font-weight:700;">${okPct}% on track</td>
            </tr></table>
            <div style="background:#e5e7eb;border-radius:20px;height:10px;margin-top:8px;overflow:hidden;">
              <div style="background:linear-gradient(90deg,${okPct >= 70 ? '#10b981,#34d399' : '#ef4444,#f87171'});height:10px;border-radius:20px;width:${okPct}%;"></div>
            </div>
          </td></tr>
        </table>

        ${renderGroup(expiredItems, 'Expired — Immediate Action', '🔴', 'linear-gradient(135deg,#fef2f2,#fee2e2)', '#dc2626', '#fef2f2', '#dc2626')}
        ${renderGroup(urgentItems, 'Expiring This Week', '🟡', 'linear-gradient(135deg,#fff7ed,#ffedd5)', '#ea580c', '#fff7ed', '#ea580c')}
        ${renderGroup(soonItems, 'Expiring Soon', '🔵', 'linear-gradient(135deg,#eff6ff,#dbeafe)', '#3b82f6', '#eff6ff', '#3b82f6')}

        <!-- Why It Matters -->
        <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border-radius:12px;border:1px solid #bfdbfe;margin-bottom:24px;">
          <tr><td style="padding:18px 20px;">
            <table cellpadding="0" cellspacing="0" border="0"><tr>
              <td style="width:32px;height:32px;background:#3b82f6;border-radius:50%;text-align:center;line-height:32px;font-size:16px;color:#fff;">ℹ️</td>
              <td style="padding-left:12px;font-size:14px;color:#1e40af;line-height:1.5;">
                <strong>Why this matters:</strong> Expired training is a citation risk, a liability concern, and potential burnout for staff covering gaps.
              </td>
            </tr></table>
          </td></tr>
        </table>

        <!-- CTA -->
        <div style="text-align:center;">
          <a href="https://dodd-compliance-compass.lovable.app/training" 
             style="display:inline-block;background:linear-gradient(135deg,#1e56c1,#1e3a5f);color:white;padding:16px 40px;text-decoration:none;border-radius:12px;font-weight:700;font-size:15px;box-shadow:0 4px 14px rgba(30,86,193,0.4);">
            Update Training Records →
          </a>
        </div>
      </div>

      <!-- Footer -->
      <div style="background:linear-gradient(135deg,#f8fafc,#f1f5f9);padding:24px 32px;border-top:1px solid #e5e7eb;text-align:center;">
        <div style="display:inline-block;width:32px;height:32px;background:linear-gradient(135deg,#1e56c1,#1e3a5f);border-radius:8px;line-height:32px;font-size:16px;margin-bottom:10px;">⚡</div>
        <p style="margin:0;font-size:12px;color:#9ca3af;">FocusOS™ by Focused & Driven Compliance Group</p>
      </div>
    </div>
  </div>
</body>
</html>`;

      try {
        await resend.emails.send({
          from: "FocusOS™ <notifications@focusOSapp.com>",
          to: [userData.email],
          subject: `${expiredItems.length > 0 ? '🔴' : '📋'} Weekly Training Alert: ${userData.expirations.length} item(s) need attention`,
          html: emailHtml,
        });
        console.log(`Email sent to ${userData.email}`);
      } catch (emailError) {
        console.error(`Failed to send email to ${userData.email}:`, emailError);
      }
    });

    await Promise.all(emailPromises);

    return new Response(
      JSON.stringify({ success: true, message: `Sent ${Object.keys(userExpirations).length} reminder emails` }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error in training-reminder function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
