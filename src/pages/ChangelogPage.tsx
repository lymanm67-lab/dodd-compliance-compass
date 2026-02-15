import { APP_VERSION, BUILD_DATE } from "@/components/AppVersion";
import { AdminCacheToggle } from "@/components/AdminCacheToggle";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Bug, 
  Sparkles, 
  Shield, 
  Zap, 
  Wrench,
  Rocket,
  Calendar,
  Clock,
  Settings,
  Monitor,
  Smartphone,
  Wifi,
} from "lucide-react";
import { PageSEOConfig } from "@/components/seo/PageSEO";

interface ChangelogEntry {
  version: string;
  date: string;
  time: string;
  changes: {
    type: "feature" | "fix" | "security" | "performance" | "improvement";
    description: string;
  }[];
}

const CHANGELOG: ChangelogEntry[] = [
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
      { type: "feature", description: "SCALE Effect Compliance Snapshot assessment" },
      { type: "feature", description: "Staff certification tracking" },
      { type: "feature", description: "Site preparation checklists" },
      { type: "feature", description: "Billing services integration" },
      { type: "security", description: "Implemented Row Level Security for all data" },
    ]
  }
];

const typeConfig = {
  feature: {
    icon: Sparkles,
    label: "Feature",
    gradient: "from-emerald-500 to-teal-500",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/30"
  },
  fix: {
    icon: Bug,
    label: "Fix",
    gradient: "from-blue-500 to-indigo-500",
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/30"
  },
  security: {
    icon: Shield,
    label: "Security",
    gradient: "from-red-500 to-rose-500",
    bg: "bg-red-500/10",
    text: "text-red-400",
    border: "border-red-500/30"
  },
  performance: {
    icon: Zap,
    label: "Performance",
    gradient: "from-amber-500 to-orange-500",
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/30"
  },
  improvement: {
    icon: Wrench,
    label: "Improvement",
    gradient: "from-purple-500 to-violet-500",
    bg: "bg-purple-500/10",
    text: "text-purple-400",
    border: "border-purple-500/30"
  }
};

export default function ChangelogPage() {
  const isInstalled = typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches;
  const hasServiceWorker = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PageSEOConfig page="snapshot" />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-3xl">
          {/* Hero Header */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-accent/10 to-background border border-primary/20 p-8 mb-8">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/25">
                  <Rocket className="h-7 w-7 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">
                    What's New
                  </h1>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Updates, fixes & improvements
                  </p>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-4 mt-6">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 border border-primary/30">
                  <span className="text-sm text-muted-foreground">Current:</span>
                  <Badge className="bg-primary text-primary-foreground font-mono">
                    v{APP_VERSION}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Last updated {BUILD_DATE}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="mb-8">
            <ScrollArea className="h-[500px] pr-4">
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-[19px] top-0 bottom-0 w-px bg-gradient-to-b from-primary via-accent/50 to-muted" />
                
                <div className="space-y-6">
                  {CHANGELOG.map((entry, entryIndex) => (
                    <div key={entry.version} className="relative pl-12">
                      {/* Timeline dot */}
                      <div className={`absolute left-0 top-1 w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                        entryIndex === 0 
                          ? "bg-primary border-primary shadow-lg shadow-primary/30" 
                          : "bg-card border-muted-foreground/30"
                      }`}>
                        <span className={`text-xs font-bold ${entryIndex === 0 ? "text-primary-foreground" : "text-muted-foreground"}`}>
                          {entry.version.split('.')[0]}.{entry.version.split('.')[1]}
                        </span>
                      </div>
                      
                      <Card className={`overflow-hidden ${entryIndex === 0 ? "border-primary/30 shadow-lg shadow-primary/5" : ""}`}>
                        <CardContent className="p-0">
                          {/* Version header */}
                          <div className={`px-5 py-3 flex items-center justify-between border-b ${
                            entryIndex === 0 ? "bg-primary/5 border-primary/20" : "bg-muted/30 border-border"
                          }`}>
                            <div className="flex items-center gap-3">
                              <Badge 
                                variant={entryIndex === 0 ? "default" : "secondary"}
                                className={entryIndex === 0 ? "bg-primary" : ""}
                              >
                                v{entry.version}
                              </Badge>
                              {entryIndex === 0 && (
                                <Badge variant="outline" className="border-emerald-500/50 text-emerald-400 text-xs">
                                  Latest
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {entry.date} · {entry.time} EST
                            </div>
                          </div>
                          
                          {/* Changes list */}
                          <div className="p-5 space-y-3">
                            {entry.changes.map((change, idx) => {
                              const config = typeConfig[change.type];
                              const Icon = config.icon;
                              
                              return (
                                <div key={idx} className="flex items-start gap-3">
                                  <div className={`flex-shrink-0 w-7 h-7 rounded-lg ${config.bg} flex items-center justify-center`}>
                                    <Icon className={`h-3.5 w-3.5 ${config.text}`} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-0.5">
                                      <span className={`text-xs font-medium ${config.text}`}>
                                        {config.label}
                                      </span>
                                    </div>
                                    <p className="text-sm text-foreground/80">
                                      {change.description}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollArea>
          </div>

          {/* System Info + Settings Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* System Info */}
            <Card className="overflow-hidden">
              <div className="px-5 py-3 border-b bg-muted/30">
                <h2 className="font-semibold text-foreground flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-primary" />
                  System Info
                </h2>
              </div>
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Rocket className="h-4 w-4" />
                    Version
                  </div>
                  <Badge variant="outline" className="font-mono">v{APP_VERSION}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Smartphone className="h-4 w-4" />
                    Platform
                  </div>
                  <Badge variant={isInstalled ? "default" : "secondary"} className={isInstalled ? "bg-emerald-500" : ""}>
                    {isInstalled ? 'Installed App' : 'Web Browser'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Wifi className="h-4 w-4" />
                    Service Worker
                  </div>
                  <Badge variant={hasServiceWorker ? "default" : "secondary"} className={hasServiceWorker ? "bg-emerald-500" : ""}>
                    {hasServiceWorker ? 'Active' : 'N/A'}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* App Settings */}
            <Card className="overflow-hidden">
              <div className="px-5 py-3 border-b bg-muted/30">
                <h2 className="font-semibold text-foreground flex items-center gap-2">
                  <Settings className="h-4 w-4 text-primary" />
                  App Settings
                </h2>
              </div>
              <CardContent className="p-5">
                <AdminCacheToggle />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
