import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";

// Pre-configured SEO for specific pages
export const pagesSEO = {
  home: {
    title: "FocusOS | Ohio DODD Audit-Ready Operating System",
    description: "FocusOS - Purpose-built for Ohio DODD and HCBS providers. From daily monitoring to audit readiness, FocusOS keeps your agency compliant. Join 500+ providers who pass audits with confidence.",
    keywords: "FocusOS, Ohio DODD compliance software, HCBS compliance, DD agency management, audit preparation app, staff training tracker, DODD certification software, Ohio compliance tool, audit-ready operating system, home health compliance",
  },
  homePaid: {
    title: "FocusOS | Free Ohio DODD Compliance Assessment",
    description: "FocusOS - Stop stressing about audits. Get instant compliance insights with our free 5-minute Snapshot. Purpose-built for Ohio DODD and HCBS agencies. No credit card required.",
    keywords: "FocusOS, Ohio DODD compliance tool, HCBS compliance, free compliance assessment, DD agency audit prep, audit preparation app, compliance checklist free",
  },
  snapshot: {
    title: "Free FocusOS™ Snapshot Assessment",
    description: "Get a free, no-pressure compliance assessment for your Ohio DODD or HCBS agency. Identify gaps across 5 key domains with our SCALE Effect™ framework.",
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
  // ========== NEW PAGES (bulk SEO #12) ==========
  billing: {
    title: "Medicaid Billing & Claims",
    description: "Manage Medicaid billing, claims submission, denial tracking, and revenue cycle for your Ohio HCBS agency.",
    keywords: "Medicaid billing, claims management, denial tracking, HCBS billing, Ohio Medicaid, revenue cycle",
  },
  evv: {
    title: "Electronic Visit Verification (EVV)",
    description: "Track caregiver clock-ins/outs, GPS verification, and EVV compliance for Ohio Medicaid home-based services.",
    keywords: "EVV Ohio, electronic visit verification, caregiver tracking, clock-in, GPS verification, Medicaid EVV",
  },
  ehr: {
    title: "Electronic Health Records (EHR)",
    description: "Manage individual records, care plans, progress notes, and assessments for your Ohio DD agency.",
    keywords: "EHR DD agency, electronic health records, care plans, progress notes, individual records",
  },
  hrHub: {
    title: "HR Management Hub",
    description: "Manage staff records, hiring, onboarding, and HR compliance for your Ohio HCBS provider agency.",
    keywords: "HR management, staff records, hiring, onboarding, HR compliance, HCBS staffing",
  },
  incidentReporting: {
    title: "Incident & MUI Reporting",
    description: "Report and track incidents, Major Unusual Incidents (MUIs), and ensure timely resolution per Ohio DODD requirements.",
    keywords: "incident reporting, MUI, major unusual incidents, DODD reporting, incident tracking",
  },
  digitalLabor: {
    title: "Digital Labor AI Compliance",
    description: "AI-powered compliance monitoring that automatically scans for gaps, generates tasks, and keeps your agency audit-ready.",
    keywords: "AI compliance, digital labor, automated monitoring, compliance AI, audit automation",
  },
  mockAudit: {
    title: "Mock Audit Simulator",
    description: "Prepare for DODD audits with our mock audit tool. Simulate audit scenarios and identify compliance gaps before the real thing.",
    keywords: "mock audit, audit simulator, DODD audit prep, compliance testing, audit readiness",
  },
  emailMarketing: {
    title: "Email Marketing & Campaigns",
    description: "Send targeted email campaigns, manage contacts, and automate communications for your HCBS provider agency.",
    keywords: "email marketing, campaigns, contacts, automation, HCBS communications",
  },
  affiliate: {
    title: "Affiliate Partner Dashboard",
    description: "Track referrals, commissions, and performance as a FocusOS affiliate partner.",
    keywords: "affiliate program, referral tracking, commissions, partner dashboard",
  },
  countyBoard: {
    title: "County Board Partnership Portal",
    description: "B2B platform connecting Ohio County Boards of DD with certified HCBS providers for referrals and compliance coordination.",
    keywords: "county board, Ohio DD, B2B portal, provider directory, referral management, partnership",
  },
  indiana: {
    title: "Indiana Regulatory Module",
    description: "Indiana FSSA/DDRS compliance mapping for Ohio providers expanding to Indiana. Waiver programs, IAC rules, and terminology crosswalk.",
    keywords: "Indiana DD, FSSA, DDRS, IAC rules, Indiana waiver, Ohio to Indiana compliance",
  },
  bulkImport: {
    title: "CSV/Excel Bulk Import",
    description: "Import clients, staff, certifications, and consulting data in bulk via CSV files with validation.",
    keywords: "bulk import, CSV import, data migration, staff import, client import",
  },
  compliancePDF: {
    title: "Weekly Compliance PDF Reports",
    description: "Generate and schedule weekly compliance summary PDF reports with EVV, billing, certifications, and incident data.",
    keywords: "compliance PDF, weekly report, automated report, compliance summary, audit report",
  },
  payrollIntegrations: {
    title: "Payroll Integrations",
    description: "Connect QuickBooks, Gusto, ADP, and Paychex to synchronize payroll and financial data with your agency.",
    keywords: "payroll integration, QuickBooks, Gusto, ADP, Paychex, financial sync",
  },
  changelog: {
    title: "Changelog & Release Notes",
    description: "See the latest updates, improvements, and new features added to FocusOS.",
    keywords: "changelog, release notes, updates, new features, product updates",
  },
  notifications: {
    title: "Notifications Center",
    description: "View and manage all your compliance alerts, reminders, and system notifications.",
    keywords: "notifications, alerts, reminders, compliance alerts",
  },
  profile: {
    title: "Profile Settings",
    description: "Manage your account settings, profile information, and notification preferences.",
    keywords: "profile, settings, account, preferences",
  },
  faq: {
    title: "Frequently Asked Questions",
    description: "Find answers to common questions about FocusOS, Ohio DODD compliance, and HCBS provider management.",
    keywords: "FAQ, help, questions, DODD compliance help, FocusOS support",
  },
  achievements: {
    title: "Achievements & Gamification",
    description: "Track your compliance milestones, earn badges, and celebrate your agency's progress.",
    keywords: "achievements, badges, milestones, gamification, compliance progress",
  },
  waiverComparison: {
    title: "Ohio Waiver Comparison Tool",
    description: "Compare Ohio DD waivers side-by-side — IO, Level One, SELF. Services, eligibility, and budget caps.",
    keywords: "Ohio waivers, IO waiver, Level One, SELF waiver, waiver comparison, DD waivers",
  },
  doddForms: {
    title: "DODD Forms Library",
    description: "Access and download official Ohio DODD forms, templates, and compliance documents.",
    keywords: "DODD forms, Ohio DD forms, compliance forms, templates, official documents",
  },
  mcoCredentialing: {
    title: "MCO Credentialing Guide",
    description: "Step-by-step MCO credentialing guide for Ohio HCBS providers — Buckeye, Molina, CareSource, UHC, Aetna.",
    keywords: "MCO credentialing, Buckeye, Molina, CareSource, UHC, provider credentialing, Ohio MCO",
  },
  odhLicensure: {
    title: "ODH Licensure Guide",
    description: "Complete guide to Ohio Department of Health licensure requirements for home health agencies.",
    keywords: "ODH licensure, Ohio health license, home health license, agency licensing",
  },
  successionPlanning: {
    title: "Succession Planning",
    description: "Plan for your agency's future with succession planning tools, valuation frameworks, and transition guides.",
    keywords: "succession planning, agency transition, business valuation, leadership transition",
  },
  trainingMatrix: {
    title: "Training Matrix",
    description: "Visual matrix of staff training requirements, completion status, and upcoming deadlines.",
    keywords: "training matrix, staff training, training tracker, compliance training",
  },
  consultantDashboard: {
    title: "Consultant Hub",
    description: "Manage consulting clients, pipeline, activities, and revenue from your consultant dashboard.",
    keywords: "consultant dashboard, consulting CRM, client management, pipeline",
  },
  communityForum: {
    title: "Community Forum",
    description: "Connect with other Ohio HCBS providers, share best practices, and discuss compliance topics.",
    keywords: "community forum, provider community, HCBS discussion, compliance forum",
  },
  expenseTracker: {
    title: "Smart Expense Tracker & Receipt Scanner",
    description: "AI-powered receipt scanning, budget builder, and financial reports for Ohio HCBS providers. Snap receipts, auto-categorize expenses, and generate P&L reports instantly.",
    keywords: "HCBS expense tracking, receipt scanner, agency budget tool, provider expense management, financial reports, AI receipt scanning, DD agency expenses, home health expense tracker",
  },
  groupCoaching: {
    title: "Group Coaching Sessions",
    description: "Join live group coaching sessions for Ohio HCBS agency owners and compliance leaders.",
    keywords: "group coaching, compliance coaching, agency coaching, live sessions",
  },
  first30Days: {
    title: "Your First 30 Days Roadmap",
    description: "Guided onboarding roadmap for new FocusOS users — Foundation, Core Operations, Go Live, and Optimize.",
    keywords: "onboarding roadmap, first 30 days, getting started, new user guide",
  },
  install: {
    title: "Install FocusOS App",
    description: "Install FocusOS as a mobile app on your phone or tablet. Works offline for field staff.",
    keywords: "install app, PWA, mobile app, offline, install FocusOS",
  },
  referralProgram: {
    title: "Referral Program",
    description: "Earn rewards by referring other Ohio HCBS agencies to FocusOS.",
    keywords: "referral program, refer agencies, earn rewards, agency referrals",
  },
  staffVerification: {
    title: "Staff Verification & QR Codes",
    description: "Verify staff certifications and credentials via QR code scanning for Ohio DD agencies.",
    keywords: "staff verification, QR code, credential verification, certification scan",
  },
  livePoll: {
    title: "Live Polls & Voting",
    description: "Create and participate in real-time polls for team meetings and training sessions.",
    keywords: "live polls, voting, team engagement, real-time polls",
  },
  platformRoadmap: {
    title: "Platform Roadmap",
    description: "See what's coming next to FocusOS — upcoming features, integrations, and improvements.",
    keywords: "roadmap, upcoming features, product roadmap, future plans",
  },
  commandCenter: {
    title: "Command Center Dashboard",
    description: "Your centralized compliance command center — monitor all agency operations, alerts, and key metrics at a glance.",
    keywords: "command center, dashboard, compliance overview, agency metrics, monitoring",
  },
  sustainingAgency: {
    title: "Sustaining Your Agency | FocusOS",
    description: "Operational timelines and checklists for running a successful DD agency in Ohio.",
    keywords: "sustaining agency, operational checklists, DD agency management, Ohio compliance",
  },
  staffingTools: {
    title: "Staffing Tools | FocusOS",
    description: "Position templates, salary benchmarks, knowledge loss calculator, and competitor offer comparison tools for Ohio I/DD agencies.",
    keywords: "staffing tools, salary benchmarks, position templates, knowledge loss, competitor comparison",
  },
  industryAnalytics: {
    title: "Industry Analytics | FocusOS",
    description: "DSP compensation benchmarks, provider health scores, peer rankings, and ROI calculator for Ohio I/DD agencies.",
    keywords: "industry analytics, DSP compensation, provider health score, peer benchmarking, ROI calculator",
  },
  clientAcquisition: {
    title: "Client Acquisition Marketplace | FocusOS",
    description: "Find clients for your HCBS agency through capacity listings, referral requests, and lead management.",
    keywords: "client acquisition, marketplace, capacity listings, referral requests, HCBS clients",
  },
  betaSignup: {
    title: "Beta Test FocusOS Free for 30 Days | DODD Compliance Software",
    description: "Join 50 Ohio DODD providers beta testing FocusOS — the all-in-one compliance platform. 30 days free, no credit card required.",
    keywords: "beta test, free trial, DODD compliance, FocusOS beta, Ohio provider",
  },
  webinar: {
    title: "From 40 Hours to 5: Audit-Proof Your Ohio Agency — Live Demo",
    description: "Live demo: automate EVV, billing & compliance in one simple platform. Free 30-day beta access.",
    keywords: "webinar, live demo, EVV automation, compliance demo, audit-proof",
  },
  receiptScanning: {
    title: "AI Receipt Scanner for HCBS Providers | FocusOS",
    description: "Stop manually entering receipts. FLO AI scans, extracts, and categorizes expenses for Ohio HCBS agencies.",
    keywords: "receipt scanner, expense tracking, HCBS accounting, Medicaid provider finances, AI receipt OCR",
  },
  customSlides: {
    title: "My Slide Library | FocusOS",
    description: "Upload and manage custom presentation slides for your compliance training and coaching sessions.",
    keywords: "slide library, presentations, training slides, custom slides",
  },
  projects: {
    title: "Operational Projects | FocusOS",
    description: "Manage and track your agency's operational and consulting projects.",
    keywords: "projects, project management, agency projects, operational tracking",
  },
  pollJoin: {
    title: "Join a Poll | Focused Driven Compliance",
    description: "Join a live poll to participate in real-time audience engagement.",
    keywords: "join poll, live voting, audience engagement, real-time poll",
  },
  pollVote: {
    title: "Vote | Live Poll",
    description: "Cast your vote in a live poll during a training or coaching session.",
    keywords: "vote, live poll, audience participation, real-time voting",
  },
  contentAgent: {
    title: "Growth Writer | FocusOS™",
    description: "AI-powered SEO specialist, PR writer, and social media manager for FocusOS. Generate blog posts, press releases, and social content.",
    keywords: "growth writer, SEO writer, PR automation, social media AI, content marketing",
  },
  blog: {
    title: "Blog — FocusOS™ | Ohio DODD Compliance Insights",
    description: "Expert articles on Ohio DODD compliance, DSP management, billing best practices, and provider agency operations from FocusOS.",
    keywords: "DODD compliance blog, Ohio DD provider articles, DSP management tips, compliance insights",
  },
  expenseTracker: {
    title: "Smart Expense Tracker & Receipt Scanner",
    description: "AI-powered receipt scanning, budget builder, and financial reports for Ohio HCBS providers. Snap receipts, auto-categorize expenses, and generate P&L reports instantly.",
    keywords: "HCBS expense tracking, receipt scanner, agency budget tool, provider expense management, financial reports, AI receipt scanning, DD agency expenses, home health expense tracker",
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