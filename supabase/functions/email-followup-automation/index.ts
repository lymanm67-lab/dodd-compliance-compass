import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

interface FollowUpLead {
  id: string;
  email: string;
  name: string;
  primary_need: string | null;
  sequence_step: number;
  created_at: string;
  scheduled_for: string;
}

// Subject line A/B test variants
const SUBJECT_VARIANTS = {
  reminder_snapshot: {
    variants: [
      { id: "control", subject: "Your free compliance check is waiting" },
      { id: "urgency", subject: "⏰ Don't let compliance gaps catch you off guard" },
      { id: "benefit", subject: "See your compliance score in 5 minutes (free)" },
    ],
  },
  value_content: {
    variants: [
      { id: "control", subject: "3 compliance gaps most agencies miss" },
      { id: "curiosity", subject: "The #1 thing surveyors look for (that agencies forget)" },
      { id: "social", subject: "Why 500+ agencies avoid these common mistakes" },
    ],
  },
  final_reminder: {
    variants: [
      { id: "control", subject: "Last chance: Free compliance assessment" },
      { id: "fomo", subject: "We're closing this offer soon..." },
      { id: "personal", subject: "Quick question about your agency" },
    ],
  },
  post_snapshot_value: {
    variants: [
      { id: "control", subject: "Here's how to act on your compliance score" },
      { id: "action", subject: "Your 3-step action plan is ready" },
    ],
  },
  free_tools_intro: {
    variants: [
      { id: "control", subject: "Free tools to fix your top compliance gaps" },
      { id: "value", subject: "10+ hours saved weekly — here's how" },
    ],
  },
  social_proof: {
    variants: [
      { id: "control", subject: "Join 500+ agencies who passed their last audit" },
      { id: "testimonial", subject: "\"Our last survey was citation-free\" — Sarah M." },
    ],
  },
};

// Get random subject variant for A/B testing
const getSubjectVariant = (template: string) => {
  const config = SUBJECT_VARIANTS[template as keyof typeof SUBJECT_VARIANTS];
  if (!config) return { id: "control", subject: "Compliance Update" };
  const randomIndex = Math.floor(Math.random() * config.variants.length);
  return config.variants[randomIndex];
};

// Email sequence templates
const EMAIL_SEQUENCES = {
  // Sequence for leads who captured email but didn't start snapshot
  email_to_snapshot: [
    {
      delay_hours: 24,
      template: "reminder_snapshot",
    },
    {
      delay_hours: 72,
      template: "value_content",
    },
    {
      delay_hours: 168, // 7 days
      template: "final_reminder",
    },
  ],
  // Sequence for leads who started snapshot but didn't complete
  snapshot_to_complete: [
    {
      delay_hours: 2,
      template: "incomplete_snapshot",
    },
    {
      delay_hours: 48,
      template: "score_waiting",
    },
  ],
  // Sequence for leads who completed snapshot but didn't sign up
  snapshot_to_signup: [
    {
      delay_hours: 24,
      template: "post_snapshot_value",
    },
    {
      delay_hours: 72,
      template: "free_tools_intro",
    },
    {
      delay_hours: 168,
      template: "social_proof",
    },
  ],
};

// Generate tracked link
const generateTrackedLink = (url: string, email: string, linkId: string, campaign: string) => {
  const baseUrl = Deno.env.get("SUPABASE_URL") || "https://wsnrbiavnlmjxadarsbd.supabase.co";
  const params = new URLSearchParams({
    email: encodeURIComponent(email),
    lid: linkId,
    url: encodeURIComponent(url),
    campaign,
    utm_source: "email",
    utm_medium: "automation",
    utm_campaign: campaign,
  });
  return `${baseUrl}/functions/v1/track-email-click?${params.toString()}`;
};

// Generate unsubscribe link
const generateUnsubscribeLink = (email: string, token?: string) => {
  const baseUrl = "https://dodd-compliance-compass.lovable.app/email-preferences";
  const params = new URLSearchParams({ email });
  if (token) params.set("token", token);
  return `${baseUrl}?${params.toString()}`;
};

// Generate tracking pixel URL
const generateTrackingPixel = (email: string, campaign: string, template: string, subjectVariant: string) => {
  const baseUrl = Deno.env.get("SUPABASE_URL") || "https://wsnrbiavnlmjxadarsbd.supabase.co";
  const params = new URLSearchParams({
    e: encodeURIComponent(email),
    c: campaign,
    t: template,
    sv: subjectVariant,
  });
  return `${baseUrl}/functions/v1/track-email-open?${params.toString()}`;
};

const getEmailTemplate = (template: string, lead: FollowUpLead & { unsubscribe_token?: string }, subjectVariant: string) => {
  const firstName = lead.name?.split(" ")[0] || "there";
  const email = lead.email;
  const campaign = `followup_${template}`;
  
  // Generate tracked links
  const snapshotLink = generateTrackedLink(
    "https://dodd-compliance-compass.lovable.app/snapshot",
    email,
    "snapshot_cta",
    campaign
  );
  const authLink = generateTrackedLink(
    "https://dodd-compliance-compass.lovable.app/auth",
    email,
    "signup_cta",
    campaign
  );
  const unsubscribeLink = generateUnsubscribeLink(email, lead.unsubscribe_token);
  const trackingPixelUrl = generateTrackingPixel(email, campaign, template, subjectVariant);
  
  const footerHtml = `
    <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
      <p style="color: #999; font-size: 12px;">
        © ${new Date().getFullYear()} Focused Driven Compliance Advisors, LLC<br>
        <a href="${unsubscribeLink}" style="color: #999;">Manage email preferences</a> | 
        <a href="${unsubscribeLink}" style="color: #999;">Unsubscribe</a>
      </p>
      <img src="${trackingPixelUrl}" width="1" height="1" alt="" style="display:none;" />
    </div>
  `;
  
  const templates: Record<string, { html: string; text: string }> = {
    reminder_snapshot: {
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1a1a2e;">Hey ${firstName},</h1>
          <p>You signed up for our free compliance resources, but haven't taken your <strong>5-minute Compliance Snapshot</strong> yet.</p>
          <p>This quick assessment will show you:</p>
          <ul>
            <li>Your current compliance score across 5 key domains</li>
            <li>Specific gaps that could trip you up during surveys</li>
            <li>Actionable fixes you can implement today</li>
          </ul>
          <p style="margin: 30px 0;">
            <a href="${snapshotLink}" 
               style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              Take Your Free Snapshot →
            </a>
          </p>
          <p style="color: #666;">It takes just 5 minutes and requires no signup.</p>
          <p>Best,<br>The Compliance Compass Team</p>
          ${footerHtml}
        </div>
      `,
      text: `Hey ${firstName},\n\nYou signed up for our free compliance resources, but haven't taken your 5-minute Compliance Snapshot yet.\n\nThis quick assessment will show you your current compliance score, specific gaps, and actionable fixes.\n\nTake your free snapshot: ${snapshotLink}\n\nBest,\nThe Compliance Compass Team\n\nManage preferences: ${unsubscribeLink}`,
    },
    value_content: {
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1a1a2e;">3 Compliance Gaps Most Agencies Miss</h1>
          <p>Hey ${firstName},</p>
          <p>After working with hundreds of Ohio DODD agencies, we've identified the three most common compliance blind spots:</p>
          <ol>
            <li><strong>Outdated Training Records</strong> - Staff certifications that expired without anyone noticing</li>
            <li><strong>Missing Documentation</strong> - Critical forms that aren't where they should be</li>
            <li><strong>Policy Inconsistencies</strong> - Policies that don't match current DODD requirements</li>
          </ol>
          <p>Want to know if these affect your agency?</p>
          <p style="margin: 30px 0;">
            <a href="${snapshotLink}" 
               style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              Check Your Compliance Score →
            </a>
          </p>
          <p>Best,<br>The Compliance Compass Team</p>
          ${footerHtml}
        </div>
      `,
      text: `3 Compliance Gaps Most Agencies Miss\n\nHey ${firstName},\n\nAfter working with hundreds of Ohio DODD agencies, we've identified the three most common compliance blind spots:\n\n1. Outdated Training Records\n2. Missing Documentation\n3. Policy Inconsistencies\n\nWant to know if these affect your agency?\n\nCheck your score: ${snapshotLink}\n\nBest,\nThe Compliance Compass Team\n\nManage preferences: ${unsubscribeLink}`,
    },
    final_reminder: {
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1a1a2e;">Last Chance: Your Free Assessment</h1>
          <p>Hey ${firstName},</p>
          <p>This is my last email about our free Compliance Snapshot.</p>
          <p>I don't want to keep bugging you, but I also don't want you to miss out on a free tool that could save you hours of stress before your next survey.</p>
          <p><strong>500+ Ohio agencies</strong> have used this assessment to identify and fix compliance gaps before surveyors found them.</p>
          <p style="margin: 30px 0;">
            <a href="${snapshotLink}" 
               style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              Take the 5-Minute Assessment →
            </a>
          </p>
          <p style="color: #666;">No signup required. No credit card. Just actionable insights.</p>
          <p>All the best,<br>The Compliance Compass Team</p>
          ${footerHtml}
        </div>
      `,
      text: `Last Chance: Your Free Assessment\n\nHey ${firstName},\n\nThis is my last email about our free Compliance Snapshot.\n\n500+ Ohio agencies have used this assessment to identify and fix compliance gaps before surveyors found them.\n\nTake the assessment: ${snapshotLink}\n\nNo signup required. No credit card. Just actionable insights.\n\nAll the best,\nThe Compliance Compass Team\n\nManage preferences: ${unsubscribeLink}`,
    },
    post_snapshot_value: {
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1a1a2e;">Your Next Steps After the Snapshot</h1>
          <p>Hey ${firstName},</p>
          <p>Thanks for completing your Compliance Snapshot! Now let's turn those insights into action.</p>
          <p><strong>Here's what successful agencies do next:</strong></p>
          <ol>
            <li>Create a free account to save your results</li>
            <li>Use our 90-Day Game Plan to prioritize fixes</li>
            <li>Track progress with our compliance calendar</li>
          </ol>
          <p style="margin: 30px 0;">
            <a href="${authLink}" 
               style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              Create Your Free Account →
            </a>
          </p>
          <p>Best,<br>The Compliance Compass Team</p>
          ${footerHtml}
        </div>
      `,
      text: `Your Next Steps After the Snapshot\n\nHey ${firstName},\n\nThanks for completing your Compliance Snapshot! Now let's turn those insights into action.\n\nHere's what successful agencies do next:\n1. Create a free account to save your results\n2. Use our 90-Day Game Plan to prioritize fixes\n3. Track progress with our compliance calendar\n\nCreate your free account: ${authLink}\n\nBest,\nThe Compliance Compass Team\n\nManage preferences: ${unsubscribeLink}`,
    },
    free_tools_intro: {
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1a1a2e;">Free Tools to Fix Your Top Gaps</h1>
          <p>Hey ${firstName},</p>
          <p>Based on your Snapshot results, here are free tools that can help:</p>
          <ul>
            <li><strong>Training Matrix</strong> - Track all staff certifications in one place</li>
            <li><strong>DODD Forms Library</strong> - Quick access to required forms</li>
            <li><strong>Compliance Calendar</strong> - Never miss a deadline</li>
          </ul>
          <p>All of these are included in our free tier - no credit card required.</p>
          <p style="margin: 30px 0;">
            <a href="${authLink}" 
               style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              Access Free Tools →
            </a>
          </p>
          <p>Best,<br>The Compliance Compass Team</p>
          ${footerHtml}
        </div>
      `,
      text: `Free Tools to Fix Your Top Gaps\n\nHey ${firstName},\n\nBased on your Snapshot results, here are free tools that can help:\n\n- Training Matrix - Track all staff certifications\n- DODD Forms Library - Quick access to required forms\n- Compliance Calendar - Never miss a deadline\n\nAll included in our free tier.\n\nAccess free tools: ${authLink}\n\nBest,\nThe Compliance Compass Team\n\nManage preferences: ${unsubscribeLink}`,
    },
    social_proof: {
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1a1a2e;">Join 500+ Agencies Who Pass DODD Audits</h1>
          <p>Hey ${firstName},</p>
          <p>Here's what other agency directors are saying:</p>
          <blockquote style="border-left: 4px solid #E07A5F; padding-left: 20px; margin: 20px 0; font-style: italic;">
            "This platform saved us 10+ hours weekly on compliance tracking. Our last survey was citation-free!"
            <br><br>— Sarah M., Agency Director
          </blockquote>
          <p>Ready to join them?</p>
          <p style="margin: 30px 0;">
            <a href="${authLink}" 
               style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              Start Your Free Account →
            </a>
          </p>
          <p>Best,<br>The Compliance Compass Team</p>
          ${footerHtml}
        </div>
      `,
      text: `Join 500+ Agencies Who Pass DODD Audits\n\nHey ${firstName},\n\nHere's what other agency directors are saying:\n\n"This platform saved us 10+ hours weekly on compliance tracking. Our last survey was citation-free!" — Sarah M., Agency Director\n\nReady to join them?\n\nStart your free account: ${authLink}\n\nBest,\nThe Compliance Compass Team\n\nManage preferences: ${unsubscribeLink}`,
    },
  };

  return templates[template] || templates.reminder_snapshot;
};

async function sendEmail(to: string, subject: string, html: string, text: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: "Compliance Compass <notifications@focuseddrivencompliance.com>",
      to: [to],
      subject,
      html,
      text,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to send email: ${error}`);
  }

  return response.json();
}

async function processFollowups(supabase: any) {
  const now = new Date();
  
  // Get leads that need follow-up (scheduled_for has passed and status is pending)
  const { data: pendingLeads, error } = await supabase
    .from("consultation_followups")
    .select("*")
    .eq("status", "pending")
    .lte("scheduled_for", now.toISOString())
    .order("created_at", { ascending: true })
    .limit(50);

  if (error) {
    console.error("Error fetching pending leads:", error);
    throw error;
  }

  console.log(`Processing ${pendingLeads?.length || 0} pending follow-ups`);

  const results = {
    processed: 0,
    sent: 0,
    completed: 0,
    errors: 0,
  };

  for (const lead of pendingLeads || []) {
    try {
      results.processed++;

      // Determine which sequence based on primary_need
      const sequenceType = lead.primary_need?.includes("snapshot") 
        ? "snapshot_to_signup" 
        : "email_to_snapshot";
      
      const sequence = EMAIL_SEQUENCES[sequenceType as keyof typeof EMAIL_SEQUENCES];
      const currentStep = lead.sequence_step || 0;

      // Check if sequence is complete
      if (currentStep >= sequence.length) {
        await supabase
          .from("consultation_followups")
          .update({ status: "completed" })
          .eq("id", lead.id);
        results.completed++;
        continue;
      }

      const stepConfig = sequence[currentStep];
      
      // Get A/B tested subject line
      const subjectVariant = getSubjectVariant(stepConfig.template);
      const template = getEmailTemplate(stepConfig.template, lead, subjectVariant.id);

      // Send email with A/B tested subject
      await sendEmail(
        lead.email,
        subjectVariant.subject,
        template.html,
        template.text
      );

      // Calculate next follow-up time
      const nextStep = currentStep + 1;
      const nextSchedule = nextStep < sequence.length
        ? new Date(now.getTime() + sequence[nextStep].delay_hours * 60 * 60 * 1000)
        : null;

      // Update lead record
      await supabase
        .from("consultation_followups")
        .update({
          sequence_step: nextStep,
          sent_at: now.toISOString(),
          scheduled_for: nextSchedule?.toISOString() || now.toISOString(),
          status: nextStep >= sequence.length ? "completed" : "pending",
        })
        .eq("id", lead.id);

      results.sent++;
      console.log(`Sent follow-up to ${lead.email} (step ${nextStep})`);

    } catch (err) {
      console.error(`Error processing lead ${lead.id}:`, err);
      results.errors++;
    }
  }

  return results;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY not configured");
    }

    const supabase = createClient(
      SUPABASE_URL!,
      SUPABASE_SERVICE_ROLE_KEY!
    );

    const results = await processFollowups(supabase);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Email follow-up automation processed",
        results,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: any) {
    console.error("Error in email-followup-automation:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
