import { TrialSignupForm, TrialTierConfig } from "@/components/trial/TrialSignupForm";

const config: TrialTierConfig = {
  tier: "agency",
  tierLabel: "Agency",
  pageTitle: "Start your 15-day Agency trial — FocusOS™",
  metaDescription: "Test-drive FocusOS™ Agency free for 15 days. Full Agency tier access, no credit card required.",
  canonicalPath: "/agency-trial",
  headline: "Test-drive FocusOS™ Agency free for 15 days",
  subhead: "Full Agency-tier access for your team. Run real schedules, billing, and compliance workflows without entering payment info.",
  bullets: [
    { icon: "users", html: <><strong>Multi-user team seats</strong> — invite your core operations staff during your trial.</> },
    { icon: "sparkles", html: <><strong>Agency-tier features</strong> — Scheduler, Billing, HR, MUI Reporting, Compliance Calendar, all unlocked.</> },
    { icon: "clock", html: <><strong>15 full days</strong> to evaluate against your real caseload.</> },
    { icon: "shield", html: <><strong>HIPAA-ready</strong>. Your trial data is yours; export anytime.</> },
  ],
  ctaLabel: "Start 15-day Agency trial",
  bgGradient: "bg-gradient-to-br from-emerald-50 via-white to-teal-50",
  chipClass: "bg-emerald-100 text-emerald-800",
  accentClass: "text-emerald-600",
  upsellNote: "Enterprise-only tools (Command Center, multi-location, advanced APIs) unlock when you upgrade to Enterprise.",
};

export default function AgencyTrialPage() {
  return <TrialSignupForm config={config} />;
}
