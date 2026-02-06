/**
 * Sales deck slide definitions for the slideshow export
 * Visual style matched to the Surviving the DODD Review PDF deck
 * Dark navy/teal theme with professional photography
 */

// Import existing slide images
import doddReviewHero from "@/assets/slides/dodd-review-hero.png";
import paperworkMountain from "@/assets/slides/paperwork-mountain-new.jpg";
import citationAnxiety from "@/assets/slides/citation-anxiety-new.jpg";
import revenueLeak from "@/assets/slides/revenue-leak-new.jpg";
import staffingBurnout from "@/assets/slides/staffing-burnout-new.jpg";
import lonelyLeader from "@/assets/slides/lonely-leader-new.jpg";
import painSummary from "@/assets/slides/pain-summary.jpg";
import drLymanPortrait from "@/assets/slides/dr-lyman-portrait.jpg";
import whyBuiltThis from "@/assets/slides/why-built-this.jpg";
import qualityCare from "@/assets/slides/quality-care-new.jpg";
import teamCollab from "@/assets/slides/team-collab-new.jpg";
import complianceDashboard from "@/assets/slides/compliance-dashboard-new.jpg";
import snapshotDemo from "@/assets/slides/snapshot-demo.jpg";
import complianceSuite from "@/assets/slides/compliance-suite.jpg";
import calendarApp from "@/assets/slides/calendar-app-new.jpg";
import muiReporting from "@/assets/slides/mui-reporting.jpg";
import mockAudit from "@/assets/slides/mock-audit.jpg";
import doddTracker from "@/assets/slides/dodd-tracker.jpg";
import documentVault from "@/assets/slides/document-vault.jpg";
import billingIntro from "@/assets/slides/billing-intro.jpg";
import billingClaims from "@/assets/slides/billing-claims.jpg";
import denialCoach from "@/assets/slides/denial-coach.jpg";
import billingDashboard from "@/assets/slides/billing-dashboard.jpg";
import billingRoi from "@/assets/slides/billing-roi.jpg";
import evvMobile from "@/assets/slides/evv-mobile.jpg";
import operationsScheduling from "@/assets/slides/operations-scheduling.jpg";
import ehrIntegration from "@/assets/slides/ehr-integration.jpg";
import analyticsIntro from "@/assets/slides/analytics-intro.jpg";
import dspBenchmarking from "@/assets/slides/dsp-benchmarking.jpg";
import healthScore from "@/assets/slides/health-score.jpg";
import startupIntro from "@/assets/slides/startup-intro.jpg";
import startupRoadmap from "@/assets/slides/startup-roadmap.jpg";
import startupFinancial from "@/assets/slides/startup-financial.jpg";
import leadershipHub from "@/assets/slides/leadership-hub.jpg";
import aiAssistant from "@/assets/slides/ai-assistant.jpg";
import demoMode from "@/assets/slides/demo-mode.jpg";
import testimonial1 from "@/assets/slides/testimonial-1.jpg";
import testimonial2 from "@/assets/slides/testimonial-2.jpg";
import closeComparison from "@/assets/slides/close-comparison.jpg";
import closePricing from "@/assets/slides/close-pricing.jpg";
import closeConsultation from "@/assets/slides/close-consultation.jpg";
import closeNextSteps from "@/assets/slides/close-next-steps.jpg";
import teamSuccess from "@/assets/slides/team-success-new.jpg";
import closeQa from "@/assets/slides/close-qa.jpg";

// Import PDF-extracted images for visual consistency
import pdfHeroBg from "@/assets/slides/pdf-hero-bg.jpg";
import pdfHeroPerson from "@/assets/slides/pdf-hero-person.jpg";
import pdfCompassLogo from "@/assets/slides/pdf-compass-logo.jpg";
import pdfStakesImpact from "@/assets/slides/pdf-stakes-impact.jpg";
import pdfQuickStory from "@/assets/slides/pdf-quick-story.jpg";
import pdfFindingsRoutines from "@/assets/slides/pdf-findings-routines.jpg";
import pdfSidebarBrand from "@/assets/slides/pdf-sidebar-brand.jpg";
import pdfAuditorsWant from "@/assets/slides/pdf-auditors-want.jpg";
import pdfCompassMethod from "@/assets/slides/pdf-compass-method.jpg";
import pdfCompassDiagram from "@/assets/slides/pdf-compass-diagram.jpg";
import pdfClosingCalm from "@/assets/slides/pdf-closing-calm.jpg";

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
  imageUrl?: string;
  imagePosition?: 'right' | 'left' | 'background' | 'bottom';
  showQRCode?: boolean;
  demoRoute?: string;
  hideTitle?: boolean;
  presenterNotes: string[];
}

// PDF-matched dark navy/teal gradients
const NAVY_DARK = "linear-gradient(135deg, #0a1628 0%, #132238 50%, #1a2d4a 100%)";
const NAVY_MID = "linear-gradient(135deg, #132238 0%, #1a3050 50%, #1e3a5f 100%)";
const NAVY_BLUE = "linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #3d7ab5 100%)";
const TEAL_DARK = "linear-gradient(135deg, #0a2e2e 0%, #0f4040 50%, #145050 100%)";
const TEAL_MID = "linear-gradient(135deg, #0f4040 0%, #0f766e 50%, #14b8a6 100%)";
const SLATE_DARK = "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #1e3050 100%)";
const RED_ACCENT = "linear-gradient(135deg, #3d0c0c 0%, #6b1a1a 50%, #8b2020 100%)";
const AMBER_ACCENT = "linear-gradient(135deg, #3d2400 0%, #6b4000 50%, #8b5800 100%)";
const GREEN_ACCENT = "linear-gradient(135deg, #0a3020 0%, #0f5030 50%, #147040 100%)";
const PURPLE_ACCENT = "linear-gradient(135deg, #1a0a30 0%, #2d1450 50%, #401e70 100%)";
const INDIGO_ACCENT = "linear-gradient(135deg, #0a1040 0%, #1a2060 50%, #2a3080 100%)";

export const SALES_DECK_SLIDES: SalesDeckSlide[] = [
  // ═══════════════════════════════════════════════════════════════
  // SECTION 1: Opening & Pain Points (15 min) — Slides 1–7
  // ═══════════════════════════════════════════════════════════════
  {
    id: "hook-pain",
    section: "Opening",
    sectionTime: "15 min",
    title: "Surviving the DODD Review",
    subtitle: "Without Costly Citations or Burnout",
    hideTitle: true,
    imageUrl: pdfHeroBg,
    imagePosition: "background",
    bgGradient: NAVY_DARK,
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
    imageUrl: paperworkMountain,
    imagePosition: "right",
    bgGradient: RED_ACCENT,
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
    imageUrl: citationAnxiety,
    imagePosition: "left",
    bgGradient: NAVY_DARK,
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
    imageUrl: revenueLeak,
    imagePosition: "right",
    bgGradient: AMBER_ACCENT,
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
    imageUrl: staffingBurnout,
    imagePosition: "left",
    bgGradient: NAVY_MID,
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
    imageUrl: lonelyLeader,
    imagePosition: "left",
    bgGradient: SLATE_DARK,
    presenterNotes: [
      "This is PERSONAL — you're speaking to their isolation",
      "Ask: 'Who do you call when you have a compliance question?'",
      "Share: 'Most providers tell us they feel completely alone'",
      "Transition: 'That's exactly why I created FocusOS...'",
    ],
  },
  {
    id: "pain-summary",
    section: "Agency Pain Points",
    sectionTime: "15 min",
    title: "Sound Familiar?",
    subtitle: "You're Not Alone in These Struggles",
    bulletPoints: [
      "📄 Paperwork consuming your nights and weekends",
      "😰 Citation anxiety before every survey",
      "💸 Revenue leaking through denied claims",
      "👥 Staffing crisis draining your energy",
      "🏝️ Isolation with no one to guide you",
    ],
    ctaText: "There IS a better way...",
    imageUrl: pdfStakesImpact,
    imagePosition: "left",
    bgGradient: NAVY_DARK,
    presenterNotes: [
      "PAUSE here — let the weight of these problems sink in",
      "Watch for emotional reactions — these are your hot prospects",
      "Say: 'I've lived every single one of these problems'",
      "Transition: 'That's why I dedicated my career to solving them'",
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // SECTION 2: The Creator Story (10 min) — Slides 8–10
  // ═══════════════════════════════════════════════════════════════
  {
    id: "creator-dr-lyman",
    section: "Meet the Creator",
    sectionTime: "10 min",
    title: "Dr. Lyman Montgomery",
    subtitle: "Founder, FocusOS",
    bulletPoints: [
      "30+ years in developmental disabilities field",
      "Former agency owner who faced the same challenges",
      "DODD compliance consultant to 100+ Ohio agencies",
      "Educator, advocate, and provider ally",
    ],
    ctaText: "Coach Lyman — Your Partner in Compliance",
    imageUrl: drLymanPortrait,
    imagePosition: "left",
    bgGradient: TEAL_DARK,
    presenterNotes: [
      "This is YOUR credibility slide — speak with authority",
      "Share a specific story: 'I remember when I got MY first citation...'",
      "Key message: 'I built this because I lived this'",
      "Mention: '30 years means I've seen every possible survey scenario'",
    ],
  },
  {
    id: "creator-why-i-built-this",
    section: "Meet the Creator",
    sectionTime: "10 min",
    title: "Why I Created FocusOS",
    subtitle: "From Frustration to Innovation",
    bulletPoints: [
      "Watched good providers close due to preventable citations",
      "Saw agencies paying $50K+ for consultant knowledge I could systematize",
      "Believed technology could democratize compliance expertise",
      "Wanted every Ohio provider to have enterprise-level tools",
    ],
    ctaText: "Making Audit-Readiness Accessible to Every Provider",
    imageUrl: pdfQuickStory,
    imagePosition: "right",
    bgGradient: NAVY_MID,
    presenterNotes: [
      "This is EMOTIONAL — speak from the heart",
      "Share: 'I saw an agency close after one citation they could have prevented'",
      "Key point: 'Big agencies have compliance teams. You deserve that too.'",
      "Vision: 'What if every provider could be audit-ready all year?'",
    ],
  },
  {
    id: "creator-mission",
    section: "Meet the Creator",
    sectionTime: "10 min",
    title: "Our Mission",
    subtitle: "Empowering Ohio DODD Providers",
    bulletPoints: [
      "Put 30 years of expertise into your pocket",
      "Replace $300/hour consulting with accessible software",
      "Build a community of supported, successful providers",
      "Ensure quality care through operational excellence",
    ],
    keyStats: [
      { value: "100+", label: "Agencies Helped" },
      { value: "30+", label: "Years Experience" },
    ],
    imageUrl: qualityCare,
    imagePosition: "left",
    bgGradient: TEAL_MID,
    presenterNotes: [
      "Connect mission to THEIR success, not just your product",
      "Say: 'When you succeed, the people you serve succeed'",
      "Mention: 'Every feature was built from real provider feedback'",
      "Transition: 'Now let me show you the solution...'",
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // SECTION 3: The Solution Overview (10 min) — Slides 11–13
  // ═══════════════════════════════════════════════════════════════
  {
    id: "solution-positioning",
    section: "The Solution",
    sectionTime: "10 min",
    title: "Introducing FocusOS",
    subtitle: "Your Audit-Readiness Operating System",
    bulletPoints: [
      "Transform daily tasks into organized proof",
      "Official audits become confirmations, not scrambles",
      "Built specifically for Ohio DODD providers",
    ],
    ctaText: "FOCUS: Focused Oversight, Compliance Understanding, Staff Success",
    imageUrl: pdfCompassMethod,
    imagePosition: "left",
    bgGradient: NAVY_DARK,
    presenterNotes: [
      "Emphasize the SHIFT in mindset: proactive vs reactive",
      "FOCUS acronym — write it out if on whiteboard",
      "Key message: 'Every click in the app is building your audit trail'",
      "Pause on 'Ohio DODD' — this is SPECIFICALLY for them",
    ],
  },
  {
    id: "solution-overview",
    section: "The Solution",
    sectionTime: "10 min",
    title: "One Platform, Complete Coverage",
    subtitle: "Everything You Need in One Place",
    bulletPoints: [
      "🗓️ Compliance Calendar — Never miss a deadline",
      "📋 MUI Reporting — OAC-compliant workflows",
      "🔍 Mock Audits — Practice before the real thing",
      "💰 Billing Suite — Stop leaving money on the table",
      "📊 Analytics — Know how you compare to peers",
    ],
    imageUrl: complianceDashboard,
    imagePosition: "left",
    bgGradient: INDIGO_ACCENT,
    presenterNotes: [
      "This is the 30,000-foot view — don't go deep yet",
      "Watch for which bullet point gets the most reaction",
      "Say: 'I'll show you each of these in detail'",
      "Transition: 'But first, let me show you instant value...'",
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
    imageUrl: snapshotDemo,
    imagePosition: "right",
    bgGradient: GREEN_ACCENT,
    presenterNotes: [
      "THIS IS YOUR HOOK — spend time here if engagement is low",
      "Navigate to /snapshot and walk through 3-4 questions LIVE",
      "Show the instant results visualization",
      "Point out: 'This alone would take a consultant 2 hours to deliver'",
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // SECTION 4: Core Compliance Suite (15 min) — Slides 14–19
  // ═══════════════════════════════════════════════════════════════
  {
    id: "compliance-section-intro",
    section: "Core Compliance",
    sectionTime: "15 min",
    title: "Core Compliance Suite",
    subtitle: "Daily Tools for Audit Readiness",
    bulletPoints: [
      "Compliance Calendar with automated reminders",
      "MUI Incident Reporting with guided workflows",
      "Self-Service Mock Audits anytime",
      "DODD Changes Tracker with AI summaries",
      "Document Vault for centralized storage",
    ],
    imageUrl: pdfAuditorsWant,
    imagePosition: "left",
    bgGradient: TEAL_DARK,
    presenterNotes: [
      "Quick overview before diving deep",
      "Gauge interest: 'Which of these would solve your biggest headache?'",
      "Transition: 'Let's start with the most visual tool...'",
    ],
  },
  {
    id: "compliance-calendar",
    section: "Core Compliance",
    sectionTime: "15 min",
    title: "Compliance Calendar",
    subtitle: "Never Miss a Deadline Again",
    bulletPoints: [
      "Color-coded urgency: Red (overdue), Yellow (soon), Green (on track)",
      "Automated reminders 30, 14, and 7 days before deadlines",
      "Training expirations, certifications, renewals — all in one view",
      "Integrates with Game Plan milestones automatically",
    ],
    keyStats: [
      { value: "100%", label: "Deadline Visibility" },
      { value: "30-Day", label: "Advance Alerts" },
    ],
    imageUrl: calendarApp,
    imagePosition: "right",
    demoRoute: "/compliance-calendar",
    bgGradient: NAVY_MID,
    presenterNotes: [
      "Visual impact is key — show the red/yellow/green at a glance",
      "Ask: 'How do you currently track certification expirations?'",
      "Highlight: 'No more spreadsheets or sticky notes'",
      "Mention: 'One provider told us they avoided a $2K fine from this alone'",
    ],
  },
  {
    id: "compliance-mui",
    section: "Core Compliance",
    sectionTime: "15 min",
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
    imageUrl: muiReporting,
    imagePosition: "left",
    bgGradient: AMBER_ACCENT,
    presenterNotes: [
      "MUIs are HIGH ANXIETY for most providers — show empathy",
      "Key selling point: 'The workflow guides you through timelines'",
      "Mention: 'Demo mode lets new staff practice without real incidents'",
      "Ask: 'Have you ever missed an MUI deadline?'",
    ],
  },
  {
    id: "compliance-mock-audit",
    section: "Core Compliance",
    sectionTime: "15 min",
    title: "Self-Service Mock Audit",
    subtitle: "Practice Before the Real Thing",
    bulletPoints: [
      "20+ OAC-referenced categories with real surveyor questions",
      "AI-generated improvement recommendations",
      "Risk scoring dashboard with historical trends",
      "Run monthly, quarterly, or before any survey",
    ],
    keyStats: [
      { value: "20+", label: "Categories" },
      { value: "AI", label: "Recommendations" },
    ],
    demoRoute: "/mock-audit",
    imageUrl: mockAudit,
    imagePosition: "left",
    bgGradient: PURPLE_ACCENT,
    presenterNotes: [
      "This is often the 'aha moment' — emphasize self-service aspect",
      "Contrast: 'Consultants charge $3-5K for mock audits. This is included.'",
      "Key point: 'Prepare your team before the surveyor arrives'",
      "Mention: 'Results can be shared with your SSA or board'",
    ],
  },
  {
    id: "compliance-dodd-tracker",
    section: "Core Compliance",
    sectionTime: "15 min",
    title: "DODD Changes Tracker",
    subtitle: "Never Miss a Regulatory Update",
    bulletPoints: [
      "Automated monitoring of 22+ DODD sources",
      "AI-parsed summaries with impact analysis",
      "Action items generated for each change",
      "Email digests: daily, weekly, or instant alerts",
    ],
    keyStats: [
      { value: "22+", label: "Sources Monitored" },
      { value: "AI", label: "Summaries" },
    ],
    demoRoute: "/resources",
    imageUrl: doddTracker,
    imagePosition: "right",
    bgGradient: INDIGO_ACCENT,
    presenterNotes: [
      "Ask: 'How do you currently stay on top of DODD changes?'",
      "Pain point: Most providers rely on word-of-mouth or SSAs",
      "Highlight the AI parsing: 'No more reading 50-page bulletins'",
      "Mention email digest options for busy operators",
    ],
  },
  {
    id: "compliance-document-vault",
    section: "Core Compliance",
    sectionTime: "15 min",
    title: "Document Vault",
    subtitle: "Centralized, Searchable, Secure",
    bulletPoints: [
      "All policies, procedures, and staff files in one place",
      "Category-based organization with smart search",
      "Expiration tracking with automatic reminders",
      "Audit-ready export with one click",
    ],
    demoRoute: "/documents",
    imageUrl: documentVault,
    imagePosition: "left",
    bgGradient: SLATE_DARK,
    presenterNotes: [
      "Address the 'scattered files' pain point directly",
      "Ask: 'Where do you store your policies right now?'",
      "Key point: 'When a surveyor asks, you find it in seconds'",
      "Mention: 'Staff can access what they need from anywhere'",
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // SECTION 5: Billing & Revenue (10 min) — Slides 20–24
  // ═══════════════════════════════════════════════════════════════
  {
    id: "billing-section-intro",
    section: "Billing & Revenue",
    sectionTime: "10 min",
    title: "Billing & Revenue Suite",
    subtitle: "Stop Leaving Money on the Table",
    bulletPoints: [
      "837P claim generation for all Ohio MCOs",
      "AI-powered denial coaching and appeals",
      "Real-time claim status tracking",
      "Revenue analytics and forecasting",
    ],
    imageUrl: billingIntro,
    imagePosition: "right",
    bgGradient: GREEN_ACCENT,
    presenterNotes: [
      "Money gets ATTENTION — lead with revenue recovery",
      "Ask: 'How much do you think you're losing to denied claims?'",
      "Transition: 'Let me show you where the money goes...'",
    ],
  },
  {
    id: "billing-claims",
    section: "Billing & Revenue",
    sectionTime: "10 min",
    title: "Claim Generation",
    subtitle: "All Ohio MCOs in One Place",
    bulletPoints: [
      "837P ANSI X12 compliant claim generation",
      "CareSource, Molina, Buckeye, UHC, Aetna, AmeriHealth ready",
      "Clinical codes: G0299, G0300, T1019, T1021, 97110",
      "Batch submission with validation checks",
    ],
    keyStats: [
      { value: "6", label: "Ohio MCOs" },
      { value: "837P", label: "ANSI Ready" },
    ],
    demoRoute: "/billing",
    imageUrl: billingClaims,
    imagePosition: "left",
    bgGradient: TEAL_DARK,
    presenterNotes: [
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
    subtitle: "Turn Denials Into Revenue",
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
    imageUrl: denialCoach,
    imagePosition: "right",
    bgGradient: INDIGO_ACCENT,
    presenterNotes: [
      "Money recovery is emotional — use specific examples",
      "Say: 'One provider recovered $18K in the first 90 days'",
      "Show the denial patterns if demo mode has data",
      "Ask: 'What's your current denial rate? Do you even know?'",
    ],
  },
  {
    id: "billing-dashboard",
    section: "Billing & Revenue",
    sectionTime: "10 min",
    title: "Revenue Command Center",
    subtitle: "Complete Visibility Into Your Cash Flow",
    bulletPoints: [
      "Real-time claim status: Submitted → Processing → Paid",
      "Days in AR tracking with aging buckets",
      "MCO contract management in one view",
      "Export remittance reports for your accountant",
    ],
    demoRoute: "/billing",
    imageUrl: billingDashboard,
    imagePosition: "left",
    bgGradient: NAVY_MID,
    presenterNotes: [
      "If audience is billing-heavy, SPEND TIME HERE",
      "Navigate to /billing and show the claims table",
      "Point out the status badges and filtering options",
      "Key insight: 'Average provider checks 4 portals daily. Now it's one.'",
    ],
  },
  {
    id: "billing-roi",
    section: "Billing & Revenue",
    sectionTime: "10 min",
    title: "The ROI is Clear",
    subtitle: "FocusOS Pays for Itself",
    bulletPoints: [
      "Recover just ONE denied claim = 3 months of subscription",
      "Save 10 hours/month on billing = $500+ in staff time",
      "Avoid ONE citation = entire year of subscription",
      "Reduce turnover by 5% = $2K+ saved per DSP",
    ],
    keyStats: [
      { value: "10x", label: "Typical ROI" },
      { value: "90 Days", label: "To Payback" },
    ],
    imageUrl: billingRoi,
    imagePosition: "right",
    bgGradient: GREEN_ACCENT,
    presenterNotes: [
      "This is your OBJECTION HANDLER for price concerns",
      "Do the math WITH them: 'If your denial rate is 20%...'",
      "Key point: 'This isn't a cost, it's an investment that pays back'",
      "Transition: 'But billing is just one piece...'",
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // SECTION 6: Operations & EVV (10 min) — Slides 25–27
  // ═══════════════════════════════════════════════════════════════
  {
    id: "operations-evv",
    section: "Operations",
    sectionTime: "10 min",
    title: "EVV & Visit Management",
    subtitle: "Compliant Clock-In/Out Made Simple",
    bulletPoints: [
      "GPS-verified clock in/out for all visits",
      "Mobile-friendly for DSPs in the field",
      "Automatic service documentation",
      "Integrates directly with billing for claims",
    ],
    keyStats: [
      { value: "GPS", label: "Verified" },
      { value: "Mobile", label: "First" },
    ],
    demoRoute: "/evv",
    imageUrl: evvMobile,
    imagePosition: "left",
    bgGradient: PURPLE_ACCENT,
    presenterNotes: [
      "EVV compliance is NON-NEGOTIABLE — emphasize this",
      "Ask: 'What EVV system are you using now?'",
      "Key point: 'Visit data flows directly to claims — no double entry'",
      "Mention: 'DSPs love the simple mobile interface'",
    ],
  },
  {
    id: "operations-scheduling",
    section: "Operations",
    sectionTime: "10 min",
    title: "Staff & Client Management",
    subtitle: "Your Operational Backbone",
    bulletPoints: [
      "Caregiver profiles with certification tracking",
      "Client records with service authorizations",
      "Visit scheduling with conflict detection",
      "Real-time dashboards for supervisors",
    ],
    demoRoute: "/evv",
    imageUrl: operationsScheduling,
    imagePosition: "right",
    bgGradient: TEAL_MID,
    presenterNotes: [
      "Show how everything connects — staff, clients, visits, billing",
      "Key point: 'One system means no data silos'",
      "Mention: 'Supervisors can see who's on shift right now'",
      "Transition: 'But operations data is only valuable if you can analyze it...'",
    ],
  },
  {
    id: "operations-ehr",
    section: "Operations",
    sectionTime: "10 min",
    title: "EHR Integration",
    subtitle: "Clinical Documentation Made Easy",
    bulletPoints: [
      "Individual profiles with medical history",
      "Care plan tracking and progress notes",
      "Assessment scheduling and documentation",
      "HIPAA-compliant data management",
    ],
    demoRoute: "/ehr",
    imageUrl: ehrIntegration,
    imagePosition: "left",
    bgGradient: NAVY_BLUE,
    presenterNotes: [
      "If audience includes clinical staff, emphasize this",
      "Key point: 'Clinical and operational data in one place'",
      "Mention: 'Progress notes link directly to visits'",
      "Ask: 'How do you currently track ISPs and care plans?'",
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // SECTION 7: Industry Analytics (7 min) — Slides 28–30
  // ═══════════════════════════════════════════════════════════════
  {
    id: "analytics-section-intro",
    section: "Industry Analytics",
    sectionTime: "7 min",
    title: "Industry Analytics",
    subtitle: "Know How You Compare",
    bulletPoints: [
      "DSP wage benchmarking across 88 Ohio counties",
      "Provider health score with peer comparison",
      "Turnover and retention analytics",
      "Board-ready reports with one click",
    ],
    imageUrl: analyticsIntro,
    imagePosition: "right",
    bgGradient: PURPLE_ACCENT,
    presenterNotes: [
      "Transition from operations to strategy",
      "Key insight: 'You can't improve what you don't measure'",
      "This section addresses the 'lonely leader' pain point",
    ],
  },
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
    demoRoute: "/dsp-analytics",
    imageUrl: dspBenchmarking,
    imagePosition: "left",
    bgGradient: NAVY_MID,
    presenterNotes: [
      "DSP retention is TOP OF MIND for most providers",
      "Ask: 'Do you know what your competitors are paying?'",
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
    keyStats: [
      { value: "Weekly", label: "Updates" },
      { value: "Peer", label: "Comparison" },
    ],
    imageUrl: healthScore,
    imagePosition: "right",
    bgGradient: TEAL_DARK,
    presenterNotes: [
      "Visual appeal is high — show the score gauge if possible",
      "Key point: 'Your board asks how you're doing. Now you have data.'",
      "Ask: 'How do you currently report operational health to stakeholders?'",
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // SECTION 8a: Professional Networking (3 min) — Slides 31a–31b
  // ═══════════════════════════════════════════════════════════════
  {
    id: "focusos-connect-intro",
    section: "Professional Networking",
    sectionTime: "3 min",
    title: "FocusOS Connect: Conference Networking",
    subtitle: "Exchange Business Cards Instantly",
    bulletPoints: [
      "Digital business card with QR code sharing",
      "Scan contacts in 2 seconds at conferences",
      "Reciprocal exchange — they get prompted to share back",
      "Build your professional network of Ohio providers",
    ],
    keyStats: [
      { value: "2 sec", label: "Per Contact" },
      { value: "10x", label: "More Connections" },
    ],
    demoRoute: "/card-swap",
    imageUrl: teamCollab,
    imagePosition: "right",
    bgGradient: NAVY_DARK,
    presenterNotes: [
      "PERFECT for OACB conferences and training events",
      "Ask: 'How many business cards did you collect at your last conference?'",
      "Key point: 'Paper cards get lost. Digital contacts sync instantly.'",
      "Show the QR code feature live if time permits",
    ],
  },
  {
    id: "focusos-connect-network",
    section: "Professional Networking",
    sectionTime: "3 min",
    title: "Member Network",
    subtitle: "Connect With Fellow Providers",
    bulletPoints: [
      "Find other Compass users in your region",
      "Send connection requests directly in the app",
      "Build a support network of peers facing similar challenges",
      "Share best practices with fellow Ohio DD providers",
    ],
    ctaText: "Stop running your agency alone",
    imageUrl: teamSuccess,
    imagePosition: "left",
    bgGradient: PURPLE_ACCENT,
    presenterNotes: [
      "Addresses the ISOLATION pain point from earlier",
      "Key point: 'You're not alone — connect with your peers'",
      "Mention: 'Available on Growth plan and above'",
      "Transition: 'Now let's look at tools for NEW providers...'",
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // SECTION 8: For New Providers (5 min) — Slides 32–34
  // ═══════════════════════════════════════════════════════════════
  {
    id: "startup-section-intro",
    section: "For New Providers",
    sectionTime: "5 min",
    title: "Starting Your Agency?",
    subtitle: "We've Got You Covered From Day One",
    bulletPoints: [
      "6-step roadmap from idea to certification",
      "Cost calculator with realistic projections",
      "Financial stewardship tools",
      "Funding navigator for SBA, CDFI, grants",
    ],
    imageUrl: startupIntro,
    imagePosition: "left",
    bgGradient: AMBER_ACCENT,
    presenterNotes: [
      "SKIP THIS SECTION if audience is all established providers",
      "If new providers present: 'This is where you start'",
      "Key point: 'Most consultants charge $5-10K for this guidance'",
    ],
  },
  {
    id: "startup-roadmap",
    section: "For New Providers",
    sectionTime: "5 min",
    title: "6-Step Startup Roadmap",
    subtitle: "From Idea to Certification",
    bulletPoints: [
      "Step 1: Provider Quiz — Qualify your idea in 5 minutes",
      "Step 2: Cost Calculator — Know your investment upfront",
      "Steps 3-4: Foundation → Staffing",
      "Steps 5-6: Compliance → Launch",
    ],
    keyStats: [
      { value: "6", label: "Guided Steps" },
      { value: "90+", label: "Checklist Items" },
    ],
    demoRoute: "/start-agency",
    imageUrl: startupRoadmap,
    imagePosition: "right",
    bgGradient: NAVY_MID,
    presenterNotes: [
      "Navigate to /start-agency and show the roadmap",
      "Mention the interactive cost calculator",
      "Key point: 'Every step has detailed guidance and resources'",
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
    imageUrl: startupFinancial,
    imagePosition: "left",
    bgGradient: NAVY_BLUE,
    presenterNotes: [
      "Financial literacy is a GAP for most new providers",
      "Show the Margin Calculator if time permits",
      "Key insight: 'Most agencies fail from cash flow, not compliance'",
      "Ask: 'Do you know your true cost per billable hour?'",
    ],
  },
  {
    id: "paperwork-playbook-intro",
    section: "Paperwork Playbook",
    sectionTime: "5 min",
    title: "The Paperwork Playbook",
    subtitle: "Know What To Do First",
    bulletPoints: [
      "New agency owners' #1 question: 'What paperwork do I need to do first?'",
      "HCBS compliance has hidden dependencies generic tools miss",
      "Background checks must complete before client contact begins",
      "Documentation must connect to ISP goals — or it's a citation waiting to happen",
    ],
    keyStats: [
      { value: "4", label: "Phases" },
      { value: "10", label: "Provider Types" },
    ],
    imageUrl: pdfFindingsRoutines,
    imagePosition: "left",
    bgGradient: AMBER_ACCENT,
    presenterNotes: [
      "THIS IS THE 'AHA' MOMENT for new agency owners",
      "Ask: 'When you started, did you know what to do first?'",
      "Pain point: 'Generic business software doesn't understand HCBS sequencing'",
      "Transition: 'That's exactly why I created the Paperwork Playbook...'",
    ],
  },
  {
    id: "paperwork-playbook-roadmap",
    section: "Paperwork Playbook",
    sectionTime: "5 min",
    title: "4-Phase Documentation Roadmap",
    subtitle: "From Pre-Launch to Audit-Ready",
    bulletPoints: [
      "Phase 1: Pre-Launch — Licenses, insurance, background checks",
      "Phase 2: Day 1-30 — Onboarding, initial training, policies",
      "Phase 3: Ongoing — Renewals, supervision, quarterly reviews",
      "Phase 4: Audit-Ready — Mock audits, evidence packets, survey prep",
    ],
    keyStats: [
      { value: "Pre-Launch", label: "→ Audit-Ready" },
      { value: "Visual", label: "Workflows" },
    ],
    demoRoute: "/paperwork-playbook",
    imageUrl: startupRoadmap,
    imagePosition: "right",
    bgGradient: NAVY_MID,
    presenterNotes: [
      "Navigate to /paperwork-playbook and show the 4-phase roadmap",
      "Highlight the color-coded phases",
      "Key point: 'Every phase has specific deliverables for YOUR provider type'",
      "Mention: 'Filter by provider type — Group Home vs NEMT vs Adult Day'",
    ],
  },
  {
    id: "paperwork-playbook-dependencies",
    section: "Paperwork Playbook",
    sectionTime: "5 min",
    title: "Dependency Mapping",
    subtitle: "See What Must Happen Before What",
    bulletPoints: [
      "Visual workflow showing critical paths",
      "Background check → Client contact (can't skip!)",
      "Training completion → Unsupervised service delivery",
      "Provider-specific requirements highlighted",
    ],
    ctaText: "Built from 30+ years of knowing where agencies get stuck",
    imageUrl: complianceDashboard,
    imagePosition: "left",
    bgGradient: GREEN_ACCENT,
    presenterNotes: [
      "Dependency mapping is UNIQUE to FocusOS",
      "Say: 'I built this because I saw agencies get cited for sequencing errors'",
      "Example: 'One provider started serving clients before background checks cleared'",
      "Key insight: 'This alone could have saved me $10K+ in my first year'",
    ],
  },
  {
    id: "vertical-erp-positioning",
    section: "Paperwork Playbook",
    sectionTime: "5 min",
    title: "Your Vertical ERP",
    subtitle: "HR, Operations, Finance, Compliance — One System",
    bulletPoints: [
      "Generic ERPs don't understand HCBS compliance rules",
      "FocusOS integrates all 4 pillars: HR → Ops → Finance → Compliance",
      "Documentation flows from one module to the next automatically",
      "Built specifically for Ohio HCBS providers by a former provider",
    ],
    keyStats: [
      { value: "4", label: "Integrated Pillars" },
      { value: "Ohio", label: "HCBS Specific" },
    ],
    imageUrl: pdfCompassDiagram,
    imagePosition: "right",
    bgGradient: NAVY_DARK,
    presenterNotes: [
      "Position FocusOS as a 'vertical ERP' — specialized, not generic",
      "Key insight: 'Horizontal ERPs serve everyone, vertical ERPs serve YOU'",
      "Mention: 'Every feature was designed from the provider perspective'",
      "Transition: 'Now let's look at leadership tools...'",
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // SECTION 9: Leadership & AI Tools (5 min) — Slides 41–43
  // ═══════════════════════════════════════════════════════════════
  {
    id: "leadership-hub",
    section: "Leadership Tools",
    sectionTime: "5 min",
    title: "Leadership Hub",
    subtitle: "Tools for Agency Owners",
    bulletPoints: [
      "Mindset resources for sustainable leadership",
      "Team building frameworks and scripts",
      "Board reporting templates",
      "Succession planning guidance",
    ],
    imageUrl: leadershipHub,
    imagePosition: "right",
    bgGradient: PURPLE_ACCENT,
    presenterNotes: [
      "This addresses the 'lonely leader' pain point",
      "Key point: 'Running an agency is hard. We support YOU too.'",
      "Mention: 'Quick reset exercises when you're overwhelmed'",
    ],
  },
  {
    id: "ai-assistant",
    section: "Leadership Tools",
    sectionTime: "5 min",
    title: "FLO AI Assistant",
    subtitle: "Focused Leadership Outcomes",
    bulletPoints: [
      "Ask any compliance question, anytime",
      "Trained on Ohio DODD regulations and OAC codes",
      "Instant answers to common scenarios",
      "Text-to-speech for hands-free guidance",
    ],
    keyStats: [
      { value: "24/7", label: "Available" },
      { value: "Ohio", label: "Specific" },
    ],
    imageUrl: aiAssistant,
    imagePosition: "left",
    bgGradient: INDIGO_ACCENT,
    presenterNotes: [
      "AI differentiates us from competitors",
      "Live demo: Ask it a question during the presentation",
      "Key point: 'It's like having a compliance consultant on call'",
      "Mention: 'Trained specifically on Ohio DODD regulations'",
    ],
  },
  {
    id: "demo-mode",
    section: "Leadership Tools",
    sectionTime: "5 min",
    title: "Demo Mode",
    subtitle: "Explore Without Risk",
    bulletPoints: [
      "Pre-populated with realistic sample data",
      "All features fully functional to explore",
      "Train new staff without touching real data",
      "Converts seamlessly when you go live",
    ],
    ctaText: "→ LIVE DEMO: Toggle Demo Mode and explore",
    demoRoute: "/command-center",
    imageUrl: demoMode,
    imagePosition: "right",
    bgGradient: TEAL_DARK,
    presenterNotes: [
      "IF ENGAGEMENT IS LOW, this is your re-hook",
      "Toggle Demo Mode in the sidebar (or header if admin)",
      "Let them see the data populate in real-time",
      "Say: 'This is what your dashboard looks like day one'",
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // SECTION 10: Social Proof (5 min) — Slides 44–45
  // ═══════════════════════════════════════════════════════════════
  {
    id: "testimonial-1",
    section: "What Providers Say",
    sectionTime: "5 min",
    title: "\"Finally, Peace of Mind\"",
    subtitle: "— Franklin County Provider, 3 Years in Business",
    bulletPoints: [
      "\"Before Compass, I dreaded every survey notification\"",
      "\"Now I actually look forward to proving our compliance\"",
      "\"Recovered $12,000 in denied claims the first quarter\"",
      "\"My staff loves the simple MUI workflow\"",
    ],
    imageUrl: testimonial1,
    imagePosition: "left",
    bgGradient: TEAL_DARK,
    presenterNotes: [
      "Testimonials build trust — read these with conviction",
      "Pause after 'Finally, peace of mind' — let it sink in",
      "If you have specific client stories, share them here",
      "Ask: 'Would you like to feel this way about compliance?'",
    ],
  },
  {
    id: "testimonial-2",
    section: "What Providers Say",
    sectionTime: "5 min",
    title: "\"Wish I'd Found This Sooner\"",
    subtitle: "— New Provider, Just Certified",
    bulletPoints: [
      "\"The startup roadmap saved me from costly mistakes\"",
      "\"I knew exactly what to budget before I started\"",
      "\"Coach Lyman's team guided me through certification\"",
      "\"Went from idea to serving clients in 6 months\"",
    ],
    keyStats: [
      { value: "6", label: "Months to Launch" },
      { value: "$12K", label: "Saved in Mistakes" },
    ],
    imageUrl: testimonial2,
    imagePosition: "right",
    bgGradient: NAVY_MID,
    presenterNotes: [
      "This testimonial is for NEW providers in the audience",
      "Emphasize the speed: 'Idea to serving clients in 6 months'",
      "Mention: 'The consultation model accelerates everything'",
    ],
  },

  // ═══════════════════════════════════════════════════════════════
  // SECTION 11: Close Strong (10 min) — Slides 46–51
  // ═══════════════════════════════════════════════════════════════
  {
    id: "close-comparison",
    section: "Close Strong",
    sectionTime: "10 min",
    title: "The Alternative?",
    subtitle: "What You're Doing Now vs. Compass",
    bulletPoints: [
      "❌ Spreadsheets → ✓ Integrated Calendar",
      "❌ Portal-hopping → ✓ One Dashboard",
      "❌ Guessing wages → ✓ Real Benchmarks",
      "❌ Citation anxiety → ✓ Audit Confidence",
      "❌ Going it alone → ✓ Expert Support",
    ],
    imageUrl: closeComparison,
    imagePosition: "left",
    bgGradient: SLATE_DARK,
    presenterNotes: [
      "This is your CONTRAST slide — make the gap clear",
      "Read each line with emphasis on the transformation",
      "Key point: 'The tools exist. The question is will you use them?'",
    ],
  },
  {
    id: "close-pricing-overview",
    section: "Close Strong",
    sectionTime: "10 min",
    title: "Simple, Transparent Pricing",
    subtitle: "No Hidden Fees, No Surprises",
    bulletPoints: [
      "Quarterly billing — commitment drives results",
      "15% discount for annual payment",
      "15-day free trial — no credit card required",
      "Cancel anytime — no long-term contracts",
    ],
    imageUrl: closePricing,
    imagePosition: "right",
    bgGradient: NAVY_DARK,
    presenterNotes: [
      "Lead with 'simple and transparent' — trust matters",
      "Quarterly billing shows we're serious about results",
      "15-day trial is risk-free — emphasize this",
    ],
  },
  {
    id: "close-pricing-tiers",
    section: "Close Strong",
    sectionTime: "10 min",
    title: "Choose Your Plan",
    subtitle: "Something for Every Agency Size",
    bulletPoints: [
      "Starter: $237/quarter — Solo providers, core compliance",
      "Growth: $447/quarter — Billing + EVV included",
      "Professional: $747/quarter — Multi-site operations",
      "Agency: $1,047/quarter — Full enterprise suite",
    ],
    keyStats: [
      { value: "15-Day", label: "Free Trial" },
      { value: "15%", label: "Annual Discount" },
    ],
    imageUrl: closePricing,
    imagePosition: "left",
    bgGradient: INDIGO_ACCENT,
    presenterNotes: [
      "Walk through each tier briefly",
      "Most providers fit Growth or Professional",
      "Starter requires immediate payment — filters serious buyers",
      "Ask: 'Which tier sounds like the right fit for your agency?'",
    ],
  },
  {
    id: "close-consultation",
    section: "Close Strong",
    sectionTime: "10 min",
    title: "App + Consultation",
    subtitle: "The Fastest Path to Success",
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
    imageUrl: closeConsultation,
    imagePosition: "left",
    bgGradient: PURPLE_ACCENT,
    presenterNotes: [
      "This is your UPSELL for serious buyers",
      "Key point: 'App alone is powerful. App + human is unstoppable.'",
      "Mention: 'Consultation clients get Enterprise FREE during engagement'",
      "Ask: 'Are you looking to go it alone or want some guidance?'",
    ],
  },
  {
    id: "close-next-steps",
    section: "Close Strong",
    sectionTime: "10 min",
    title: "Your Next Steps",
    subtitle: "Getting Started is Easy",
    bulletPoints: [
      "1️⃣ Scan the QR code or visit our website",
      "2️⃣ Start your 15-day free trial (no credit card)",
      "3️⃣ Take the Compliance Snapshot",
      "4️⃣ Schedule your onboarding call",
    ],
    imageUrl: closeNextSteps,
    imagePosition: "right",
    bgGradient: GREEN_ACCENT,
    presenterNotes: [
      "Make the next step CRYSTAL CLEAR",
      "Say: 'You can be using Compass in the next 5 minutes'",
      "Onboarding call is included — human touch matters",
    ],
  },
  {
    id: "close-cta",
    section: "Close Strong",
    sectionTime: "10 min",
    title: "Ready to Get Audit-Ready?",
    subtitle: "Start Your Free Trial Today",
    bulletPoints: [
      "✓ No credit card required",
      "✓ Setup in under 5 minutes",
      "✓ Dedicated onboarding support",
      "✓ Cancel anytime — no contracts",
    ],
    ctaText: "Scan to Get Started",
    showQRCode: true,
    imageUrl: pdfClosingCalm,
    imagePosition: "left",
    bgGradient: NAVY_DARK,
    presenterNotes: [
      "END STRONG — show the QR code prominently",
      "Say: 'Scan this QR code to start your free trial right now'",
      "Repeat the URL: dodd-compliance-compass.lovable.app",
      "SILENCE IS OK — let them scan",
    ],
  },
  {
    id: "close-qa",
    section: "Q&A",
    sectionTime: "10 min",
    title: "Questions & Answers",
    subtitle: "I'm Here to Help",
    bulletPoints: [
      "What questions do you have about Compass?",
      "What's your biggest compliance challenge right now?",
      "How can I help you get started today?",
    ],
    ctaText: "dodd-compliance-compass.lovable.app",
    imageUrl: closeQa,
    imagePosition: "left",
    bgGradient: TEAL_DARK,
    presenterNotes: [
      "SILENCE IS OK — wait for questions, don't rush to fill",
      "Common questions: pricing, data security, implementation time",
      "If no questions: 'What's holding you back from trying it today?'",
      "Thank them for their time and attention",
      "Leave contact info and follow up within 24 hours",
    ],
  },
];
