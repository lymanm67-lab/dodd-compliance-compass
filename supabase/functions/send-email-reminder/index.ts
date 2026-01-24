import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

// HTML escape function to prevent XSS in emails
function escapeHtml(unsafe: string | number | undefined | null): string {
  if (unsafe === undefined || unsafe === null) return "";
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function sendEmail(to: string, subject: string, html: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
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

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface IWillCommitment {
  id: string;
  user_id: string;
  intent: string;
  progress: number;
  target_date: string | null;
  reminder_frequency: string;
  status: string;
}

interface UserEmail {
  email: string;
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
    const emailsSent: string[] = [];

    // Fetch active commitments that need reminders
    const { data: commitments, error: fetchError } = await supabase
      .from("iwill_commitments")
      .select("*")
      .eq("status", "active")
      .neq("reminder_frequency", "none");

    if (fetchError) {
      console.error("Error fetching commitments:", fetchError);
      throw fetchError;
    }

    console.log(`Found ${commitments?.length || 0} active commitments`);

    // Group commitments by user
    const userCommitments = new Map<string, IWillCommitment[]>();
    for (const commitment of (commitments as IWillCommitment[]) || []) {
      const existing = userCommitments.get(commitment.user_id) || [];
      existing.push(commitment);
      userCommitments.set(commitment.user_id, existing);
    }

    // Send email digest to each user
    for (const [userId, userCmts] of userCommitments) {
      // Get user email from auth
      const { data: userData, error: userError } = await supabase.auth.admin.getUserById(userId);
      
      if (userError || !userData?.user?.email) {
        console.log(`Could not get email for user ${userId}`);
        continue;
      }

      const userEmail = userData.user.email;
      const userName = escapeHtml(userData.user.user_metadata?.name || "Leader");

      // Check if any commitments are overdue or due soon
      const urgentCommitments = userCmts.filter((c) => {
        if (!c.target_date) return false;
        const targetDate = new Date(c.target_date);
        const daysUntil = Math.ceil((targetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return daysUntil <= 7;
      });

      // Build email content with HTML sanitization
      const commitmentList = userCmts.map((c) => {
        const safeIntent = escapeHtml(c.intent);
        const isUrgent = c.target_date && 
          new Date(c.target_date) <= new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        return `
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
              ${isUrgent ? '⚠️ ' : ''}${safeIntent}
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">
              ${c.progress}%
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">
              ${c.target_date ? new Date(c.target_date).toLocaleDateString() : 'No date set'}
            </td>
          </tr>
        `;
      }).join("");

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>I WILL Accountability Reminder</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #3b82f6 0%, #10b981 100%); padding: 30px; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">📋 I WILL Commitment Reminder</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Your weekly accountability check-in</p>
          </div>
          
          <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
            <p>Hi ${userName},</p>
            
            <p>This is your reminder to check in on your I WILL commitments. Here's your current status:</p>
            
            ${urgentCommitments.length > 0 ? `
              <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0;">
                <strong>⚠️ ${urgentCommitments.length} commitment(s) due within 7 days!</strong>
              </div>
            ` : ''}
            
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
              <thead>
                <tr style="background: #f3f4f6;">
                  <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Commitment</th>
                  <th style="padding: 12px; text-align: center; border-bottom: 2px solid #e5e7eb;">Progress</th>
                  <th style="padding: 12px; text-align: center; border-bottom: 2px solid #e5e7eb;">Target Date</th>
                </tr>
              </thead>
              <tbody>
                ${commitmentList}
              </tbody>
            </table>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="https://focusdrivencompliance.lovable.app/leader-clarity" 
                 style="display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                Update Your Progress
              </a>
            </div>
            
            <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">
              Remember the I WILL Framework:<br>
              <strong>I</strong>ntent → <strong>W</strong>hy → <strong>I</strong>mplement → <strong>L</strong>earn → <strong>L</strong>aunch
            </p>
            
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
            
            <p style="color: #6b7280; font-size: 12px;">
              This reminder was sent because you have active I WILL commitments with reminders enabled.
              <br>To adjust your reminder settings, visit your commitment settings in the app.
            </p>
          </div>
        </body>
        </html>
      `;

      try {
        const subject = urgentCommitments.length > 0 
          ? `⚠️ ${urgentCommitments.length} I WILL Commitment(s) Due Soon` 
          : "📋 Your Weekly I WILL Accountability Check-in";
        
        await sendEmail(userEmail, subject, emailHtml);
        emailsSent.push(userEmail);
        console.log(`Email sent to ${userEmail}`);
      } catch (emailErr) {
        console.error(`Exception sending email to ${userEmail}:`, emailErr);
      }

      // Update last_reminder_sent for all user commitments
      for (const c of userCmts) {
        await supabase
          .from("iwill_commitments")
          .update({ last_reminder_sent: now.toISOString() })
          .eq("id", c.id);
      }
    }

    // Also send partner notifications
    const { data: partners } = await supabase
      .from("accountability_partners")
      .select("*, iwill_commitments(*)")
      .eq("status", "active");

    if (partners && partners.length > 0) {
      for (const partner of partners) {
        if (!partner.iwill_commitments) continue;
        
        const commitment = partner.iwill_commitments as IWillCommitment;
        const safePartnerName = escapeHtml(partner.partner_name);
        const safeIntent = escapeHtml(commitment.intent);
        
        try {
          const partnerHtml = `
            <!DOCTYPE html>
            <html>
            <body style="font-family: Arial, sans-serif; padding: 20px;">
              <h2>Accountability Partner Update</h2>
              <p>Hi ${safePartnerName},</p>
              <p>Your accountability partner has a commitment update:</p>
              <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin-top: 0;">${safeIntent}</h3>
                <p><strong>Progress:</strong> ${commitment.progress}%</p>
                ${commitment.target_date ? `<p><strong>Target Date:</strong> ${new Date(commitment.target_date).toLocaleDateString()}</p>` : ''}
              </div>
              <p>Consider reaching out to offer encouragement!</p>
            </body>
            </html>
          `;
          await sendEmail(
            partner.partner_email,
            `Accountability Update: ${safeIntent.slice(0, 50)}...`,
            partnerHtml
          );
          console.log(`Partner notification sent to ${partner.partner_email}`);
        } catch (partnerErr) {
          console.error(`Error sending to partner ${partner.partner_email}:`, partnerErr);
        }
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
    console.error("Error in send-email-reminder:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
