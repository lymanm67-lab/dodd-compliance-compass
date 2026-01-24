import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TrainingExpiration {
  staffName: string;
  trainingName: string;
  expirationDate: string;
  daysUntilExpiration: number;
  isExpired: boolean;
}

interface UserNotification {
  userId: string;
  email: string;
  expirations: TrainingExpiration[];
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get all training completions with expiration dates
    const { data: completions, error: completionsError } = await supabase
      .from("staff_training_completions")
      .select(`
        *,
        staff_members (
          id,
          first_name,
          last_name,
          user_id
        )
      `)
      .not("expiration_date", "is", null);

    if (completionsError) {
      throw completionsError;
    }

    // Get user emails from auth
    const userIds = [...new Set(completions?.map((c: any) => c.user_id) || [])];
    
    const userNotifications: Map<string, UserNotification> = new Map();

    // Process each completion
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    for (const completion of completions || []) {
      const expirationDate = new Date(completion.expiration_date);
      const daysUntilExpiration = Math.ceil(
        (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Only notify for expirations within 30 days or already expired (up to 7 days ago)
      if (daysUntilExpiration > 30 || daysUntilExpiration < -7) {
        continue;
      }

      const staffName = completion.staff_members
        ? `${completion.staff_members.first_name} ${completion.staff_members.last_name}`
        : "Unknown Staff";

      const expiration: TrainingExpiration = {
        staffName,
        trainingName: completion.training_name,
        expirationDate: completion.expiration_date,
        daysUntilExpiration,
        isExpired: daysUntilExpiration < 0,
      };

      // Get or create user notification entry
      if (!userNotifications.has(completion.user_id)) {
        // Get user email
        const { data: userData } = await supabase.auth.admin.getUserById(completion.user_id);
        
        if (userData?.user?.email) {
          userNotifications.set(completion.user_id, {
            userId: completion.user_id,
            email: userData.user.email,
            expirations: [],
          });
        }
      }

      const userNotif = userNotifications.get(completion.user_id);
      if (userNotif) {
        userNotif.expirations.push(expiration);
      }
    }

    // Send notifications
    let emailsSent = 0;

    for (const [userId, notification] of userNotifications) {
      if (notification.expirations.length === 0) continue;

      const expiredItems = notification.expirations.filter((e) => e.isExpired);
      const expiringItems = notification.expirations.filter((e) => !e.isExpired);

      // Sort by days until expiration
      expiringItems.sort((a, b) => a.daysUntilExpiration - b.daysUntilExpiration);
      expiredItems.sort((a, b) => a.daysUntilExpiration - b.daysUntilExpiration);

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #1e3a5f 0%, #0f2744 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; border-top: none; }
            .section { margin-bottom: 20px; }
            .section-title { font-size: 16px; font-weight: bold; margin-bottom: 10px; }
            .expired { color: #dc2626; }
            .expiring { color: #f59e0b; }
            .item { background: white; padding: 12px; margin-bottom: 8px; border-radius: 6px; border-left: 4px solid; }
            .item.expired-item { border-left-color: #dc2626; }
            .item.expiring-item { border-left-color: #f59e0b; }
            .staff-name { font-weight: bold; }
            .training-name { color: #6b7280; }
            .days { font-size: 14px; margin-top: 4px; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">Training Expiration Alert</h1>
              <p style="margin: 5px 0 0 0; opacity: 0.9;">Action Required</p>
            </div>
            <div class="content">
              ${
                expiredItems.length > 0
                  ? `
                <div class="section">
                  <div class="section-title expired">⚠️ Expired Training (${expiredItems.length})</div>
                  ${expiredItems
                    .map(
                      (item) => `
                    <div class="item expired-item">
                      <div class="staff-name">${item.staffName}</div>
                      <div class="training-name">${item.trainingName}</div>
                      <div class="days expired">Expired ${Math.abs(item.daysUntilExpiration)} days ago</div>
                    </div>
                  `
                    )
                    .join("")}
                </div>
              `
                  : ""
              }
              
              ${
                expiringItems.length > 0
                  ? `
                <div class="section">
                  <div class="section-title expiring">⏰ Expiring Soon (${expiringItems.length})</div>
                  ${expiringItems
                    .map(
                      (item) => `
                    <div class="item expiring-item">
                      <div class="staff-name">${item.staffName}</div>
                      <div class="training-name">${item.trainingName}</div>
                      <div class="days expiring">Expires in ${item.daysUntilExpiration} days (${new Date(item.expirationDate).toLocaleDateString()})</div>
                    </div>
                  `
                    )
                    .join("")}
                </div>
              `
                  : ""
              }
              
              <p style="margin-top: 20px;">
                Please ensure all staff training is up to date to maintain compliance.
              </p>
            </div>
            <div class="footer">
              <p>DODD Compliance Compass</p>
              <p>This is an automated notification from your compliance management system.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      try {
        await resend.emails.send({
          from: "DODD Compliance <notifications@dodd-compliance.com>",
          to: [notification.email],
          subject: `Training Alert: ${expiredItems.length > 0 ? `${expiredItems.length} Expired, ` : ""}${expiringItems.length} Expiring Soon`,
          html: htmlContent,
        });

        emailsSent++;
        console.log(`Email sent to ${notification.email} with ${notification.expirations.length} items`);
      } catch (emailError) {
        console.error(`Failed to send email to ${notification.email}:`, emailError);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Sent ${emailsSent} training expiration notification emails`,
        usersNotified: emailsSent,
        totalExpirations: [...userNotifications.values()].reduce(
          (sum, u) => sum + u.expirations.length,
          0
        ),
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: any) {
    console.error("Error in training-expiration-notifications:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
