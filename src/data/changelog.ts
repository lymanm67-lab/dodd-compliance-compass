/**
 * Single source of truth for all changelog entries.
 * Both ChangelogPage and AppChangelog import from here.
 */
export interface ChangelogEntry {
  version: string;
  date: string;
  time: string; // EST time
  changes: {
    type: "feature" | "fix" | "security" | "performance" | "improvement";
    description: string;
  }[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "1.6.1",
    date: "2026-02-15",
    time: "1:45 PM",
    changes: [
      { type: "feature", description: "Capacitor app shell configured with splash screen, push notifications, and iOS/Android platform settings" },
      { type: "feature", description: "County Board B2B Partnership Workflow with request pipeline and approval tracking" },
      { type: "feature", description: "CSV/Excel bulk import validation pipeline with per-field rules (email, date, phone, ZIP, length)" },
      { type: "improvement", description: "Auto-SEO meta tags applied across 40+ pages via useAutoSEO hook" },
      { type: "fix", description: "Fixed changelog showing stale version — consolidated to single data source" },
    ]
  },
  {
    version: "1.6.0",
    date: "2026-02-15",
    time: "1:30 PM",
    changes: [
      { type: "security", description: "Hardened 9 anonymous INSERT RLS policies with field validation (email regex, length limits, required fields)" },
      { type: "performance", description: "Added 20 composite database indexes on (user_id, created_at) across key tables" },
      { type: "performance", description: "Implemented React.lazy code splitting for 120+ pages — ~60% smaller initial bundle" },
      { type: "improvement", description: "Added per-route ErrorBoundary to isolate page crashes" },
      { type: "fix", description: "Fixed PWA caching /~oauth redirect during authentication" },
      { type: "improvement", description: "Rate-limiting function added for anonymous form submissions" },
    ]
  },
  {
    version: "1.5.6",
    date: "2026-02-07",
    time: "1:45 PM",
    changes: [
      { type: "feature", description: "Added explanatory tooltips for technical jargon in Feature Comparison tables (SCALE, DRIVEN POC, EVV, POC, Mock Audit)" },
      { type: "improvement", description: "Applied AIDA conversion framework across all 6 SEO landing pages" },
      { type: "improvement", description: "Standardized vertical spacing (py-10) across SEO page sections for visual consistency" },
      { type: "feature", description: "Added social proof testimonial blocks to SEO pages" },
      { type: "improvement", description: "Unified FAQ → Related Resources → CTA flow on all SEO pages" },
    ]
  },
  {
    version: "1.5.5",
    date: "2026-02-05",
    time: "1:05 PM",
    changes: [
      { type: "feature", description: "Added Demo Mode activation tips across key pages (Succession Planning, Activity Log, Training)" },
      { type: "feature", description: "Added colored icons to Succession Planning tabs for better visual distinction" },
      { type: "improvement", description: "Improved Strategic Roadmap cards with responsive layout and balanced text" },
      { type: "improvement", description: "Enhanced mobile responsiveness for roadmap badges and ETA indicators" },
      { type: "fix", description: "Fixed duplicate navigation on Platform Roadmap page" },
      { type: "fix", description: "Fixed Retake button overflow on Succession Assessment results card" },
      { type: "fix", description: "Fixed text overflow on Strategic Roadmap milestone cards on mobile" },
    ]
  },
  {
    version: "1.5.4",
    date: "2026-02-04",
    time: "11:30 PM",
    changes: [
      { type: "feature", description: "Added Payroll Integrations page with QuickBooks, Gusto, ADP, and Paychex connection flows" },
      { type: "feature", description: "Added County Board Partnership Portal with Ohio county directory and provider listings" },
      { type: "feature", description: "Enhanced Install page with native app development guide and Capacitor build instructions" },
      { type: "improvement", description: "Updated roadmap progress: Native Mobile 85%, Payroll 75%, County Board 60%" },
      { type: "improvement", description: "Added Payroll Sync and County Board Portal to Operations navigation" },
      { type: "fix", description: "Fixed competitive score display (97/100 now shown correctly)" },
    ]
  },
  {
    version: "1.5.3",
    date: "2026-02-04",
    time: "9:30 PM",
    changes: [
      { type: "feature", description: "Implemented full ODH/ODJFS/ODM integration with database tables and tracking" },
      { type: "feature", description: "Added ODH Licensure Tracking page with license management and expiration alerts" },
      { type: "feature", description: "Added MCO Credentialing Status page for all 6 Ohio MCOs (Buckeye, CareSource, Molina, UHC, Aetna, AmeriHealth)" },
      { type: "feature", description: "Added ODJFS Compliance Calendar with recurring events and deadline tracking" },
      { type: "feature", description: "Added Demo Mode to all ODH/ODJFS pages with populated sample data" },
      { type: "feature", description: "Added Ohio Compliance Guide with scenarios, pitfalls, workflow checklists, and tools reference" },
      { type: "improvement", description: "Competitive score increased to 97/100 with Ohio integration complete" },
    ]
  },
  {
    version: "1.5.2",
    date: "2026-02-02",
    time: "3:30 PM",
    changes: [
      { type: "feature", description: "Added FAQ page with comprehensive Q&A sections (general, billing, technical)" },
      { type: "feature", description: "Added Coach Lyman backlinks to FAQ page and sidebar footer" },
      { type: "improvement", description: "FAQ page added to Help section in sidebar navigation" },
    ]
  },
  {
    version: "1.5.1",
    date: "2026-02-02",
    time: "2:00 PM",
    changes: [
      { type: "feature", description: "Enhanced landing page with Snapshot Preview showing score, gaps, and next steps" },
      { type: "feature", description: "Added Security & Privacy block with encryption and SOC 2 compliance info" },
      { type: "feature", description: "Added Objection FAQ section addressing time, training, and audit concerns" },
      { type: "improvement", description: "Improved SEO crawlability with expanded noscript content for search bots" },
      { type: "improvement", description: "Updated hero messaging to lead with audit readiness outcomes" },
    ]
  },
  {
    version: "1.5.0",
    date: "2026-02-02",
    time: "12:30 PM",
    changes: [
      { type: "feature", description: "Added AI Denial Coach widget with pattern analysis and recovery recommendations" },
      { type: "feature", description: "Added Ohio DD Service Code Reference with searchable quick-lookup" },
      { type: "feature", description: "Added MCO Processing Tips accordion for all 6 Ohio MCOs" },
      { type: "feature", description: "Added Real-time Claim Feed with live status updates via Supabase realtime" },
      { type: "improvement", description: "Billing Dashboard now includes Quick Tools Grid for faster workflows" },
    ]
  },
  {
    version: "1.4.6",
    date: "2026-01-31",
    time: "4:45 PM",
    changes: [
      { type: "feature", description: "Points and achievement badges now sync to database" },
      { type: "feature", description: "Added user_points, user_achievements, and reward_redemptions tables" },
      { type: "improvement", description: "All gamification data persists across devices and logins" },
    ]
  },
  {
    version: "1.4.5",
    date: "2026-01-31",
    time: "4:30 PM",
    changes: [
      { type: "feature", description: "Progress & Rewards now sync to database for logged-in users" },
      { type: "improvement", description: "Checklist and streak data persist across devices and logins" },
    ]
  },
  {
    version: "1.4.4",
    date: "2026-01-31",
    time: "4:15 PM",
    changes: [
      { type: "fix", description: "Fixed checklist items and daily streaks not auto-saving" },
      { type: "improvement", description: "Streaks now update immediately when completing checklist items" },
    ]
  },
  {
    version: "1.4.3",
    date: "2026-01-31",
    time: "3:45 PM",
    changes: [
      { type: "fix", description: "Fixed Progress & Rewards points not persisting after cache clear" },
      { type: "improvement", description: "Added sustaining agency, succession planning, and streak data to cache whitelist" },
    ]
  },
  {
    version: "1.4.2",
    date: "2026-01-31",
    time: "3:25 PM",
    changes: [
      { type: "improvement", description: "Removed voice input from FLO Assistant for streamlined text-only interaction" },
      { type: "improvement", description: "AI assistant responses now display with proper paragraph spacing for better readability" },
      { type: "fix", description: "Fixed floating FLO button overlapping with Compliance Assistant panel input area" },
      { type: "improvement", description: "Moved read aloud icon to start of AI responses with 'Listen' label for easier access" },
    ]
  },
  {
    version: "1.4.1",
    date: "2026-01-31",
    time: "11:45 PM",
    changes: [
      { type: "feature", description: "Added 15-day free trial for Growth, Professional, Agency & Enterprise tiers" },
      { type: "feature", description: "Added 'App vs App + Consultation' comparison section on pricing page" },
      { type: "improvement", description: "Starter tier now has no trial (direct subscription)" },
      { type: "improvement", description: "Updated pricing page copy and CTA buttons to reflect trial eligibility" },
    ]
  },
  {
    version: "1.4.0",
    date: "2026-01-31",
    time: "10:30 PM",
    changes: [
      { type: "feature", description: "Added MUI Incident Reporting Workflow (OAC 5123-17-02 compliant)" },
      { type: "feature", description: "Added PWA Install Guide page for mobile users" },
      { type: "improvement", description: "Updated pricing tiers based on market analysis: Starter $29, Growth $69, Professional $99, Agency $179, Enterprise $349" },
      { type: "improvement", description: "New Stripe price integration with updated product IDs" },
      { type: "feature", description: "Added gamification system to Agency Lifecycle sections with confetti celebrations" },
      { type: "feature", description: "Added PDF/Print reports with pie charts and bar graphs for lifecycle progress" },
      { type: "feature", description: "Added Professional Networking Resources directory (OPRA, OACBDD, The Arc)" },
    ]
  },
  {
    version: "1.3.12",
    date: "2026-01-31",
    time: "7:10 PM",
    changes: [
      { type: "fix", description: "Fixed iOS installed app sometimes booting into an older cached Command Center until the first interaction" },
      { type: "improvement", description: "On iOS standalone installs, the app now performs a one-time fresh-start (unregister SW + clear caches + cache-busting reload) to guarantee the latest build loads immediately" },
    ]
  },
  {
    version: "1.3.11",
    date: "2026-01-31",
    time: "4:30 PM",
    changes: [
      { type: "feature", description: "Added tooltips to icon buttons across the app for better mobile accessibility" },
      { type: "feature", description: "Added persistent App Training icon in navigation header" },
      { type: "improvement", description: "All icon-only buttons now show descriptive tooltips on hover" },
    ]
  },
  {
    version: "1.3.10",
    date: "2026-01-31",
    time: "2:15 PM",
    changes: [
      { type: "fix", description: "Forced a one-time service worker/cache reset for users stuck seeing an older dashboard" },
    ]
  },
  {
    version: "1.3.9",
    date: "2026-01-30",
    time: "8:10 PM",
    changes: [
      { type: "fix", description: "Force one-time service worker + cache reset when the app build changes to prevent stale preview" },
    ]
  },
  {
    version: "1.3.8",
    date: "2026-01-30",
    time: "7:55 PM",
    changes: [
      { type: "fix", description: "Fixed 'Unexpected token' JSON parse error when loading dashboard" },
      { type: "fix", description: "Handle db-synced localStorage marker without crashing" },
    ]
  },
  {
    version: "1.3.7",
    date: "2026-01-30",
    time: "12:10 PM",
    changes: [
      { type: "fix", description: "Aggressive cache clearing on app startup to prevent stale pages" },
      { type: "improvement", description: "Service worker now force-checks for updates on mount" },
    ]
  },
  {
    version: "1.3.6",
    date: "2026-01-30",
    time: "12:05 PM",
    changes: [
      { type: "fix", description: "Cache bust to resolve stale dashboard content on page load" },
    ]
  },
  {
    version: "1.3.5",
    date: "2026-01-30",
    time: "12:00 PM",
    changes: [
      { type: "feature", description: "Added live clock display to Command Center header" },
    ]
  },
  {
    version: "1.3.4",
    date: "2026-01-30",
    time: "11:55 AM",
    changes: [
      { type: "fix", description: "Fixed infinite refresh loop caused by cache manager on page load" },
      { type: "improvement", description: "Cache invalidation now only triggers on actual login events" },
      { type: "fix", description: "Fixed Changelog page 404 and flickering issues" },
    ]
  },
  {
    version: "1.3.3",
    date: "2026-01-30",
    time: "11:45 AM",
    changes: [
      { type: "feature", description: "Added automatic cache invalidation after login" },
      { type: "feature", description: "Added idle detection for automatic refresh after 5 min inactivity" },
      { type: "feature", description: "Added Training as new log type in compliance logs" },
    ]
  },
  {
    version: "1.3.2",
    date: "2026-01-30",
    time: "7:25 AM",
    changes: [
      { type: "fix", description: "Fixed live preview showing stale pages after login (PWA cache bust)" },
    ]
  },
  {
    version: "1.3.1",
    date: "2026-01-30",
    time: "7:10 AM",
    changes: [
      { type: "feature", description: "90-Day Game Plan progress now syncs to your account" },
      { type: "fix", description: "Fixed cache clearing to preserve game plan progress" },
      { type: "improvement", description: "Added timestamps to changelog for cache troubleshooting" },
    ]
  },
  {
    version: "1.3.0",
    date: "2026-01-30",
    time: "12:00 AM",
    changes: [
      { type: "feature", description: "Added Notifications page to Help section" },
      { type: "feature", description: "Added Changelog page to Help sidebar menu" },
      { type: "improvement", description: "Streamlined sidebar by removing redundant Home link" },
      { type: "improvement", description: "Dashboard is now the primary entry point for authenticated users" },
    ]
  },
  {
    version: "1.2.0",
    time: "10:00 AM",
    date: "2026-01-24",
    changes: [
      { type: "fix", description: "Fixed print button in Compliance Snapshot Results" },
      { type: "feature", description: "Added text-to-speech instructions for snapshot assessment" },
      { type: "feature", description: "Added update prompt when new version is available" },
      { type: "feature", description: "Added admin cache management toggle" },
      { type: "feature", description: "Added app version display in footer" },
      { type: "feature", description: "Added changelog/fixes log for transparency" },
      { type: "improvement", description: "Improved PWA caching for faster updates" },
    ]
  },
  {
    version: "1.1.0",
    time: "2:00 PM",
    date: "2026-01-23",
    changes: [
      { type: "fix", description: "Fixed deep navy theme across all pages" },
      { type: "fix", description: "Resolved light blue color inconsistencies in AuthPage" },
      { type: "improvement", description: "Updated PWA theme colors to match dark navy" },
      { type: "performance", description: "Added skipWaiting for immediate service worker updates" },
    ]
  },
  {
    version: "1.0.0",
    time: "9:00 AM",
    date: "2026-01-20",
    changes: [
      { type: "feature", description: "Initial release of FocusOS™" },
      { type: "feature", description: "SCALE Effect™ Compliance Snapshot assessment" },
      { type: "feature", description: "Staff certification tracking" },
      { type: "feature", description: "Site preparation checklists" },
      { type: "feature", description: "Billing services integration" },
      { type: "security", description: "Implemented Row Level Security for all data" },
    ]
  }
];
