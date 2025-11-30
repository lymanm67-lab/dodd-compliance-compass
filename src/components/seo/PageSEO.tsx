import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";

// Pre-configured SEO for specific pages
export const pagesSEO = {
  home: {
    title: "Ohio DODD Compliance Snapshot Tool",
    description: "Stay audit-ready without the guesswork. Take our quick Compliance Snapshot to see where your Ohio DODD agency stands across key compliance domains.",
    keywords: "Ohio DODD, compliance snapshot, audit ready, DD agency compliance, developmental disabilities Ohio",
  },
  snapshot: {
    title: "Free Compliance Snapshot Assessment",
    description: "Get a free, no-pressure compliance assessment for your Ohio DODD agency. Identify gaps across 5 key domains with our SCALE Effect framework.",
    keywords: "compliance assessment, DODD audit, compliance checklist, Ohio DD agency, free compliance tool",
  },
  dashboard: {
    title: "Compliance Dashboard",
    description: "View your personalized compliance dashboard with traffic light indicators, action items, and progress tracking for your Ohio DODD agency.",
    keywords: "compliance dashboard, DODD tracking, compliance monitoring, agency dashboard",
  },
  training: {
    title: "Staff Training Tracker",
    description: "Track staff training requirements, certifications, and compliance training completion for your Ohio DODD agency.",
    keywords: "staff training, DODD training requirements, certification tracking, compliance training",
  },
  calendar: {
    title: "Compliance Calendar",
    description: "Stay on top of compliance deadlines, certifications renewals, and audit dates with our integrated compliance calendar.",
    keywords: "compliance calendar, certification deadlines, DODD audit dates, compliance reminders",
  },
  certifications: {
    title: "Certification Tracker",
    description: "Track and manage staff certifications, expiration dates, and renewal reminders for your Ohio DODD agency.",
    keywords: "certification tracker, staff certifications, DODD certifications, credential management",
  },
  sitePrep: {
    title: "Site Visit Preparation Checklist",
    description: "Prepare for your next DODD site visit with our comprehensive checklist covering documentation, physical environment, and staff readiness.",
    keywords: "site visit prep, DODD survey preparation, audit checklist, compliance readiness",
  },
  gamePlan: {
    title: "Compliance Game Plan",
    description: "Create and track your personalized compliance improvement plan based on your SCALE Effect assessment results.",
    keywords: "compliance plan, improvement roadmap, DODD compliance strategy, action plan",
  },
  journal: {
    title: "Leadership Mindset Journal",
    description: "Reflect on your leadership journey with guided journaling prompts designed for DODD agency leaders.",
    keywords: "leadership journal, mindset coaching, agency leadership, compliance reflection",
  },
  leaderClarity: {
    title: "Leader Clarity Tools",
    description: "Gain clarity on your agency's compliance priorities with guided decision-making tools and frameworks.",
    keywords: "leadership clarity, decision making, compliance priorities, agency strategy",
  },
  resources: {
    title: "Compliance Resources Library",
    description: "Access free compliance resources, templates, and guides for Ohio DODD agencies.",
    keywords: "compliance resources, DODD templates, free guides, compliance library",
  },
  pricing: {
    title: "Pricing Plans",
    description: "Choose the right compliance tools plan for your Ohio DODD agency. Free, Pro, and Enterprise options available.",
    keywords: "compliance software pricing, DODD tools cost, agency software plans",
  },
  about: {
    title: "About Focused Driven Compliance",
    description: "Learn about Focused Driven Compliance Advisors and our mission to help Ohio DODD agencies achieve compliance excellence.",
    keywords: "about us, DODD consultants, compliance advisors, Ohio DD experts",
  },
  consultation: {
    title: "Free Compliance Consultation",
    description: "Schedule a free consultation with our Ohio DODD compliance experts to discuss your agency's specific needs.",
    keywords: "free consultation, compliance expert, DODD advisor, agency consultation",
  },
  doddChanges: {
    title: "DODD Regulatory Updates",
    description: "Stay informed about the latest Ohio DODD regulatory changes, policy updates, and compliance requirements.",
    keywords: "DODD updates, regulatory changes, Ohio DD policy, compliance news",
  },
  documents: {
    title: "Document Vault",
    description: "Securely store and organize your compliance documents, policies, and training records in one place.",
    keywords: "document storage, compliance documents, policy vault, secure storage",
  },
  pocHelper: {
    title: "Plan of Correction Helper",
    description: "Create effective Plans of Correction with our guided templates and best practices for Ohio DODD citations.",
    keywords: "plan of correction, POC template, citation response, DODD compliance",
  },
  evaluate: {
    title: "AI-Powered Idea Evaluator",
    description: "Evaluate your new agency initiatives with our AI-powered tool that assesses compliance risk, financial impact, and operational complexity.",
    keywords: "idea evaluator, AI compliance tool, initiative assessment, risk analysis",
  },
};

// Helper component for common page SEO patterns
interface PageSEOProps {
  page: keyof typeof pagesSEO;
  additionalKeywords?: string;
  canonical?: string;
}

export function PageSEOConfig({ page, additionalKeywords, canonical }: PageSEOProps) {
  const seo = pagesSEO[page];
  const keywords = additionalKeywords 
    ? `${seo.keywords}, ${additionalKeywords}` 
    : seo.keywords;

  return (
    <SEOHead
      title={seo.title}
      description={seo.description}
      keywords={keywords}
      url={canonical}
    />
  );
}

export { SEOHead, FAQSchema, BreadcrumbSchema };
