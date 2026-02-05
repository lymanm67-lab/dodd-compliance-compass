import type { ProviderTypeId } from "@/constants/providerTypes";
import { supabase } from "@/integrations/supabase/client";

export interface OnboardingNudge {
  id: string;
  title: string;
  subtitle: string;
  urgency: "info" | "warning";
  href: string;
}

const SHARED_NUDGES: OnboardingNudge[] = [
  {
    id: "nudge-setup",
    title: "Complete your agency profile setup",
    subtitle: "Finish onboarding to unlock all features",
    urgency: "warning",
    href: "/welcome",
  },
  {
    id: "nudge-calendar",
    title: "Set up compliance calendar reminders",
    subtitle: "Stay ahead of key deadlines",
    urgency: "info",
    href: "/calendar",
  },
  {
    id: "nudge-documents",
    title: "Upload required certifications & documents",
    subtitle: "Keep your compliance records current",
    urgency: "warning",
    href: "/documents",
  },
];

const PROVIDER_NUDGES: Partial<Record<ProviderTypeId, OnboardingNudge[]>> = {
  consultant: [
    {
      id: "nudge-consultant-clients",
      title: "Add your first consulting client",
      subtitle: "Start tracking client engagements",
      urgency: "info",
      href: "/consultant-dashboard",
    },
  ],
  icf: [
    {
      id: "nudge-icf-evv",
      title: "Set up your first EVV client",
      subtitle: "Electronic Visit Verification tracking",
      urgency: "info",
      href: "/evv",
    },
    {
      id: "nudge-icf-billing",
      title: "Configure your billing codes",
      subtitle: "Prepare for Medicaid claims submission",
      urgency: "info",
      href: "/billing",
    },
  ],
  "group-home": [
    {
      id: "nudge-gh-evv",
      title: "Add your first EVV client",
      subtitle: "Start tracking visits electronically",
      urgency: "info",
      href: "/evv",
    },
    {
      id: "nudge-gh-ehr",
      title: "Create an individual health record",
      subtitle: "Set up EHR for your residents",
      urgency: "info",
      href: "/ehr",
    },
  ],
  "shared-living": [
    {
      id: "nudge-sl-evv",
      title: "Register your first client",
      subtitle: "Begin EVV documentation",
      urgency: "info",
      href: "/evv",
    },
  ],
  independent: [
    {
      id: "nudge-ind-evv",
      title: "Add your first client for EVV",
      subtitle: "Track visits and services",
      urgency: "info",
      href: "/evv",
    },
  ],
  "agency-nonmed": [
    {
      id: "nudge-agency-staff",
      title: "Add your first caregiver",
      subtitle: "Build your staffing roster",
      urgency: "info",
      href: "/evv",
    },
    {
      id: "nudge-agency-billing",
      title: "Set up billing & MCO contracts",
      subtitle: "Configure payer information",
      urgency: "info",
      href: "/billing",
    },
  ],
  "home-health": [
    {
      id: "nudge-hh-clients",
      title: "Add your first home health client",
      subtitle: "Start tracking care visits",
      urgency: "info",
      href: "/evv",
    },
  ],
  "youth-housing": [
    {
      id: "nudge-yh-ehr",
      title: "Set up youth individual records",
      subtitle: "Begin QRTP documentation",
      urgency: "info",
      href: "/ehr",
    },
  ],
  "money-manager": [
    {
      id: "nudge-mm-expenses",
      title: "Set up expense tracking",
      subtitle: "Organize client financial records",
      urgency: "info",
      href: "/expenses",
    },
  ],
  "medical-transport": [
    {
      id: "nudge-mt-evv",
      title: "Register your first transport client",
      subtitle: "Track NEMT trips with EVV",
      urgency: "info",
      href: "/evv",
    },
  ],
  "adult-day": [
    {
      id: "nudge-ad-evv",
      title: "Add your first day services client",
      subtitle: "Set up attendance tracking",
      urgency: "info",
      href: "/evv",
    },
  ],
};

export function getOnboardingNudges(providerType: ProviderTypeId | null): OnboardingNudge[] {
  const specific = providerType ? PROVIDER_NUDGES[providerType] ?? [] : [];
  return [...specific, ...SHARED_NUDGES];
}

/** Check which nudge IDs the user has already completed */
export async function getCompletedNudgeIds(userId: string): Promise<Set<string>> {
  const completed = new Set<string>();

  // Check if agency profile setup is done
  const { data: profiles } = await supabase
    .from("agency_profiles")
    .select("setup_completed")
    .eq("user_id", userId)
    .eq("setup_completed", true)
    .limit(1);

  if (profiles && profiles.length > 0) {
    completed.add("nudge-setup");
  }

  // Check if user has documents uploaded
  const { count: docCount } = await supabase
    .from("documents")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (docCount && docCount > 0) {
    completed.add("nudge-documents");
  }

  // Check if user has compliance events (calendar reminders)
  const { count: calCount } = await supabase
    .from("compliance_events")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (calCount && calCount > 0) {
    completed.add("nudge-calendar");
  }

  // Check EVV clients
  const { count: evvCount } = await supabase
    .from("evv_clients")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (evvCount && evvCount > 0) {
    completed.add("nudge-icf-evv");
    completed.add("nudge-gh-evv");
    completed.add("nudge-sl-evv");
    completed.add("nudge-ind-evv");
    completed.add("nudge-hh-clients");
    completed.add("nudge-mt-evv");
    completed.add("nudge-ad-evv");
  }

  // Check caregivers
  const { count: cgCount } = await supabase
    .from("evv_caregivers")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (cgCount && cgCount > 0) {
    completed.add("nudge-agency-staff");
  }

  return completed;
}
