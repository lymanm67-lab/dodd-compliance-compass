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

export function getTriggersForProvider(providerType: ProviderTypeId): ProviderTrigger[] {
  return PROVIDER_TRIGGERS.filter(
    (t) => t.providerTypes === "all" || t.providerTypes.includes(providerType)
  );
}
