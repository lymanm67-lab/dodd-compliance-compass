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
  created_at: string;
}

interface Subscription {
  id: string;
  user_id: string;
  impact_levels: string[];
  affected_areas: string[];
  notification_frequency: string;
  notify_all: boolean;
  last_digest_sent: string | null;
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

    // Get frequency from request body or default to 'weekly'
    const { frequency = 'weekly' } = await req.json().catch(() => ({}));
    
    console.log(`Processing ${frequency} digest emails`);

    // Calculate the date range based on frequency
    const now = new Date();
    let sinceDate: Date;
    
    if (frequency === 'daily') {
      sinceDate = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 24 hours ago
    } else {
      sinceDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); // 7 days ago
    }

    console.log(`Looking for changes since: ${sinceDate.toISOString()}`);

    // Get DODD changes from the time period
    const { data: changes, error: changesError } = await supabase
      .from("dodd_changes")
      .select("*")
      .gte("created_at", sinceDate.toISOString())
      .order("impact_level", { ascending: true })
      .order("created_at", { ascending: false });

    if (changesError) {
      throw new Error(`Failed to fetch changes: ${changesError.message}`);
    }

    console.log(`Found ${changes?.length || 0} changes in the period`);

    if (!changes || changes.length === 0) {
      return new Response(
        JSON.stringify({ message: "No changes in the period", sent: 0 }),
        { headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Get subscriptions for this frequency
    const { data: subscriptions, error: subError } = await supabase
      .from("dodd_subscriptions")
      .select("*")
      .eq("notification_frequency", frequency);

    if (subError) {
      throw new Error(`Failed to fetch subscriptions: ${subError.message}`);
    }

    console.log(`Found ${subscriptions?.length || 0} ${frequency} subscriptions`);

    if (!subscriptions || subscriptions.length === 0) {
      return new Response(
        JSON.stringify({ message: "No subscriptions for this frequency", sent: 0 }),
        { headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Get user emails
    const { data: users, error: usersError } = await supabase.auth.admin.listUsers();
    if (usersError) {
      throw new Error(`Failed to fetch users: ${usersError.message}`);
    }

    let sentCount = 0;

    for (const sub of subscriptions as Subscription[]) {
      // Find matching changes for this subscription
      const matchingChanges = changes.filter((change: DODDChange) => {
        if (sub.notify_all) return true;

        const impactMatch = sub.impact_levels.length === 0 || 
          sub.impact_levels.includes(change.impact_level);

        const areasMatch = sub.affected_areas.length === 0 ||
          (change.affected_areas && change.affected_areas.some(
            (area: string) => sub.affected_areas.some(
              (subArea: string) => area.toLowerCase().includes(subArea.toLowerCase()) ||
                subArea.toLowerCase().includes(area.toLowerCase())
            )
          ));

        return impactMatch && areasMatch;
      });

      if (matchingChanges.length === 0) {
        console.log(`No matching changes for subscription ${sub.id}`);
        continue;
      }

      const user = users.users.find(u => u.id === sub.user_id);
      if (!user?.email) {
        console.log(`No email for user ${sub.user_id}`);
        continue;
      }

      // Group changes by impact level
      const criticalChanges = matchingChanges.filter((c: DODDChange) => c.impact_level === 'critical');
      const highChanges = matchingChanges.filter((c: DODDChange) => c.impact_level === 'high');
      const mediumChanges = matchingChanges.filter((c: DODDChange) => c.impact_level === 'medium');
      const lowChanges = matchingChanges.filter((c: DODDChange) => c.impact_level === 'low');

      // Generate email HTML
      const periodLabel = frequency === 'daily' ? 'Daily' : 'Weekly';
      const dateRange = frequency === 'daily' 
        ? `${sinceDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
        : `${sinceDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

      const generateChangesList = (changesList: DODDChange[], impactLabel: string, bgColor: string, textColor: string) => {
        if (changesList.length === 0) return '';
        return `
          <div style="margin-bottom: 24px;">
            <div style="background: ${bgColor}; color: ${textColor}; padding: 8px 12px; border-radius: 6px; font-weight: 600; margin-bottom: 12px;">
              ${impactLabel} Impact (${changesList.length})
            </div>
            ${changesList.map((c: DODDChange) => `
              <div style="padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 8px;">
                <div style="font-weight: 600; color: #1a1a1a; margin-bottom: 4px;">${c.title}</div>
                <div style="color: #666; font-size: 14px; line-height: 1.5;">${c.description}</div>
                ${c.effective_date ? `<div style="color: #888; font-size: 13px; margin-top: 8px;">Effective: ${new Date(c.effective_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>` : ''}
              </div>
            `).join('')}
          </div>
        `;
      };

      const emailHtml = `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 32px;">
            <h1 style="font-size: 24px; color: #1a1a1a; margin-bottom: 8px;">DODD ${periodLabel} Digest</h1>
            <p style="color: #666; margin: 0;">${dateRange}</p>
          </div>
          
          <div style="background: #f9fafb; padding: 16px; border-radius: 8px; margin-bottom: 24px; text-align: center;">
            <span style="font-size: 32px; font-weight: bold; color: #1a1a1a;">${matchingChanges.length}</span>
            <span style="color: #666; display: block;">new update${matchingChanges.length !== 1 ? 's' : ''} matching your preferences</span>
          </div>
          
          ${generateChangesList(criticalChanges, 'Critical', '#fef2f2', '#dc2626')}
          ${generateChangesList(highChanges, 'High', '#fff7ed', '#ea580c')}
          ${generateChangesList(mediumChanges, 'Medium', '#fffbeb', '#d97706')}
          ${generateChangesList(lowChanges, 'Low', '#f0fdf4', '#16a34a')}
          
          <div style="text-align: center; padding-top: 24px; border-top: 1px solid #e5e7eb; margin-top: 32px;">
            <p style="color: #888; font-size: 14px;">
              You received this ${frequency} digest because of your DODD notification preferences.
            </p>
          </div>
        </div>
      `;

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
              from: "DODD Updates <notifications@focuseddrivencompliance.com>",
              to: [user.email],
              subject: `DODD ${periodLabel} Digest: ${matchingChanges.length} Update${matchingChanges.length !== 1 ? 's' : ''} (${dateRange})`,
              html: emailHtml,
            }),
          });

          if (emailResponse.ok) {
            sentCount++;
            console.log(`Digest sent to ${user.email}`);

            // Update last_digest_sent
            await supabase
              .from("dodd_subscriptions")
              .update({ last_digest_sent: now.toISOString() })
              .eq("id", sub.id);
          } else {
            const errorText = await emailResponse.text();
            console.error(`Failed to send digest to ${user.email}:`, errorText);
          }
        } catch (emailError) {
          console.error(`Failed to send digest to ${user.email}:`, emailError);
        }
      }
    }

    console.log(`Sent ${sentCount} ${frequency} digest emails`);

    return new Response(
      JSON.stringify({ 
        message: `${frequency} digest sent successfully`,
        emailsSent: sentCount,
        totalChanges: changes.length,
      }),
      { 
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders } 
      }
    );
  } catch (error: any) {
    console.error("Error in dodd-digest:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders } 
      }
    );
  }
});
