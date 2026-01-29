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
  Download,
  Heart,
  Calendar,
  Rocket,
  Building2,
  Bell,
  Home,
  AlertTriangle,
  Flower2,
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
    // Home/Landing page - first for easy navigation
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    // Entry point - Get Started for new users
    label: "Get Started",
    href: "/snapshot",
    icon: Rocket,
  },
  {
    // Prepare section: Alphabetically organized (after numbered items)
    label: "Prepare",
    icon: Target,
    items: [
      { href: "/snapshot", label: "1. Snapshot", icon: Camera }, // Free (2/year)
      { href: "/site-prep", label: "2. Site Prep", icon: ClipboardCheck, tier: "professional" },
      { href: "/game-plan", label: "3. Game Plan", icon: Calendar, tier: "growth" },
      { href: "/evaluate", label: "Idea Evaluator", icon: Lightbulb, tier: "growth" },
      { href: "/poc-helper", label: "POC Helper", icon: AlertCircle, tier: "agency" },
      { href: "/saved-ideas", label: "Saved Ideas", icon: Lightbulb, tier: "growth" },
    ],
  },
  {
    // Learning flow: Alphabetically organized
    label: "Learn",
    icon: GraduationCap,
    items: [
      { href: "/demo-training", label: "App Training", icon: Download }, // Free
      { href: "/billable-services", label: "Billable Services", icon: FileCheck }, // Free
      { href: "/resources", label: "County Boards", icon: BookOpen }, // Free - High SEO value
      { href: "/leader-clarity", label: "Leader Self-Care", icon: Heart }, // Free
      { href: "/lifecourse", label: "LifeCourse", icon: Flower2 }, // Free
      { href: "/mindset", label: "Mindset", icon: Brain }, // Free
      { href: "/onboarding", label: "Staff Onboarding", icon: UserPlus }, // Free
      { href: "/training-courses", label: "Training Courses", icon: GraduationCap }, // Free
      { href: "/training-matrix", label: "Training Matrix", icon: GraduationCap }, // Free
      { href: "/user-guide", label: "User Guide", icon: FileText }, // Free
      { href: "/videos", label: "Video Library", icon: PlayCircle, tier: "growth" }, // Hybrid: 3 free, full library Growth+
      { href: "/waiver-comparison", label: "Waiver Compare", icon: FileText }, // Free
    ],
  },
  {
    // Track section: Alphabetically organized
    label: "Track",
    icon: BarChart3,
    items: [
      { href: "/achievements", label: "Achievements", icon: Award }, // Free
      { href: "/logs", label: "Activity Logs", icon: FileText, tier: "professional" },
      { href: "/certifications", label: "Certifications", icon: Award, tier: "professional" },
      { href: "/calendar", label: "Calendar", icon: FileCheck, tier: "growth" },
      { href: "/dodd-changes", label: "DODD Changes", icon: Bell }, // Free (basic)
      { href: "/dodd-forms", label: "DODD Forms", icon: FileCheck }, // Free
      { href: "/mui-reporting", label: "MUI Reporting", icon: AlertTriangle }, // Free
      { href: "/analytics", label: "Analytics", icon: BarChart3, tier: "professional" },
    ],
  },
  {
    // Manage section: Alphabetically organized
    label: "Manage",
    icon: FolderOpen,
    items: [
      { href: "/report", label: "Report", icon: FileCheck, tier: "professional" },
      { href: "/decisions", label: "Decision Log", icon: Lightbulb, tier: "agency" },
      { href: "/documents", label: "Documents", icon: FolderOpen, tier: "agency" },
      { href: "/teams", label: "Teams", icon: Users, tier: "professional" },
    ],
  },
  {
    // Start Agency section: Alphabetically organized
    label: "Start Agency",
    icon: Building2,
    items: [
      { href: "/start-agency", label: "Startup Guide", icon: Rocket }, // Free
      { href: "/provider-types", label: "Provider Types", icon: Building2 }, // Free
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
