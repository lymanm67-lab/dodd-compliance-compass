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

// Flow: Command Center → Get Started → Learn & Grow → Operations → Succession → Settings
// Lifecycle: START → LEARN → SUSTAIN → EXIT
export const navCategories: NavCategory[] = [
  // ── START ──────────────────────────────────────────
  {
    label: "Command Center",
    href: "/command-center",
    icon: Compass,
    iconColor: "text-sky-400",
    phase: "Start",
  },
  {
    label: "Get Started",
    icon: Rocket,
    iconColor: "text-emerald-400",
    items: [
      { href: "/welcome", label: "Agency Setup Wizard", icon: Rocket, iconColor: "text-pink-400" },
      { href: "/snapshot", label: "FocusOS™ Snapshot", icon: Camera, iconColor: "text-emerald-400" },
    ],
  },
  // ── LEARN ──────────────────────────────────────────
  {
    label: "Learn & Grow",
    icon: GraduationCap,
    iconColor: "text-violet-400",
    phase: "Learn",
    items: [
      { href: "/demo-training", label: "Onboarding", icon: PlayCircle, iconColor: "text-green-400" },
      { href: "/training-courses", label: "Training Courses", icon: GraduationCap, iconColor: "text-violet-400" },
      { href: "/paperwork-playbook", label: "Paperwork Playbook", icon: ClipboardList, iconColor: "text-amber-500" },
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
      { href: "/compliance", label: "Compliance", icon: AlertCircle, iconColor: "text-rose-400", tier: "growth", group: "Compliance" },
      { href: "/digital-labor", label: "Audit Specialist", icon: Bot, iconColor: "text-violet-500", tier: "professional", group: "Compliance" },
      { href: "/site-prep", label: "Site Prep", icon: ClipboardCheck, iconColor: "text-amber-400", tier: "professional", group: "Compliance" },

      // Finance & People
      { href: "/billing", label: "Finance", icon: DollarSign, iconColor: "text-emerald-400", tier: "growth", group: "Business" },
      { href: "/hr-hub", label: "HR Hub", icon: Users, iconColor: "text-purple-400", tier: "professional", group: "Business" },
      { href: "https://www.focusoshr.com", label: "FocusOSHR™", icon: Briefcase, iconColor: "text-orange-400", tier: "professional", group: "Business" },

      // Daily Tools
      { href: "/workspace", label: "Workspace", icon: FolderOpen, iconColor: "text-cyan-400", tier: "growth", group: "Tools" },

      // Growth — client pipeline & revenue
      { href: "/client-acquisition", label: "Client Acquisition", icon: UserSearch, iconColor: "text-lime-500", tier: "growth", group: "Growth" },
      { href: "/outreach", label: "Outreach Pipeline", icon: Mail, iconColor: "text-blue-400", tier: "growth", group: "Growth" },
      { href: "/referral-management", label: "Referral CRM", icon: UserPlus, iconColor: "text-pink-400", tier: "growth", group: "Growth" },
      { href: "/sustaining-agency", label: "Growth Playbook", icon: BarChart3, iconColor: "text-teal-400", group: "Growth" },
      { href: "/leadership", label: "Leadership", icon: Compass, iconColor: "text-indigo-400", group: "Growth" },

      // Enterprise — scaling tools
      { href: "/scheduling", label: "Scheduling", icon: Calendar, iconColor: "text-cyan-400", tier: "professional", group: "Enterprise" },
      { href: "/multi-location", label: "Multi-Location", icon: MapPin, iconColor: "text-orange-400", tier: "professional", group: "Enterprise" },
      { href: "/executive-dashboard", label: "Executive Dashboard", icon: Gauge, iconColor: "text-amber-400", tier: "professional", group: "Enterprise" },
      { href: "/report-builder", label: "Report Builder", icon: FileBarChart, iconColor: "text-sky-400", tier: "professional", group: "Enterprise" },
      { href: "/route-optimization", label: "Route Optimization", icon: Navigation, iconColor: "text-green-400", tier: "professional", group: "Enterprise" },
      { href: "/offline-management", label: "Offline Mode", icon: WifiOff, iconColor: "text-slate-400", group: "Enterprise" },

      // Expansion — multi-state & advanced
      { href: "/multi-state", label: "Multi-State Hub", icon: Globe, iconColor: "text-violet-400", tier: "agency", group: "Expansion" },
      { href: "/oasis-clinical", label: "OASIS Clinical", icon: Activity, iconColor: "text-rose-400", tier: "agency", group: "Expansion" },
      { href: "/security-compliance", label: "SOC 2 Readiness", icon: Shield, iconColor: "text-emerald-400", tier: "agency", group: "Expansion" },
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
      { href: "/user-guide", label: "Help", icon: BookOpen, iconColor: "text-gray-400" },
      { href: "/notifications", label: "Notifications", icon: Bell, iconColor: "text-yellow-400" },
      { href: "/install", label: "Install App", icon: Download, iconColor: "text-green-400" },
      { href: "/api-docs", label: "API Docs", icon: Code, iconColor: "text-violet-400" },
      { href: "/app-store-readiness", label: "App Store", icon: AppWindow, iconColor: "text-blue-400" },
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
