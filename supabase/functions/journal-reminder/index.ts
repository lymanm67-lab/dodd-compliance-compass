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
      from: "FocusOS™ <notifications@focusOSapp.com>",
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

    const emailHtml = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f0f2f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:20px;">
    <div style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.08);">
      
      <!-- Hero Header -->
      <div style="background:linear-gradient(135deg,#92400e 0%,#b45309 40%,#f59e0b 100%);padding:40px 32px;text-align:center;">
        <div style="display:inline-block;width:64px;height:64px;background:rgba(255,255,255,0.15);border-radius:20px;line-height:64px;font-size:32px;margin-bottom:16px;border:2px solid rgba(255,255,255,0.25);">📓</div>
        <h1 style="margin:0;font-size:24px;color:#fff;font-weight:800;">Transformation Journal</h1>
        <p style="margin:8px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">Your weekly reflection check-in</p>
      </div>
      
      <div style="padding:32px;">
        <p style="color:#4b5563;font-size:15px;margin:0 0 20px;line-height:1.6;">
          Hi <strong style="color:#92400e;">${safeName}</strong>,
        </p>
        <p style="color:#4b5563;font-size:15px;margin:0 0 28px;line-height:1.6;">
          It's ${safeDay} — time for your weekly transformation journal entry! Taking a few minutes to reflect on your barriers and actions can accelerate your leadership growth.
        </p>
        
        <!-- Bridge to Action Framework -->
        <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:linear-gradient(135deg,#fefce8,#fef9c3);border-radius:14px;border:1px solid #fde68a;margin-bottom:28px;overflow:hidden;">
          <tr>
            <td style="width:6px;background:linear-gradient(180deg,#f59e0b,#ea580c);"></td>
            <td style="padding:20px;">
              <table cellpadding="0" cellspacing="0" border="0"><tr>
                <td style="width:40px;height:40px;background:linear-gradient(135deg,#f59e0b,#ea580c);border-radius:50%;text-align:center;line-height:40px;font-size:20px;">🌉</td>
                <td style="padding-left:14px;">
                  <div style="font-weight:700;color:#92400e;font-size:15px;margin-bottom:4px;">Bridge to Action™ Framework</div>
                  <div style="color:#a16207;font-size:14px;line-height:1.5;">
                    Transform your <span style="background:#fef2f2;color:#dc2626;padding:2px 8px;border-radius:4px;font-weight:700;">I CAN'T™</span> barriers into <span style="background:#f0fdf4;color:#16a34a;padding:2px 8px;border-radius:4px;font-weight:700;">I WILL™</span> actions!
                  </div>
                </td>
              </tr></table>
            </td>
          </tr>
        </table>

        <!-- Reflection Questions -->
        <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:28px;">
          <tr><td style="padding-bottom:14px;">
            <table cellpadding="0" cellspacing="0" border="0"><tr>
              <td style="width:40px;height:40px;background:linear-gradient(135deg,#7c3aed,#6d28d9);border-radius:12px;text-align:center;line-height:40px;font-size:20px;">🤔</td>
              <td style="padding-left:12px;font-size:17px;font-weight:700;color:#1f2937;">This Week's Reflection</td>
            </tr></table>
          </td></tr>
          <tr><td>
            <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
              <tr>
                <td style="padding:16px 20px;border-bottom:1px solid #f3f4f6;">
                  <table cellpadding="0" cellspacing="0" border="0"><tr>
                    <td style="width:28px;height:28px;background:#fef2f2;border-radius:50%;text-align:center;line-height:28px;font-size:14px;">🔴</td>
                    <td style="padding-left:12px;">
                      <div style="font-weight:600;color:#1f2937;font-size:14px;">Barrier</div>
                      <div style="color:#6b7280;font-size:13px;margin-top:2px;">What held you back this week?</div>
                    </td>
                  </tr></table>
                </td>
              </tr>
              <tr>
                <td style="padding:16px 20px;border-bottom:1px solid #f3f4f6;">
                  <table cellpadding="0" cellspacing="0" border="0"><tr>
                    <td style="width:28px;height:28px;background:#f0fdf4;border-radius:50%;text-align:center;line-height:28px;font-size:14px;">🟢</td>
                    <td style="padding-left:12px;">
                      <div style="font-weight:600;color:#1f2937;font-size:14px;">Action</div>
                      <div style="color:#6b7280;font-size:13px;margin-top:2px;">What step did you take to overcome it?</div>
                    </td>
                  </tr></table>
                </td>
              </tr>
              <tr>
                <td style="padding:16px 20px;">
                  <table cellpadding="0" cellspacing="0" border="0"><tr>
                    <td style="width:28px;height:28px;background:#eff6ff;border-radius:50%;text-align:center;line-height:28px;font-size:14px;">💎</td>
                    <td style="padding-left:12px;">
                      <div style="font-weight:600;color:#1f2937;font-size:14px;">Reflection</div>
                      <div style="color:#6b7280;font-size:13px;margin-top:2px;">What did you learn from this experience?</div>
                    </td>
                  </tr></table>
                </td>
              </tr>
            </table>
          </td></tr>
        </table>

        <!-- CTA -->
        <div style="text-align:center;margin-bottom:28px;">
          <a href="https://dodd-compliance-compass.lovable.app/leader-clarity" 
             style="display:inline-block;background:linear-gradient(135deg,#f59e0b,#ea580c);color:white;padding:16px 40px;text-decoration:none;border-radius:12px;font-weight:700;font-size:15px;box-shadow:0 4px 14px rgba(245,158,11,0.4);">
            Open My Journal →
          </a>
          <p style="margin:12px 0 0;font-size:12px;color:#9ca3af;">Takes just 5 minutes to reflect & grow</p>
        </div>

        <!-- ICANT → IWILL Framework -->
        <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:linear-gradient(135deg,#f8fafc,#f1f5f9);border-radius:12px;border:1px solid #e2e8f0;">
          <tr><td style="padding:18px 20px;text-align:center;">
            <div style="font-size:13px;color:#64748b;line-height:1.6;">
              <strong style="color:#dc2626;">I CAN'T™</strong> → <strong style="color:#f59e0b;">Bridge to Action™</strong> → <strong style="color:#16a34a;">I WILL™</strong>
            </div>
            <div style="font-size:11px;color:#94a3b8;margin-top:6px;">
              <em>Inaction, Cost, Authority, Need, Trust</em> → <em>Intention, Worthiness, Integrity, Learning, Leverage</em>
            </div>
          </td></tr>
        </table>
      </div>

      <!-- Footer -->
      <div style="background:linear-gradient(135deg,#f8fafc,#f1f5f9);padding:24px 32px;border-top:1px solid #e5e7eb;text-align:center;">
        <div style="display:inline-block;width:32px;height:32px;background:linear-gradient(135deg,#1e56c1,#1e3a5f);border-radius:8px;line-height:32px;font-size:16px;margin-bottom:10px;">⚡</div>
        <p style="margin:0;font-size:12px;color:#9ca3af;">FocusOS™ by Focused & Driven Compliance Group</p>
        <p style="margin:6px 0 0;font-size:11px;color:#cbd5e1;">You're receiving this because you enabled weekly journal reminders.</p>
      </div>
    </div>
  </div>
</body>
</html>`;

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
