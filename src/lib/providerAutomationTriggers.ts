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
];
