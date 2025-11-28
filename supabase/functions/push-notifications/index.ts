import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotificationPayload {
  type: "certification_expiring" | "compliance_alert" | "training_reminder" | "custom";
  userId?: string;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { type, userId, title, message, metadata } = await req.json() as NotificationPayload;

    console.log(`Processing ${type} notification for user ${userId || "all"}`);

    const notificationData = {
      user_id: userId,
      type,
      title,
      message,
      metadata,
      is_read: false,
      scheduled_for: new Date().toISOString(),
    };

    const { data: notification, error: insertError } = await supabase
      .from("notifications")
      .insert(notificationData)
      .select()
      .single();

    if (insertError) {
      console.error("Error inserting notification:", insertError);
      throw insertError;
    }

    console.log("Notification created:", notification.id);

    // Send email notification if RESEND_API_KEY is available
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (resendApiKey && userId) {
      const { data: userData } = await supabase.auth.admin.getUserById(userId);
      
      if (userData?.user?.email) {
        try {
          const emailResponse = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${resendApiKey}`,
            },
            body: JSON.stringify({
              from: "Focused Driven Compliance <notifications@focuseddrivencompliance.com>",
              to: [userData.user.email],
              subject: title,
              html: `
                <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                  <div style="background: linear-gradient(135deg, #2563EB 0%, #1E40AF 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">Focused Driven Compliance</h1>
                  </div>
                  <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 12px 12px;">
                    <h2 style="color: #1e293b; margin-top: 0;">${title}</h2>
                    <p style="color: #64748b; line-height: 1.6;">${message}</p>
                    <a href="https://focusdrivencompliance.lovable.app" style="display: inline-block; background: #2563EB; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 20px;">View Dashboard</a>
                  </div>
                  <p style="text-align: center; color: #94a3b8; font-size: 12px; margin-top: 20px;">
                    Focused Driven Compliance • Part of the CoachLyman Family
                  </p>
                </div>
              `,
            }),
          });

          if (emailResponse.ok) {
            console.log("Email notification sent successfully");
          } else {
            console.error("Failed to send email:", await emailResponse.text());
          }
        } catch (emailError) {
          console.error("Email sending error:", emailError);
        }
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        notification: notification,
        message: "Notification sent successfully" 
      }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200 
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Push notification error:", errorMessage);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500 
      }
    );
  }
});
