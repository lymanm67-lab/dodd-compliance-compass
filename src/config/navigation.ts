import {
  LayoutDashboard,
  GraduationCap,
  BarChart3,
  FolderOpen,
  ClipboardCheck,
  Camera,
  AlertCircle,
  PlayCircle,
  BookOpen,
  UserPlus,
  Award,
  FileText,
  Users,
  FileCheck,
  Calendar,
  Rocket,
  Building2,
  Bell,
  AlertTriangle,
  Compass,
  Heart,
  History,
  DollarSign,
  Smartphone,
  Stethoscope,
  ClipboardList,
  Receipt,
  UserSearch,
  Briefcase,
  FolderKanban,
  Presentation,
  Download,
  Gift,
  Mail,
  Bot,
  Video,
  Settings,
  User,
  MapPin,
  FileBarChart,
  Shield,
  Code,
  Navigation,
  WifiOff,
  Globe,
  Activity,
  AppWindow,
  Gauge,
  Brain,
  Search,
  Wallet,
  UserCheck,
  FileSignature,
  ClipboardPlus,
  HeartPulse,
  Store,
  Plug,
  type LucideIcon,
} from "lucide-react";

export type FeatureTier = "free" | "growth" | "professional" | "agency";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  iconColor?: string;
  tier?: FeatureTier;
  group?: string;
}

export interface NavCategory {
  label: string;
  icon: LucideIcon;
  iconColor?: string;
  href?: string;
  items?: NavItem[];
  phase?: string;
  adminOnly?: boolean;
}

// Flow: My Pathway → Get Started → Command Center → Focus Mode → Learn & Grow → Operations → Succession → Settings
// Lifecycle: START → LEARN → SUSTAIN → EXIT
export const navCategories: NavCategory[] = [
  // ── START ──────────────────────────────────────────
  {
    label: "My Pathway",
    href: "/pathway",
    icon: MapPin,
    iconColor: "text-primary",
    phase: "Start",
  },
  {
    label: "Get Started",
    icon: Rocket,
    iconColor: "text-emerald-400",
    phase: "Start",
    items: [
      { href: "/welcome", label: "1. Agency Setup Wizard", icon: Rocket, iconColor: "text-pink-400" },
      { href: "/snapshot", label: "2. FocusOS™ Snapshot", icon: Camera, iconColor: "text-emerald-400" },
    ],
  },
  {
    label: "Command Center",
    href: "/command-center",
    icon: Compass,
    iconColor: "text-sky-400",
    phase: "Start",
  },
  {
    label: "Ask DODD",
    href: "/compliance#ask-dodd",
    icon: Search,
    iconColor: "text-rose-400",
    phase: "Start",
  },
  {
    label: "Waiver Levels Guide",
    href: "/waiver-levels",
    icon: BookOpen,
    iconColor: "text-violet-400",
    phase: "Start",
  },
  // ── LEARN ──────────────────────────────────────────
  {
    label: "Learn & Grow",
    icon: GraduationCap,
    iconColor: "text-violet-400",
    phase: "Learn",
    items: [
      { href: "/demo-training", label: "1. Onboarding", icon: PlayCircle, iconColor: "text-green-400" },
      { href: "/training-courses", label: "2. Training Courses", icon: GraduationCap, iconColor: "text-violet-400" },
      { href: "/forms-walkthrough", label: "3. Forms Walkthrough", icon: FileText, iconColor: "text-blue-400" },
      { href: "/coaching-portal", label: "4. Coaching Portal", icon: Award, iconColor: "text-amber-400" },
    ],
  },
  // ── SUSTAIN ────────────────────────────────────────
  {
    label: "Operations",
    icon: FolderOpen,
    iconColor: "text-cyan-400",
    phase: "Sustain",
    items: [
      // Compliance — regulatory foundation
      { href: "/compliance", label: "1. Compliance", icon: AlertCircle, iconColor: "text-rose-400", tier: "growth", group: "Compliance" },
      { href: "/digital-labor", label: "2. Audit Specialist", icon: Bot, iconColor: "text-violet-500", tier: "professional", group: "Compliance" },
      { href: "/site-prep", label: "3. Site Prep", icon: ClipboardCheck, iconColor: "text-amber-400", tier: "professional", group: "Compliance" },

      // Finance
      { href: "/billing", label: "1. Finance", icon: DollarSign, iconColor: "text-emerald-400", tier: "growth", group: "Business" },
      { href: "/payroll-processing", label: "2. Payroll Processing", icon: Wallet, iconColor: "text-green-400", tier: "professional", group: "Business" },
      { href: "/expenses", label: "3. Expense Tracker", icon: Receipt, iconColor: "text-teal-400", tier: "growth", group: "Business" },
      { href: "/native-integrations", label: "4. Integrations", icon: Plug, iconColor: "text-cyan-400", tier: "professional", group: "Business" },

      // Forms — every electronic form staff & agency need
      { href: "/operations/forms", label: "1. Forms Hub", icon: FileText, iconColor: "text-blue-400", group: "Forms" },
      { href: "/ehr", label: "2. HPC Daily Log / ISP", icon: ClipboardList, iconColor: "text-blue-500", group: "Forms" },
      { href: "/evv", label: "3. EVV Visit Verification", icon: ClipboardCheck, iconColor: "text-emerald-500", group: "Forms" },
      { href: "/incident-reporting", label: "4. MUI / Incident Report", icon: AlertTriangle, iconColor: "text-orange-500", group: "Forms" },
      { href: "/poc-helper", label: "5. Plan of Correction", icon: FileCheck, iconColor: "text-red-500", group: "Forms" },
      { href: "/staff-onboarding", label: "6. Staff Onboarding", icon: UserPlus, iconColor: "text-violet-500", group: "Forms" },
      { href: "/certifications", label: "7. Certifications", icon: Award, iconColor: "text-yellow-600", group: "Forms" },
      { href: "/forms-walkthrough", label: "8. Forms Walkthrough", icon: BookOpen, iconColor: "text-indigo-400", group: "Forms" },

      // Daily Tools
      { href: "/workspace", label: "1. Workspace", icon: FolderOpen, iconColor: "text-cyan-400", tier: "growth", group: "Tools" },

      // Growth — strategy first, then execution
      { href: "/leadership", label: "1. Leadership", icon: Compass, iconColor: "text-indigo-400", group: "Growth" },
      { href: "/sustaining-agency", label: "2. Growth Playbook", icon: BarChart3, iconColor: "text-teal-400", group: "Growth" },
      { href: "/client-acquisition", label: "3. Client Acquisition", icon: UserSearch, iconColor: "text-lime-500", tier: "growth", group: "Growth" },
      { href: "/outreach", label: "4. Outreach Pipeline", icon: Mail, iconColor: "text-blue-400", tier: "growth", group: "Growth" },
      { href: "/referral-management", label: "5. Referral CRM", icon: UserPlus, iconColor: "text-pink-400", tier: "growth", group: "Growth" },

      // Enterprise — overview first, then scaling tools
      { href: "/executive-dashboard", label: "1. Executive Dashboard", icon: Gauge, iconColor: "text-amber-400", tier: "professional", group: "Enterprise" },
      { href: "/scheduling", label: "2. Scheduling", icon: Calendar, iconColor: "text-cyan-400", tier: "professional", group: "Enterprise" },
      { href: "/multi-location", label: "3. Multi-Location", icon: MapPin, iconColor: "text-orange-400", tier: "professional", group: "Enterprise" },
      { href: "/report-builder", label: "4. Report Builder", icon: FileBarChart, iconColor: "text-sky-400", tier: "professional", group: "Enterprise" },
      { href: "/route-optimization", label: "5. Route Optimization", icon: Navigation, iconColor: "text-green-400", tier: "professional", group: "Enterprise" },
      { href: "/offline-management", label: "6. Offline Mode", icon: WifiOff, iconColor: "text-slate-400", group: "Enterprise" },

      // HR moved to dedicated top-level group below.

      // Expansion — multi-state & advanced
      { href: "/multi-state", label: "1. Multi-State Hub", icon: Globe, iconColor: "text-violet-400", tier: "agency", group: "Expansion" },
      { href: "/oasis-clinical", label: "2. OASIS Clinical", icon: Activity, iconColor: "text-rose-400", tier: "agency", group: "Expansion" },
      { href: "/security-compliance", label: "3. SOC 2 Readiness", icon: Shield, iconColor: "text-emerald-400", tier: "agency", group: "Expansion" },
      { href: "/native-mobile", label: "4. Mobile App", icon: Smartphone, iconColor: "text-sky-400", tier: "agency", group: "Expansion" },
      { href: "/marketplace", label: "5. Marketplace & API", icon: Store, iconColor: "text-violet-400", tier: "agency", group: "Expansion" },
    ],
  },
  {
    label: "Agency Focus Mode",
    href: "/agency-focus-mode",
    icon: Brain,
    iconColor: "text-amber-400",
    phase: "Sustain",
  },
  // ── HR ─────────────────────────────────────────────
  {
    label: "HR",
    icon: Users,
    iconColor: "text-purple-400",
    phase: "Sustain",
    items: [
      { href: "/hr-lifecycle", label: "1. Hiring Lifecycle", icon: ClipboardList, iconColor: "text-sky-400", tier: "professional" },
      { href: "/staffing-tools/applicant-sourcing", label: "2. Applicant Sourcing", icon: UserSearch, iconColor: "text-fuchsia-400", tier: "professional" },
      { href: "/hr-hub", label: "3. HR Hub", icon: Users, iconColor: "text-purple-400", tier: "professional" },
      { href: "/onboarding-workflows", label: "4. Onboarding Workflows", icon: ClipboardPlus, iconColor: "text-lime-400", tier: "professional" },
      { href: "/employee-records", label: "5. Employee Records", icon: Users, iconColor: "text-blue-400", tier: "growth" },
      { href: "/employee-portal", label: "6. Employee Portal", icon: UserCheck, iconColor: "text-sky-400", tier: "growth" },
      { href: "/performance-reviews", label: "7. Performance Reviews", icon: Award, iconColor: "text-amber-400", tier: "professional" },
      { href: "/pto-management", label: "8. PTO & Leave", icon: Calendar, iconColor: "text-sky-400", tier: "growth" },
      { href: "/benefits-admin", label: "9. Benefits Admin", icon: HeartPulse, iconColor: "text-rose-400", tier: "professional" },
      { href: "/e-signatures", label: "10. E-Signatures", icon: FileSignature, iconColor: "text-violet-400", tier: "professional" },
      { href: "/org-chart", label: "11. Org Chart", icon: Users, iconColor: "text-indigo-400", tier: "growth" },
      { href: "https://www.focusoshr.com", label: "12. FocusOSHR™", icon: Briefcase, iconColor: "text-orange-400", tier: "professional" },
    ],
  },
  // ── EXIT ───────────────────────────────────────────
  {
    label: "Succession",
    href: "/succession-planning",
    icon: Heart,
    iconColor: "text-rose-400",
    phase: "Exit",
  },
  // ── SETTINGS ───────────────────────────────────────
  {
    label: "Settings",
    icon: Settings,
    iconColor: "text-gray-400",
    items: [
      { href: "/profile", label: "Profile", icon: User, iconColor: "text-sky-400" },
      { href: "/my-access", label: "My Access", icon: Shield, iconColor: "text-purple-400" },
      { href: "/user-guide", label: "Help", icon: BookOpen, iconColor: "text-gray-400" },
      { href: "/notifications", label: "Notifications", icon: Bell, iconColor: "text-yellow-400" },
      { href: "/install", label: "Install App", icon: Download, iconColor: "text-green-400" },
    ],
  },
  // ── ADMIN (role-gated) ─────────────────────────────
  {
    label: "Admin",
    icon: Shield,
    iconColor: "text-red-400",
    adminOnly: true,
    items: [
      { href: "/admin/command-center", label: "Command Center", icon: Gauge, iconColor: "text-sky-400" },
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard, iconColor: "text-emerald-400" },
      { href: "/admin/leads", label: "Leads", icon: UserSearch, iconColor: "text-lime-500" },
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3, iconColor: "text-violet-400" },
      { href: "/admin/email-analytics", label: "Email Analytics", icon: Mail, iconColor: "text-blue-400" },
      { href: "/admin/ab-testing", label: "A/B Testing", icon: Activity, iconColor: "text-amber-400" },
      { href: "/admin/funnel", label: "Funnel", icon: FolderOpen, iconColor: "text-cyan-400" },
      { href: "/admin/role-config", label: "Role Config", icon: Shield, iconColor: "text-red-400" },
      { href: "/admin/role-audit-log", label: "Role Audit Log", icon: History, iconColor: "text-amber-400" },
      { href: "/coaching-manager", label: "Coaching Manager", icon: GraduationCap, iconColor: "text-amber-400" },
      { href: "/api-docs", label: "API Docs", icon: Code, iconColor: "text-violet-400" },
      { href: "/app-store-readiness", label: "App Store", icon: AppWindow, iconColor: "text-blue-400" },
    ],
  },
];

// Secondary help links for footer or overflow
export const helpLinks: NavItem[] = [
  { href: "/faq", label: "FAQ", icon: BookOpen, iconColor: "text-blue-400" },
  { href: "/install", label: "Install App", icon: Download, iconColor: "text-green-400" },
  { href: "/notifications", label: "Notifications", icon: Bell, iconColor: "text-yellow-400" },
  { href: "/roadmap", label: "Roadmap", icon: Rocket, iconColor: "text-pink-400" },
  { href: "/changelog", label: "Changelog", icon: History, iconColor: "text-slate-400" },
];

// Helper to get tier badge color
export function getTierBadgeColor(tier: FeatureTier): string {
  switch (tier) {
    case "growth":
      return "text-green-500";
    case "professional":
      return "text-primary";
    case "agency":
      return "text-purple-500";
    default:
      return "text-muted-foreground";
  }
}

// Helper to get tier label
export function getTierLabel(tier: FeatureTier): string {
  switch (tier) {
    case "growth":
      return "Growth";
    case "professional":
      return "Pro";
    case "agency":
      return "Agency";
    default:
      return "Free";
  }
}
