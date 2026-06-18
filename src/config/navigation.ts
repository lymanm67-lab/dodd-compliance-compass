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
  ShieldCheck,
  Code,
  Navigation,
  WifiOff,
  Globe,
  Activity,
  AppWindow,
  Gauge,
  Brain,
  Car,
  Search,
  Wallet,
  UserCheck,
  FileSignature,
  ClipboardPlus,
  HeartPulse,
  Store,
  Plug,
  Sparkles,
  type LucideIcon,
  Quote,
} from "lucide-react";

export type FeatureTier = "free" | "growth" | "professional" | "agency";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  iconColor?: string;
  tier?: FeatureTier;
  group?: string;
  /** When true, only render for Zion's Caregivers LLC users (see useIsZionsAgency). */
  requiresZions?: boolean;
}

export interface NavCategory {
  label: string;
  icon: LucideIcon;
  iconColor?: string;
  href?: string;
  items?: NavItem[];
  phase?: string;
  adminOnly?: boolean;
  /** When true, only render for Zion's Caregivers LLC users. */
  requiresZions?: boolean;
}

// Flow: My Pathway → Get Started → Command Center → Focus Mode → Learn & Grow → Operations → Succession → Settings
// Lifecycle: START → LEARN → SUSTAIN → EXIT
export const navCategories: NavCategory[] = [
  // ── START ──────────────────────────────────────────
  {
    label: "Start Here",
    href: "/pathway",
    icon: MapPin,
    iconColor: "text-primary",
    phase: "Start",
  },
  {
    label: "Ask DODD",
    href: "/compliance#ask-dodd",
    icon: Search,
    iconColor: "text-sky-400",
    phase: "Start",
  },
  {
    label: "FocusOS™ Snapshot",
    href: "/snapshot",
    icon: Camera,
    iconColor: "text-emerald-400",
    phase: "Start",
  },
  {
    label: "Command Center",
    href: "/command-center",
    icon: Compass,
    iconColor: "text-sky-400",
    phase: "Start",
  },
  // ── LEARN ──────────────────────────────────────────
  {
    label: "Learn",
    href: "/learn",
    icon: GraduationCap,
    iconColor: "text-violet-400",
    phase: "Learn",
  },
  {
    label: "Coach",
    href: "/coach",
    icon: Award,
    iconColor: "text-amber-400",
    phase: "Learn",
  },
  {
    label: "Community",
    href: "/community",
    icon: Users,
    iconColor: "text-pink-400",
    phase: "Learn",
  },
  {
    label: "Credentials",
    href: "/credentials",
    icon: Award,
    iconColor: "text-yellow-400",
    phase: "Learn",
  },
  {
    label: "Webinar Series",
    href: "/webinars/dodd-pause-readiness",
    icon: PlayCircle,
    iconColor: "text-rose-400",
    phase: "Learn",
  },
  {
    label: "Agency Demo Module",
    icon: PlayCircle,
    iconColor: "text-blue-400",
    phase: "Learn",
    items: [
      { href: "/agency/zions-caregivers", label: "Forms & Mobile Module", icon: FileSignature, iconColor: "text-blue-500" },
      { href: "/agency/zions-caregivers/portal", label: "Employee Portal", icon: ClipboardCheck, iconColor: "text-blue-600" },
    ],
  },
  // ── SUSTAIN ────────────────────────────────────────
  {
    label: "Operations",
    icon: FolderOpen,
    iconColor: "text-cyan-400",
    phase: "Sustain",
    items: [
      // 1. Forms — daily electronic forms (most-used)
      { href: "/operations/forms", label: "1.1 Forms Hub", icon: FileText, iconColor: "text-blue-400", group: "Forms" },
      { href: "/ehr", label: "1.2 HPC Daily Log / ISP", icon: ClipboardList, iconColor: "text-blue-500", group: "Forms" },
      { href: "/evv", label: "1.3 EVV Visit Verification", icon: ClipboardCheck, iconColor: "text-emerald-500", group: "Forms" },
      { href: "/staff-onboarding", label: "1.4 Staff Onboarding", icon: UserPlus, iconColor: "text-violet-500", group: "Forms" },
      { href: "/certifications", label: "1.5 Certifications", icon: Award, iconColor: "text-yellow-600", group: "Forms" },
      
      

      // 2. Compliance — regulatory foundation
      { href: "/compliance", label: "2.1 Compliance", icon: AlertCircle, iconColor: "text-rose-400", tier: "growth", group: "Compliance" },
      { href: "/dodd-compliance-training", label: "2.2 DODD Training", icon: GraduationCap, iconColor: "text-blue-400", group: "Compliance" },
      { href: "/digital-labor", label: "2.3 Audit Specialist", icon: Bot, iconColor: "text-violet-500", tier: "professional", group: "Compliance" },
      { href: "/site-prep", label: "2.4 Site Prep", icon: ClipboardCheck, iconColor: "text-amber-400", tier: "professional", group: "Compliance" },
      { href: "/mock-audit", label: "2.5 Mock Audit & Snapshot", icon: Gauge, iconColor: "text-emerald-500", group: "Compliance" },
      { href: "/reporting-calendar", label: "2.6 Reporting Calendar", icon: Calendar, iconColor: "text-emerald-400", group: "Compliance" },
      { href: "/mui-reporting", label: "2.7 MUI / UI Reporting", icon: AlertTriangle, iconColor: "text-orange-500", group: "Compliance" },
      { href: "/incident-reporting", label: "2.8 MUI / Incident Report", icon: AlertTriangle, iconColor: "text-orange-400", group: "Compliance" },
      { href: "/poc-helper", label: "2.9 Plan of Correction", icon: FileCheck, iconColor: "text-red-500", group: "Compliance" },
      { href: "/evidence", label: "2.10 Evidence Library", icon: ShieldCheck, iconColor: "text-violet-500", group: "Compliance" },
      { href: "/dodd-changes", label: "2.11 DODD Rule Changes", icon: AlertCircle, iconColor: "text-rose-500", group: "Compliance" },

      // 3. Finance
      { href: "/billing", label: "3.1 Finance", icon: DollarSign, iconColor: "text-emerald-400", tier: "growth", group: "Finance" },
      // Hidden — Payroll Processing not yet wired to real payroll providers (Phase 1 audit)
      // { href: "/payroll-processing", label: "3.2 Payroll Processing", icon: Wallet, iconColor: "text-green-400", tier: "professional", group: "Finance" },
      { href: "/expenses", label: "3.3 Expense Tracker", icon: Receipt, iconColor: "text-teal-400", tier: "growth", group: "Finance" },
      { href: "/native-integrations", label: "3.4 Integrations", icon: Plug, iconColor: "text-cyan-400", tier: "professional", group: "Finance" },
      { href: "/nursing-billing", label: "3.5 NP / Nursing Billing", icon: Stethoscope, iconColor: "text-sky-500", group: "Finance" },
      { href: "/mco-credentialing", label: "3.6 MCO Credentialing Tracker", icon: ShieldCheck, iconColor: "text-indigo-500", group: "Finance" },
      { href: "/settings/trust-center", label: "3.7 Trust Center", icon: Globe, iconColor: "text-violet-600", group: "Finance" },
      { href: "/admin/seo", label: "3.8 SEO & AI Visibility", icon: Search, iconColor: "text-violet-500", group: "Finance" },

      // 4. Growth — strategy first, then execution
      { href: "/workspace", label: "4.1 Workspace", icon: FolderOpen, iconColor: "text-cyan-400", tier: "growth", group: "Growth" },
      { href: "/leadership", label: "4.2 Leadership", icon: Compass, iconColor: "text-indigo-400", group: "Growth" },
      { href: "/sustaining-agency", label: "4.3 Growth Playbook", icon: BarChart3, iconColor: "text-teal-400", group: "Growth" },
      { href: "/client-acquisition", label: "4.4 Client Acquisition", icon: UserSearch, iconColor: "text-lime-500", tier: "growth", group: "Growth" },
      { href: "/outreach", label: "4.5 Outreach Pipeline", icon: Mail, iconColor: "text-blue-400", tier: "growth", group: "Growth" },
      { href: "/referral-management", label: "4.6 Referral CRM", icon: UserPlus, iconColor: "text-pink-400", tier: "growth", group: "Growth" },

      // 5. Enterprise — overview first, then scaling tools
      { href: "/executive-dashboard", label: "5.1 Executive Dashboard", icon: Gauge, iconColor: "text-amber-400", tier: "professional", group: "Enterprise" },
      
      // Hidden — Multi-Location CRUD not yet wired (Phase 1 audit)
      // { href: "/multi-location", label: "5.3 Multi-Location", icon: MapPin, iconColor: "text-orange-400", tier: "professional", group: "Enterprise" },
      { href: "/report-builder", label: "5.4 Report Builder", icon: FileBarChart, iconColor: "text-sky-400", tier: "professional", group: "Enterprise" },
      { href: "/route-optimization", label: "5.5 Route Optimization", icon: Navigation, iconColor: "text-green-400", tier: "professional", group: "Enterprise" },
      { href: "/offline-management", label: "5.6 Offline Mode", icon: WifiOff, iconColor: "text-slate-400", group: "Enterprise" },

      // 6. Expansion — multi-state & advanced
      { href: "/multi-state", label: "6.1 Multi-State Hub", icon: Globe, iconColor: "text-violet-400", tier: "agency", group: "Expansion" },
      // Hidden — OASIS Clinical has no persistence yet (Phase 1 audit)
      // { href: "/oasis-clinical", label: "6.2 OASIS Clinical", icon: Activity, iconColor: "text-rose-400", tier: "agency", group: "Expansion" },
      { href: "/security-compliance", label: "6.3 SOC 2 Readiness", icon: Shield, iconColor: "text-emerald-400", tier: "agency", group: "Expansion" },
      { href: "/native-mobile", label: "6.4 Mobile App", icon: Smartphone, iconColor: "text-sky-400", tier: "agency", group: "Expansion" },
      { href: "/marketplace", label: "6.5 Marketplace & API", icon: Store, iconColor: "text-violet-400", tier: "agency", group: "Expansion" },
      { href: "/family-portal", label: "6.6 Family Portal", icon: Heart, iconColor: "text-rose-400", group: "Expansion" },
      { href: "/customers", label: "6.7 Customer Stories", icon: Quote, iconColor: "text-amber-500", group: "Expansion" },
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
      // 1. Hire — sourcing → onboarding
      { href: "/hr-lifecycle", label: "1.1 Hiring Lifecycle", icon: ClipboardList, iconColor: "text-sky-400", tier: "professional", group: "Hire" },
      { href: "/staffing-tools/applicant-sourcing", label: "1.2 Applicant Sourcing", icon: UserSearch, iconColor: "text-fuchsia-400", tier: "professional", group: "Hire" },
      { href: "/onboarding-workflows", label: "1.3 Onboarding Workflows", icon: ClipboardPlus, iconColor: "text-lime-400", tier: "professional", group: "Hire" },
      { href: "/e-signatures", label: "1.4 E-Signatures", icon: FileSignature, iconColor: "text-violet-400", tier: "professional", group: "Hire" },
      { href: "/mvr-tracker", label: "1.5 MVR / Driver Abstract", icon: Car, iconColor: "text-sky-500", group: "Hire" },
      { href: "/nursing-billing", label: "1.6 NP / Nursing Billing", icon: Stethoscope, iconColor: "text-sky-500", group: "Hire" },
      { href: "/mco-credentialing", label: "1.7 MCO Credentialing Tracker", icon: ShieldCheck, iconColor: "text-indigo-500", group: "Hire" },

      // 2. Manage — day-to-day people ops
      { href: "/hr-hub", label: "2.1 HR Hub", icon: Users, iconColor: "text-purple-400", tier: "professional", group: "Manage" },
      { href: "/employee-records", label: "2.2 Employee Records", icon: Users, iconColor: "text-blue-400", tier: "growth", group: "Manage" },
      { href: "/employee-portal", label: "2.3 Employee Portal", icon: UserCheck, iconColor: "text-sky-400", tier: "growth", group: "Manage" },
      { href: "/org-chart", label: "2.4 Org Chart", icon: Users, iconColor: "text-indigo-400", tier: "growth", group: "Manage" },
      { href: "/scheduling", label: "2.5 Scheduling", icon: Calendar, iconColor: "text-cyan-400", group: "Manage" },
      { href: "/match", label: "2.6 AI Caregiver Matcher", icon: Sparkles, iconColor: "text-fuchsia-400", group: "Manage" },

      // 3. Compensate & Develop
      { href: "/pto-management", label: "3.1 PTO & Leave", icon: Calendar, iconColor: "text-sky-400", tier: "growth", group: "Compensate & Develop" },
      { href: "/benefits-admin", label: "3.2 Benefits Admin", icon: HeartPulse, iconColor: "text-rose-400", tier: "professional", group: "Compensate & Develop" },
      { href: "/performance-reviews", label: "3.3 Performance Reviews", icon: Award, iconColor: "text-amber-400", tier: "professional", group: "Compensate & Develop" },
      { href: "https://www.focusoshr.com", label: "3.4 FocusOSHR™", icon: Briefcase, iconColor: "text-orange-400", tier: "professional", group: "Compensate & Develop" },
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
  // ── COMPLIANCE & LEGAL ─────────────────────────────
  {
    label: "Compliance & Legal",
    icon: Shield,
    iconColor: "text-emerald-500",
    items: [
      { href: "/compliance-legal", label: "Overview", icon: FileText, iconColor: "text-emerald-500" },
      { href: "/trust", label: "Trust & Security", icon: Shield, iconColor: "text-emerald-500" },
    ],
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
      // Overview (Command Center is the unified admin dashboard)
      { href: "/admin", label: "Command Center", icon: Gauge, iconColor: "text-sky-400", group: "Overview" },
      // Leads now live inside Consultant Hub → CRM → Leads tab
      // Analytics hub (Funnel + A/B Tests are tabs inside)
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3, iconColor: "text-violet-400", group: "Analytics" },
      // Email (consolidated — Advanced Analytics is now a tab inside Email Marketing)
      { href: "/email-marketing", label: "Email Campaigns", icon: Mail, iconColor: "text-rose-400", group: "Email" },
      // Sales & Delivery
      { href: "/consultant-dashboard", label: "Consultant Hub", icon: FileText, iconColor: "text-emerald-400", group: "Sales & Delivery" },
      { href: "/coaching-manager", label: "Coaching Manager", icon: GraduationCap, iconColor: "text-amber-400", group: "Sales & Delivery" },
      // Platform & Access
      { href: "/admin/role-config", label: "Role Config", icon: Shield, iconColor: "text-red-400", group: "Platform & Access" },
      { href: "/admin/role-audit-log", label: "Role Audit Log", icon: History, iconColor: "text-amber-400", group: "Platform & Access" },
      { href: "/api-docs", label: "API Docs", icon: Code, iconColor: "text-violet-400", group: "Platform & Access" },
      { href: "/app-store-readiness", label: "App Store", icon: AppWindow, iconColor: "text-blue-400", group: "Platform & Access" },
      { href: "/directory", label: "Site Directory", icon: Compass, iconColor: "text-teal-400", group: "Platform & Access" },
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
