import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log("Starting certification expiration check...");

    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    const { data: certifications, error: certError } = await supabase
      .from("staff_certifications")
      .select(`
        id,
        expiration_date,
        staff_id,
        certification_type_id,
        staff_members (
          id,
          first_name,
          last_name,
          user_id
        ),
        certification_types (
          name
        )
      `)
      .lte("expiration_date", thirtyDaysFromNow.toISOString().split("T")[0])
      .gte("expiration_date", today.toISOString().split("T")[0]);

    if (certError) {
      console.error("Error fetching certifications:", certError);
      throw certError;
    }

    console.log(`Found ${certifications?.length || 0} certifications expiring soon`);

    const notifications: Array<{
      userId: string;
      staffName: string;
      certName: string;
      expirationDate: string;
      daysUntilExpiration: number;
      urgency: "critical" | "warning" | "notice";
    }> = [];

    for (const cert of certifications || []) {
      const expirationDate = new Date(cert.expiration_date);
      const daysUntilExpiration = Math.ceil((expirationDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
      
      // Handle the nested data - it could be an array or single object
      const staffMemberData = cert.staff_members;
      const certTypeData = cert.certification_types;
      
      // Extract first item if array, or use directly if object
      const staffMember = Array.isArray(staffMemberData) ? staffMemberData[0] : staffMemberData;
      const certType = Array.isArray(certTypeData) ? certTypeData[0] : certTypeData;
      
      if (!staffMember?.user_id) continue;

      let urgency: "critical" | "warning" | "notice" = "notice";
      if (daysUntilExpiration <= 7) {
        urgency = "critical";
      } else if (daysUntilExpiration <= 14) {
        urgency = "warning";
      }

      notifications.push({
        userId: staffMember.user_id,
        staffName: `${staffMember.first_name} ${staffMember.last_name}`,
        certName: certType?.name || "Unknown Certification",
        expirationDate: cert.expiration_date,
        daysUntilExpiration,
        urgency,
      });
    }

    const createdNotifications = [];
    for (const notif of notifications) {
      let title = "";
      let message = "";

      if (notif.urgency === "critical") {
        title = `URGENT: ${notif.certName} expires in ${notif.daysUntilExpiration} days`;
        message = `${notif.staffName}'s ${notif.certName} certification expires on ${notif.expirationDate}. Immediate action required.`;
      } else if (notif.urgency === "warning") {
        title = `Certification Expiring Soon: ${notif.certName}`;
        message = `${notif.staffName}'s ${notif.certName} certification expires on ${notif.expirationDate}. Please schedule renewal.`;
      } else {
        title = `Certification Reminder: ${notif.certName}`;
        message = `${notif.staffName}'s ${notif.certName} certification expires on ${notif.expirationDate}. Consider scheduling renewal.`;
      }

      const { data: existingNotif } = await supabase
        .from("notifications")
        .select("id")
        .eq("user_id", notif.userId)
        .eq("type", "certification_expiring")
        .gte("created_at", today.toISOString().split("T")[0])
        .maybeSingle();

      if (!existingNotif) {
        const { data: newNotif, error: insertError } = await supabase
          .from("notifications")
          .insert({
            user_id: notif.userId,
            type: "certification_expiring",
            title,
            message,
            metadata: {
              staff_name: notif.staffName,
              certification_name: notif.certName,
              expiration_date: notif.expirationDate,
              days_until_expiration: notif.daysUntilExpiration,
              urgency: notif.urgency,
            },
            is_read: false,
          })
          .select()
          .single();

        if (insertError) {
          console.error("Error creating notification:", insertError);
        } else {
          createdNotifications.push(newNotif);
          console.log(`Created ${notif.urgency} notification for ${notif.staffName}'s ${notif.certName}`);
        }
      }
    }

    // Check for compliance review alerts
    const { data: sitePrepData } = await supabase
      .from("review_settings")
      .select("*")
      .lte("next_review_date", thirtyDaysFromNow.toISOString().split("T")[0])
      .gte("next_review_date", today.toISOString().split("T")[0]);

    for (const review of sitePrepData || []) {
      if (!review.user_id || !review.next_review_date) continue;

      const reviewDate = new Date(review.next_review_date);
      const daysUntilReview = Math.ceil((reviewDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));

      const { data: existingReviewNotif } = await supabase
        .from("notifications")
        .select("id")
        .eq("user_id", review.user_id)
        .eq("type", "compliance_alert")
        .gte("created_at", today.toISOString().split("T")[0])
        .maybeSingle();

      if (!existingReviewNotif) {
        const urgency = daysUntilReview <= 7 ? "critical" : daysUntilReview <= 14 ? "warning" : "notice";
        const title = urgency === "critical" 
          ? `REVIEW IN ${daysUntilReview} DAYS` 
          : `Upcoming Review: ${daysUntilReview} days`;

        await supabase.from("notifications").insert({
          user_id: review.user_id,
          type: "compliance_alert",
          title,
          message: `Your ${review.review_type || "compliance"} review is scheduled for ${review.next_review_date}. Make sure your site prep checklist is complete.`,
          metadata: {
            review_date: review.next_review_date,
            review_type: review.review_type,
            days_until_review: daysUntilReview,
            urgency,
          },
          is_read: false,
        });
        console.log(`Created review reminder for user ${review.user_id}`);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Processed ${notifications.length} certification reminders and created ${createdNotifications.length} new notifications`,
        notifications: createdNotifications,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Certification reminder error:", errorMessage);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
