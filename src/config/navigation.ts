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
    // Step 1-3: Assessment → Preparation → Execution
    label: "Prepare",
    icon: Target,
    items: [
      { href: "/snapshot", label: "1. Compliance Snapshot", icon: Camera }, // Free (2/year)
      { href: "/site-prep", label: "2. Site Prep Checklist", icon: ClipboardCheck, tier: "professional" },
      { href: "/game-plan", label: "3. 90-Day Game Plan", icon: Calendar, tier: "growth" },
      { href: "/poc-helper", label: "POC Helper", icon: AlertCircle, tier: "agency" },
      { href: "/evaluate", label: "Idea Evaluator", icon: Lightbulb, tier: "growth" },
      { href: "/saved-ideas", label: "Saved Ideas", icon: Lightbulb, tier: "growth" },
    ],
  },
  {
    // Learning flow: Guide → Onboard → Train → Develop
    label: "Learn",
    icon: GraduationCap,
    items: [
      { href: "/user-guide", label: "User Guide", icon: FileText }, // Free
      { href: "/demo-training", label: "App Demo/Training", icon: Download }, // Free
      { href: "/onboarding", label: "Staff Onboarding", icon: UserPlus }, // Free
      { href: "/training-matrix", label: "Training Matrix", icon: GraduationCap }, // Free
      { href: "/videos", label: "Video Library", icon: PlayCircle, tier: "growth" }, // Hybrid: 3 free, full library Growth+
      { href: "/billable-services", label: "Billable Services Guide", icon: FileCheck }, // Free
      { href: "/waiver-comparison", label: "Waiver Comparison", icon: FileText }, // Free
      { href: "/lifecourse", label: "LifeCourse Framework", icon: Flower2 }, // Free
      { href: "/resources", label: "County Boards Directory", icon: BookOpen }, // Free - High SEO value
      { href: "/mindset", label: "Mindset Framework", icon: Brain }, // Free
      { href: "/leader-clarity", label: "Leader Self-Care", icon: Heart }, // Free
    ],
  },
  {
    // Tracking flow: Schedule → Certify → Analyze → Log
    label: "Track",
    icon: BarChart3,
    items: [
      { href: "/dodd-forms", label: "DODD Forms & Checklists", icon: FileCheck }, // Free
      { href: "/dodd-changes", label: "DODD Changes", icon: Bell }, // Free (basic)
      { href: "/mui-reporting", label: "MUI Reporting Guide", icon: AlertTriangle }, // Free
      { href: "/calendar", label: "Compliance Calendar", icon: FileCheck, tier: "growth" },
      { href: "/certifications", label: "Certifications", icon: Award, tier: "professional" },
      { href: "/analytics", label: "Progress Analytics", icon: BarChart3, tier: "professional" },
      { href: "/logs", label: "Activity Logs", icon: FileText, tier: "professional" },
    ],
  },
  {
    // Management flow: Documents → Team → Reports → Decisions
    label: "Manage",
    icon: FolderOpen,
    items: [
      { href: "/documents", label: "Document Vault", icon: FolderOpen, tier: "agency" },
      { href: "/teams", label: "Teams", icon: Users, tier: "professional" },
      { href: "/report", label: "Compliance Report", icon: FileCheck, tier: "professional" },
      { href: "/decisions", label: "Decision Log", icon: Lightbulb, tier: "agency" },
    ],
  },
  {
    // New category for starting an agency
    label: "Start Agency",
    icon: Building2,
    items: [
      { href: "/start-agency", label: "Agency Startup Guide", icon: Rocket }, // Free
      { href: "/provider-types", label: "Provider Types & Funding", icon: Building2 }, // Free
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
