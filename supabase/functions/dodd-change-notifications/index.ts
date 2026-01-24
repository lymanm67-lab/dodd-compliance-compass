import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface DODDChange {
  id: string;
  title: string;
  description: string;
  change_type: string;
  impact_level: string;
  effective_date: string | null;
  affected_areas: string[];
  status: string;
}

interface Subscription {
  user_id: string;
  impact_levels: string[];
  affected_areas: string[];
  email_notifications: boolean;
  notify_all: boolean;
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

    const { change_id } = await req.json();

    if (!change_id) {
      throw new Error("change_id is required");
    }

    console.log("Processing notifications for DODD change:", change_id);

    // Get the DODD change
    const { data: change, error: changeError } = await supabase
      .from("dodd_changes")
      .select("*")
      .eq("id", change_id)
      .single();

    if (changeError || !change) {
      throw new Error(`Failed to fetch DODD change: ${changeError?.message}`);
    }

    console.log("Found DODD change:", change.title);

    // Get all subscriptions that want instant notifications
    const { data: subscriptions, error: subError } = await supabase
      .from("dodd_subscriptions")
      .select("*")
      .eq("notification_frequency", "instant");

    if (subError) {
      throw new Error(`Failed to fetch subscriptions: ${subError.message}`);
    }

    console.log(`Found ${subscriptions?.length || 0} active subscriptions`);

    if (!subscriptions || subscriptions.length === 0) {
      return new Response(
        JSON.stringify({ message: "No subscriptions to notify", sent: 0 }),
        { headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Find matching subscriptions
    const matchingSubscriptions = subscriptions.filter((sub: Subscription) => {
      // If notify_all is true, always match
      if (sub.notify_all) return true;

      // Check impact level match
      const impactMatch = sub.impact_levels.length === 0 || 
        sub.impact_levels.includes(change.impact_level);

      // Check affected areas match (any overlap)
      const areasMatch = sub.affected_areas.length === 0 ||
        (change.affected_areas && change.affected_areas.some(
          (area: string) => sub.affected_areas.some(
            (subArea: string) => area.toLowerCase().includes(subArea.toLowerCase()) ||
              subArea.toLowerCase().includes(area.toLowerCase())
          )
        ));

      return impactMatch && areasMatch;
    });

    console.log(`${matchingSubscriptions.length} subscriptions match this change`);

    if (matchingSubscriptions.length === 0) {
      return new Response(
        JSON.stringify({ message: "No matching subscriptions", sent: 0 }),
        { headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Get user emails
    const userIds = matchingSubscriptions.map((s: Subscription) => s.user_id);
    const { data: users, error: usersError } = await supabase.auth.admin.listUsers();

    if (usersError) {
      console.error("Failed to fetch users:", usersError);
      throw new Error(`Failed to fetch users: ${usersError.message}`);
    }

    const matchingUsers = users.users.filter(u => userIds.includes(u.id));
    console.log(`Found ${matchingUsers.length} users to notify`);

    // Send emails if Resend is configured
    let sentCount = 0;
    
    if (resendApiKey) {
      for (const user of matchingUsers) {
        if (!user.email) continue;

        try {
          const impactLabel = change.impact_level.charAt(0).toUpperCase() + change.impact_level.slice(1);
          const effectiveDate = change.effective_date 
            ? new Date(change.effective_date).toLocaleDateString('en-US', { 
                year: 'numeric', month: 'long', day: 'numeric' 
              })
            : 'TBD';

          const emailResponse = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${resendApiKey}`,
            },
            body: JSON.stringify({
              from: "DODD Updates <notifications@focuseddrivencompliance.com>",
              to: [user.email],
              subject: `[${impactLabel} Impact] ${change.title}`,
              html: `
                <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
                  <div style="background: ${
                    change.impact_level === 'critical' ? '#fef2f2' :
                    change.impact_level === 'high' ? '#fff7ed' :
                    change.impact_level === 'medium' ? '#fffbeb' : '#f0fdf4'
                  }; padding: 16px; border-radius: 8px; margin-bottom: 20px;">
                    <span style="font-weight: 600; color: ${
                      change.impact_level === 'critical' ? '#dc2626' :
                      change.impact_level === 'high' ? '#ea580c' :
                      change.impact_level === 'medium' ? '#d97706' : '#16a34a'
                    };">${impactLabel} Impact</span>
                  </div>
                  
                  <h1 style="font-size: 24px; color: #1a1a1a; margin-bottom: 12px;">${change.title}</h1>
                  
                  <p style="color: #666; font-size: 16px; line-height: 1.6;">${change.description}</p>
                  
                  <div style="margin: 24px 0; padding: 16px; background: #f9fafb; border-radius: 8px;">
                    <p style="margin: 0 0 8px 0;"><strong>Effective Date:</strong> ${effectiveDate}</p>
                    ${change.affected_areas?.length > 0 ? `
                      <p style="margin: 0;"><strong>Affected Areas:</strong> ${change.affected_areas.join(', ')}</p>
                    ` : ''}
                  </div>
                  
                  <p style="color: #888; font-size: 14px; margin-top: 32px;">
                    You received this email because you're subscribed to DODD change notifications.
                  </p>
                </div>
              `,
            }),
          });

          if (emailResponse.ok) {
            sentCount++;
            console.log(`Email sent to ${user.email}`);
          } else {
            const errorText = await emailResponse.text();
            console.error(`Failed to send email to ${user.email}:`, errorText);
          }
        } catch (emailError) {
          console.error(`Failed to send email to ${user.email}:`, emailError);
        }
      }
    } else {
      console.log("RESEND_API_KEY not configured, skipping email notifications");
    }

    // Create in-app notifications
    for (const sub of matchingSubscriptions) {
      await supabase.from("notifications").insert({
        user_id: sub.user_id,
        type: "dodd_change",
        title: `New DODD Update: ${change.title}`,
        message: change.description,
        metadata: {
          change_id: change.id,
          impact_level: change.impact_level,
          change_type: change.change_type,
        },
      });
    }

    console.log(`Created ${matchingSubscriptions.length} in-app notifications`);

    return new Response(
      JSON.stringify({ 
        message: "Notifications sent successfully",
        emailsSent: sentCount,
        inAppNotifications: matchingSubscriptions.length,
      }),
      { 
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders } 
      }
    );
  } catch (error: any) {
    console.error("Error in dodd-change-notifications:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders } 
      }
    );
  }
});
