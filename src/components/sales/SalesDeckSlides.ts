/**
 * Sales deck slide definitions for the slideshow export
 */

export interface SalesDeckSlide {
  id: string;
  title: string;
  subtitle?: string;
  bulletPoints?: string[];
  keyStats?: { value: string; label: string }[];
  ctaText?: string;
  bgGradient: string;
  icon?: string;
}

export const SALES_DECK_SLIDES: SalesDeckSlide[] = [
  {
    id: "title",
    title: "FDC Compliance Compass",
    subtitle: "Audit-Ready All Year | Ohio DODD Compliance Made Simple",
    keyStats: [
      { value: "60%", label: "Faster Certification" },
      { value: "24/7", label: "AI Coach Support" },
      { value: "100%", label: "Audit Ready" },
    ],
    ctaText: "The Complete Compliance Intelligence Platform for Ohio DODD Providers",
    bgGradient: "linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #3d7ab5 100%)",
  },
  {
    id: "problem",
    title: "The Compliance Challenge",
    subtitle: "What Keeps Providers Up at Night",
    bulletPoints: [
      "Unexpected surveys with unclear preparation paths",
      "Complex OAC regulations that change frequently",
      "Billing denials and revenue leakage",
      "Staff training gaps and certification tracking chaos",
      "Documentation deficiencies costing time and money",
    ],
    bgGradient: "linear-gradient(135deg, #7f1d1d 0%, #991b1b 50%, #b91c1c 100%)",
  },
  {
    id: "solution",
    title: "Your Compliance Intelligence Layer",
    subtitle: "Purpose-Built for Ohio DODD Providers",
    bulletPoints: [
      "SCALE Compliance Snapshot: Instant diagnostic across 5 domains",
      "AI Mock Audits: Practice before the real survey arrives",
      "Compass AI Coach: 24/7 regulatory guidance on demand",
      "Automated POC Generation: DRIVEN Framework™ citations → plans",
      "Real-time DODD Updates: Never miss a regulatory change",
    ],
    bgGradient: "linear-gradient(135deg, #065f46 0%, #047857 50%, #059669 100%)",
  },
  {
    id: "billing",
    title: "Revenue Recovery & Billing",
    subtitle: "Stop Leaving Money on the Table",
    bulletPoints: [
      "837P Claim Generation: Ohio MCO-ready in seconds",
      "AI Denial Coach: Pattern analysis & appeal automation",
      "EVV Integration: Real-time verification tracking",
      "Revenue Analytics: Identify leakage before it compounds",
      "MCO Contract Management: All payers in one view",
    ],
    keyStats: [
      { value: "$15K+", label: "Avg Recovery/Year" },
      { value: "85%", label: "Appeal Success Rate" },
    ],
    bgGradient: "linear-gradient(135deg, #1e40af 0%, #2563eb 50%, #3b82f6 100%)",
  },
  {
    id: "analytics",
    title: "Industry Analytics Hub",
    subtitle: "Data-Driven Competitive Edge",
    bulletPoints: [
      "DSP Wage Benchmarking: Regional salary intelligence",
      "Provider Health Score: KPI dashboard with peer comparison",
      "Churn Prediction: Identify at-risk staff before they leave",
      "ROI Calculator: Justify every investment with data",
      "Board-Ready Reports: One-click export for stakeholders",
    ],
    keyStats: [
      { value: "88", label: "County Coverage" },
      { value: "5,000+", label: "Data Points" },
    ],
    bgGradient: "linear-gradient(135deg, #5b21b6 0%, #7c3aed 50%, #8b5cf6 100%)",
  },
  {
    id: "startup",
    title: "Agency Startup Journey",
    subtitle: "From Idea to Certification in 6 Steps",
    bulletPoints: [
      "Provider Quiz: Qualify your idea in 5 minutes",
      "Cost Calculator: Know your investment upfront",
      "6-Step Roadmap: Foundation → Staffing with guided checklists",
      "Financial Stewardship: Avoid the pitfalls that sink agencies",
      "Funding Scenarios: County Board, Medicaid, & grant navigation",
    ],
    keyStats: [
      { value: "6", label: "Guided Steps" },
      { value: "90+", label: "Checklist Items" },
    ],
    bgGradient: "linear-gradient(135deg, #0f766e 0%, #14b8a6 50%, #2dd4bf 100%)",
  },
  {
    id: "hr-hub",
    title: "HR Hub & Staff Compliance",
    subtitle: "Training & Certification Made Simple",
    bulletPoints: [
      "17+ Forms & Templates: Fillable PDFs ready to use",
      "Training Matrix: Visual expiration tracking at a glance",
      "Background Check Guidance: BCI/FBI, Rapback, ARCS explained",
      "Onboarding Workflows: From hire to floor in days, not weeks",
      "Competency Verification: Automated renewal reminders",
    ],
    bgGradient: "linear-gradient(135deg, #c2410c 0%, #ea580c 50%, #f97316 100%)",
  },
  {
    id: "pricing",
    title: "Investment & ROI",
    subtitle: "Value That Pays for Itself",
    bulletPoints: [
      "Starter: $237/quarter – Solo providers getting started",
      "Growth: $447/quarter – Expanding agencies with billing needs",
      "Professional: $747/quarter – Multi-site operations",
      "Agency: $1,047/quarter – Enterprise compliance suite",
      "App + Consultation: Premium support with 60% faster certification",
    ],
    keyStats: [
      { value: "15-Day", label: "Free Trial" },
      { value: "15%", label: "Annual Discount" },
    ],
    bgGradient: "linear-gradient(135deg, #4338ca 0%, #6366f1 50%, #818cf8 100%)",
  },
  {
    id: "cta",
    title: "Ready to Get Audit-Ready?",
    subtitle: "Join 500+ Ohio Providers Using FDC Compass",
    bulletPoints: [
      "✓ No credit card required for trial",
      "✓ Setup in under 5 minutes",
      "✓ Dedicated onboarding support",
      "✓ Cancel anytime – no long-term contracts",
    ],
    ctaText: "Start Your 15-Day Free Trial → dodd-compliance-compass.lovable.app",
    bgGradient: "linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #3d7ab5 100%)",
  },
];
