import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

// Restrict to cron / admin invocations: require a shared secret OR an admin JWT.
async function authorizeRequest(req: Request): Promise<boolean> {
  const cronSecret = Deno.env.get("CRON_SECRET");
  const provided = req.headers.get("x-cron-secret");
  if (cronSecret && provided && provided === cronSecret) return true;

  const authHeader = req.headers.get("Authorization");
  if (!authHeader || !SUPABASE_URL) return false;
  try {
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const authClient = createClient(SUPABASE_URL, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user } } = await authClient.auth.getUser();
    if (!user) return false;
    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY!);
    const { data: roles } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .limit(1);
    return !!(roles && roles.length > 0);
  } catch (_e) {
    return false;
  }
}


// Behavioral segments
type Segment = 
  | "opened_not_clicked"      // Opened email but didn't click any link
  | "clicked_not_converted"   // Clicked link but didn't sign up
  | "engaged_not_active"      // Signed up but not active
  | "cold_lead";              // No engagement at all

// Segment-specific email templates
const SEGMENT_TEMPLATES = {
  opened_not_clicked: {
    subject_variants: [
      { id: "curiosity", subject: "Did something catch your eye?" },
      { id: "value", subject: "Here's what you're missing..." },
      { id: "direct", subject: "Quick question about compliance" },
    ],
    template: "opened_not_clicked",
  },
  clicked_not_converted: {
    subject_variants: [
      { id: "objection", subject: "Is something holding you back?" },
      { id: "social", subject: "500+ agencies made the switch — here's why" },
      { id: "value", subject: "Unlock your full compliance toolkit" },
    ],
    template: "clicked_not_converted",
  },
  engaged_not_active: {
    subject_variants: [
      { id: "reactivate", subject: "We miss you! Here's what's new" },
      { id: "value", subject: "Your compliance score needs attention" },
    ],
    template: "engaged_not_active",
  },
  cold_lead: {
    subject_variants: [
      { id: "last_chance", subject: "Should I close your file?" },
      { id: "new_angle", subject: "Compliance doesn't have to be hard" },
    ],
    template: "cold_lead",
  },
};

// Generate tracked link
const generateTrackedLink = (url: string, email: string, linkId: string, campaign: string) => {
  const baseUrl = SUPABASE_URL || "https://wsnrbiavnlmjxadarsbd.supabase.co";
  const params = new URLSearchParams({
    email: encodeURIComponent(email),
    lid: linkId,
    url: encodeURIComponent(url),
    campaign,
    utm_source: "email",
    utm_medium: "behavioral_automation",
    utm_campaign: campaign,
  });
  return `${baseUrl}/functions/v1/track-email-click?${params.toString()}`;
};

// Generate tracking pixel URL
const generateTrackingPixel = (email: string, campaign: string, template: string, subjectVariant: string) => {
  const baseUrl = SUPABASE_URL || "https://wsnrbiavnlmjxadarsbd.supabase.co";
  const params = new URLSearchParams({
    e: encodeURIComponent(email),
    c: campaign,
    t: template,
    sv: subjectVariant,
  });
  return `${baseUrl}/functions/v1/track-email-open?${params.toString()}`;
};

// Generate unsubscribe link
const generateUnsubscribeLink = (email: string) => {
  return `https://dodd-compliance-compass.lovable.app/email-preferences?email=${encodeURIComponent(email)}`;
};

const getSegmentEmailContent = (
  segment: Segment,
  email: string,
  name: string,
  subjectVariantId: string
) => {
  const firstName = name?.split(" ")[0] || "there";
  const campaign = `behavioral_${segment}`;
  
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
  const unsubscribeLink = generateUnsubscribeLink(email);
  const trackingPixelUrl = generateTrackingPixel(email, campaign, segment, subjectVariantId);

  const footerHtml = `
    <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
      <p style="color: #999; font-size: 12px;">
        © ${new Date().getFullYear()} Focused Driven Compliance Advisors, LLC<br>
        <a href="${unsubscribeLink}" style="color: #999;">Manage email preferences</a>
      </p>
      <img src="${trackingPixelUrl}" width="1" height="1" alt="" style="display:none;" />
    </div>
  `;

  const templates: Record<Segment, { html: string; text: string }> = {
    opened_not_clicked: {
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1a1a2e;">Hey ${firstName},</h1>
          <p>I noticed you opened my last email but didn't get a chance to check out the FocusOS Snapshot.</p>
          <p>Totally get it — busy days happen!</p>
          <p>Here's what makes the Snapshot worth 5 minutes:</p>
          <ul style="line-height: 1.8;">
            <li><strong>Instant score</strong> across 5 compliance domains</li>
            <li><strong>Zero signup required</strong> — just answer a few questions</li>
            <li><strong>Personalized tips</strong> you can implement today</li>
          </ul>
          <p style="margin: 30px 0;">
            <a href="${snapshotLink}" 
               style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              Get Your Score Now →
            </a>
          </p>
          <p style="color: #666;">No strings attached. Just actionable insights.</p>
          <p>Best,<br>The FocusOS Team</p>
          ${footerHtml}
        </div>
      `,
      text: `Hey ${firstName},\n\nI noticed you opened my last email but didn't get a chance to check out the FocusOS Snapshot.\n\nHere's what makes it worth 5 minutes:\n- Instant score across 5 compliance domains\n- Zero signup required\n- Personalized tips you can implement today\n\nGet your score: ${snapshotLink}\n\nBest,\nThe FocusOS Team\n\nManage preferences: ${unsubscribeLink}`,
    },
    clicked_not_converted: {
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1a1a2e;">Hey ${firstName},</h1>
          <p>I saw you checked out our compliance tools — that's awesome!</p>
          <p>I'm curious: <strong>what's holding you back from signing up?</strong></p>
          <p>If it's any of these, I want you to know:</p>
          <ul style="line-height: 1.8;">
            <li><strong>"Is it really free?"</strong> — Yes! No credit card, no trial limits for core features</li>
            <li><strong>"Will it take too long?"</strong> — 5 minutes to set up, saves 10+ hours/week</li>
            <li><strong>"Is it DODD-specific?"</strong> — Built by Ohio compliance experts, for Ohio agencies</li>
          </ul>
          <p style="margin: 30px 0;">
            <a href="${authLink}" 
               style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              Start Your Free Account →
            </a>
          </p>
          <p style="color: #666;">Or just reply to this email — I'd love to hear what's on your mind.</p>
          <p>Best,<br>The FocusOS Team</p>
          ${footerHtml}
        </div>
      `,
      text: `Hey ${firstName},\n\nI saw you checked out our compliance tools — that's awesome!\n\nI'm curious: what's holding you back from signing up?\n\nIf it's any of these, I want you to know:\n- "Is it really free?" — Yes! No credit card required\n- "Will it take too long?" — 5 minutes to set up\n- "Is it DODD-specific?" — Built by Ohio experts\n\nStart free: ${authLink}\n\nOr just reply to this email — I'd love to hear what's on your mind.\n\nBest,\nThe FocusOS Team\n\nManage preferences: ${unsubscribeLink}`,
    },
    engaged_not_active: {
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1a1a2e;">We miss you, ${firstName}!</h1>
          <p>It's been a while since you logged into FocusOS.</p>
          <ul style="line-height: 1.8;">
            <li>🆕 Updated DODD regulation tracker with real-time alerts</li>
            <li>📋 New template library for common compliance docs</li>
            <li>📊 Enhanced dashboard with compliance score trends</li>
          </ul>
          <p style="margin: 30px 0;">
            <a href="${authLink}" 
               style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              See What's New →
            </a>
          </p>
          <p>Best,<br>The FocusOS Team</p>
          ${footerHtml}
        </div>
      `,
      text: `We miss you, ${firstName}!\n\nIt's been a while since you logged in. Here's what's new:\n\n- Updated DODD regulation tracker\n- New template library\n- Enhanced dashboard with trends\n\nSee what's new: ${authLink}\n\nBest,\nThe FocusOS Team\n\nManage preferences: ${unsubscribeLink}`,
    },
    cold_lead: {
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #1a1a2e;">Should I close your file, ${firstName}?</h1>
          <p>I've sent a few emails about our free compliance tools, but haven't heard back from you.</p>
          <p>No worries if it's not the right time — I just don't want to keep emailing if you're not interested.</p>
          <p><strong>If you still want to:</strong></p>
          <ul style="line-height: 1.8;">
            <li>Get a free compliance score in 5 minutes</li>
            <li>Access DODD-specific resources and templates</li>
            <li>Join 500+ Ohio agencies who trust our tools</li>
          </ul>
          <p style="margin: 30px 0;">
            <a href="${snapshotLink}" 
               style="background: linear-gradient(135deg, #E07A5F, #f59e0b); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
              Yes, Keep Me Updated →
            </a>
          </p>
          <p style="color: #666;">If I don't hear from you, I'll stop emailing. Thanks for your time either way!</p>
          <p>Best,<br>The FocusOS Team</p>
          ${footerHtml}
        </div>
      `,
      text: `Should I close your file, ${firstName}?\n\nI've sent a few emails but haven't heard back. No worries if it's not the right time.\n\nIf you still want to get a free compliance score and access DODD resources, click here: ${snapshotLink}\n\nIf I don't hear from you, I'll stop emailing.\n\nBest,\nThe FocusOS Team\n\nManage preferences: ${unsubscribeLink}`,
    },
  };

  return templates[segment];
};

async function sendEmail(to: string, subject: string, html: string, text: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: "FocusOS™ <notifications@focuseddrivencompliance.com>",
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

async function analyzeAndSegmentLeads(supabase: any) {
  const now = new Date();
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  // Get all email opens from last 7 days
  const { data: opens } = await supabase
    .from("email_opens")
    .select("email, campaign, opened_at")
    .gte("opened_at", sevenDaysAgo.toISOString());

  // Get all email clicks from last 7 days
  const { data: clicks } = await supabase
    .from("email_link_clicks")
    .select("email, campaign, clicked_at, link_url")
    .gte("clicked_at", sevenDaysAgo.toISOString());

  // Get all leads/followups
  const { data: leads } = await supabase
    .from("consultation_followups")
    .select("email, name, status, created_at")
    .gte("created_at", sevenDaysAgo.toISOString());

  // Build email behavior map
  const emailBehavior = new Map<string, {
    name: string;
    opened: boolean;
    clicked: boolean;
    converted: boolean;
    lastOpen?: Date;
    lastClick?: Date;
  }>();

  // Process opens
  opens?.forEach((open: any) => {
    const existing = emailBehavior.get(open.email) || {
      name: "",
      opened: false,
      clicked: false,
      converted: false,
    };
    existing.opened = true;
    existing.lastOpen = new Date(open.opened_at);
    emailBehavior.set(open.email, existing);
  });

  // Process clicks
  clicks?.forEach((click: any) => {
    const existing = emailBehavior.get(click.email) || {
      name: "",
      opened: false,
      clicked: false,
      converted: false,
    };
    existing.clicked = true;
    existing.lastClick = new Date(click.clicked_at);
    // Check if they clicked auth/signup link
    if (click.link_url?.includes("/auth")) {
      existing.converted = true;
    }
    emailBehavior.set(click.email, existing);
  });

  // Add names from leads
  leads?.forEach((lead: any) => {
    const existing = emailBehavior.get(lead.email);
    if (existing) {
      existing.name = lead.name;
    }
  });

  // Segment leads
  const segments: Record<Segment, { email: string; name: string }[]> = {
    opened_not_clicked: [],
    clicked_not_converted: [],
    engaged_not_active: [],
    cold_lead: [],
  };

  emailBehavior.forEach((behavior, email) => {
    if (behavior.opened && !behavior.clicked) {
      segments.opened_not_clicked.push({ email, name: behavior.name });
    } else if (behavior.clicked && !behavior.converted) {
      segments.clicked_not_converted.push({ email, name: behavior.name });
    }
  });

  // Find cold leads (leads with emails sent but no opens at all)
  const allLeadEmails = new Set<string>(leads?.map((l: any) => l.email as string) || []);
  const openedEmails = new Set<string>(opens?.map((o: any) => o.email as string) || []);
  
  allLeadEmails.forEach((email: string) => {
    if (!openedEmails.has(email)) {
      const lead = leads?.find((l: any) => l.email === email);
      if (lead) {
        segments.cold_lead.push({ email: email as string, name: lead.name as string });
      }
    }
  });

  return segments;
}

async function processSegmentedFollowups(supabase: any) {
  const segments = await analyzeAndSegmentLeads(supabase);
  
  const results = {
    analyzed: 0,
    sent: 0,
    segments: {} as Record<string, number>,
    errors: 0,
  };

  // Process each segment
  for (const [segmentKey, leads] of Object.entries(segments)) {
    const segment = segmentKey as Segment;
    const templateConfig = SEGMENT_TEMPLATES[segment];
    
    results.segments[segment] = leads.length;
    
    // Only process up to 10 per segment per run to avoid rate limits
    const leadsToProcess = leads.slice(0, 10);
    
    for (const lead of leadsToProcess) {
      try {
        results.analyzed++;
        
        // Check if we already sent a behavioral email to this person recently
        const { data: existingSegment } = await supabase
          .from("lead_behavior_segments")
          .select("*")
          .eq("email", lead.email)
          .eq("segment", segment)
          .single();

        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        
        if (existingSegment?.last_email_sent_at && 
            new Date(existingSegment.last_email_sent_at) > oneDayAgo) {
          console.log(`Skipping ${lead.email} - already emailed recently`);
          continue;
        }

        // Check email preferences
        const { data: prefs } = await supabase
          .from("email_preferences")
          .select("marketing_emails, unsubscribed_all")
          .eq("email", lead.email)
          .single();

        if (prefs?.unsubscribed_all || prefs?.marketing_emails === false) {
          console.log(`Skipping ${lead.email} - unsubscribed`);
          continue;
        }

        // Select random subject variant
        const variants = templateConfig.subject_variants;
        const variant = variants[Math.floor(Math.random() * variants.length)];
        
        // Get email content
        const content = getSegmentEmailContent(segment, lead.email, lead.name, variant.id);
        
        // Send email
        await sendEmail(lead.email, variant.subject, content.html, content.text);
        
        // Update or create segment record
        if (existingSegment) {
          await supabase
            .from("lead_behavior_segments")
            .update({
              last_email_sent_at: new Date().toISOString(),
              emails_sent: (existingSegment.emails_sent || 0) + 1,
              behavioral_followup_step: (existingSegment.behavioral_followup_step || 0) + 1,
            })
            .eq("id", existingSegment.id);
        } else {
          await supabase
            .from("lead_behavior_segments")
            .insert({
              email: lead.email,
              segment,
              last_email_sent_at: new Date().toISOString(),
              emails_sent: 1,
              behavioral_followup_step: 1,
            });
        }

        results.sent++;
        console.log(`Sent ${segment} email to ${lead.email}`);
        
      } catch (err) {
        console.error(`Error processing ${lead.email}:`, err);
        results.errors++;
      }
    }
  }

  return results;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Restrict to cron secret or admin user — this function reads leads and triggers bulk emails
  const authorized = await authorizeRequest(req);
  if (!authorized) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY not configured");
    }

    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
    
    // Check if this is an analyze-only request
    const url = new URL(req.url);
    const analyzeOnly = url.searchParams.get("analyze") === "true";
    
    if (analyzeOnly) {
      const segments = await analyzeAndSegmentLeads(supabase);
      return new Response(
        JSON.stringify({
          success: true,
          segments: {
            opened_not_clicked: segments.opened_not_clicked.length,
            clicked_not_converted: segments.clicked_not_converted.length,
            engaged_not_active: segments.engaged_not_active.length,
            cold_lead: segments.cold_lead.length,
          },
          details: segments,
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    const results = await processSegmentedFollowups(supabase);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Behavioral segmentation processed",
        results,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: any) {
    console.error("Error in behavioral-segmentation:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
