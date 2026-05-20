import { TrialSignupForm, TrialTierConfig } from "@/components/trial/TrialSignupForm";

const config: TrialTierConfig = {
  tier: "professional",
  tierLabel: "Professional",
  pageTitle: "Start your 15-day Professional trial — FocusOS™",
  metaDescription: "Test-drive FocusOS™ Professional free for 15 days. Core operations features, no credit card required.",
  canonicalPath: "/professional-trial",
  headline: "Test-drive FocusOS™ Professional free for 15 days",
  subhead: "Run your day-to-day operations on FocusOS™ Professional. Documents, employees, compliance basics — no payment info required.",
  bullets: [
    { icon: "users", html: <><strong>Small team seats</strong> — invite your core operators during your trial.</> },
    { icon: "sparkles", html: <><strong>Professional-tier features</strong> — Employee Portal, Document Vault, basic compliance tracking, scheduling essentials.</> },
    { icon: "clock", html: <><strong>15 full days</strong> to evaluate with your real workflow.</> },
    { icon: "shield", html: <><strong>HIPAA-ready</strong>. Your trial data is yours; export anytime.</> },
  ],
  ctaLabel: "Start 15-day Professional trial",
  bgGradient: "bg-gradient-to-br from-sky-50 via-white to-indigo-50",
  chipClass: "bg-sky-100 text-sky-800",
  accentClass: "text-sky-600",
  upsellNote: "Agency & Enterprise tools (Billing, HR Hub, MCO Credentialing, multi-location) unlock when you upgrade.",
};

export default function ProfessionalTrialPage() {
  return <TrialSignupForm config={config} />;
}
