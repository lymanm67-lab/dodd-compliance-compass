import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const baseUrl = "https://dodd-compliance-compass.lovable.app";

const emailStyles = {
  container: `font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #f8fafc;`,
  card: `background-color: #ffffff; border-radius: 12px; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);`,
  title: `color: #1a365d; font-size: 24px; font-weight: bold; margin: 0 0 8px 0;`,
  subtitle: `color: #64748b; font-size: 14px; margin: 0;`,
  content: `color: #334155; font-size: 16px; line-height: 1.6;`,
  button: `display: inline-block; background-color: #1a365d; color: #ffffff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 24px 0;`,
  buttonGold: `display: inline-block; background-color: #f59e0b; color: #ffffff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 24px 0;`,
  alertSuccess: `background-color: #d1fae5; border-left: 4px solid #10b981; padding: 16px; border-radius: 0 8px 8px 0; margin: 20px 0;`,
  alertInfo: `background-color: #dbeafe; border-left: 4px solid #3b82f6; padding: 16px; border-radius: 0 8px 8px 0; margin: 20px 0;`,
  list: `margin: 16px 0; padding-left: 20px;`,
  listItem: `margin: 8px 0; color: #334155;`,
  footer: `text-align: center; margin-top: 32px; padding-top: 24px; border-top: 1px solid #e2e8f0; color: #64748b; font-size: 12px;`,
  featureCard: `background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); border-radius: 8px; padding: 16px; margin: 12px 0; border: 1px solid #bbf7d0;`,
};

function getEmailWrapper(content: string): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f8fafc;">
  <div style="${emailStyles.container}">
    <div style="${emailStyles.card}">
      <div style="text-align: center; margin-bottom: 24px;">
        <p style="color: #f59e0b; font-size: 11px; font-weight: 600;">We SERVE — Stewardship • Excellence • Respect • Vision • Empowerment</p>
      </div>
      ${content}
    </div>
    <div style="${emailStyles.footer}">
      <p>© ${new Date().getFullYear()} Compliance Compass App. All rights reserved.</p>
      <p><a href="${baseUrl}" style="color: #1a365d; text-decoration: none;">Visit App</a></p>
    </div>
  </div>
</body>
</html>`;
}

function getDay2FreeFeaturesEmail(firstName: string): { subject: string; html: string } {
  const content = `
    <h1 style="${emailStyles.title}">🎁 Your Free Compliance Tools, ${firstName}</h1>
    <p style="${emailStyles.subtitle}">Everything you can use right now — no upgrade required!</p>
    
    <div style="${emailStyles.content}">
      <p>Hi ${firstName},</p>
      <p>Did you know you already have access to powerful compliance tools — completely free? Here's what's waiting for you:</p>
      
      <div style="${emailStyles.featureCard}">
        <strong style="color: #166534;">✅ Compliance Snapshot</strong>
        <p style="margin: 8px 0 0 0; font-size: 14px;">Get a quick traffic-light assessment of your agency's compliance status across 10 key domains.</p>
      </div>
      
      <div style="${emailStyles.featureCard}">
        <strong style="color: #166534;">✅ MUI Reporting Guide</strong>
        <p style="margin: 8px 0 0 0; font-size: 14px;">Step-by-step guidance for Major Unusual Incident reporting requirements.</p>
      </div>
      
      <div style="${emailStyles.featureCard}">
        <strong style="color: #166534;">✅ Waiver Comparison Tool</strong>
        <p style="margin: 8px 0 0 0; font-size: 14px;">Compare Ohio DD waivers side-by-side to understand differences.</p>
      </div>
      
      <div style="${emailStyles.featureCard}">
        <strong style="color: #166534;">✅ LifeCourse Framework</strong>
        <p style="margin: 8px 0 0 0; font-size: 14px;">Interactive exploration of person-centered planning domains.</p>
      </div>
      
      <div style="${emailStyles.featureCard}">
        <strong style="color: #166534;">✅ Billable Services Guide</strong>
        <p style="margin: 8px 0 0 0; font-size: 14px;">Understand what services can be billed and maximize revenue.</p>
      </div>
      
      <div style="${emailStyles.featureCard}">
        <strong style="color: #166534;">✅ DODD Changes Feed</strong>
        <p style="margin: 8px 0 0 0; font-size: 14px;">Stay updated on Ohio DODD regulatory changes and announcements.</p>
      </div>
      
      <div style="text-align: center;">
        <a href="${baseUrl}/#free-tools" style="${emailStyles.button}">Explore Free Tools</a>
      </div>
      
      <div style="${emailStyles.alertInfo}">
        <strong>💡 Pro Tip:</strong> Start with the Compliance Snapshot — it takes just 5 minutes and gives you a clear picture of where you stand!
      </div>
    </div>
  `;
  
  return {
    subject: `🎁 ${firstName}, here are your FREE compliance tools`,
    html: getEmailWrapper(content),
  };
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Find pending onboarding emails that are due
    const now = new Date().toISOString();
    const { data: pendingEmails, error: fetchError } = await supabase
      .from("notifications")
      .select("*")
      .eq("type", "onboarding")
      .is("sent_at", null)
      .lte("scheduled_for", now)
      .limit(50);

    if (fetchError) throw fetchError;

    console.log(`Found ${pendingEmails?.length || 0} pending onboarding emails`);

    let sent = 0;
    for (const notification of pendingEmails || []) {
      const metadata = notification.metadata as any;
      const { email, firstName, agencyName, email_type, day } = metadata;

      let emailContent;
      if (email_type === "free_features" || day === 2) {
        emailContent = getDay2FreeFeaturesEmail(firstName);
      } else if (email_type === "followup" || day === 3) {
        // Use existing followup template
        emailContent = {
          subject: `${firstName}, how's your compliance journey going?`,
          html: getEmailWrapper(`
            <h1 style="${emailStyles.title}">How's It Going, ${firstName}?</h1>
            <p style="${emailStyles.subtitle}">Quick check-in from Compliance Compass</p>
            
            <div style="${emailStyles.content}">
              <p>It's been a few days since you joined — we wanted to check in!</p>
              
              <div style="${emailStyles.alertSuccess}">
                <strong>💡 Quick Tip:</strong> The Compliance Snapshot takes just 5 minutes and shows you exactly where to focus.
              </div>
              
              <h3 style="color: #1a365d;">Have You Tried These Yet?</h3>
              <ul style="${emailStyles.list}">
                <li style="${emailStyles.listItem}"><strong>Compliance Snapshot</strong> – Quick compliance assessment</li>
                <li style="${emailStyles.listItem}"><strong>MUI Guide</strong> – Major Unusual Incident reporting</li>
                <li style="${emailStyles.listItem}"><strong>Install the App</strong> – Access FDC on mobile</li>
              </ul>
              
              <div style="text-align: center;">
                <a href="${baseUrl}/snapshot" style="${emailStyles.button}">Take Compliance Snapshot</a>
              </div>
            </div>
          `),
        };
      } else {
        // Skip welcome emails (already sent immediately)
        await supabase
          .from("notifications")
          .update({ sent_at: now })
          .eq("id", notification.id);
        continue;
      }

      try {
        await resend.emails.send({
          from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
          to: [email],
          subject: emailContent.subject,
          html: emailContent.html,
        });

        await supabase
          .from("notifications")
          .update({ sent_at: now })
          .eq("id", notification.id);

        sent++;
        console.log(`Sent Day ${day} email to ${email}`);
      } catch (emailError) {
        console.error(`Failed to send email to ${email}:`, emailError);
      }
    }

    return new Response(
      JSON.stringify({ success: true, sent }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in send-onboarding-sequence:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
