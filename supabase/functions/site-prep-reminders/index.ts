import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

async function sendEmail(to: string, subject: string, html: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Focused Driven Compliance <onboarding@resend.dev>",
      to: [to],
      subject,
      html,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Resend error: ${error}`);
  }

  return response.json();
}

function escapeHtml(unsafe: string | undefined | null): string {
  if (!unsafe) return "";
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SitePrepProgress {
  id: string;
  user_id: string;
  item_id: string;
  status: string;
  due_date: string | null;
  assigned_to: string | null;
  notes: string | null;
}

const sitePrepItemNames: Record<string, string> = {
  sp1: "Policy manual is current and accessible",
  sp2: "Org chart matches current roles",
  sp3: "Emergency procedures posted",
  sp4: "Job descriptions on file for all positions",
  sp5: "All staff CPR certifications current",
  sp6: "Background checks complete and filed",
  sp7: "MUI reports submitted on time",
  sp8: "Rights restrictions properly documented",
  sp9: "Annual performance reviews completed",
  sp10: "DSP supervision logs current",
  sp11: "Training tracking system up to date",
  sp12: "Succession plan documented",
  sp13: "Leadership training completed",
  sp14: "ISP outcomes being tracked",
  sp15: "Quality improvement actions documented",
  sp16: "Individual satisfaction surveys conducted",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const threeDaysFromNow = new Date(now);
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
    const sevenDaysFromNow = new Date(now);
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    console.log("Checking for site prep items due soon...");

    // Fetch items with due dates that are upcoming or overdue
    const { data: items, error: fetchError } = await supabase
      .from("site_prep_progress")
      .select("*")
      .not("due_date", "is", null)
      .neq("status", "done")
      .lte("due_date", sevenDaysFromNow.toISOString().split("T")[0]);

    if (fetchError) {
      console.error("Error fetching site prep progress:", fetchError);
      throw fetchError;
    }

    console.log(`Found ${items?.length || 0} items with upcoming due dates`);

    if (!items || items.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No reminders to send" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Group items by user
    const userItems = new Map<string, SitePrepProgress[]>();
    for (const item of items as SitePrepProgress[]) {
      const existing = userItems.get(item.user_id) || [];
      existing.push(item);
      userItems.set(item.user_id, existing);
    }

    const emailsSent: string[] = [];

    for (const [userId, userPrepItems] of userItems) {
      // Get user email
      const { data: userData, error: userError } = await supabase.auth.admin.getUserById(userId);

      if (userError || !userData?.user?.email) {
        console.log(`Could not get email for user ${userId}`);
        continue;
      }

      const userEmail = userData.user.email;
      const userName = escapeHtml(userData.user.user_metadata?.name || "Compliance Leader");

      // Categorize items
      const overdue: SitePrepProgress[] = [];
      const dueToday: SitePrepProgress[] = [];
      const dueSoon: SitePrepProgress[] = [];

      for (const item of userPrepItems) {
        const dueDate = new Date(item.due_date!);
        const todayStr = now.toISOString().split("T")[0];
        const dueDateStr = item.due_date!;

        if (dueDateStr < todayStr) {
          overdue.push(item);
        } else if (dueDateStr === todayStr) {
          dueToday.push(item);
        } else {
          dueSoon.push(item);
        }
      }

      // Build email HTML
      const buildItemRow = (item: SitePrepProgress, isOverdue: boolean) => {
        const itemName = sitePrepItemNames[item.item_id] || item.item_id;
        const dueDate = new Date(item.due_date!).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        const statusBg = item.status === "in_progress" ? "#fef3c7" : "#f3f4f6";
        const statusColor = item.status === "in_progress" ? "#92400e" : "#6b7280";
        const statusLabel = item.status === "in_progress" ? "In Progress" : "Not Started";

        return `
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
              ${isOverdue ? "🔴 " : ""}${escapeHtml(itemName)}
              ${item.assigned_to ? `<br><span style="color: #6b7280; font-size: 12px;">Assigned to: ${escapeHtml(item.assigned_to)}</span>` : ""}
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">
              <span style="padding: 4px 8px; border-radius: 4px; background: ${statusBg}; color: ${statusColor}; font-size: 12px;">
                ${statusLabel}
              </span>
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center; color: ${isOverdue ? "#dc2626" : "#374151"}; font-weight: ${isOverdue ? "600" : "400"};">
              ${dueDate}
            </td>
          </tr>
        `;
      };

      const overdueRows = overdue.map((i) => buildItemRow(i, true)).join("");
      const dueTodayRows = dueToday.map((i) => buildItemRow(i, false)).join("");
      const dueSoonRows = dueSoon.map((i) => buildItemRow(i, false)).join("");

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Site Visit Prep Reminder</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 30px; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">📋 Site Visit Prep Reminder</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">You have items that need attention</p>
          </div>
          
          <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
            <p>Hi ${userName},</p>
            
            <p>This is a reminder about your Site Visit Prep items that are due soon or overdue.</p>
            
            ${overdue.length > 0 ? `
              <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0;">
                <strong style="color: #dc2626;">🔴 ${overdue.length} Overdue Item${overdue.length > 1 ? "s" : ""}</strong>
              </div>
            ` : ""}
            
            ${dueToday.length > 0 ? `
              <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0;">
                <strong style="color: #92400e;">⚠️ ${dueToday.length} Item${dueToday.length > 1 ? "s" : ""} Due Today</strong>
              </div>
            ` : ""}
            
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
              <thead>
                <tr style="background: #f3f4f6;">
                  <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Item</th>
                  <th style="padding: 12px; text-align: center; border-bottom: 2px solid #e5e7eb;">Status</th>
                  <th style="padding: 12px; text-align: center; border-bottom: 2px solid #e5e7eb;">Due Date</th>
                </tr>
              </thead>
              <tbody>
                ${overdueRows}
                ${dueTodayRows}
                ${dueSoonRows}
              </tbody>
            </table>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="https://wsnrbiavnlmjxadarsbd.lovableproject.com/site-prep" 
                 style="display: inline-block; background: #1e3a8a; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                View Site Prep Checklist
              </a>
            </div>
            
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
            
            <p style="color: #6b7280; font-size: 12px;">
              This reminder was sent because you have site prep items with due dates set.
            </p>
          </div>
        </body>
        </html>
      `;

      try {
        const subject = overdue.length > 0
          ? `🔴 ${overdue.length} Overdue Site Prep Item${overdue.length > 1 ? "s" : ""} Need Attention`
          : dueToday.length > 0
          ? `⚠️ ${dueToday.length} Site Prep Item${dueToday.length > 1 ? "s" : ""} Due Today`
          : `📋 ${dueSoon.length} Site Prep Item${dueSoon.length > 1 ? "s" : ""} Due This Week`;

        await sendEmail(userEmail, subject, emailHtml);
        emailsSent.push(userEmail);
        console.log(`Reminder sent to ${userEmail}`);
      } catch (emailErr) {
        console.error(`Error sending email to ${userEmail}:`, emailErr);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        emailsSent: emailsSent.length,
        recipients: emailsSent,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in site-prep-reminders:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
