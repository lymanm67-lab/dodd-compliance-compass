import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotificationRequest {
  referralId: string;
  notificationType: "status_change" | "new_referral" | "placement";
  oldStatus?: string;
  newStatus?: string;
  recipientEmail?: string;
  youthName: string;
  county: string;
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending Review",
  in_review: "In Review",
  accepted: "Accepted",
  placed: "Successfully Placed",
  declined: "Declined",
  waitlist: "Added to Waitlist"
};

const getStatusEmoji = (status: string): string => {
  switch (status) {
    case "pending": return "⏳";
    case "in_review": return "📋";
    case "accepted": return "✅";
    case "placed": return "🏠";
    case "declined": return "❌";
    case "waitlist": return "📝";
    default: return "📌";
  }
};

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      console.log("RESEND_API_KEY not configured, skipping email");
      return new Response(
        JSON.stringify({ success: true, message: "Email skipped - no API key" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const resend = new Resend(resendApiKey);
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { 
      referralId, 
      notificationType, 
      oldStatus, 
      newStatus, 
      recipientEmail,
      youthName,
      county 
    }: NotificationRequest = await req.json();

    // Get the referral details
    const { data: referral, error: referralError } = await supabase
      .from("youth_referrals")
      .select("*")
      .eq("id", referralId)
      .single();

    if (referralError) {
      console.error("Error fetching referral:", referralError);
      throw new Error("Referral not found");
    }

    // Get user's notification settings
    const { data: settings } = await supabase
      .from("youth_referral_notification_settings")
      .select("*")
      .eq("user_id", referral.user_id)
      .single();

    // Check if email notifications are enabled for this type
    let shouldSendEmail = true;
    if (settings) {
      if (notificationType === "status_change" && !settings.email_on_status_change) {
        shouldSendEmail = false;
      }
      if (notificationType === "new_referral" && !settings.email_on_new_referral) {
        shouldSendEmail = false;
      }
      if (notificationType === "placement" && !settings.email_on_placement) {
        shouldSendEmail = false;
      }
    }

    // Get user email
    const { data: userData } = await supabase.auth.admin.getUserById(referral.user_id);
    const userEmail = recipientEmail || userData?.user?.email;

    if (!userEmail || !shouldSendEmail) {
      return new Response(
        JSON.stringify({ success: true, message: "Notification skipped" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Build email content based on notification type
    let subject = "";
    let htmlContent = "";

    if (notificationType === "status_change") {
      const emoji = getStatusEmoji(newStatus || "");
      subject = `${emoji} Referral Update: ${youthName} - ${STATUS_LABELS[newStatus || ""] || newStatus}`;
      
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; }
            .status-badge { display: inline-block; padding: 8px 16px; border-radius: 20px; font-weight: bold; margin: 10px 0; }
            .status-pending { background: #fef3c7; color: #92400e; }
            .status-in_review { background: #dbeafe; color: #1e40af; }
            .status-accepted { background: #d1fae5; color: #065f46; }
            .status-placed { background: #c4b5fd; color: #5b21b6; }
            .status-declined { background: #fee2e2; color: #991b1b; }
            .status-waitlist { background: #fed7aa; color: #9a3412; }
            .details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">${emoji} Referral Status Update</h1>
            </div>
            <div class="content">
              <h2>Status Changed for ${youthName}</h2>
              
              <div class="details">
                <p><strong>Youth:</strong> ${youthName}</p>
                <p><strong>County:</strong> ${county}</p>
                <p><strong>Previous Status:</strong> ${STATUS_LABELS[oldStatus || ""] || oldStatus || "New"}</p>
                <p><strong>New Status:</strong></p>
                <span class="status-badge status-${newStatus}">${STATUS_LABELS[newStatus || ""] || newStatus}</span>
              </div>
              
              ${newStatus === "placed" ? `
                <div style="background: #d1fae5; padding: 15px; border-radius: 8px; margin: 15px 0;">
                  <h3 style="color: #065f46; margin-top: 0;">🎉 Congratulations!</h3>
                  <p style="color: #065f46;">This youth has been successfully placed in housing. Don't forget to:</p>
                  <ul style="color: #065f46;">
                    <li>Complete the placement documentation</li>
                    <li>Schedule the 30-day follow-up</li>
                    <li>Update the case file</li>
                  </ul>
                </div>
              ` : ""}
              
              <p>Log in to your Compliance Compass dashboard to view full details and take action.</p>
            </div>
            <div class="footer">
              <p>This notification was sent from Compliance Compass Youth Referral Tracker</p>
              <p>You can manage your notification preferences in your dashboard settings.</p>
            </div>
          </div>
        </body>
        </html>
      `;
    } else if (notificationType === "new_referral") {
      subject = `📥 New Youth Referral: ${youthName} (${county} County)`;
      
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; }
            .details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
            .cta { display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin: 10px 0; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">📥 New Referral Received</h1>
            </div>
            <div class="content">
              <h2>New Youth Referral</h2>
              
              <div class="details">
                <p><strong>Youth:</strong> ${youthName}</p>
                <p><strong>County:</strong> ${county}</p>
                <p><strong>Referral Source:</strong> ${referral.referral_source_name || referral.referral_source}</p>
                ${referral.contact_name ? `<p><strong>Contact:</strong> ${referral.contact_name}</p>` : ""}
                ${referral.programs?.length ? `<p><strong>Programs:</strong> ${referral.programs.join(", ")}</p>` : ""}
              </div>
              
              <p>A new referral has been added to your Youth Referral Tracker. Please review and take action.</p>
            </div>
            <div class="footer">
              <p>This notification was sent from Compliance Compass Youth Referral Tracker</p>
            </div>
          </div>
        </body>
        </html>
      `;
    } else if (notificationType === "placement") {
      subject = `🏠 Youth Successfully Placed: ${youthName}`;
      
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #8b5cf6, #a855f7); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; }
            .celebration { background: linear-gradient(135deg, #fef3c7, #fde68a); padding: 20px; border-radius: 8px; text-align: center; margin: 15px 0; }
            .details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">🏠 Placement Success!</h1>
            </div>
            <div class="content">
              <div class="celebration">
                <h1 style="font-size: 48px; margin: 0;">🎉</h1>
                <h2 style="color: #92400e; margin: 10px 0;">Congratulations!</h2>
                <p style="color: #78350f;">${youthName} has been successfully placed in housing.</p>
              </div>
              
              <div class="details">
                <p><strong>Youth:</strong> ${youthName}</p>
                <p><strong>County:</strong> ${county}</p>
                <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
              </div>
              
              <h3>Next Steps:</h3>
              <ul>
                <li>Complete placement paperwork within 48 hours</li>
                <li>Schedule 7-day check-in call</li>
                <li>Set up 30-day progress review</li>
                <li>Update funding agency as required</li>
              </ul>
            </div>
            <div class="footer">
              <p>This notification was sent from Compliance Compass Youth Referral Tracker</p>
            </div>
          </div>
        </body>
        </html>
      `;
    }

    // Send email
    const emailResponse = await resend.emails.send({
      from: "Compliance Compass <noreply@resend.dev>",
      to: [userEmail],
      subject,
      html: htmlContent,
    });

    console.log("Email sent successfully:", emailResponse);

    // Record the notification in status history
    if (notificationType === "status_change") {
      await supabase.from("youth_referral_status_history").insert({
        referral_id: referralId,
        old_status: oldStatus,
        new_status: newStatus,
        changed_by: referral.user_id,
        notes: `Status updated from ${oldStatus || "new"} to ${newStatus}. Email notification sent.`
      });
    }

    return new Response(
      JSON.stringify({ success: true, emailResponse }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error sending notification:", error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : "Unknown error" 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});
