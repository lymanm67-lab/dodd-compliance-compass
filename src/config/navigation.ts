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
    label: "Home",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Prepare",
    icon: Target,
    items: [
      { href: "/snapshot", label: "Compliance Snapshot", icon: Camera },
      { href: "/site-prep", label: "Site Prep Checklist", icon: ClipboardCheck },
      { href: "/game-plan", label: "30-Day Game Plan", icon: Calendar },
      { href: "/evaluate", label: "Idea Evaluator", icon: Lightbulb },
      { href: "/saved-ideas", label: "Saved Ideas", icon: Lightbulb },
      { href: "/poc-helper", label: "POC Helper", icon: AlertCircle },
      { href: "/about", label: "About the App", icon: BookOpen },
    ],
  },
  {
    label: "Learn",
    icon: GraduationCap,
    items: [
      { href: "/training", label: "Training Matrix", icon: GraduationCap },
      { href: "/videos", label: "Video Library", icon: PlayCircle },
      { href: "/resources", label: "Resources", icon: BookOpen },
      { href: "/user-guide", label: "User Guide", icon: FileText },
      { href: "/onboarding", label: "Staff Onboarding", icon: UserPlus },
      { href: "/mindset", label: "Mindset Framework", icon: Brain },
      { href: "/leader-clarity", label: "Leader Self-Care", icon: Heart },
    ],
  },
  {
    label: "Track",
    icon: BarChart3,
    items: [
      { href: "/certifications", label: "Certifications", icon: Award },
      { href: "/calendar", label: "Compliance Calendar", icon: FileCheck },
      { href: "/analytics", label: "Progress Analytics", icon: BarChart3 },
      { href: "/logs", label: "Activity Logs", icon: FileText },
    ],
  },
  {
    label: "Manage",
    icon: FolderOpen,
    items: [
      { href: "/documents", label: "Document Vault", icon: FolderOpen },
      { href: "/teams", label: "Teams", icon: Users },
      { href: "/report", label: "Compliance Report", icon: FileCheck },
      { href: "/decisions", label: "Decision Log", icon: Lightbulb },
      { href: "/demo-training", label: "App Demo/Training", icon: Download },
    ],
  },
  {
    label: "Get Started",
    href: "/snapshot",
    icon: Rocket,
  },
];
