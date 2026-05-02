/**
 * Toggleable Features Registry
 *
 * Defines which navigation features users can show/hide. Required features
 * (auth, profile, HIPAA gate, etc.) are NOT listed here and are always visible.
 *
 * Tier model (progressive disclosure):
 *   - "essential": ON by default — Tier 1, the curated 7 most-needed tools
 *   - "pack-*":    OFF by default — Tier 2, user pins via "+ Add Tools" drawer
 *   - "power":     OFF by default — Tier 3, advanced (still searchable via ⌘K)
 *
 * The `key` value is matched against route paths via startsWith() so a single
 * key can cover a hub and its sub-pages (e.g. "/learn" hides /learn and /learn/x).
 */

export type FeatureCategory = "START" | "LEARN" | "SUSTAIN" | "EXIT" | "ADMIN";

export type FeatureTier =
  | "essential"        // Tier 1 — always on for new users
  | "pack-hiring"      // Tier 2A — "I'm hiring staff"
  | "pack-clients"     // Tier 2B — "I have clients"
  | "pack-audit"       // Tier 2C — "I'm preparing for an audit"
  | "pack-scaling"     // Tier 2D — "I'm scaling"
  | "pack-growth"      // Tier 2E — "Brand & growth"
  | "power";           // Tier 3 — power tools, ⌘K only

export interface ToggleableFeature {
  /** Route path (or path prefix) — used to match nav items */
  key: string;
  /** Human-readable label shown in settings */
  label: string;
  /** Short description of what this feature does */
  description: string;
  /** Phase grouping in the settings UI */
  category: FeatureCategory;
  /** Progressive-disclosure tier — drives default ON/OFF + Add Tools grouping */
  tier: FeatureTier;
}

export const TOGGLEABLE_FEATURES: ToggleableFeature[] = [
  // ── START phase — getting your agency off the ground ──
  { key: "/pathway", label: "Start Here", description: "Step-by-step pathway to launching your agency", category: "START", tier: "essential" },
  { key: "/welcome", label: "Setup Wizard", description: "Initial agency configuration walkthrough", category: "START", tier: "essential" },
  { key: "/snapshot", label: "FocusOS™ Snapshot", description: "Quick compliance & readiness assessment", category: "START", tier: "essential" },
  { key: "/paperwork-playbook", label: "Paperwork Playbook", description: "Required policies, forms & DODD documentation", category: "START", tier: "essential" },
  { key: "/idea-evaluator", label: "Idea Evaluator", description: "Validate new service ideas with AI", category: "START", tier: "power" },
  { key: "/agency-startup", label: "Agency Startup Hub", description: "Resources for brand-new agencies", category: "START", tier: "pack-clients" },
  { key: "/first-30-days", label: "First 30 Days", description: "30-day launch playbook", category: "START", tier: "pack-clients" },
  { key: "/first-client-roadmap", label: "First Client Roadmap", description: "How to land your first client", category: "START", tier: "pack-clients" },

  // ── LEARN phase — training, demos, coaching, community ──
  { key: "/learn", label: "Learn Hub", description: "Onboarding, demos, walkthroughs, and training", category: "LEARN", tier: "essential" },
  { key: "/coach", label: "Coaching Hub", description: "1-on-1 and group coaching sessions", category: "LEARN", tier: "pack-growth" },
  { key: "/community", label: "Community Forum", description: "Peer-to-peer provider knowledge hub", category: "LEARN", tier: "pack-growth" },
  { key: "/credentials", label: "Credentials Hub", description: "MCO enrollment & credential tracking", category: "LEARN", tier: "pack-clients" },
  { key: "/training", label: "Training Academy", description: "Structured courses & certifications", category: "LEARN", tier: "pack-hiring" },
  { key: "/group-coaching", label: "Group Coaching", description: "Cohort-based coaching enrollment", category: "LEARN", tier: "pack-growth" },

  // ── SUSTAIN phase — daily operations ──
  { key: "/command-center", label: "Command Center", description: "Operational command dashboard", category: "SUSTAIN", tier: "essential" },
  { key: "/billing", label: "Waiver Billing", description: "DODD waiver claim submission", category: "SUSTAIN", tier: "essential" },

  // Pack A — Hiring staff
  { key: "/hr-hub", label: "HR Hub", description: "PTO, performance reviews, org chart", category: "SUSTAIN", tier: "pack-hiring" },
  { key: "/scheduling", label: "Staff Scheduling", description: "7-day grid + AI caregiver matching", category: "SUSTAIN", tier: "pack-hiring" },
  { key: "/payroll", label: "Payroll", description: "Payroll processing & integrations", category: "SUSTAIN", tier: "pack-hiring" },
  { key: "/staffing-tools", label: "Staffing Intelligence", description: "Salary benchmarks & retention", category: "SUSTAIN", tier: "pack-hiring" },
  { key: "/applicant-sourcing", label: "Applicant Sourcing", description: "Find & track candidates", category: "SUSTAIN", tier: "pack-hiring" },
  { key: "/staff-onboarding", label: "Staff Onboarding", description: "Hire-to-active workflow", category: "SUSTAIN", tier: "pack-hiring" },
  { key: "/employees", label: "Employee Records", description: "Staff records & badges", category: "SUSTAIN", tier: "pack-hiring" },
  { key: "/certifications", label: "Certifications Tracker", description: "Staff certification expirations", category: "SUSTAIN", tier: "pack-hiring" },

  // Pack B — I have clients
  { key: "/marketplace", label: "Client Marketplace", description: "Referral requests & service leads", category: "SUSTAIN", tier: "pack-clients" },
  { key: "/ehr", label: "HPC Daily Log / ISP", description: "Electronic health records & ISP tracking", category: "SUSTAIN", tier: "pack-clients" },
  { key: "/evv", label: "EVV Visit Verification", description: "Electronic Visit Verification clock-in/out", category: "SUSTAIN", tier: "pack-clients" },
  { key: "/operations/forms", label: "Forms Hub", description: "All operational forms in one place", category: "SUSTAIN", tier: "pack-clients" },
  { key: "/billable-services", label: "Billable Services", description: "Track billable service hours", category: "SUSTAIN", tier: "pack-clients" },

  // Pack C — Audit prep
  { key: "/compliance", label: "Compliance Dashboard", description: "Real-time compliance monitoring", category: "SUSTAIN", tier: "pack-audit" },
  { key: "/digital-labor", label: "Audit Specialist", description: "AI-powered audit readiness", category: "SUSTAIN", tier: "pack-audit" },
  { key: "/site-prep", label: "Site Prep", description: "Site visit readiness checklist", category: "SUSTAIN", tier: "pack-audit" },
  { key: "/mock-audit", label: "Mock Audit", description: "Self-service automated audit reviews", category: "SUSTAIN", tier: "pack-audit" },
  { key: "/incident-reporting", label: "MUI / Incident Reporting", description: "Major Unusual Incident workflow", category: "SUSTAIN", tier: "pack-audit" },
  { key: "/poc-helper", label: "Plan of Correction", description: "POC drafting & submission", category: "SUSTAIN", tier: "pack-audit" },
  { key: "/dodd-changes", label: "DODD Rule Changes", description: "Live regulatory monitoring", category: "SUSTAIN", tier: "pack-audit" },

  // Pack D — Scaling
  { key: "/multi-state", label: "Multi-State Hub", description: "Cross-state regulatory tracking", category: "SUSTAIN", tier: "pack-scaling" },
  { key: "/expenses", label: "Expense Tracker", description: "AI receipt scanning & budgets", category: "SUSTAIN", tier: "pack-scaling" },
  { key: "/capital", label: "Capital Suite", description: "Business credit & funding tools", category: "SUSTAIN", tier: "pack-scaling" },
  { key: "/integrations", label: "Integrations", description: "Connect external services", category: "SUSTAIN", tier: "pack-scaling" },
  { key: "/focus-mode", label: "Focus Mode", description: "Executive productivity suite", category: "SUSTAIN", tier: "pack-scaling" },

  // Pack E — Brand & growth
  { key: "/outreach", label: "Outreach Pipeline", description: "Lead nurture & email sequences", category: "SUSTAIN", tier: "pack-growth" },
  { key: "/email-marketing", label: "Email Marketing", description: "Campaigns, lists, automation", category: "SUSTAIN", tier: "pack-growth" },
  { key: "/card-swap", label: "FocusOS Connect", description: "Professional networking & business cards", category: "SUSTAIN", tier: "pack-growth" },
  { key: "/affiliate", label: "Affiliate Program", description: "Referral commissions dashboard", category: "SUSTAIN", tier: "pack-growth" },
  { key: "/present", label: "Presentation Tools", description: "Slide library & live page sharing", category: "SUSTAIN", tier: "pack-growth" },
  { key: "/projects", label: "Projects", description: "Shared project management", category: "SUSTAIN", tier: "pack-growth" },
  { key: "/teams", label: "Team Management", description: "Invite members & seat billing", category: "SUSTAIN", tier: "pack-growth" },

  // Power tools — ⌘K only
  { key: "/studio", label: "Studio Agent", description: "Multimedia & video production", category: "SUSTAIN", tier: "power" },

  // ── EXIT phase — succession & wind-down ──
  { key: "/succession", label: "Succession Planning", description: "Exit models, valuation, due diligence", category: "EXIT", tier: "pack-scaling" },

  // ── ADMIN — for admin users only ──
  { key: "/admin", label: "Admin Dashboard", description: "Internal admin tools", category: "ADMIN", tier: "essential" },
];

/** Group features by category for UI rendering */
export function groupFeaturesByCategory(): Record<FeatureCategory, ToggleableFeature[]> {
  return TOGGLEABLE_FEATURES.reduce((acc, f) => {
    if (!acc[f.category]) acc[f.category] = [];
    acc[f.category].push(f);
    return acc;
  }, {} as Record<FeatureCategory, ToggleableFeature[]>);
}

/** Group features by tier (used by Add Tools drawer) */
export function groupFeaturesByTier(): Record<FeatureTier, ToggleableFeature[]> {
  return TOGGLEABLE_FEATURES.reduce((acc, f) => {
    if (!acc[f.tier]) acc[f.tier] = [];
    acc[f.tier].push(f);
    return acc;
  }, {} as Record<FeatureTier, ToggleableFeature[]>);
}

export const CATEGORY_LABELS: Record<FeatureCategory, string> = {
  START: "Start — Launch your agency",
  LEARN: "Learn — Training & coaching",
  SUSTAIN: "Sustain — Daily operations",
  EXIT: "Exit — Succession planning",
  ADMIN: "Admin — Internal tools",
};

export const TIER_LABELS: Record<FeatureTier, string> = {
  essential: "Essentials",
  "pack-hiring": "I'm hiring staff",
  "pack-clients": "I have clients",
  "pack-audit": "I'm preparing for an audit",
  "pack-scaling": "I'm scaling",
  "pack-growth": "Brand & growth",
  power: "Power tools",
};

export const TIER_DESCRIPTIONS: Record<FeatureTier, string> = {
  essential: "The 7 tools every owner needs day one — always on.",
  "pack-hiring": "Recruit, onboard, schedule, and pay your team.",
  "pack-clients": "Manage individuals served, document care, verify visits.",
  "pack-audit": "Pass site visits and stay survey-ready.",
  "pack-scaling": "Multi-location, finance, and integrations.",
  "pack-growth": "Marketing, networking, and brand expansion.",
  power: "Advanced tools — search via ⌘K when you need them.",
};

/** Returns true if the feature is on by default (Tier 1 essentials) */
export function isDefaultEnabled(feature: ToggleableFeature): boolean {
  return feature.tier === "essential";
}
