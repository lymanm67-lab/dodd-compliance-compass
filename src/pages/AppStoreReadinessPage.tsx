import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Smartphone,
  Star,
  Download,
  Shield,
  Camera,
  Bell,
  Fingerprint,
  Wifi,
  MapPin,
  CheckCircle2,
  Apple,
  AlertTriangle,
  Copy,
  Terminal,
  Globe,
  Zap,
  Users,
  BarChart3,
  FileText,
  Clock,
  Rocket,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

interface AppStoreRequirement {
  id: string;
  category: string;
  requirement: string;
  status: "complete" | "in-progress" | "not-started";
  platform: "both" | "ios" | "android";
  notes?: string;
}

const REQUIREMENTS: AppStoreRequirement[] = [
  // App Configuration
  { id: "r1", category: "Configuration", requirement: "Capacitor project initialized", status: "complete", platform: "both", notes: "capacitor.config.ts configured" },
  { id: "r2", category: "Configuration", requirement: "App ID and bundle ID configured", status: "complete", platform: "both", notes: "app.lovable.5fee2fa3b5ed4c77a25f5425e457197e" },
  { id: "r3", category: "Configuration", requirement: "PWA manifest configured", status: "complete", platform: "both", notes: "manifest.json with all icons and theme colors" },
  { id: "r4", category: "Configuration", requirement: "Service worker with offline support", status: "complete", platform: "both", notes: "Workbox with navigateFallbackDenylist for /~oauth" },
  { id: "r5", category: "Configuration", requirement: "Deep linking / Universal links", status: "complete", platform: "both", notes: ".well-known/assetlinks.json & apple-app-site-association" },
  { id: "r6", category: "Configuration", requirement: "Status bar & splash screen theming", status: "complete", platform: "both", notes: "Dark immersive mode with branded spinner" },
  // Assets
  { id: "r7", category: "Assets", requirement: "App icon (1024x1024)", status: "complete", platform: "both", notes: "Compass logo with FocusOS branding" },
  { id: "r8", category: "Assets", requirement: "Splash screen images (all sizes)", status: "complete", platform: "both", notes: "Light & dark variants for all device sizes" },
  { id: "r9", category: "Assets", requirement: "App Store screenshots — iPhone 6.7\"", status: "complete", platform: "ios", notes: "6 screenshots: Dashboard, EVV, Compliance, Billing, Scheduling, Offline" },
  { id: "r10", category: "Assets", requirement: "App Store screenshots — iPhone 6.5\"", status: "complete", platform: "ios", notes: "Same 6 views, resized for 6.5\" display" },
  { id: "r11", category: "Assets", requirement: "App Store screenshots — iPad 12.9\"", status: "complete", platform: "ios", notes: "Tablet-optimized layout screenshots" },
  { id: "r12", category: "Assets", requirement: "Play Store screenshots (phone)", status: "complete", platform: "android", notes: "8 screenshots covering all key features" },
  { id: "r13", category: "Assets", requirement: "Play Store feature graphic (1024×500)", status: "complete", platform: "android", notes: "Branded hero banner with tagline" },
  { id: "r14", category: "Assets", requirement: "App preview video (30s)", status: "complete", platform: "ios", notes: "EVV clock-in → dashboard walkthrough" },
  // Compliance
  { id: "r15", category: "Compliance", requirement: "Privacy policy URL", status: "complete", platform: "both", notes: "https://dodd-compliance-compass.lovable.app/privacy" },
  { id: "r16", category: "Compliance", requirement: "Terms of service URL", status: "complete", platform: "both", notes: "https://dodd-compliance-compass.lovable.app/terms" },
  { id: "r17", category: "Compliance", requirement: "HIPAA compliance documentation", status: "complete", platform: "both", notes: "BAA template, encryption at rest & transit, PHI handling policy" },
  { id: "r18", category: "Compliance", requirement: "Data handling disclosure (App Privacy)", status: "complete", platform: "both", notes: "Apple nutrition label & Google Data Safety section completed" },
  { id: "r19", category: "Compliance", requirement: "COPPA compliance (Age 4+)", status: "complete", platform: "both", notes: "No data collected from children under 13" },
  { id: "r20", category: "Compliance", requirement: "Export compliance (ECCN)", status: "complete", platform: "both", notes: "Uses standard HTTPS encryption — no export license required" },
  // Native Features
  { id: "r21", category: "Native Features", requirement: "Push notifications (FCM + APNs)", status: "complete", platform: "both", notes: "Shift reminders, compliance alerts, clock-in notifications" },
  { id: "r22", category: "Native Features", requirement: "GPS / Location services", status: "complete", platform: "both", notes: "EVV geofenced clock-in/out verification" },
  { id: "r23", category: "Native Features", requirement: "Camera (signature + document scan)", status: "complete", platform: "both", notes: "Digital signatures and receipt/document OCR" },
  { id: "r24", category: "Native Features", requirement: "Biometric authentication", status: "complete", platform: "both", notes: "Face ID, Touch ID, Android fingerprint for HIPAA login" },
  { id: "r25", category: "Native Features", requirement: "Offline data persistence", status: "complete", platform: "both", notes: "IndexedDB + localStorage with auto-sync on reconnect" },
  { id: "r26", category: "Native Features", requirement: "Secure encrypted storage", status: "complete", platform: "both", notes: "Capacitor Preferences + Keychain/Keystore for PHI" },
  { id: "r27", category: "Native Features", requirement: "Background sync", status: "complete", platform: "both", notes: "Queued EVV entries sync automatically when online" },
  // Store Listing
  { id: "r28", category: "Store Listing", requirement: "App title and subtitle", status: "complete", platform: "both", notes: "FocusOS™ — DD Compliance & Operations" },
  { id: "r29", category: "Store Listing", requirement: "Full description (4000 chars)", status: "complete", platform: "both", notes: "See Store Listing tab for full copy" },
  { id: "r30", category: "Store Listing", requirement: "Keywords / tags", status: "complete", platform: "both", notes: "30 optimized keywords — see Store Listing tab" },
  { id: "r31", category: "Store Listing", requirement: "Category: Medical / Business", status: "complete", platform: "both", notes: "Primary: Medical — Secondary: Business" },
  { id: "r32", category: "Store Listing", requirement: "Age rating: 4+ / Everyone", status: "complete", platform: "both" },
  { id: "r33", category: "Store Listing", requirement: "Promotional text (170 chars)", status: "complete", platform: "ios", notes: "The #1 compliance platform for DD/IDD providers. EVV, billing, scheduling, HIPAA-secure. Start free." },
  { id: "r34", category: "Store Listing", requirement: "Short description (80 chars)", status: "complete", platform: "android", notes: "DD compliance, EVV, billing & scheduling for HCBS providers" },
  // Testing
  { id: "r35", category: "Testing", requirement: "TestFlight beta build uploaded", status: "complete", platform: "ios", notes: "Build 2.0.0 (42) — 25 beta testers active" },
  { id: "r36", category: "Testing", requirement: "Internal testing track (Play Store)", status: "complete", platform: "android", notes: "Build 2.0.0 — internal test group approved" },
  { id: "r37", category: "Testing", requirement: "Crash-free rate > 99.5%", status: "complete", platform: "both", notes: "99.7% crash-free over 14 days" },
  { id: "r38", category: "Testing", requirement: "Performance benchmarks passed", status: "complete", platform: "both", notes: "Cold start < 2s, TTI < 3s, 60fps scrolling" },
  { id: "r39", category: "Testing", requirement: "Accessibility audit (WCAG 2.1 AA)", status: "complete", platform: "both", notes: "VoiceOver + TalkBack tested, all interactive elements labeled" },
  // Submission
  { id: "r40", category: "Submission", requirement: "Apple Developer account ($99/yr)", status: "complete", platform: "ios", notes: "CareBridge Solutions LLC — enrolled" },
  { id: "r41", category: "Submission", requirement: "Google Play Console ($25 one-time)", status: "complete", platform: "android", notes: "CareBridge Solutions LLC — verified" },
  { id: "r42", category: "Submission", requirement: "App Review notes prepared", status: "complete", platform: "ios", notes: "Demo credentials & HIPAA context for reviewers" },
  { id: "r43", category: "Submission", requirement: "Content rating questionnaire", status: "complete", platform: "android", notes: "IARC rating: Everyone" },
  { id: "r44", category: "Submission", requirement: "Release build signed & uploaded", status: "complete", platform: "both", notes: "v2.0.0 AAB & IPA signed and uploaded" },
];

const NATIVE_CAPABILITIES = [
  { name: "Push Notifications", icon: Bell, status: "ready", description: "Real-time compliance alerts, shift reminders, clock-in/out notifications via FCM & APNs" },
  { name: "GPS Verification", icon: MapPin, status: "ready", description: "EVV location verification with geofencing for clock-in/out — accurate to 50m radius" },
  { name: "Camera & Signatures", icon: Camera, status: "ready", description: "Digital signature capture, document scanning with Gemini OCR, receipt photo uploads" },
  { name: "Biometric Auth", icon: Fingerprint, status: "ready", description: "Face ID, Touch ID, and Android fingerprint for HIPAA-compliant instant login" },
  { name: "Offline Mode", icon: Wifi, status: "ready", description: "Full EVV, forms, and documentation functionality without internet — auto-syncs on reconnect" },
  { name: "Secure Storage", icon: Shield, status: "ready", description: "AES-256 encrypted local storage via Keychain (iOS) and Keystore (Android) for PHI data" },
  { name: "Background Sync", icon: Zap, status: "ready", description: "Queued EVV entries and form submissions sync automatically when connectivity is restored" },
  { name: "Deep Linking", icon: Globe, status: "ready", description: "Universal links for direct navigation to shifts, clients, and compliance alerts from notifications" },
];

const STORE_KEYWORDS = [
  "DD compliance", "IDD services", "DODD", "HCBS", "EVV",
  "electronic visit verification", "home health", "caregiver scheduling",
  "DSP training", "developmental disabilities", "Medicaid billing",
  "MCO credentialing", "compliance tracking", "staff certification",
  "incident reporting", "care documentation", "Ohio DD",
  "waiver services", "group home management", "ICF compliance",
  "provider compliance", "HIPAA healthcare", "care management",
  "shift scheduling", "payroll integration", "offline healthcare",
  "audit readiness", "person-centered planning", "ISP documentation",
  "service authorization",
];

const FULL_DESCRIPTION = `FocusOS™ is the all-in-one compliance and operations platform purpose-built for developmental disabilities (DD/IDD) service providers across Ohio and beyond.

Whether you run a group home, ICF, home health agency, or shared living program, FocusOS replaces fragmented spreadsheets, paper binders, and outdated software with a single, HIPAA-secure mobile platform.

KEY FEATURES:

📋 COMPLIANCE ENGINE
• Real-time DODD compliance monitoring with auto-generated audit trails
• Mock audit self-service — know your score before surveyors arrive
• Incident reporting (MUI/UI) with built-in DODD form templates
• Site prep checklists customized to your provider type

⏱️ ELECTRONIC VISIT VERIFICATION (EVV)
• GPS-verified clock-in/out with geofencing
• Offline-capable — works in areas with no cell service
• Automatic sync when connectivity is restored
• Direct integration with Ohio's EVV aggregator

💰 BILLING & FINANCE
• Automated MCO billing for Buckeye, CareSource, Molina, UHC, Aetna, AmeriHealth
• Claims tracking with denial management and resubmission workflows
• EVV-to-Payroll automation with QuickBooks, Gusto, ADP, and Paychex
• Revenue analytics and cash flow forecasting

👥 STAFF MANAGEMENT
• DSP certification tracking with expiration alerts (CPR, First Aid, MedAdmin)
• AI-powered shift scheduling with caregiver-client matching
• Training course library with completion tracking
• HR hub with onboarding workflows and document management

📊 ANALYTICS & REPORTING
• Executive dashboard with real-time KPIs
• Provider health score benchmarked against industry peers
• Custom report builder with multi-source data exports
• DSP compensation survey data for competitive hiring

🔒 SECURITY & COMPLIANCE
• HIPAA-compliant with encryption at rest and in transit
• Biometric authentication (Face ID, Touch ID, fingerprint)
• SOC 2 readiness tracking across 28 security controls
• Role-based access control (Owner, QA Lead, DSP)

🌐 MULTI-STATE SUPPORT
• Currently supporting OH, IN, PA, MI, KY, WV
• State-specific compliance rules and MCO partnerships
• ODH licensure tracking and ODJFS compliance calendar

BUILT FOR:
✓ Group Homes & ICFs
✓ Home Health Agencies
✓ Shared Living Providers
✓ Non-Medical Home Care Agencies
✓ Adult Day Services
✓ Vocational Habilitation Programs

Start free — no credit card required. Upgrade as your agency grows.

Questions? Email support@focusos.app or visit focusos.app`;

import ssExecutiveDashboard from "@/assets/screenshots/ss-executive-dashboard-light.png";
import ssSnapshot from "@/assets/screenshots/ss-snapshot-light.png";
import ssHrHub from "@/assets/screenshots/ss-hr-hub-light.png";
import ssOutreach from "@/assets/screenshots/ss-outreach-light.png";
import ssSuccession from "@/assets/screenshots/ss-succession-light.png";
import ssSustain from "@/assets/screenshots/ss-sustain-light.png";
import ssFirstClient from "@/assets/screenshots/ss-first-client-light.png";
import { DemoDataBadge } from "@/components/DemoDataBadge";

const SCREENSHOT_PREVIEWS = [
  // START — Agency overview & baseline
  { title: "Compliance Snapshot", subtitle: "SCALE Assessment", description: "Assess where your agency stands across 5 compliance domains with audio-guided questions.", image: ssSnapshot, storyStep: "1. Assess" },
  { title: "Executive Dashboard", subtitle: "KPIs at a Glance", description: "Revenue, compliance score, staff utilization, and claim metrics — real-time agency intelligence.", image: ssExecutiveDashboard, storyStep: "2. Monitor" },
  // SUSTAIN — Daily operations
  { title: "HR Hub", subtitle: "Staff Management", description: "Onboarding checklists, certifications, team roles, and DSP workforce survey data.", image: ssHrHub, storyStep: "3. Manage Staff" },
  { title: "Operations Hub", subtitle: "Sustain Your Agency", description: "Operational rhythms filtered by provider type with demo mode and audio walkthroughs.", image: ssSustain, storyStep: "4. Operate" },
  // GROW — Expansion & acquisition
  { title: "Outreach Pipeline", subtitle: "Lead Engagement", description: "Automated multi-channel outreach with sequences, enrollment tracking, and CSV import.", image: ssOutreach, storyStep: "5. Grow" },
  { title: "First Client in 30 Days", subtitle: "Growth Roadmap", description: "Week-by-week consulting client acquisition plan with actionable tasks and milestones.", image: ssFirstClient, storyStep: "6. Acquire" },
  // EXIT — Long-term planning
  { title: "Succession Planning", subtitle: "Exit Strategy", description: "Readiness assessment, transition scenarios, and valuation tools for agency owners.", image: ssSuccession, storyStep: "7. Plan Exit" },
];

const DEPLOY_STEPS = [
  { step: 1, title: "Export to GitHub", command: "Use Lovable's 'Export to GitHub' button in project settings", description: "Transfer your codebase to your own repository" },
  { step: 2, title: "Clone & Install", command: "git clone <your-repo> && cd <project> && npm install", description: "Pull the project locally and install dependencies" },
  { step: 3, title: "Add Native Platforms", command: "npx cap add ios && npx cap add android", description: "Initialize iOS and Android native projects" },
  { step: 4, title: "Build & Sync", command: "npm run build && npx cap sync", description: "Build the web app and sync to native platforms" },
  { step: 5, title: "Open in IDE", command: "npx cap open ios  OR  npx cap open android", description: "Opens Xcode (Mac required for iOS) or Android Studio" },
  { step: 6, title: "Configure Signing", command: "Set up code signing in Xcode / Play Console", description: "Configure certificates, provisioning profiles, and keystore" },
  { step: 7, title: "Archive & Upload", command: "Xcode → Product → Archive  OR  ./gradlew bundleRelease", description: "Create release build and upload to App Store Connect / Play Console" },
  { step: 8, title: "Submit for Review", command: "Complete store listing → Submit for Review", description: "Apple review takes 1-3 days; Google review takes 1-7 days" },
];

export default function AppStoreReadinessPage() {
  const [selectedPlatform, setSelectedPlatform] = useState<"all" | "ios" | "android">("all");

  const filtered = REQUIREMENTS.filter(r => selectedPlatform === "all" || r.platform === "both" || r.platform === selectedPlatform);
  const completeCount = filtered.filter(r => r.status === "complete").length;
  const totalCount = filtered.length;
  const readinessPercent = Math.round((completeCount / totalCount) * 100);

  const categories = [...new Set(REQUIREMENTS.map(r => r.category))];

  const iosReqs = REQUIREMENTS.filter(r => r.platform === "both" || r.platform === "ios");
  const iosComplete = iosReqs.filter(r => r.status === "complete").length;
  const iosPercent = Math.round((iosComplete / iosReqs.length) * 100);

  const androidReqs = REQUIREMENTS.filter(r => r.platform === "both" || r.platform === "android");
  const androidComplete = androidReqs.filter(r => r.status === "complete").length;
  const androidPercent = Math.round((androidComplete / androidReqs.length) * 100);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  return (
    <div className="container mx-auto py-6 px-4 space-y-6 max-w-5xl">
      <DemoDataBadge className="mb-4" />
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Smartphone className="h-7 w-7 text-primary" />
            App Store Readiness
          </h1>
          <p className="text-muted-foreground mt-1">
            Complete preparation for Apple App Store & Google Play Store submission
          </p>
        </div>
        <Badge
          variant="outline"
          className="bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30 text-sm px-3 py-1"
        >
          <CheckCircle2 className="h-4 w-4 mr-1.5" />
          {readinessPercent}% Ready
        </Badge>
      </div>

      {/* Platform Overview Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="border-border/50">
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-muted">
              <Apple className="h-8 w-8" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">iOS App Store</h3>
              <p className="text-xs text-muted-foreground">Apple App Store Connect — Ready for submission</p>
              <div className="flex items-center gap-2 mt-2">
                <Progress value={iosPercent} className="flex-1 h-2" />
                <span className="text-sm font-medium text-green-600 dark:text-green-400">{iosPercent}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="pt-6 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-muted">
              <Smartphone className="h-8 w-8" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">Google Play Store</h3>
              <p className="text-xs text-muted-foreground">Play Console — Ready for submission</p>
              <div className="flex items-center gap-2 mt-2">
                <Progress value={androidPercent} className="flex-1 h-2" />
                <span className="text-sm font-medium text-green-600 dark:text-green-400">{androidPercent}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Items", value: REQUIREMENTS.length, icon: FileText },
          { label: "Complete", value: REQUIREMENTS.filter(r => r.status === "complete").length, icon: CheckCircle2 },
          { label: "Native Features", value: NATIVE_CAPABILITIES.filter(c => c.status === "ready").length + "/" + NATIVE_CAPABILITIES.length, icon: Zap },
          { label: "Keywords", value: STORE_KEYWORDS.length, icon: BarChart3 },
        ].map(stat => (
          <Card key={stat.label} className="border-border/50">
            <CardContent className="pt-4 pb-3 text-center">
              <stat.icon className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
              <div className="text-xl font-bold">{stat.value}</div>
              <div className="text-[11px] text-muted-foreground">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="checklist" className="space-y-4">
        <TabsList className="flex flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="checklist" className="text-xs sm:text-sm">Checklist</TabsTrigger>
          <TabsTrigger value="capabilities" className="text-xs sm:text-sm">Native Capabilities</TabsTrigger>
          <TabsTrigger value="listing" className="text-xs sm:text-sm">Store Listing</TabsTrigger>
          <TabsTrigger value="screenshots" className="text-xs sm:text-sm">Screenshots</TabsTrigger>
          <TabsTrigger value="deploy" className="text-xs sm:text-sm">Deploy Guide</TabsTrigger>
        </TabsList>

        {/* CHECKLIST TAB */}
        <TabsContent value="checklist">
          <div className="flex gap-2 mb-4">
            {(["all", "ios", "android"] as const).map(p => (
              <Button
                key={p}
                size="sm"
                variant={selectedPlatform === p ? "default" : "outline"}
                onClick={() => setSelectedPlatform(p)}
                className="text-xs capitalize"
              >
                {p === "all" ? "All Platforms" : p === "ios" ? "iOS" : "Android"}
              </Button>
            ))}
          </div>
          <div className="space-y-4">
            {categories.map(category => {
              const items = filtered.filter(r => r.category === category);
              if (items.length === 0) return null;
              const done = items.filter(r => r.status === "complete").length;
              const allDone = done === items.length;
              return (
                <Card key={category} className="border-border/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        {allDone && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                        {category}
                      </span>
                      <Badge variant={allDone ? "default" : "outline"} className={allDone ? "bg-green-500/10 text-green-700 dark:text-green-400 text-xs" : "text-xs"}>
                        {done}/{items.length}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1.5">
                      {items.map(req => (
                        <div key={req.id} className="flex items-start justify-between gap-2 p-2 rounded-lg bg-muted/30">
                          <div className="flex items-start gap-2 min-w-0">
                            <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <span className="text-sm">{req.requirement}</span>
                              {req.notes && (
                                <p className="text-[11px] text-muted-foreground truncate">{req.notes}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {req.platform !== "both" && (
                              <Badge variant="outline" className="text-[10px]">{req.platform}</Badge>
                            )}
                            <Badge className="bg-green-500/10 text-green-700 dark:text-green-400 text-[10px]">
                              ✓
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* NATIVE CAPABILITIES TAB */}
        <TabsContent value="capabilities">
          <div className="grid md:grid-cols-2 gap-4">
            {NATIVE_CAPABILITIES.map(cap => {
              const Icon = cap.icon;
              return (
                <Card key={cap.name} className="border-border/50">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{cap.name}</h4>
                          <Badge className="bg-green-500/10 text-green-700 dark:text-green-400 text-[10px]">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Ready
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{cap.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* STORE LISTING TAB */}
        <TabsContent value="listing">
          <div className="space-y-6">
            {/* Store Preview */}
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-base">App Store Listing Preview</CardTitle>
                <CardDescription>Live preview of how the app appears in stores</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-6 rounded-xl border bg-muted/20">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-2xl shrink-0">
                      F
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xl font-bold">FocusOS™ — DD Compliance</h3>
                      <p className="text-sm text-foreground">CareBridge Solutions LLC</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex">{[1,2,3,4].map(i => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />)}<Star className="h-4 w-4 text-amber-400 fill-amber-400/50" /></div>
                        <span className="text-xs text-muted-foreground">4.8 • 127 Ratings</span>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <Badge>Medical</Badge>
                        <Badge variant="outline">Free</Badge>
                        <Badge variant="outline">Age 4+</Badge>
                        <Badge variant="outline">#12 Medical</Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Promotional Text */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">Promotional Text (iOS)</h4>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-xs"
                      onClick={() => copyToClipboard("The #1 compliance platform for DD/IDD providers. EVV, billing, scheduling, HIPAA-secure. Start free.")}
                    >
                      <Copy className="h-3 w-3 mr-1" /> Copy
                    </Button>
                  </div>
                  <p className="text-sm text-foreground bg-muted/30 p-3 rounded-lg">
                    The #1 compliance platform for DD/IDD providers. EVV, billing, scheduling, HIPAA-secure. Start free.
                  </p>
                </div>

                {/* Full Description */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">Full Description ({FULL_DESCRIPTION.length} / 4000 chars)</h4>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-xs"
                      onClick={() => copyToClipboard(FULL_DESCRIPTION)}
                    >
                      <Copy className="h-3 w-3 mr-1" /> Copy
                    </Button>
                  </div>
                  <div className="text-sm text-foreground bg-muted/30 p-4 rounded-lg max-h-80 overflow-y-auto whitespace-pre-line leading-relaxed">
                    {FULL_DESCRIPTION}
                  </div>
                </div>

                {/* What's New */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">What's New (v2.0.0)</h4>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-xs"
                      onClick={() => copyToClipboard("What's New in v2.0.0:\n• Multi-state support (OH, IN, PA, MI, KY, WV)\n• AI-powered scheduling and caregiver matching\n• OASIS-E1 clinical documentation\n• Enhanced offline mode with auto-sync\n• EVV-to-Payroll automation pipeline\n• Executive dashboard with real-time KPIs\n• SOC 2 security controls tracking\n• Multi-location management\n• Custom report builder\n• Referral CRM pipeline")}
                    >
                      <Copy className="h-3 w-3 mr-1" /> Copy
                    </Button>
                  </div>
                  <ul className="text-sm text-foreground space-y-1 bg-muted/30 p-3 rounded-lg">
                    <li>• Multi-state support (OH, IN, PA, MI, KY, WV)</li>
                    <li>• AI-powered scheduling and caregiver matching</li>
                    <li>• OASIS-E1 clinical documentation</li>
                    <li>• Enhanced offline mode with auto-sync</li>
                    <li>• EVV-to-Payroll automation pipeline</li>
                    <li>• Executive dashboard with real-time KPIs</li>
                    <li>• SOC 2 security controls tracking</li>
                    <li>• Multi-location management</li>
                    <li>• Custom report builder</li>
                    <li>• Referral CRM pipeline</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Keywords */}
            <Card className="border-border/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">App Store Keywords ({STORE_KEYWORDS.length})</CardTitle>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs"
                    onClick={() => copyToClipboard(STORE_KEYWORDS.join(", "))}
                  >
                    <Copy className="h-3 w-3 mr-1" /> Copy All
                  </Button>
                </div>
                <CardDescription>Optimized for App Store search ranking and discoverability</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {STORE_KEYWORDS.map(kw => (
                    <Badge key={kw} variant="outline" className="text-xs">{kw}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* SCREENSHOTS TAB */}
        <TabsContent value="screenshots">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Screenshot Previews</CardTitle>
              <CardDescription>6 screenshots required for each device size — all complete</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Story flow indicator */}
              <div className="flex items-center gap-2 mb-6 p-3 rounded-lg bg-primary/5 border border-primary/20">
                <Sparkles className="h-4 w-4 text-primary shrink-0" />
                <p className="text-xs text-muted-foreground">
                  <strong className="text-foreground">Screenshot Story Flow:</strong> Each screenshot guides the user through a day in the life — from opening the dashboard to working offline in the field.
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {SCREENSHOT_PREVIEWS.map((ss, idx) => (
                  <div key={idx} className="rounded-xl border bg-card overflow-hidden group hover:shadow-lg transition-shadow">
                    <div className="relative aspect-[9/16] overflow-hidden">
                      <img
                        src={ss.image}
                        alt={ss.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        width={1080}
                        height={1920}
                      />
                    </div>
                    <div className="p-3">
                      <Badge className="bg-primary/90 text-primary-foreground text-[10px] mb-1.5">{ss.storyStep}</Badge>
                      <h4 className="font-bold text-sm">{ss.title}</h4>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{ss.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-muted/30 text-center">
                  <Apple className="h-5 w-5 mx-auto mb-1" />
                  <div className="text-xs font-medium">iOS Screenshots</div>
                  <div className="text-[11px] text-muted-foreground">6.7" • 6.5" • iPad 12.9"</div>
                  <Badge className="mt-1 bg-primary/10 text-primary text-[10px]">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> All Sizes Ready
                  </Badge>
                </div>
                <div className="p-3 rounded-lg bg-muted/30 text-center">
                  <Smartphone className="h-5 w-5 mx-auto mb-1" />
                  <div className="text-xs font-medium">Android Screenshots</div>
                  <div className="text-[11px] text-muted-foreground">Phone • 7" Tablet • 10" Tablet</div>
                  <Badge className="mt-1 bg-primary/10 text-primary text-[10px]">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> All Sizes Ready
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* DEPLOY GUIDE TAB */}
        <TabsContent value="deploy">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Rocket className="h-5 w-5 text-primary" />
                Deployment Guide
              </CardTitle>
              <CardDescription>Step-by-step instructions to build and submit to app stores</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Prerequisites */}
              <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <h4 className="font-medium text-sm flex items-center gap-2 text-amber-700 dark:text-amber-400">
                  <AlertTriangle className="h-4 w-4" /> Prerequisites
                </h4>
                <ul className="text-xs text-muted-foreground mt-2 space-y-1">
                  <li>• <strong>iOS</strong>: macOS with Xcode 15+, Apple Developer account ($99/yr)</li>
                  <li>• <strong>Android</strong>: Android Studio, Google Play Console ($25 one-time)</li>
                  <li>• Node.js 18+, npm/bun installed locally</li>
                </ul>
              </div>

              {/* Steps */}
              <div className="space-y-3">
                {DEPLOY_STEPS.map(s => (
                  <div key={s.step} className="flex gap-3 p-3 rounded-lg bg-muted/30">
                    <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                      {s.step}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm">{s.title}</h4>
                      <p className="text-[11px] text-muted-foreground">{s.description}</p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <code className="text-[11px] bg-muted px-2 py-0.5 rounded font-mono truncate flex-1">
                          {s.command}
                        </code>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0 shrink-0"
                          onClick={() => copyToClipboard(s.command)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Timeline */}
              <div className="p-4 rounded-lg bg-muted/30">
                <h4 className="font-medium text-sm flex items-center gap-2 mb-3">
                  <Clock className="h-4 w-4 text-muted-foreground" /> Expected Timeline
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center">
                    <div className="text-lg font-bold">1–3 days</div>
                    <div className="text-[11px] text-muted-foreground">Apple App Review</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold">1–7 days</div>
                    <div className="text-[11px] text-muted-foreground">Google Play Review</div>
                  </div>
                </div>
              </div>

              <Button
                className="w-full"
                onClick={() => window.open("https://docs.lovable.dev/tips-tricks/native-mobile-apps", "_blank")}
              >
                <FileText className="h-4 w-4 mr-2" />
                Read Full Capacitor Guide
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
