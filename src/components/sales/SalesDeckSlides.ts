/**
 * Sales deck slide definitions for the slideshow export
 * Based on 90-minute presentation structure
 */

// Import slide images
import billingPreview from "@/assets/slides/billing-preview.jpg";
import teamCollab from "@/assets/slides/team-collab.jpg";
import workspaceSetup from "@/assets/slides/workspace-setup.jpg";
import doddReviewHero from "@/assets/slides/dodd-review-hero.png";

export interface SalesDeckSlide {
  id: string;
  section: string;
  sectionTime: string;
  title: string;
  subtitle?: string;
  bulletPoints?: string[];
  keyStats?: { value: string; label: string }[];
  ctaText?: string;
  bgGradient: string;
  icon?: string;
  /** Optional image URL for the slide */
  imageUrl?: string;
  /** Image position: 'right', 'left', 'background', 'bottom' */
  imagePosition?: 'right' | 'left' | 'background' | 'bottom';
  /** Show QR code linking to the app */
  showQRCode?: boolean;
  /** Route path for live app preview (e.g., "/snapshot") */
  demoRoute?: string;
  /** Hide title/subtitle (useful when image contains the title) */
  hideTitle?: boolean;
  /** Presenter-only notes and talking points (hidden from audience) */
  presenterNotes: string[];
}

export const SALES_DECK_SLIDES: SalesDeckSlide[] = [
  // ============================================
  // SECTION 1: Opening & Pain Points (15 min)
  // ============================================
  {
    id: "hook-pain",
    section: "",
    sectionTime: "15 min",
    title: "Surviving the DODD Review",
    subtitle: "Without Costly Citations or Burnout",
    hideTitle: true,
    imageUrl: doddReviewHero,
    imagePosition: "background",
    bgGradient: "linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #3d7ab5 100%)",
    presenterNotes: [
      "PAUSE for 3-5 seconds after the title — let it sink in",
      "Watch for head nods and knowing looks — these are your engaged prospects",
      "Ask: 'How many of you have lost sleep before a survey?'",
      "Transition: 'Let's talk about the real challenges you face every day'",
    ],
  },
  {
    id: "pain-paperwork-mountain",
    section: "Agency Pain Points",
    sectionTime: "15 min",
    title: "The Paperwork Mountain",
    subtitle: "Drowning in Documentation",
    bulletPoints: [
      "Hours spent hunting for expired certifications",
      "Multiple spreadsheets tracking different deadlines",
      "Staff files scattered across drives and filing cabinets",
      "Panic mode when surveyors ask for documentation",
    ],
    keyStats: [
      { value: "15+", label: "Hours/Month Lost" },
      { value: "40%", label: "Admin Time" },
    ],
    bgGradient: "linear-gradient(135deg, #991b1b 0%, #b91c1c 50%, #dc2626 100%)",
    presenterNotes: [
      "ASK: 'How many hours do you spend each week on paperwork?'",
      "Let them share war stories — this builds rapport",
      "Validate: 'Every agency we talk to says the same thing'",
      "Key insight: Most citations are DOCUMENTATION failures, not care failures",
    ],
  },
  {
    id: "pain-citation-anxiety",
    section: "Agency Pain Points",
    sectionTime: "15 min",
    title: "The Citation Fear",
    subtitle: "Living in Constant Anxiety",
    bulletPoints: [
      "Surprise surveys with no warning",
      "One missed deadline = major citation",
      "Staff turnover means institutional knowledge lost",
      "Regulatory changes you didn't know about",
    ],
    keyStats: [
      { value: "$5K+", label: "Avg Citation Cost" },
      { value: "72hr", label: "Notice Window" },
    ],
    bgGradient: "linear-gradient(135deg, #7f1d1d 0%, #991b1b 50%, #b91c1c 100%)",
    presenterNotes: [
      "This is EMOTIONAL — give space for frustration",
      "Ask: 'What keeps you up at night about compliance?'",
      "Share: 'One provider told us they considered closing after back-to-back citations'",
      "Validate: 'The fear is real, and it doesn't have to be this way'",
    ],
  },
  {
    id: "pain-billing-chaos",
    section: "Agency Pain Points",
    sectionTime: "15 min",
    title: "The Revenue Leak",
    subtitle: "Money Left on the Table",
    bulletPoints: [
      "Denied claims piling up with no time to appeal",
      "6 different MCO portals to check daily",
      "No visibility into what's owed vs what's been paid",
      "Cash flow gaps threatening payroll",
    ],
    keyStats: [
      { value: "$18K", label: "Avg Annual Loss" },
      { value: "23%", label: "Denial Rate" },
    ],
    bgGradient: "linear-gradient(135deg, #92400e 0%, #b45309 50%, #d97706 100%)",
    presenterNotes: [
      "Money gets attention — pause after the $18K stat",
      "Ask: 'Do you know your current denial rate?'",
      "Key point: 'Most agencies don't appeal because it takes too long'",
      "Insight: 'Every denied claim is YOUR money that someone else is keeping'",
    ],
  },
  {
    id: "pain-staffing-burnout",
    section: "Agency Pain Points",
    sectionTime: "15 min",
    title: "The Staffing Crisis",
    subtitle: "Turnover is Killing Your Agency",
    bulletPoints: [
      "DSPs leaving for $0.50/hour more at the competition",
      "No idea what competitors are actually paying",
      "Training investment walking out the door",
      "You're doing everything yourself because you can't keep staff",
    ],
    keyStats: [
      { value: "45%", label: "Industry Turnover" },
      { value: "$4K", label: "Cost per Hire" },
    ],
    bgGradient: "linear-gradient(135deg, #6b21a8 0%, #7c3aed 50%, #8b5cf6 100%)",
    presenterNotes: [
      "DSP retention is UNIVERSAL — everyone nods here",
      "Ask: 'What's your current turnover rate?'",
      "Insight: 'The hidden cost is YOUR burnout from filling gaps'",
      "Transition: 'What if you could see exactly what others are paying?'",
    ],
  },
  {
    id: "pain-isolation",
    section: "Agency Pain Points",
    sectionTime: "15 min",
    title: "The Lonely Leader",
    subtitle: "Running an Agency Alone",
    bulletPoints: [
      "No peer network to ask 'How do you handle this?'",
      "Consultants charge $300/hour for basic questions",
      "SSAs too busy to provide real guidance",
      "Making decisions in the dark with no benchmarks",
    ],
    bgGradient: "linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #3d7ab5 100%)",
    presenterNotes: [
      "This is PERSONAL — you're speaking to their isolation",
      "Ask: 'Who do you call when you have a compliance question?'",
      "Share: 'Most providers tell us they feel completely alone'",
      "Transition: 'That's exactly why I created Compliance Compass...'",
    ],
  },

  // ============================================
  // SECTION 2: The Creator Story (10 min)
  // ============================================
  {
    id: "creator-dr-lyman",
    section: "Meet the Creator",
    sectionTime: "10 min",
    title: "Dr. Lyman Montgomery",
    subtitle: "Founder, Compliance Compass",
    bulletPoints: [
      "30+ years in developmental disabilities field",
      "Former agency owner who faced the same challenges",
      "DODD compliance consultant to 100+ Ohio agencies",
      "Educator, advocate, and provider ally",
    ],
    ctaText: "Coach Lyman — Your Partner in Compliance",
    bgGradient: "linear-gradient(135deg, #065f46 0%, #047857 50%, #059669 100%)",
    presenterNotes: [
      "This is YOUR credibility slide — speak with authority",
      "Share a specific story: 'I remember when I got MY first citation...'",
      "Key message: 'I built this because I lived this'",
      "Mention: '30 years means I've seen every possible survey scenario'",
      "Transition: 'Let me tell you WHY I created this...'",
    ],
  },
  {
    id: "creator-why-i-built-this",
    section: "Meet the Creator",
    sectionTime: "10 min",
    title: "Why I Created Compliance Compass",
    subtitle: "From Frustration to Innovation",
    bulletPoints: [
      "Watched good providers close due to preventable citations",
      "Saw agencies paying $50K+ for consultant knowledge I could systematize",
      "Believed technology could democratize compliance expertise",
      "Wanted every Ohio provider to have enterprise-level tools",
    ],
    ctaText: "Making Audit-Readiness Accessible to Every Provider",
    bgGradient: "linear-gradient(135deg, #1e40af 0%, #2563eb 50%, #3b82f6 100%)",
    presenterNotes: [
      "This is EMOTIONAL — speak from the heart",
      "Share: 'I saw an agency close after one citation they could have prevented'",
      "Key point: 'Big agencies have compliance teams. You deserve that too.'",
      "Vision: 'What if every provider could be audit-ready all year?'",
      "Transition: 'Let me show you what that looks like...'",
    ],
  },

  // ============================================
  // SECTION 3: The Solution - COMPASS (10 min)
  // ============================================
  {
    id: "solution-positioning",
    section: "The Solution",
    sectionTime: "10 min",
    title: "Audit-Ready All Year",
    subtitle: "Not Just Audit Week",
    bulletPoints: [
      "Transform daily tasks into organized proof",
      "Official audits become confirmations, not scrambles",
      "Your Compliance Operating System for Ohio DODD",
    ],
    ctaText: "COMPASS: Compliance Oversight, Monitoring, Procedures, Accountability, Staff Success",
    imageUrl: teamCollab,
    imagePosition: "right",
    bgGradient: "linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #3d7ab5 100%)",
    presenterNotes: [
      "Emphasize the SHIFT in mindset: proactive vs reactive",
      "COMPASS acronym — write it out if on whiteboard",
      "Key message: 'Every click in the app is building your audit trail'",
      "If time allows, ask: 'When was your last survey? How did it go?'",
    ],
  },
  {
    id: "solution-demo-snapshot",
    section: "The Solution",
    sectionTime: "10 min",
    title: "Compliance Snapshot (SCALE)",
    subtitle: "Instant Value in 2 Minutes",
    bulletPoints: [
      "5 Domain Assessment: Staffing, Compliance, Admin, Longevity, Excellence",
      "Color-coded risk scoring with actionable next steps",
      "Personalized Game Plan generated automatically",
      "Share results with your team or board instantly",
    ],
    keyStats: [
      { value: "2 min", label: "To Complete" },
      { value: "5", label: "Key Domains" },
    ],
    ctaText: "→ LIVE DEMO: Let's take the Snapshot together",
    demoRoute: "/snapshot",
    bgGradient: "linear-gradient(135deg, #065f46 0%, #047857 50%, #059669 100%)",
    presenterNotes: [
      "THIS IS YOUR HOOK — spend time here if engagement is low",
      "Navigate to /snapshot and walk through 3-4 questions LIVE",
      "Show the instant results visualization",
      "Point out: 'This alone would take a consultant 2 hours to deliver'",
      "Ask: 'What domain do you think you'd score lowest on?'",
    ],
  },

  // ============================================
  // SECTION 2: Core Compliance Suite (10 min)
  // ============================================
  {
    id: "compliance-calendar",
    section: "Core Compliance Suite",
    sectionTime: "10 min",
    title: "Compliance Calendar",
    subtitle: "Daily Peace of Mind",
    bulletPoints: [
      "Color-coded urgency: Red (overdue), Yellow (soon), Green (on track)",
      "Automated reminders before deadlines hit",
      "Training expirations, certifications, renewals — all in one view",
      "Integrates with Game Plan milestones automatically",
    ],
    demoRoute: "/compliance-calendar",
    bgGradient: "linear-gradient(135deg, #0f766e 0%, #14b8a6 50%, #2dd4bf 100%)",
    presenterNotes: [
      "Visual impact is key — show the red/yellow/green at a glance",
      "Ask: 'How do you currently track certification expirations?'",
      "Highlight: 'No more spreadsheets or sticky notes'",
      "Mention: 'One provider told us they avoided a $2K fine from this alone'",
    ],
  },
  {
    id: "compliance-mui",
    section: "Core Compliance Suite",
    sectionTime: "10 min",
    title: "MUI Incident Reporting",
    subtitle: "OAC 5123-17-02 Compliant Workflow",
    bulletPoints: [
      "6-step guided workflow: Report → Investigate → Document → Submit → Track → Close",
      "Built-in timelines for 3-day and 30-day requirements",
      "Demo mode with pre-populated scenarios for training",
      "Export-ready for DODD submission",
    ],
    keyStats: [
      { value: "6", label: "Step Workflow" },
      { value: "100%", label: "OAC Compliant" },
    ],
    demoRoute: "/mui-reporting",
    bgGradient: "linear-gradient(135deg, #c2410c 0%, #ea580c 50%, #f97316 100%)",
    presenterNotes: [
      "MUIs are HIGH ANXIETY for most providers — show empathy",
      "Key selling point: 'The workflow guides you through timelines'",
      "Mention: 'Demo mode lets new staff practice without real incidents'",
      "If time: Navigate to /mui-reporting and show the 6 steps",
      "Ask: 'Have you ever missed an MUI deadline?'",
    ],
  },
  {
    id: "compliance-mock-audit",
    section: "Core Compliance Suite",
    sectionTime: "10 min",
    title: "Self-Service Mock Audit",
    subtitle: "Practice Before the Real Thing",
    bulletPoints: [
      "20+ OAC-referenced categories with real questions",
      "AI-generated improvement recommendations",
      "Risk scoring dashboard with historical trends",
      "Prepare your team before the surveyor arrives",
    ],
    keyStats: [
      { value: "20+", label: "Categories" },
      { value: "AI", label: "Recommendations" },
    ],
    demoRoute: "/mock-audit",
    bgGradient: "linear-gradient(135deg, #5b21b6 0%, #7c3aed 50%, #8b5cf6 100%)",
    presenterNotes: [
      "This is often the 'aha moment' — emphasize self-service aspect",
      "Contrast: 'Consultants charge $3-5K for mock audits. This is included.'",
      "Key point: 'Run it monthly, quarterly, or before any survey'",
      "Mention: 'Results can be shared with your SSA or board'",
    ],
  },
  {
    id: "compliance-dodd-tracker",
    section: "Core Compliance Suite",
    sectionTime: "10 min",
    title: "DODD Changes Tracker",
    subtitle: "Never Miss a Regulatory Update",
    bulletPoints: [
      "Automated monitoring of 22+ DODD sources",
      "AI-parsed summaries with impact analysis",
      "Action items generated for each change",
      "Email digests: daily, weekly, or instant alerts",
    ],
    demoRoute: "/dodd-resources",
    bgGradient: "linear-gradient(135deg, #1e40af 0%, #2563eb 50%, #3b82f6 100%)",
    presenterNotes: [
      "Ask: 'How do you currently stay on top of DODD changes?'",
      "Pain point: Most providers rely on word-of-mouth or SSAs",
      "Show: Navigate to /dodd-resources and the Changes tab",
      "Highlight the AI parsing: 'No more reading 50-page bulletins'",
      "Mention email digest options for busy operators",
    ],
  },

  // ============================================
  // SECTION 3: Billing & Revenue (10 min)
  // ============================================
  {
    id: "billing-overview",
    section: "Billing & Revenue",
    sectionTime: "10 min",
    title: "Revenue Recovery & Billing",
    subtitle: "Stop Leaving Money on the Table",
    bulletPoints: [
      "837P ANSI X12 claim generation for all Ohio MCOs",
      "CareSource, Molina, Buckeye, UHC, Aetna, AmeriHealth ready",
      "Clinical codes: G0299, G0300, T1019, T1021, 97110",
      "Real-time claim status feed — stop chasing payments",
    ],
    keyStats: [
      { value: "6", label: "Ohio MCOs" },
      { value: "837P", label: "ANSI Ready" },
    ],
    demoRoute: "/billing",
    bgGradient: "linear-gradient(135deg, #065f46 0%, #047857 50%, #059669 100%)",
    presenterNotes: [
      "THIS SECTION SELLS ITSELF — let the dashboard do the work",
      "Navigate to /billing and show the claim generation flow",
      "Ask: 'How long does it take you to submit a batch of claims?'",
      "Key point: 'We eliminate the portal-hopping between 6 MCOs'",
      "Mention: 'Includes Buckeye HCBS-specific guidance'",
    ],
  },
  {
    id: "billing-denial-coach",
    section: "Billing & Revenue",
    sectionTime: "10 min",
    title: "AI Denial Coach",
    subtitle: "Pattern Analysis + Appeal Strategies",
    bulletPoints: [
      "Automatic denial pattern detection across all claims",
      "AI-generated appeal letter templates",
      "Root cause analysis: Is it coding, auth, or documentation?",
      "Track appeal success rates by MCO and denial reason",
    ],
    keyStats: [
      { value: "85%", label: "Appeal Success" },
      { value: "$15K+", label: "Avg Recovery/Year" },
    ],
    bgGradient: "linear-gradient(135deg, #4338ca 0%, #6366f1 50%, #818cf8 100%)",
    presenterNotes: [
      "Money recovery is emotional — use specific examples",
      "Say: 'One provider recovered $18K in the first 90 days'",
      "Show the denial patterns if demo mode has data",
      "Ask: 'What's your current denial rate? Do you even know?'",
      "Key point: 'The AI learns YOUR denial patterns over time'",
    ],
  },
  {
    id: "billing-dashboard",
    section: "Billing & Revenue",
    sectionTime: "10 min",
    title: "Billing Dashboard",
    subtitle: "Your Revenue Command Center",
    bulletPoints: [
      "Real-time claim status: Submitted → Processing → Paid",
      "Days in AR tracking with aging buckets",
      "MCO contract management in one view",
      "Export remittance reports for your accountant",
    ],
    ctaText: "→ LIVE DEMO: Show the billing dashboard",
    demoRoute: "/billing",
    bgGradient: "linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #3d7ab5 100%)",
    presenterNotes: [
      "If audience is billing-heavy, SPEND TIME HERE",
      "Navigate to /billing and show the claims table",
      "Point out the status badges and filtering options",
      "Key insight: 'Average provider checks 4 portals daily. Now it's one.'",
      "Ask: 'What's your biggest billing pain point right now?'",
    ],
  },

  // ============================================
  // SECTION 4: Industry Analytics (7 min)
  // ============================================
  {
    id: "analytics-dsp",
    section: "Industry Analytics",
    sectionTime: "7 min",
    title: "DSP Wage Benchmarking",
    subtitle: "Are You Paying Competitively?",
    bulletPoints: [
      "Regional salary data across 88 Ohio counties",
      "Benefits comparison: health, PTO, retirement",
      "Turnover rate correlation analysis",
      "Anonymous submission — contribute and access",
    ],
    keyStats: [
      { value: "88", label: "Counties" },
      { value: "5,000+", label: "Data Points" },
    ],
    demoRoute: "/industry-analytics",
    bgGradient: "linear-gradient(135deg, #7c3aed 0%, #8b5cf6 50%, #a78bfa 100%)",
    presenterNotes: [
      "DSP retention is TOP OF MIND for most providers",
      "Ask: 'Do you know what your competitors are paying?'",
      "Navigate to /industry-analytics and show the survey section",
      "Key point: 'This data doesn't exist anywhere else in Ohio'",
      "Mention: 'Contributing is anonymous and takes 2 minutes'",
    ],
  },
  {
    id: "analytics-health-score",
    section: "Industry Analytics",
    sectionTime: "7 min",
    title: "Provider Health Score",
    subtitle: "Your Weekly Operational Pulse",
    bulletPoints: [
      "Composite score across compliance, billing, staffing",
      "Peer benchmarking: How do you compare to similar agencies?",
      "Trend tracking: Are you improving week over week?",
      "Board-ready PDF exports with one click",
    ],
    bgGradient: "linear-gradient(135deg, #0f766e 0%, #14b8a6 50%, #2dd4bf 100%)",
    presenterNotes: [
      "Visual appeal is high — show the score gauge if possible",
      "Key point: 'Your board asks how you're doing. Now you have data.'",
      "Mention: 'Enterprise tier includes AI-driven churn prediction'",
      "Ask: 'How do you currently report operational health to stakeholders?'",
    ],
  },
  {
    id: "analytics-demo",
    section: "Industry Analytics",
    sectionTime: "7 min",
    title: "Demo Mode: Central Ohio Data",
    subtitle: "Let Them Play With Real Data",
    bulletPoints: [
      "Pre-populated with Franklin County sample data",
      "All tools functional: Survey, Health Score, ROI Calculator",
      "No subscription required to explore",
      "Converts to real data when they sign up",
    ],
    ctaText: "→ LIVE DEMO: Toggle Demo Mode and explore",
    demoRoute: "/command-center",
    bgGradient: "linear-gradient(135deg, #059669 0%, #10b981 50%, #34d399 100%)",
    presenterNotes: [
      "IF ENGAGEMENT IS LOW, this is your re-hook",
      "Toggle Demo Mode in the sidebar (or header if admin)",
      "Let them see the data populate in real-time",
      "Say: 'This is what your dashboard looks like day one'",
      "Point out: 'Your real data replaces this when you onboard'",
    ],
  },

  // ============================================
  // SECTION 5: For New Providers (5 min) — Conditional
  // ============================================
  {
    id: "startup-roadmap",
    section: "For New Providers",
    sectionTime: "5 min",
    title: "6-Step Startup Roadmap",
    subtitle: "From Idea to Certification",
    bulletPoints: [
      "Step 1: Provider Quiz — Qualify your idea in 5 minutes",
      "Step 2: Cost Calculator — Know your investment upfront",
      "Steps 3-6: Foundation → Staffing → Compliance → Launch",
      "90+ checklist items with progress tracking",
    ],
    keyStats: [
      { value: "6", label: "Guided Steps" },
      { value: "90+", label: "Checklist Items" },
    ],
    demoRoute: "/start-agency",
    bgGradient: "linear-gradient(135deg, #c2410c 0%, #ea580c 50%, #f97316 100%)",
    presenterNotes: [
      "SKIP THIS SECTION if audience is all established providers",
      "If new providers present: 'This is where you start'",
      "Navigate to /start-agency and show the roadmap",
      "Key point: 'Most consultants charge $5-10K for this roadmap'",
      "Mention the interactive cost calculator",
    ],
  },
  {
    id: "startup-financial",
    section: "For New Providers",
    sectionTime: "5 min",
    title: "Financial Stewardship Tools",
    subtitle: "Avoid the Pitfalls That Sink Agencies",
    bulletPoints: [
      "6-12 month savings calculator with scenarios",
      "Margin Calculator: True profit per billable hour",
      "Funding Navigator: SBA, CDFI, County Board grants",
      "Pre-Launch Checklist with progress persistence",
    ],
    bgGradient: "linear-gradient(135deg, #1e40af 0%, #2563eb 50%, #3b82f6 100%)",
    presenterNotes: [
      "Financial literacy is a GAP for most new providers",
      "Show the Margin Calculator if time permits",
      "Key insight: 'Most agencies fail from cash flow, not compliance'",
      "Mention: 'These tools were designed with actual agency failures in mind'",
      "Ask: 'Do you know your true cost per billable hour?'",
    ],
  },

  // ============================================
  // SECTION 6: Close Strong (5 min)
  // ============================================
  {
    id: "close-pricing",
    section: "Close Strong",
    sectionTime: "5 min",
    title: "Investment & Pricing",
    subtitle: "Value That Pays for Itself",
    bulletPoints: [
      "Starter: $237/quarter — Solo providers",
      "Growth: $447/quarter — Billing + EVV included",
      "Professional: $747/quarter — Multi-site operations",
      "Agency: $1,047/quarter — Full enterprise suite",
    ],
    keyStats: [
      { value: "15-Day", label: "Free Trial" },
      { value: "15%", label: "Annual Discount" },
    ],
    bgGradient: "linear-gradient(135deg, #4338ca 0%, #6366f1 50%, #818cf8 100%)",
    presenterNotes: [
      "Lead with the trial: 'No credit card required'",
      "Quarterly billing by default — mention the why: 'Commitment drives results'",
      "15% annual discount for those ready to commit",
      "Starter requires immediate payment — filters serious buyers",
      "Ask: 'Which tier sounds like the right fit for your agency?'",
    ],
  },
  {
    id: "close-consultation",
    section: "Close Strong",
    sectionTime: "5 min",
    title: "App + Consultation Model",
    subtitle: "Fastest Path to Certification",
    bulletPoints: [
      "60% faster certification with guided support",
      "Free Enterprise access for 6-month consulting clients",
      "Personalized roadmap with Coach Lyman team",
      "Mock audit prep and survey readiness included",
    ],
    keyStats: [
      { value: "60%", label: "Faster Cert" },
      { value: "Free", label: "Enterprise Tier" },
    ],
    bgGradient: "linear-gradient(135deg, #5b21b6 0%, #7c3aed 50%, #8b5cf6 100%)",
    presenterNotes: [
      "This is your UPSELL for serious buyers",
      "Key point: 'App alone is powerful. App + human is unstoppable.'",
      "Mention: 'Consultation clients get Enterprise FREE during engagement'",
      "Ask: 'Are you looking to go it alone or want some guidance?'",
      "Transition to Q&A: 'Let me answer any questions before we wrap'",
    ],
  },
  {
    id: "close-cta",
    section: "Close Strong",
    sectionTime: "5 min",
    title: "Ready to Get Audit-Ready?",
    subtitle: "Start Your 15-Day Free Trial Today",
    bulletPoints: [
      "✓ No credit card required",
      "✓ Setup in under 5 minutes",
      "✓ Dedicated onboarding support",
      "✓ Cancel anytime — no contracts",
    ],
    ctaText: "Scan to Get Started",
    showQRCode: true,
    bgGradient: "linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #3d7ab5 100%)",
    presenterNotes: [
      "END STRONG — show the QR code prominently",
      "Say: 'Scan this QR code to start your free trial right now'",
      "Repeat the URL: dodd-compliance-compass.lovable.app",
      "Say: 'I'll stick around for Q&A — who has the first question?'",
      "SILENCE IS OK — wait for questions, don't rush to fill",
      "Thank them for their time and attention",
    ],
  },
];
