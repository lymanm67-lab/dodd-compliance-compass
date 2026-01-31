import {
  LayoutDashboard,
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
  type LucideIcon,
} from "lucide-react";

export type FeatureTier = "free" | "growth" | "professional" | "agency";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  tier?: FeatureTier; // undefined means free
}

export interface NavCategory {
  label: string;
  icon: LucideIcon;
  href?: string;
  items?: NavItem[];
}

// Streamlined navigation - aggressive consolidation for clarity
// Journey: Get Started → Learn → Prepare → Track → Manage
export const navCategories: NavCategory[] = [
  {
    label: "Dashboard",
    href: "/command-center",
    icon: Compass,
  },
  {
    label: "Get Started",
    href: "/snapshot",
    icon: Camera,
  },
  {
    label: "Prepare",
    icon: Target,
    items: [
      { href: "/game-plan", label: "Game Plan", icon: Calendar, tier: "growth" },
      { href: "/site-prep", label: "Site Prep", icon: ClipboardCheck, tier: "professional" },
      { href: "/poc-helper", label: "POC Helper", icon: AlertCircle, tier: "agency" },
    ],
  },
  {
    label: "Learn",
    icon: GraduationCap,
    items: [
      { href: "/training-courses", label: "Training", icon: GraduationCap },
      { href: "/dd-services", label: "DD Services", icon: BookOpen },
      { href: "/resources", label: "Compliance Resources", icon: Building2 },
    ],
  },
  {
    label: "Track",
    icon: BarChart3,
    items: [
      { href: "/achievements", label: "Achievements", icon: Award },
      { href: "/calendar", label: "Calendar", icon: Calendar, tier: "growth" },
      { href: "/dodd-resources", label: "DODD Resources", icon: Bell },
      { href: "/mui-reporting", label: "MUI Guide", icon: AlertTriangle },
      { href: "/incident-reporting", label: "Incident Workflow", icon: AlertCircle, tier: "growth" },
      { href: "/certifications", label: "Certifications", icon: FileCheck, tier: "professional" },
    ],
  },
  {
    label: "Manage",
    icon: FolderOpen,
    items: [
      { href: "/documents", label: "Documents", icon: FolderOpen, tier: "agency" },
      { href: "/teams", label: "Teams", icon: Users, tier: "professional" },
      { href: "/onboarding", label: "Onboarding", icon: UserPlus },
      { href: "/activity-log", label: "Activity Log", icon: FileText, tier: "professional" },
    ],
  },
  {
    label: "Agency Lifecycle",
    icon: Rocket,
    items: [
      { href: "/start-agency", label: "Starting", icon: Rocket },
      { href: "/sustaining-agency", label: "Sustaining", icon: BarChart3 },
      { href: "/hr-hub", label: "HR Hub", icon: Users, tier: "professional" },
      { href: "/succession-planning", label: "Succession", icon: Heart, tier: "professional" },
      { href: "/leadership", label: "Leadership", icon: Users },
    ],
  },
  {
    label: "Help",
    icon: BookOpen,
    items: [
      { href: "/user-guide", label: "User Guide", icon: FileText },
      { href: "/demo-training", label: "App Training", icon: PlayCircle },
      { href: "/notifications", label: "Notifications", icon: Bell },
      { href: "/changelog", label: "Changelog", icon: History },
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
