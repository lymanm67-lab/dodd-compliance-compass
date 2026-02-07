import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";

// Pre-configured SEO for specific pages
export const pagesSEO = {
  home: {
    title: "FocusOS | Ohio DODD Audit-Ready Operating System",
    description: "FocusOS - Purpose-built for Ohio DODD and HCBS providers. From daily monitoring to audit readiness, FocusOS keeps your agency compliant. Join 500+ providers who pass audits with confidence.",
    keywords: "FocusOS, Ohio DODD compliance software, HCBS compliance, DD agency management, audit preparation app, staff training tracker, DODD certification software, Ohio compliance tool, audit-ready operating system, home health compliance",
  },
  // Paid traffic variant with conversion-focused copy
  homePaid: {
    title: "FocusOS | Free Ohio DODD Compliance Assessment",
    description: "FocusOS - Stop stressing about audits. Get instant compliance insights with our free 5-minute Snapshot. Purpose-built for Ohio DODD and HCBS agencies. No credit card required.",
    keywords: "FocusOS, Ohio DODD compliance tool, HCBS compliance, free compliance assessment, DD agency audit prep, audit preparation app, compliance checklist free",
  },
  snapshot: {
    title: "Free FocusOS Snapshot Assessment",
    description: "Get a free, no-pressure compliance assessment for your Ohio DODD or HCBS agency. Identify gaps across 5 key domains with our SCALE Effect framework.",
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
    keywords: "staff training, DODD training requirements, certification tracking, compliance training, HCBS training",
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
    description: "Access free compliance resources, templates, and guides for Ohio DODD and HCBS agencies.",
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
  staffOnboarding: {
    title: "Staff Onboarding Workflow",
    description: "Never miss a step when onboarding new staff. Track background checks, training requirements, and orientation tasks.",
    keywords: "staff onboarding, employee onboarding, HR workflow, new hire checklist",
  },
  welcome: {
    title: "Agency Setup Wizard | FocusOS",
    description: "Configure your Ohio HCBS provider agency with our guided setup wizard. Tailored workflows for ICF, Group Homes, Home Health, NEMT, and more.",
    keywords: "agency setup, provider onboarding, HCBS configuration, compliance setup, Ohio provider",
  },
  teams: {
    title: "Team Management",
    description: "Manage your agency team members, assign roles, and collaborate on compliance tasks.",
    keywords: "team management, staff management, agency collaboration, team roles",
  },
  agencyStartup: {
    title: "Agency Startup Guide | Ohio HCBS Provider",
    description: "Step-by-step guide to starting your Ohio HCBS provider agency — DD, Home Health, NEMT, Adult Day Services. Compliance built in from day one.",
    keywords: "start agency, DODD startup, HCBS provider, home health startup, new agency guide, compliance setup, Ohio provider",
  },
  trainingVideos: {
    title: "Training Video Library",
    description: "Access on-demand training videos for Ohio DODD compliance topics and staff development.",
    keywords: "training videos, compliance training, staff development, DODD education",
  },
  mindsetWorksheet: {
    title: "Mindset Worksheet",
    description: "Develop a growth mindset for compliance leadership with guided worksheets and exercises.",
    keywords: "mindset worksheet, leadership development, growth mindset, compliance mindset",
  },
  mindsetFramework: {
    title: "Mindset Framework",
    description: "Learn the compliance mindset framework for effective agency leadership and team development.",
    keywords: "mindset framework, leadership framework, compliance leadership, agency culture",
  },
  progressAnalytics: {
    title: "Progress Analytics",
    description: "Track your agency's compliance progress with detailed analytics and trend reports.",
    keywords: "progress analytics, compliance metrics, agency reporting, trend analysis",
  },
  decisions: {
    title: "Decision Tracker",
    description: "Track and document important compliance decisions for your Ohio DODD agency.",
    keywords: "decision tracking, compliance decisions, agency governance, decision log",
  },
  savedIdeas: {
    title: "Saved Ideas",
    description: "View and manage your saved idea evaluations and compliance improvement initiatives.",
    keywords: "saved ideas, initiative tracking, improvement ideas, compliance initiatives",
  },
  userGuide: {
    title: "User Guide",
    description: "Learn how to use all features of FocusOS with our comprehensive user guide.",
    keywords: "user guide, help documentation, app tutorial, feature guide",
  },
  caseStudies: {
    title: "Case Studies",
    description: "Read real success stories from Ohio DODD agencies that improved their compliance with our tools.",
    keywords: "case studies, success stories, agency testimonials, compliance results",
  },
  complianceReport: {
    title: "Compliance Report",
    description: "Generate detailed compliance reports for your Ohio DODD agency with actionable insights.",
    keywords: "compliance report, agency report, audit report, compliance summary",
  },
  scaleBlueprint: {
    title: "The SCALE Effect Blueprint",
    description: "A strategic framework that transforms compliance from a burden into your competitive advantage across 5 key domains.",
    keywords: "SCALE effect, compliance framework, strategic compliance, agency excellence, DODD best practices",
  },
  logs: {
    title: "Activity Logs",
    description: "View and track all compliance activities, changes, and audit history for your Ohio DODD agency.",
    keywords: "activity logs, audit trail, compliance history, agency logs, tracking",
  },
  providerTypes: {
    title: "Ohio DD Provider Types & Funding Sources",
    description: "Complete guide to Ohio developmental disabilities provider types including Group Homes, ICFs, Independent Providers, Shared Living, Home Health & Home Care, Medical Transportation, Adult Day Services, and MCO funding sources.",
    keywords: "Ohio DD providers, group homes, ICF, independent provider, shared living, home health, home care, medical transportation, NEMT, adult day services, Buckeye, Molina, CareSource, MCO funding, DODD provider, HCBS",
  },
  homeHealth: {
    title: "Ohio Home Health & Home Care Compliance | HCBS Provider Guide",
    description: "Complete Ohio Home Health and Home Care compliance guide. ODH licensure, MCO credentialing (Buckeye, Molina, CareSource, UHC, Aetna), EVV requirements, T1019/T1021 billing codes, and HCBS waiver services.",
    keywords: "Ohio home health agency, Ohio home care compliance, ODH home health license, HCBS home care, Ohio HHA certification, home health aide Ohio, skilled nursing Ohio, personal care services Ohio, Buckeye home health, Molina home care, CareSource HCBS, MCO home health credentialing, EVV Ohio home health, T1019 billing, T1021 service code, G0299 home health, G0300 skilled nursing, Ohio home health startup, home health agency Ohio requirements, DODD home health, private duty nursing Ohio, home health billing Ohio, Ohio Medicaid home care, home health EVV compliance, home care agency license Ohio",
  },
  buckeyeHCBS: {
    title: "Buckeye Health Plan HCBS Training | Ohio Provider Certification",
    description: "Comprehensive Buckeye Health Plan HCBS training for Ohio providers. Learn service codes, EVV requirements, claim submission, prior authorization, and compliance best practices.",
    keywords: "Buckeye Health Plan HCBS, Buckeye provider training, Buckeye Medicaid Ohio, HCBS Buckeye certification, Buckeye EVV, Buckeye claims billing, Buckeye prior authorization, Buckeye home health, Buckeye personal care, Ohio MCO training",
  },
};

// Helper component for common page SEO patterns
interface PageSEOProps {
  page: keyof typeof pagesSEO;
  additionalKeywords?: string;
  canonical?: string;
  isPaidTraffic?: boolean;
}

export function PageSEOConfig({ page, additionalKeywords, canonical, isPaidTraffic }: PageSEOProps) {
  // Use paid variant if available and traffic is from paid sources
  const seoKey = isPaidTraffic && `${page}Paid` in pagesSEO 
    ? `${page}Paid` as keyof typeof pagesSEO 
    : page;
  
  const seo = pagesSEO[seoKey];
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
