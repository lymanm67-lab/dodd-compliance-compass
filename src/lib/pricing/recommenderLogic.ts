// Pure pricing recommender. No React, no state.

export type ClientBand = "lt5" | "b5_15" | "b15_50" | "b50_100" | "gt100";
export type JourneyStage = "pre_cert" | "just_cert" | "established" | "multi_site";
export type Urgency = "lt30" | "30_90" | "gt90" | "none";
export type CoachingWant = "yes" | "maybe" | "no";

export interface SurveyAnswers {
  clients: ClientBand;
  journey: JourneyStage;
  urgency: Urgency;
  coaching: CoachingWant;
}

export type TierKey = "starter" | "growth" | "professional" | "agency" | "enterprise";
export type OnboardingKey = "express" | "intensive";

export interface Recommendation {
  tier: TierKey;
  showBundleFirst: boolean; // bundle highlighted as best value vs base
  defaultOnboarding: OnboardingKey;
  urgencyBadge: string | null;
  whyText: string;
}

const TIER_FROM_CLIENTS: Record<ClientBand, TierKey> = {
  lt5: "starter",
  b5_15: "growth",
  b15_50: "professional",
  b50_100: "agency",
  gt100: "enterprise",
};

export function recommend(a: SurveyAnswers): Recommendation {
  const tier = TIER_FROM_CLIENTS[a.clients];

  // Bundle defaults: pre-cert OR wants coaching → bundle. Explicit "no" → base.
  let showBundleFirst = true;
  if (a.coaching === "no") showBundleFirst = false;
  if (a.journey === "pre_cert" || a.coaching === "yes") showBundleFirst = true;

  // Onboarding: urgent audit → 3-Day Intensive, else 3-Hour Express.
  const defaultOnboarding: OnboardingKey = a.urgency === "lt30" ? "intensive" : "express";

  // Urgency badge
  let urgencyBadge: string | null = null;
  if (a.urgency === "lt30") urgencyBadge = "Audit-ready in under 30 days";
  else if (a.urgency === "30_90") urgencyBadge = "Audit prep recommended";

  // Why text
  const whyParts: string[] = [];
  whyParts.push(`${labelClients(a.clients)} → ${labelTier(tier)} plan`);
  if (a.journey === "pre_cert") whyParts.push("pre-cert → coaching strongly recommended");
  if (a.urgency === "lt30") whyParts.push("urgent audit → 3-Day Intensive onboarding");
  if (a.coaching === "no") whyParts.push("app-only path shown first");

  return {
    tier,
    showBundleFirst,
    defaultOnboarding,
    urgencyBadge,
    whyText: whyParts.join(" · "),
  };
}

export function labelClients(c: ClientBand): string {
  return {
    lt5: "Under 5 clients",
    b5_15: "5–15 clients",
    b15_50: "15–50 clients",
    b50_100: "50–100 clients",
    gt100: "100+ clients",
  }[c];
}

export function labelTier(t: TierKey): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

// Coaching tier mapping (matches src/config/coachingTiers.ts pricing)
export const COACHING_MONTHLY: Record<TierKey, number> = {
  starter: 780,
  growth: 1040,
  professional: 1300,
  agency: 1950,
  enterprise: 1950,
};

export const ONBOARDING_PRICE: Record<OnboardingKey, number> = {
  express: 500,
  intensive: 2500,
};

export const ONBOARDING_LABEL: Record<OnboardingKey, string> = {
  express: "3-Hour Express",
  intensive: "3-Day Intensive",
};

// Agency & Enterprise get 3-Day Intensive free
export function isIntensiveFree(tier: TierKey): boolean {
  return tier === "agency" || tier === "enterprise";
}
