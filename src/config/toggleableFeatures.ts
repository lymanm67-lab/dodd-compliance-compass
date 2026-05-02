/**
 * Toggleable Features Registry
 *
 * Defines which navigation features users can show/hide. Required features
 * (auth, profile, HIPAA gate, etc.) are NOT listed here and are always visible.
 *
 * Default: all features ON (opt-out model). Users can hide what they don't use,
 * and team admins can set team-wide defaults.
 *
 * The `key` value is matched against route paths via startsWith() so a single
 * key can cover a hub and its sub-pages (e.g. "/learn" hides /learn and /learn/x).
 */

export type FeatureCategory = "START" | "LEARN" | "SUSTAIN" | "EXIT" | "ADMIN";

export interface ToggleableFeature {
  /** Route path (or path prefix) — used to match nav items */
  key: string;
  /** Human-readable label shown in settings */
  label: string;
  /** Short description of what this feature does */
  description: string;
  /** Phase grouping in the settings UI */
  category: FeatureCategory;
}

export const TOGGLEABLE_FEATURES: ToggleableFeature[] = [
  // START phase — getting your agency off the ground
  { key: "/pathway", label: "Agency Pathway", description: "Step-by-step guide for launching a new agency", category: "START" },
  { key: "/welcome", label: "Setup Wizard", description: "Initial agency configuration walkthrough", category: "START" },
  { key: "/snapshot", label: "FocusOS™ Snapshot", description: "Quick compliance & readiness assessment", category: "START" },
  { key: "/idea-evaluator", label: "Idea Evaluator", description: "Validate new service ideas with AI", category: "START" },
  { key: "/agency-startup", label: "Agency Startup Hub", description: "Resources for brand-new agencies", category: "START" },
  { key: "/first-30-days", label: "First 30 Days", description: "30-day launch playbook", category: "START" },
  { key: "/first-client-roadmap", label: "First Client Roadmap", description: "How to land your first client", category: "START" },

  // LEARN phase — training, demos, coaching, community
  { key: "/learn", label: "Learn Hub", description: "Onboarding, demos, walkthroughs, and training", category: "LEARN" },
  { key: "/coach", label: "Coaching Hub", description: "1-on-1 and group coaching sessions", category: "LEARN" },
  { key: "/community", label: "Community Forum", description: "Peer-to-peer provider knowledge hub", category: "LEARN" },
  { key: "/credentials", label: "Credentials Hub", description: "MCO enrollment & credential tracking", category: "LEARN" },
  { key: "/training", label: "Training Academy", description: "Structured courses & certifications", category: "LEARN" },
  { key: "/group-coaching", label: "Group Coaching", description: "Cohort-based coaching enrollment", category: "LEARN" },

  // SUSTAIN phase — daily operations
  { key: "/operations/forms", label: "Forms Hub", description: "All operational forms in one place", category: "SUSTAIN" },
  { key: "/ehr", label: "HPC Daily Log / ISP", description: "Electronic health records & ISP tracking", category: "SUSTAIN" },
  { key: "/evv", label: "EVV Visit Verification", description: "Electronic Visit Verification clock-in/out", category: "SUSTAIN" },
  { key: "/incident-reporting", label: "MUI / Incident Reporting", description: "Major Unusual Incident workflow", category: "SUSTAIN" },
  { key: "/poc-helper", label: "Plan of Correction", description: "POC drafting & submission", category: "SUSTAIN" },
  { key: "/staff-onboarding", label: "Staff Onboarding", description: "Hire-to-active workflow", category: "SUSTAIN" },
  { key: "/certifications", label: "Certifications Tracker", description: "Staff certification expirations", category: "SUSTAIN" },
  { key: "/compliance", label: "Compliance Dashboard", description: "Real-time compliance monitoring", category: "SUSTAIN" },
  { key: "/digital-labor", label: "Audit Specialist", description: "AI-powered audit readiness", category: "SUSTAIN" },
  { key: "/site-prep", label: "Site Prep", description: "Site visit readiness checklist", category: "SUSTAIN" },
  { key: "/mock-audit", label: "Mock Audit", description: "Self-service automated audit reviews", category: "SUSTAIN" },
  { key: "/billing", label: "Waiver Billing", description: "DODD waiver claim submission", category: "SUSTAIN" },
  { key: "/billable-services", label: "Billable Services", description: "Track billable service hours", category: "SUSTAIN" },
  { key: "/payroll", label: "Payroll", description: "Payroll processing & integrations", category: "SUSTAIN" },
  { key: "/scheduling", label: "Staff Scheduling", description: "7-day grid + AI caregiver matching", category: "SUSTAIN" },
  { key: "/hr-hub", label: "HR Hub", description: "PTO, performance reviews, org chart", category: "SUSTAIN" },
  { key: "/employees", label: "Employee Records", description: "Staff records & badges", category: "SUSTAIN" },
  { key: "/expenses", label: "Expense Tracker", description: "AI receipt scanning & budgets", category: "SUSTAIN" },
  { key: "/marketplace", label: "Client Marketplace", description: "Referral requests & service leads", category: "SUSTAIN" },
  { key: "/outreach", label: "Outreach Pipeline", description: "Lead nurture & email sequences", category: "SUSTAIN" },
  { key: "/email-marketing", label: "Email Marketing", description: "Campaigns, lists, automation", category: "SUSTAIN" },
  { key: "/projects", label: "Projects", description: "Shared project management", category: "SUSTAIN" },
  { key: "/dodd-changes", label: "DODD Rule Changes", description: "Live regulatory monitoring", category: "SUSTAIN" },
  { key: "/multi-state", label: "Multi-State Hub", description: "Cross-state regulatory tracking", category: "SUSTAIN" },
  { key: "/card-swap", label: "FocusOS Connect", description: "Professional networking & business cards", category: "SUSTAIN" },
  { key: "/focus-mode", label: "Focus Mode", description: "Executive productivity suite", category: "SUSTAIN" },
  { key: "/capital", label: "Capital Suite", description: "Business credit & funding tools", category: "SUSTAIN" },
  { key: "/staffing-tools", label: "Staffing Intelligence", description: "Salary benchmarks & retention", category: "SUSTAIN" },
  { key: "/applicant-sourcing", label: "Applicant Sourcing", description: "Find & track candidates", category: "SUSTAIN" },
  { key: "/integrations", label: "Integrations", description: "Connect external services", category: "SUSTAIN" },
  { key: "/present", label: "Presentation Tools", description: "Slide library & live page sharing", category: "SUSTAIN" },
  { key: "/studio", label: "Studio Agent", description: "Multimedia & video production", category: "SUSTAIN" },
  { key: "/affiliate", label: "Affiliate Program", description: "Referral commissions dashboard", category: "SUSTAIN" },
  { key: "/teams", label: "Team Management", description: "Invite members & seat billing", category: "SUSTAIN" },

  // EXIT phase — succession & wind-down
  { key: "/succession", label: "Succession Planning", description: "Exit models, valuation, due diligence", category: "EXIT" },

  // ADMIN — for admin users only
  { key: "/admin", label: "Admin Dashboard", description: "Internal admin tools", category: "ADMIN" },
  { key: "/command-center", label: "Command Center", description: "Operational command dashboard", category: "ADMIN" },
];

/** Group features by category for UI rendering */
export function groupFeaturesByCategory(): Record<FeatureCategory, ToggleableFeature[]> {
  return TOGGLEABLE_FEATURES.reduce((acc, f) => {
    if (!acc[f.category]) acc[f.category] = [];
    acc[f.category].push(f);
    return acc;
  }, {} as Record<FeatureCategory, ToggleableFeature[]>);
}

export const CATEGORY_LABELS: Record<FeatureCategory, string> = {
  START: "Start — Launch your agency",
  LEARN: "Learn — Training & coaching",
  SUSTAIN: "Sustain — Daily operations",
  EXIT: "Exit — Succession planning",
  ADMIN: "Admin — Internal tools",
};
