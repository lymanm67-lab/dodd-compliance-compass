// 1:1 Compliance Coaching Tiers (add-on to any app subscription)
// Billed monthly. 6-month minimum commitment, then month-to-month.
//
// TO ACTIVATE CHECKOUT:
// 1. Create 4 products in Stripe Dashboard (https://dashboard.stripe.com/products)
//    with the names + monthly recurring prices below.
// 2. Paste each `price_xxx` ID into the `priceId` field for that tier.
// 3. Until then, the "Reserve" buttons fall back to /consultation lead form.

export type CoachingTierKey = "essentials" | "growth" | "professional" | "agency_plus";

export interface CoachingTier {
  key: CoachingTierKey;
  name: string;
  pairsWith: string;
  orgSize: string;
  monthlyPrice: number;        // USD
  sixMonthTotal: number;       // USD
  priceId: string | null;      // Stripe monthly price ID — paste after creating in Dashboard
  productName: string;         // exact name to use when creating in Stripe
  highlights: string[];
  popular?: boolean;
}

export const COACHING_TIERS: CoachingTier[] = [
  {
    key: "essentials",
    name: "Essentials Coaching",
    pairsWith: "Starter app plan",
    orgSize: "1–5 clients",
    monthlyPrice: 780,
    sixMonthTotal: 4680,
    priceId: null, // TODO: paste price_xxx for "FocusOS Coaching — Essentials" ($780/mo)
    productName: "FocusOS Coaching — Essentials",
    highlights: [
      "1× 1-on-1 coaching call per month (60 min)",
      "Monthly small-group call with other new agencies",
      "Async messaging access (2 business day response)",
      "Personalized 90-day compliance roadmap",
    ],
  },
  {
    key: "growth",
    name: "Growth Coaching",
    pairsWith: "Growth app plan",
    orgSize: "5–15 clients",
    monthlyPrice: 1040,
    sixMonthTotal: 6240,
    priceId: null, // TODO: paste price_xxx for "FocusOS Coaching — Growth" ($1,040/mo)
    productName: "FocusOS Coaching — Growth",
    highlights: [
      "2× 1-on-1 coaching calls per month (60 min each)",
      "Monthly small-group call",
      "Priority async messaging (1 business day response)",
      "Quarterly policy + POC review",
    ],
  },
  {
    key: "professional",
    name: "Professional Coaching",
    pairsWith: "Professional app plan",
    orgSize: "15–50 clients",
    monthlyPrice: 1300,
    sixMonthTotal: 7800,
    priceId: null, // TODO: paste price_xxx for "FocusOS Coaching — Professional" ($1,300/mo)
    productName: "FocusOS Coaching — Professional",
    highlights: [
      "Bi-weekly 1-on-1 coaching calls (60 min each)",
      "Mock audit + DODD site-visit prep before your first review",
      "Direct review of policies, POCs, and incident reports",
      "Priority message access (1 business day)",
    ],
    popular: true,
  },
  {
    key: "agency_plus",
    name: "Agency+ Coaching",
    pairsWith: "Agency or Enterprise app plan",
    orgSize: "50+ clients",
    monthlyPrice: 1950,
    sixMonthTotal: 11700,
    priceId: null, // TODO: paste price_xxx for "FocusOS Coaching — Agency+" ($1,950/mo)
    productName: "FocusOS Coaching — Agency+",
    highlights: [
      "Weekly 1-on-1 coaching calls (60 min each)",
      "Full mock audit cycle + on-call site-visit support",
      "Quarterly executive policy + workflow review",
      "Same-day priority message access",
    ],
  },
];

export const COACHING_COMMITMENT_MONTHS = 6;
