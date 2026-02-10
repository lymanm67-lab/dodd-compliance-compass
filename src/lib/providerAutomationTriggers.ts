import { ProviderTypeId } from "@/constants/providerTypes";

export interface ProviderTrigger {
  id: string;
  label: string;
  description: string;
  providerTypes: ProviderTypeId[] | "all";
}

export interface ProviderStepType {
  id: string;
  label: string;
  providerTypes: ProviderTypeId[] | "all";
}

export const PROVIDER_TRIGGERS: ProviderTrigger[] = [
  // Shared
  { id: "tag_added", label: "Tag is Added", description: "When a specific tag is applied to a contact", providerTypes: "all" },
  { id: "contact_created", label: "Contact Created", description: "When a new contact is added", providerTypes: "all" },
  { id: "campaign_opened", label: "Campaign Opened", description: "When a recipient opens a campaign email", providerTypes: "all" },
  { id: "campaign_clicked", label: "Link Clicked", description: "When a recipient clicks a link in an email", providerTypes: "all" },
  { id: "manual", label: "Manual Trigger", description: "Start automation manually", providerTypes: "all" },

  // Consultant
  { id: "pipeline_stage_changed", label: "Pipeline Stage Changed", description: "When a CRM client moves stages", providerTypes: ["consultant"] },
  { id: "proposal_sent", label: "Proposal Sent", description: "When a proposal is generated and sent", providerTypes: ["consultant"] },
  { id: "webinar_registered", label: "Webinar Registration", description: "When someone registers for a webinar", providerTypes: ["consultant"] },
  { id: "webinar_no_show", label: "Webinar No-Show", description: "When a registrant doesn't attend", providerTypes: ["consultant"] },

  // Residential / Group Home
  { id: "cert_expiring", label: "Certification Expiring", description: "When a staff certification is expiring soon", providerTypes: ["group-home", "icf", "shared-living", "home-health", "agency-nonmed"] },
  { id: "staff_onboarded", label: "Staff Onboarded", description: "When a new staff member completes onboarding", providerTypes: ["group-home", "icf", "shared-living", "home-health"] },

  // Home Health
  { id: "poc_due", label: "POC Update Due", description: "When a Plan of Care update is due", providerTypes: ["home-health"] },
  { id: "evv_missed", label: "EVV Clock-In Missed", description: "When an EVV visit is missed", providerTypes: ["home-health", "group-home"] },

  // NEMT
  { id: "trip_completed", label: "Trip Completed", description: "When a transport trip is completed", providerTypes: ["medical-transport"] },
  { id: "driver_application", label: "Driver Application", description: "When a new driver application is received", providerTypes: ["medical-transport"] },
];

// New triggers for automation templates
export const TEMPLATE_TRIGGERS: ProviderTrigger[] = [
  { id: "contact_created", label: "Contact Created", description: "When a new contact is added", providerTypes: "all" },
  { id: "campaign_unopened", label: "Campaign Unopened (48hrs)", description: "When a recipient hasn't opened after 48 hours", providerTypes: "all" },
];

export function getTriggersForProvider(providerType: ProviderTypeId): ProviderTrigger[] {
  return PROVIDER_TRIGGERS.filter(
    (t) => t.providerTypes === "all" || t.providerTypes.includes(providerType)
  );
}

// Pre-built automation templates
export interface AutomationTemplate {
  id: string;
  name: string;
  description: string;
  trigger_type: string;
  impact: string;
  steps: {
    id: string;
    type: "email" | "wait" | "condition" | "tag" | "score";
    config: Record<string, unknown>;
    label: string;
  }[];
}

export const AUTOMATION_TEMPLATES: AutomationTemplate[] = [
  {
    id: "welcome-drip",
    name: "Welcome Drip Series",
    description: "3-email series automatically sent to new contacts — intro, value highlight, and CTA.",
    trigger_type: "contact_created",
    impact: "30-50% higher engagement vs single email",
    steps: [
      { id: "wd-1", type: "email", config: { subject: "Welcome to {{company}}!", body: "<h2>Welcome!</h2><p>We're excited to have you. Here's what you can expect from us...</p>" }, label: "Welcome Email" },
      { id: "wd-2", type: "wait", config: { days: 2 }, label: "Wait 2 Days" },
      { id: "wd-3", type: "email", config: { subject: "Here's how we help providers like you", body: "<h2>What We Do Best</h2><p>Discover the tools and resources that help HCBS providers stay compliant and grow...</p>" }, label: "Value Highlight Email" },
      { id: "wd-4", type: "wait", config: { days: 3 }, label: "Wait 3 Days" },
      { id: "wd-5", type: "email", config: { subject: "Ready to take the next step?", body: "<h2>Let's Get Started</h2><p>Schedule a free consultation or explore our compliance toolkit today...</p>" }, label: "CTA Email" },
      { id: "wd-6", type: "tag", config: { tag: "welcome-completed" }, label: "Add Tag: welcome-completed" },
      { id: "wd-7", type: "score", config: { adjust: 10 }, label: "Boost Score +10" },
    ],
  },
  {
    id: "unopened-followup",
    name: "Unopened Follow-Up",
    description: "Auto-resend campaigns with a new subject line to contacts who didn't open after 48 hours.",
    trigger_type: "campaign_unopened",
    impact: "Doubles effective reach — recovers 15-25% more opens",
    steps: [
      { id: "uf-1", type: "wait", config: { days: 2 }, label: "Wait 48 Hours" },
      { id: "uf-2", type: "condition", config: { field: "opened", operator: "equals", value: false }, label: "If Not Opened" },
      { id: "uf-3", type: "email", config: { subject: "Did you see this? {{original_subject}}", body: "{{original_body}}" }, label: "Resend with New Subject" },
      { id: "uf-4", type: "score", config: { adjust: -5 }, label: "Lower Score -5 (disengaged)" },
    ],
  },
  {
    id: "auto-lead-scoring",
    name: "Auto Lead Scoring",
    description: "Dynamically adjusts contact scores based on engagement — opens, clicks, and replies bubble hot leads to the top.",
    trigger_type: "campaign_opened",
    impact: "Focus sales effort on ready buyers — 3x conversion lift",
    steps: [
      { id: "als-1", type: "condition", config: { field: "event", operator: "equals", value: "opened" }, label: "If Email Opened" },
      { id: "als-2", type: "score", config: { adjust: 5 }, label: "Score +5 (Opened)" },
      { id: "als-3", type: "condition", config: { field: "event", operator: "equals", value: "clicked" }, label: "If Link Clicked" },
      { id: "als-4", type: "score", config: { adjust: 15 }, label: "Score +15 (Clicked)" },
      { id: "als-5", type: "tag", config: { tag: "engaged" }, label: "Add Tag: engaged" },
      { id: "als-6", type: "condition", config: { field: "score", operator: "gte", value: 75 }, label: "If Score ≥ 75" },
      { id: "als-7", type: "tag", config: { tag: "hot-lead" }, label: "Add Tag: hot-lead" },
      { id: "als-8", type: "email", config: { subject: "🔥 Hot Lead Alert: {{contact_name}}", body: "<h2>Hot Lead Notification</h2><p>{{contact_name}} ({{contact_email}}) has reached a score of {{score}}. Their recent activity includes multiple opens and clicks. Consider reaching out today.</p>" }, label: "Notify Sales: Hot Lead Alert" },
    ],
  },
  {
    id: "click-nurture-booking",
    name: "Click Nurture → Booking Trigger",
    description: "When a contact clicks a link, enroll them in a targeted nurture sequence that drives toward scheduling a consultation.",
    trigger_type: "campaign_clicked",
    impact: "Converts interest → consultation — the direct revenue path",
    steps: [
      { id: "cnb-1", type: "score", config: { adjust: 10 }, label: "Score +10 (Clicked)" },
      { id: "cnb-2", type: "tag", config: { tag: "interested" }, label: "Add Tag: interested" },
      { id: "cnb-3", type: "wait", config: { days: 1 }, label: "Wait 1 Day" },
      { id: "cnb-4", type: "email", config: { subject: "You seemed interested — here's more", body: "<h2>Great to see your interest!</h2><p>Since you clicked through, we thought you'd find this deep dive helpful. Here's how providers like you are saving 10+ hours/week on compliance...</p>" }, label: "Nurture Email: Deep Dive" },
      { id: "cnb-5", type: "wait", config: { days: 2 }, label: "Wait 2 Days" },
      { id: "cnb-6", type: "email", config: { subject: "What {{similar_provider}} achieved in 30 days", body: "<h2>Real Results</h2><p>See how a {{provider_type}} provider reduced audit findings by 80% and reclaimed $12K in denied claims within their first month...</p>" }, label: "Social Proof Email" },
      { id: "cnb-7", type: "wait", config: { days: 2 }, label: "Wait 2 Days" },
      { id: "cnb-8", type: "condition", config: { field: "score", operator: "gte", value: 50 }, label: "If Score ≥ 50" },
      { id: "cnb-9", type: "email", config: { subject: "Let's talk — free 15-min strategy call", body: "<h2>Ready When You Are</h2><p>Based on your engagement, it looks like you're seriously evaluating your options. Let's connect for a quick strategy call — no pressure, just clarity.</p><p><a href='{{booking_url}}'>Book Your Free Call →</a></p>" }, label: "Booking CTA Email" },
      { id: "cnb-10", type: "tag", config: { tag: "booking-sent" }, label: "Add Tag: booking-sent" },
      { id: "cnb-11", type: "score", config: { adjust: 20 }, label: "Score +20 (Booking Intent)" },
    ],
  },
  {
    id: "re-engagement",
    name: "Re-engagement Campaign",
    description: "Automatically win back contacts who haven't engaged in 30+ days with a targeted 3-touch sequence before sunsetting.",
    trigger_type: "contact_created",
    impact: "Recovers 5-15% of cold leads — protects your existing investment",
    steps: [
      { id: "re-1", type: "condition", config: { field: "days_since_last_engagement", operator: "gte", value: 30 }, label: "If Inactive ≥ 30 Days" },
      { id: "re-2", type: "tag", config: { tag: "at-risk" }, label: "Add Tag: at-risk" },
      { id: "re-3", type: "email", config: { subject: "We miss you, {{first_name}}!", body: "<h2>It's Been a While!</h2><p>We noticed you haven't been around lately. Here's what you've been missing — new compliance updates, tools, and resources tailored for {{provider_type}} providers.</p><p><a href='{{dashboard_url}}'>See What's New →</a></p>" }, label: "We Miss You Email" },
      { id: "re-4", type: "wait", config: { days: 3 }, label: "Wait 3 Days" },
      { id: "re-5", type: "condition", config: { field: "opened", operator: "equals", value: false }, label: "If Still No Engagement" },
      { id: "re-6", type: "email", config: { subject: "Last chance: exclusive offer inside", body: "<h2>Before You Go...</h2><p>We'd hate to lose you. Here's an exclusive offer just for you — 20% off your next consultation or a free compliance mini-audit.</p><p><a href='{{offer_url}}'>Claim Your Offer →</a></p>" }, label: "Incentive Email" },
      { id: "re-7", type: "wait", config: { days: 5 }, label: "Wait 5 Days" },
      { id: "re-8", type: "condition", config: { field: "opened", operator: "equals", value: false }, label: "If Still Inactive" },
      { id: "re-9", type: "email", config: { subject: "Should we part ways?", body: "<h2>No Hard Feelings</h2><p>If our emails aren't useful anymore, we understand. Click below to stay subscribed, or we'll remove you from our active list to keep things tidy.</p><p><a href='{{resubscribe_url}}'>Keep Me Subscribed →</a></p>" }, label: "Sunset Email" },
      { id: "re-10", type: "score", config: { adjust: -20 }, label: "Lower Score -20 (Disengaged)" },
      { id: "re-11", type: "tag", config: { tag: "sunset-candidate" }, label: "Add Tag: sunset-candidate" },
    ],
  },
  {
    id: "post-webinar-nurture",
    name: "Post-Webinar Nurture → Free Trial",
    description: "3-step sequence for webinar non-buyers: free tier invite → Snapshot nudge → trial upgrade prompt.",
    trigger_type: "tag_added",
    impact: "Converts 'not yet' into active users — keeps non-buyers in funnel",
    steps: [
      { id: "pwn-1", type: "tag", config: { tag: "webinar-attended" }, label: "Trigger: Tag 'webinar-attended'" },
      { id: "pwn-2", type: "wait", config: { days: 1 }, label: "Wait 1 Day" },
      { id: "pwn-3", type: "email", config: { subject: "Your replay + free FocusOS access", body: "<h2>Great Seeing You!</h2><p>Thanks for registering. Here's everything you need:</p><p>🎥 <strong><a href='https://event.webinarjam.com/nkygr/replay/zqgm9sxza1zhl7f24'>Watch the Replay →</a></strong></p><p>🚀 <strong><a href='{{app_url}}/webinar-next'>Get Free Access to FocusOS →</a></strong></p><p>No credit card needed. Start with the Compliance Snapshot to see exactly where your agency stands.</p>" }, label: "Email 1: Replay + Free Invite" },
      { id: "pwn-4", type: "wait", config: { days: 3 }, label: "Wait 3 Days" },
      { id: "pwn-5", type: "email", config: { subject: "Have you run your Snapshot yet?", body: "<h2>5 Minutes → Clarity</h2><p>Most agencies are surprised by what the Compliance Snapshot reveals. It takes 5 minutes and shows you exactly where DODD would flag your documentation.</p><p>92% of agencies who run it find at least one gap they didn't know about.</p><p><a href='{{app_url}}/snapshot'>Run Your Free Snapshot →</a></p>" }, label: "Email 2: Snapshot Nudge" },
      { id: "pwn-6", type: "wait", config: { days: 4 }, label: "Wait 4 Days" },
      { id: "pwn-7", type: "condition", config: { field: "score", operator: "gte", value: 20 }, label: "If Engaged (Score ≥ 20)" },
      { id: "pwn-8", type: "email", config: { subject: "Unlock the full toolkit — 15 days free", body: "<h2>Ready for the Next Level?</h2><p>You've seen what FocusOS Free can do. Imagine having Mock Audits, EVV tracking, Billing tools, and Staff Onboarding — all in one place.</p><p>Start a 15-day free trial. No risk, cancel anytime.</p><p><a href='{{app_url}}/pricing#pricing-cards'>Start Your Free Trial →</a></p>" }, label: "Email 3: Trial Upgrade CTA" },
      { id: "pwn-9", type: "tag", config: { tag: "webinar-nurture-completed" }, label: "Add Tag: webinar-nurture-completed" },
      { id: "pwn-10", type: "score", config: { adjust: 15 }, label: "Boost Score +15" },
    ],
  },
];
