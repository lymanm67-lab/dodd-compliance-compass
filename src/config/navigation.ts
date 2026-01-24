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

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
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
      { href: "/snapshot", label: "1. Compliance Snapshot", icon: Camera },
      { href: "/site-prep", label: "2. Site Prep Checklist", icon: ClipboardCheck },
      { href: "/game-plan", label: "3. 30-Day Game Plan", icon: Calendar },
      { href: "/poc-helper", label: "POC Helper", icon: AlertCircle },
      { href: "/evaluate", label: "Idea Evaluator", icon: Lightbulb },
      { href: "/saved-ideas", label: "Saved Ideas", icon: Lightbulb },
    ],
  },
  {
    // Learning flow: Guide → Onboard → Train → Develop
    label: "Learn",
    icon: GraduationCap,
    items: [
      { href: "/user-guide", label: "User Guide", icon: FileText },
      { href: "/demo-training", label: "App Demo/Training", icon: Download },
      { href: "/onboarding", label: "Staff Onboarding", icon: UserPlus },
      { href: "/training", label: "Training Matrix", icon: GraduationCap },
      { href: "/videos", label: "Video Library", icon: PlayCircle },
      { href: "/billable-services", label: "Billable Services Guide", icon: FileCheck },
      { href: "/waiver-comparison", label: "Waiver Comparison", icon: FileText },
      { href: "/lifecourse", label: "LifeCourse Framework", icon: Flower2 },
      { href: "/resources", label: "Resources", icon: BookOpen },
      { href: "/mindset", label: "Mindset Framework", icon: Brain },
      { href: "/leader-clarity", label: "Leader Self-Care", icon: Heart },
    ],
  },
  {
    // Tracking flow: Schedule → Certify → Analyze → Log
    label: "Track",
    icon: BarChart3,
    items: [
      { href: "/dodd-changes", label: "DODD Changes", icon: Bell },
      { href: "/mui-reporting", label: "MUI Reporting Guide", icon: AlertTriangle },
      { href: "/calendar", label: "Compliance Calendar", icon: FileCheck },
      { href: "/certifications", label: "Certifications", icon: Award },
      { href: "/analytics", label: "Progress Analytics", icon: BarChart3 },
      { href: "/logs", label: "Activity Logs", icon: FileText },
    ],
  },
  {
    // Management flow: Documents → Team → Reports → Decisions
    label: "Manage",
    icon: FolderOpen,
    items: [
      { href: "/documents", label: "Document Vault", icon: FolderOpen },
      { href: "/teams", label: "Teams", icon: Users },
      { href: "/report", label: "Compliance Report", icon: FileCheck },
      { href: "/decisions", label: "Decision Log", icon: Lightbulb },
    ],
  },
  {
    // New category for starting an agency
    label: "Start Agency",
    icon: Building2,
    items: [
      { href: "/start-agency", label: "Agency Startup Guide", icon: Rocket },
    ],
  },
];
