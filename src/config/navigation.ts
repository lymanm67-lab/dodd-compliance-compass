import {
  LayoutDashboard,
  Eye,
  Target,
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
  Layers,
  Vote,
  Download,
  Gift,
  Mail,
  Bot,
  Video,
  type LucideIcon,
} from "lucide-react";

export type FeatureTier = "free" | "growth" | "professional" | "agency";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  iconColor?: string;
  tier?: FeatureTier; // undefined means free
  group?: string; // visual sub-header grouping within a category
}

export interface NavCategory {
  label: string;
  icon: LucideIcon;
  iconColor?: string;
  href?: string;
  items?: NavItem[];
}

// User Journey Flow: Dashboard → Get Started → Learn → Starting → Prepare → Operations → Sustaining → Track → Succession → Help
export const navCategories: NavCategory[] = [
  // 1. Home Base
  {
    label: "Command Center",
    href: "/command-center",
    icon: Compass,
    iconColor: "text-sky-400",
  },
  // 2. Initial Setup & Onboarding
  {
    label: "Get Started",
    icon: Camera,
    iconColor: "text-emerald-400",
    items: [
      { href: "/welcome", label: "Agency Setup", icon: Rocket, iconColor: "text-pink-400" },
      { href: "/demo-training", label: "App Training", icon: PlayCircle, iconColor: "text-green-400" },
      { href: "/snapshot", label: "FocusOS Snapshot", icon: Camera, iconColor: "text-emerald-400" },
      { href: "/first-30-days", label: "Your First 30 Days", icon: Calendar, iconColor: "text-sky-400" },
      { href: "/staff-onboarding", label: "Staff Onboarding", icon: UserPlus, iconColor: "text-green-400" },
    ],
  },
  // 3. Education & Resources
  {
    label: "Learn",
    icon: GraduationCap,
    iconColor: "text-violet-400",
    items: [
      { href: "/training-courses", label: "Training Courses", icon: GraduationCap, iconColor: "text-violet-400" },
      { href: "/dd-services", label: "DD Services", icon: BookOpen, iconColor: "text-indigo-400" },
      { href: "/resources", label: "DODD Resources", icon: Building2, iconColor: "text-blue-400" },
      { href: "/mui-reporting", label: "MUI Guide", icon: AlertTriangle, iconColor: "text-amber-500" },
    ],
  },
  // 4. Starting Your Agency
  {
    label: "Starting",
    icon: Rocket,
    iconColor: "text-pink-400",
    items: [
      { href: "/start-agency", label: "Start Agency", icon: Rocket, iconColor: "text-pink-400" },
      { href: "/provider-types", label: "Provider Types", icon: Building2, iconColor: "text-blue-400" },
      { href: "/paperwork-playbook", label: "Paperwork Playbook", icon: ClipboardList, iconColor: "text-amber-500" },
      { href: "/leadership", label: "Leadership", icon: Compass, iconColor: "text-indigo-400" },
    ],
  },
  // 5. Preparation & Planning
  {
    label: "Prepare",
    icon: Target,
    iconColor: "text-orange-400",
    items: [
      { href: "/game-plan", label: "Game Plan", icon: Calendar, iconColor: "text-orange-400", tier: "growth" },
      { href: "/site-prep", label: "Site Prep", icon: ClipboardCheck, iconColor: "text-amber-400", tier: "professional" },
      { href: "/poc-helper", label: "POC Helper", icon: AlertCircle, iconColor: "text-red-400", tier: "agency" },
    ],
  },
  // 6. Day-to-Day Operations
  {
    label: "Operations",
    icon: FolderOpen,
    iconColor: "text-cyan-400",
    items: [
      // Audit Readiness Specialist
      { href: "/digital-labor", label: "Audit Readiness Specialist", icon: Bot, iconColor: "text-violet-500", tier: "professional" },
      // ── People ──
      { href: "/hr-hub", label: "HR Hub", icon: Users, iconColor: "text-purple-400", tier: "professional", group: "People" },
      { href: "/staffing-tools", label: "Staffing Tools", icon: Briefcase, iconColor: "text-indigo-400", tier: "growth", group: "People" },
      { href: "/certifications", label: "Certifications", icon: FileCheck, iconColor: "text-emerald-400", tier: "professional", group: "People" },
      // ── Service Delivery ──
      { href: "/evv", label: "EVV System", icon: Smartphone, iconColor: "text-green-400", tier: "growth", group: "Service Delivery" },
      { href: "/client-acquisition", label: "Client Acquisition", icon: UserSearch, iconColor: "text-lime-500", tier: "growth", group: "Service Delivery" },
      // ── Money ──
      { href: "/billing", label: "Billing", icon: DollarSign, iconColor: "text-emerald-400", tier: "professional", group: "Money" },
      { href: "/expenses", label: "Expense Tracker", icon: Receipt, iconColor: "text-amber-400", group: "Money" },
      { href: "/payroll-integrations", label: "Payroll Sync", icon: DollarSign, iconColor: "text-emerald-500", tier: "professional", group: "Money" },
      // ── Compliance ──
      { href: "/incident-reporting", label: "Incident Workflow", icon: AlertCircle, iconColor: "text-rose-400", tier: "growth", group: "Compliance" },
      { href: "/odh-licensure", label: "ODH Licensure", icon: Building2, iconColor: "text-green-500", tier: "growth", group: "Compliance" },
      { href: "/mco-credentialing", label: "MCO Credentialing", icon: Users, iconColor: "text-blue-500", tier: "growth", group: "Compliance" },
      { href: "/odjfs-compliance", label: "ODJFS Calendar", icon: Calendar, iconColor: "text-purple-500", tier: "growth", group: "Compliance" },
      { href: "/county-board-portal", label: "County Boards", icon: Building2, iconColor: "text-indigo-500", tier: "agency", group: "Compliance" },
      // ── General ──
      { href: "/ots-tracking", label: "OTS Tracking", icon: ClipboardList, iconColor: "text-teal-500", tier: "growth", group: "General" },
      { href: "/projects", label: "Projects", icon: FolderKanban, iconColor: "text-sky-500", tier: "growth", group: "General" },
      { href: "/video-worker", label: "Studio Agent", icon: Video, iconColor: "text-rose-500", tier: "professional", group: "General" },
    ],
  },
  // 6b. Consultant Dashboard (visible only for consultant provider type via nav mapping)
  {
    label: "Consultant Hub",
    href: "/consultant-dashboard",
    icon: Briefcase,
    iconColor: "text-cyan-400",
  },
  // 6c. Present & Demonstrate
  {
    label: "Present",
    icon: Presentation,
    iconColor: "text-pink-400",
    items: [
      { href: "#presentation-mode", label: "Presentation Mode", icon: Eye, iconColor: "text-violet-400" },
      { href: "#sales-deck", label: "Slide Deck", icon: Layers, iconColor: "text-amber-400" },
      { href: "/custom-slides", label: "Slide Library", icon: FileText, iconColor: "text-pink-400" },
      { href: "/live-polls", label: "Live Polls", icon: Vote, iconColor: "text-cyan-400" },
    ],
  },
  // 7. Sustaining & Growth
  {
    label: "Sustaining",
    href: "/sustaining-agency",
    icon: BarChart3,
    iconColor: "text-teal-400",
  },
  // 8. Progress Tracking
  {
    label: "Track",
    icon: BarChart3,
    iconColor: "text-amber-400",
    items: [
      // ── Workspace ──
      { href: "/calendar", label: "Calendar", icon: Calendar, iconColor: "text-cyan-400", tier: "growth", group: "Workspace" },
      { href: "/teams", label: "Teams", icon: Users, iconColor: "text-blue-400", tier: "agency", group: "Workspace" },
      { href: "/documents", label: "Documents", icon: FolderOpen, iconColor: "text-amber-400", tier: "agency", group: "Workspace" },
      { href: "/activity-log", label: "Activity Log", icon: FileText, iconColor: "text-slate-400", tier: "professional", group: "Workspace" },
      // ── Engagement ──
      { href: "/achievements", label: "Achievements", icon: Award, iconColor: "text-yellow-400", group: "Engagement" },
      { href: "/group-coaching", label: "Group Coaching", icon: GraduationCap, iconColor: "text-violet-400", tier: "professional", group: "Engagement" },
      { href: "/card-swap", label: "FocusOS Connect", icon: Users, iconColor: "text-pink-400", tier: "growth", group: "Engagement" },
      // ── Analytics ──
      { href: "/dsp-analytics?tab=survey", label: "DSP Survey", icon: Stethoscope, iconColor: "text-indigo-400", group: "Analytics" },
      // ── Marketing ──
      { href: "/email-marketing", label: "Email Marketing", icon: Mail, iconColor: "text-rose-400", tier: "growth", group: "Marketing" },
      { href: "/affiliate", label: "Affiliate Program", icon: Gift, iconColor: "text-emerald-400", group: "Marketing" },
    ],
  },
  // 9. Exit Planning
  {
    label: "Succession",
    href: "/succession-planning",
    icon: Heart,
    iconColor: "text-rose-400",
  },
  // 10. Support
  {
    label: "Help",
    icon: BookOpen,
    iconColor: "text-gray-400",
    items: [
      { href: "/user-guide", label: "User Guide", icon: FileText, iconColor: "text-gray-400" },
      { href: "/faq", label: "FAQ", icon: BookOpen, iconColor: "text-blue-400" },
      { href: "/install", label: "Install App", icon: Download, iconColor: "text-green-400" },
      { href: "/notifications", label: "Notifications", icon: Bell, iconColor: "text-yellow-400" },
      { href: "/roadmap", label: "Platform Roadmap", icon: Rocket, iconColor: "text-pink-400" },
      { href: "/changelog", label: "Changelog", icon: History, iconColor: "text-slate-400" },
    ],
  },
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
