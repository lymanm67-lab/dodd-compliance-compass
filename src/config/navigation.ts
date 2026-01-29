import {
  LayoutDashboard,
  Target,
  GraduationCap,
  BarChart3,
  FolderOpen,
  ClipboardCheck,
  Camera,
  Lightbulb,
  AlertCircle,
  PlayCircle,
  BookOpen,
  UserPlus,
  Brain,
  Award,
  FileText,
  Users,
  FileCheck,
  Heart,
  Calendar,
  Rocket,
  Building2,
  Bell,
  Home,
  AlertTriangle,
  Flower2,
  Compass,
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

export const navCategories: NavCategory[] = [
  {
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    label: "Dashboard",
    href: "/command-center",
    icon: Compass,
  },
  {
    label: "Prepare",
    icon: Target,
    items: [
      { href: "/snapshot", label: "Snapshot", icon: Camera },
      { href: "/game-plan", label: "Game Plan", icon: Calendar, tier: "growth" },
      { href: "/site-prep", label: "Site Prep", icon: ClipboardCheck, tier: "professional" },
      { href: "/evaluate", label: "Evaluator", icon: Lightbulb, tier: "growth" },
      { href: "/poc-helper", label: "POC Helper", icon: AlertCircle, tier: "agency" },
    ],
  },
  {
    label: "Learn",
    icon: GraduationCap,
    items: [
      { href: "/training-courses", label: "Courses", icon: GraduationCap },
      { href: "/training-matrix", label: "Matrix", icon: FileCheck },
      { href: "/videos", label: "Videos", icon: PlayCircle, tier: "growth" },
      { href: "/waiver-comparison", label: "Waivers", icon: FileText },
      { href: "/billable-services", label: "Billables", icon: FileCheck },
      { href: "/lifecourse", label: "LifeCourse", icon: Flower2 },
      { href: "/resources", label: "Counties", icon: BookOpen },
    ],
  },
  {
    label: "Track",
    icon: BarChart3,
    items: [
      { href: "/achievements", label: "Achievements", icon: Award },
      { href: "/certifications", label: "Certs", icon: Award, tier: "professional" },
      { href: "/calendar", label: "Calendar", icon: Calendar, tier: "growth" },
      { href: "/dodd-changes", label: "Updates", icon: Bell },
      { href: "/dodd-forms", label: "Forms", icon: FileCheck },
      { href: "/mui-reporting", label: "MUI", icon: AlertTriangle },
      { href: "/analytics", label: "Analytics", icon: BarChart3, tier: "professional" },
    ],
  },
  {
    label: "Manage",
    icon: FolderOpen,
    items: [
      { href: "/documents", label: "Documents", icon: FolderOpen, tier: "agency" },
      { href: "/teams", label: "Teams", icon: Users, tier: "professional" },
      { href: "/onboarding", label: "Onboarding", icon: UserPlus },
      { href: "/decisions", label: "Decisions", icon: Lightbulb, tier: "agency" },
      { href: "/logs", label: "Logs", icon: FileText, tier: "professional" },
    ],
  },
  {
    label: "New Agency",
    icon: Building2,
    items: [
      { href: "/start-agency", label: "Startup", icon: Rocket },
      { href: "/provider-types", label: "Providers", icon: Building2 },
      { href: "/mindset", label: "Mindset", icon: Brain },
      { href: "/leader-clarity", label: "Self-Care", icon: Heart },
    ],
  },
  {
    label: "Help",
    icon: BookOpen,
    items: [
      { href: "/user-guide", label: "User Guide", icon: FileText },
      { href: "/demo-training", label: "App Training", icon: PlayCircle },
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
