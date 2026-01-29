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
    label: "Command Center",
    href: "/command-center",
    icon: Compass,
  },
  {
    // Prepare: Logical workflow order (assessment → planning → execution)
    label: "Prepare",
    icon: Target,
    items: [
      { href: "/snapshot", label: "Snapshot Assessment", icon: Camera },
      { href: "/game-plan", label: "90-Day Game Plan", icon: Calendar, tier: "growth" },
      { href: "/site-prep", label: "Site Prep Checklist", icon: ClipboardCheck, tier: "professional" },
      { href: "/evaluate", label: "Idea Evaluator", icon: Lightbulb, tier: "growth" },
      { href: "/poc-helper", label: "POC Helper", icon: AlertCircle, tier: "agency" },
    ],
  },
  {
    // Learn: Organized by learning journey
    label: "Learn",
    icon: GraduationCap,
    items: [
      { href: "/training-courses", label: "Training Courses", icon: GraduationCap },
      { href: "/training-matrix", label: "Training Matrix", icon: FileCheck },
      { href: "/videos", label: "Video Library", icon: PlayCircle, tier: "growth" },
      { href: "/waiver-comparison", label: "Waiver Comparison", icon: FileText },
      { href: "/billable-services", label: "Billable Services", icon: FileCheck },
      { href: "/lifecourse", label: "LifeCourse Framework", icon: Flower2 },
      { href: "/resources", label: "County Boards", icon: BookOpen },
    ],
  },
  {
    // Track: Monitoring & compliance
    label: "Track",
    icon: BarChart3,
    items: [
      { href: "/achievements", label: "Achievements", icon: Award },
      { href: "/certifications", label: "Certifications", icon: Award, tier: "professional" },
      { href: "/calendar", label: "Compliance Calendar", icon: Calendar, tier: "growth" },
      { href: "/dodd-changes", label: "DODD Updates", icon: Bell },
      { href: "/dodd-forms", label: "DODD Forms", icon: FileCheck },
      { href: "/mui-reporting", label: "MUI Reporting", icon: AlertTriangle },
      { href: "/analytics", label: "Analytics", icon: BarChart3, tier: "professional" },
    ],
  },
  {
    // Manage: Operations & team
    label: "Manage",
    icon: FolderOpen,
    items: [
      { href: "/documents", label: "Documents", icon: FolderOpen, tier: "agency" },
      { href: "/teams", label: "Team Management", icon: Users, tier: "professional" },
      { href: "/onboarding", label: "Staff Onboarding", icon: UserPlus },
      { href: "/decisions", label: "Decision Log", icon: Lightbulb, tier: "agency" },
      { href: "/logs", label: "Activity Logs", icon: FileText, tier: "professional" },
    ],
  },
  {
    // Start Agency: New provider journey
    label: "Start Agency",
    icon: Building2,
    items: [
      { href: "/start-agency", label: "Startup Guide", icon: Rocket },
      { href: "/provider-types", label: "Provider Types", icon: Building2 },
      { href: "/mindset", label: "Owner Mindset", icon: Brain },
      { href: "/leader-clarity", label: "Leader Self-Care", icon: Heart },
    ],
  },
  {
    // Help & Resources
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
