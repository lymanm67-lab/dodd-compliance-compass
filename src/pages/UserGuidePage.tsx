import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { FAQSchema } from "@/components/seo/StructuredData";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { navCategories, getTierLabel, type FeatureTier } from "@/config/navigation";
import { 
  FileText, 
  Download, 
  Printer, 
  Volume2,
  VolumeX,
  LayoutDashboard,
  Target,
  GraduationCap,
  BarChart3,
  FolderOpen,
  Rocket,
  BookOpen,
  Home,
  Camera,
  Compass,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  Map,
  Play,
  Sparkles,
  Presentation,
  ChevronRight,
  ChevronDown,
  Check,
  Square,
  Pause,
  CheckCircle2,
  Monitor,
  Eye,
  Layers,
  Settings
} from "lucide-react";
import { toast } from "sonner";
import { DemoQuickTour } from "@/components/DemoQuickTour";
import { useDemo } from "@/contexts/DemoContext";
import { cn } from "@/lib/utils";

// Import export utilities
import { downloadPresentation, openPresentation, type SlideContent } from "@/lib/pptxExportUtils";

// Animation variants
const contentVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { type: "spring" as const, stiffness: 100, damping: 15 }
  }
};

interface GuideItem {
  id: string;
  title: string;
  href: string;
  tier?: FeatureTier;
  description: string;
  ttsScript: string;
  videoNarration?: string;
  steps: string[];
  tips: string[];
  screenshot?: string;
  video?: string;
}

interface GuideCategory {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  ttsScript: string;
  items: GuideItem[];
}

// Import screenshots
import dashboardImg from "@/assets/guide/dashboard-color.png";
import snapshotImg from "@/assets/guide/snapshot-color.png";
import siteprepImg from "@/assets/guide/siteprep-color.png";
import trainingImg from "@/assets/guide/training-color.png";
import certificationImg from "@/assets/guide/certification-color.png";
import calendarImg from "@/assets/guide/calendar-color.png";

// Import videos
import homePageVideo from "@/assets/guide/home-page.mp4";
import ddServicesVideo from "@/assets/guide/dd-services.mp4";
import trainingVideo from "@/assets/guide/training.mp4";
import pocHelperVideo from "@/assets/guide/poc-helper.mp4";
import sitePrepVideo from "@/assets/guide/site-prep.mp4";
import doddResourcesVideo from "@/assets/guide/dodd-resources.mp4";
import muiGuideVideo from "@/assets/guide/mui-guide.mp4";
import startAgencyVideo from "@/assets/guide/start-agency.mp4";
import getStartedVideo from "@/assets/guide/get-started.mp4";
import gamePlanVideo from "@/assets/guide/game-plan.mp4";
import complianceResourcesVideo from "@/assets/guide/compliance-resources.mp4";
import trainingAchievementsVideo from "@/assets/guide/training-achievements.mp4";
import complianceCalendarVideo from "@/assets/guide/compliance-calendar.mp4";
import staffCertificationsVideo from "/videos/staff-certifications-guide.mp4";
import documentVaultVideo from "/videos/document-vault-guide.mp4";
import staffOnboardingVideo from "/videos/staff-onboarding-guide.mp4";
import complianceLogVideo from "/videos/compliance-log-guide.mp4";
import providerTypesFundingVideo from "/videos/provider-types-funding-guide.mp4";
import providerTypeQuizVideo from "/videos/provider-type-quiz-guide.mp4";
import startupCostCalculatorVideo from "/videos/startup-cost-calculator-guide.mp4";
import youthHousingProgramsVideo from "/videos/youth-housing-guide.mp4";
import leadershipGuideVideo from "/videos/leadership-guide.mp4";
import appTrainingGuideVideo from "/videos/app-training-guide.mp4";

// Full guide data matching sidebar navigation
const guideCategories: GuideCategory[] = [
  {
    id: "about-focusos",
    label: "About FocusOS",
    icon: <Sparkles className="h-5 w-5" />,
    description: "Learn about FocusOS™ — the Compliance Operating System built by Focused Driven Compliance, LLC for Ohio HCBS providers.",
    ttsScript: "Welcome to FocusOS, the Compliance Operating System. FocusOS stands for Focused Driven Compliance Operating System. Just like your computer's operating system manages everything behind the scenes, FocusOS orchestrates your compliance tasks, documentation, training, and audit readiness into one seamless workflow. Built specifically for Ohio HCBS providers, FocusOS transforms scattered compliance activities into a unified system you can trust.",
    items: [
      {
        id: "what-is-focusos",
        title: "What is FocusOS?",
        href: "/user-guide",
        description: "FocusOS™ stands for Focused Driven Compliance Operating System — your all-in-one platform for managing Ohio HCBS provider compliance.",
        ttsScript: "FocusOS is your Compliance Operating System. The name combines 'Focus' from Focused Driven Compliance with 'OS' for Operating System. Just as a computer's operating system runs everything seamlessly behind the scenes, FocusOS orchestrates all your compliance activities into one unified workflow. From audit prep to staff training to documentation management, FocusOS keeps everything running smoothly so you can focus on what matters most: serving your clients.",
        steps: [
          "FocusOS = Focused Driven Compliance + Operating System",
          "Built specifically for Ohio HCBS providers",
          "Transforms compliance from scattered tasks to unified workflow",
          "Includes proprietary frameworks: I CAN'T™, I WILL™, Bridge to Action™, SCALE Effect™, and SERVE™",
          "Designed to keep you audit-ready year-round, not just audit week"
        ],
        tips: [
          "Think of FocusOS as your compliance autopilot",
          "Use the SCALE methodology for structured assessments",
          "Leverage the I WILL™ framework to turn barriers into action plans"
        ]
      }
    ]
  },
  {
    id: "home",
    label: "Home",
    icon: <Home className="h-5 w-5" />,
    description: "Your starting point for the FocusOS Compliance Hub. Access the main landing page with quick links to all features.",
    ttsScript: "Welcome to the Home section. This is your starting point for navigating the FocusOS Compliance Hub. From here, you can access all the main features and get an overview of what the platform offers.",
    items: [
      {
        id: "dashboard",
        title: "Dashboard",
        href: "/command-center",
        description: "Your FocusOS Command Center for monitoring compliance status, viewing risk levels, and accessing quick actions.",
        ttsScript: "The Dashboard is your central command center. Here you can view your overall compliance risk level at a glance, check the review countdown timer, monitor site prep and training status, and access quick action buttons to navigate to specific tools. Check your dashboard daily to stay on top of important deadlines.",
        videoNarration: "Welcome to the FDC Compliance Hub home page. This is your central dashboard where everything begins. At the top, you'll see the navigation bar with all major sections. The main area displays your compliance status at a glance. You can quickly access the Compliance Snapshot to assess your facility, view your preparation checklists, and track training progress. Notice the quick action buttons that take you directly to the most important tools. The sidebar shows real-time updates and upcoming deadlines. Use this page as your daily starting point to stay on top of all compliance requirements.",
        screenshot: dashboardImg,
        video: homePageVideo,
        steps: [
          "View your overall compliance risk level indicator",
          "Check the Review Countdown timer for upcoming inspections",
          "Monitor Site Prep and Training progress cards",
          "Use Quick Actions to navigate to specific tools",
          "Review recent activity in the timeline"
        ],
        tips: [
          "Check the dashboard first thing every morning",
          "Click on status cards to drill into details",
          "Use the export button to save snapshots for records"
        ]
      },
      {
        id: "get-started",
        title: "Get Started",
        href: "/snapshot",
        description: "Take the FocusOS Snapshot assessment to evaluate your facility across 5 key domains using our SCALE methodology.",
        ttsScript: "The Get Started section helps you take your first FocusOS Snapshot. Complete a self-assessment across 5 domains: Structure, Compliance, Accountability, Leadership, and Excellence. Answer honestly for the most accurate results. You'll receive a personalized report with recommendations.",
        videoNarration: "Welcome to the Get Started page, your first step toward compliance success. This page guides you through taking the FocusOS Snapshot assessment. You'll evaluate your facility across five key domains using our SCALE methodology: Structure, Compliance, Accountability, Leadership, and Excellence. Watch as we walk through the assessment process. Answer each question honestly for the most accurate results. The progress bar shows how far you've come. Once complete, you'll receive a personalized compliance report with specific recommendations for improvement. This snapshot becomes your baseline for tracking progress over time.",
        screenshot: snapshotImg,
        video: getStartedVideo,
        steps: [
          "Click 'Start Free Snapshot' to begin",
          "Answer questions for each SCALE domain",
          "Track progress with the completion bar",
          "Navigate between sections using domain tabs",
          "Submit to receive your compliance report"
        ],
        tips: [
          "Answer honestly for accurate results",
          "Complete all 5 domains for the full picture",
          "Retake periodically to track improvement"
        ]
      }
    ]
  },
  {
    id: "prepare",
    label: "Prepare",
    icon: <Target className="h-5 w-5" />,
    description: "Tools and checklists to prepare your facility for inspections, reviews, and ongoing compliance.",
    ttsScript: "The Prepare section contains essential tools for getting your facility ready. Use the Game Plan to set 90-day goals, the Site Prep Checklist for inspection readiness, and the POC Helper for managing plans of correction.",
    items: [
      {
        id: "game-plan",
        title: "Game Plan",
        href: "/game-plan",
        tier: "growth",
        description: "Create and track 90-day compliance goals with actionable milestones and progress tracking.",
        ttsScript: "The 90-Day Game Plan helps you set strategic compliance goals. Create clear objectives, break them into milestones, and track your progress over each quarter. This keeps you focused on continuous improvement rather than reactive fixes.",
        videoNarration: "Welcome to the 90-Day Game Plan, your strategic tool for continuous compliance improvement. This page helps you set quarterly goals and track progress over time. Start by clicking Add New Goal to create an objective. Each goal can be broken into weekly milestones with specific action items. The visual progress bar shows how far you've come. Use the priority levels to focus on what matters most. The calendar view displays upcoming milestones and deadlines. Review your progress weekly and adjust as needed. At the end of each quarter, celebrate completions and set new objectives. This approach keeps you proactive rather than reactive in your compliance journey.",
        video: gamePlanVideo,
        steps: [
          "Set your 90-day compliance objectives",
          "Break goals into weekly milestones",
          "Track progress with visual indicators",
          "Adjust priorities as needed",
          "Review and celebrate completions"
        ],
        tips: [
          "Focus on 3-5 key objectives per quarter",
          "Update progress weekly for accuracy",
          "Link goals to specific compliance areas"
        ]
      },
      {
        id: "site-prep",
        title: "Site Prep",
        href: "/site-prep",
        tier: "professional",
        description: "A detailed checklist to ensure your facility is ready for regulatory inspections and reviews.",
        ttsScript: "The Site Prep Checklist ensures nothing falls through the cracks before an inspection. Work through each category: Prepare, Plan, Train, Certify, and Success. Click items to cycle through statuses. Start preparations at least two weeks before any scheduled review.",
        videoNarration: "This is the Site Prep Checklist, your comprehensive guide to inspection readiness. The page is organized into five categories: Prepare, Plan, Train, Certify, and Success. Each category contains specific action items. Watch as we click on an item, notice how the status cycles through Not Started, In Progress, and Done. The progress bar at the top shows your overall completion percentage. You can add notes to any item by clicking the notes icon. When you're ready, export the entire checklist as a PDF for your inspection binder. This tool ensures nothing falls through the cracks before a site visit.",
        screenshot: siteprepImg,
        video: sitePrepVideo,
        steps: [
          "Review each category section",
          "Click items to update status",
          "Cycle through: Not Started → In Progress → Done",
          "Track overall completion percentage",
          "Export as PDF for your inspection binder"
        ],
        tips: [
          "Start 2 weeks before scheduled reviews",
          "Assign items to specific staff members",
          "Add notes for item-specific details"
        ]
      },
      {
        id: "poc-helper",
        title: "POC Helper",
        href: "/poc-helper",
        tier: "agency",
        description: "Create and manage Plans of Correction for audit findings with templates and tracking.",
        ttsScript: "The POC Helper assists you in creating Plans of Correction after survey findings. Use templates for common citation types, track completion dates, and document corrective actions. This ensures you respond properly and prevent repeat findings.",
        videoNarration: "The Plan of Correction Helper guides you through creating effective responses to survey findings. Start by selecting the citation type from the dropdown menu. The system provides templates for common citation categories. Next, document your root cause analysis, explaining why the issue occurred. Then define specific corrective actions with realistic deadlines. Assign a responsible party for each action item. The progress tracker shows which items are complete and which need attention. This structured approach helps you create thorough POCs that address root causes and prevent repeat findings.",
        video: pocHelperVideo,
        steps: [
          "Select the citation type from templates",
          "Document the root cause analysis",
          "Define corrective actions with deadlines",
          "Assign responsible parties",
          "Track implementation progress"
        ],
        tips: [
          "Address root causes, not just symptoms",
          "Set realistic completion dates",
          "Keep evidence of implementation"
        ]
      }
    ]
  },
  {
    id: "learn",
    label: "Learn",
    icon: <GraduationCap className="h-5 w-5" />,
    description: "Training resources, educational content, and reference materials for DODD compliance.",
    ttsScript: "The Learn section is your educational hub. Access training videos, learn about DD Services, and find your county board contacts. These resources help you and your staff stay current on compliance requirements.",
    items: [
      {
        id: "training",
        title: "Training",
        href: "/training-courses",
        description: "Watch required and recommended training videos for DODD compliance education.",
        ttsScript: "The Training section contains video courses for you and your staff. Browse by category, search for specific topics, and track completion. Complete required training first, then explore recommended content for deeper knowledge.",
        videoNarration: "Welcome to the Training section, your hub for compliance education. The page displays training videos organized by category. Use the category tabs at the top to filter content, or use the search bar to find specific topics. Each video card shows the title, duration, and a brief description. Click any video to start watching. Featured videos appear at the top, these are recommended for all staff. Track your progress with the completion indicators. Complete required training first, then explore additional content to deepen your compliance knowledge.",
        screenshot: trainingImg,
        video: trainingVideo,
        steps: [
          "Browse videos by category tabs",
          "Search for specific training topics",
          "Click a video to start watching",
          "Track progress with completion indicators",
          "Mark videos complete when finished"
        ],
        tips: [
          "Complete required training first",
          "Schedule regular refresher training",
          "Take notes on key compliance points"
        ]
      },
      {
        id: "app-training",
        title: "App Training",
        href: "/leader-clarity",
        description: "Video tutorials teaching you how to use FDC Compliance Hub features including Leader Clarity and Self-Care tools.",
        ttsScript: "App Training provides hands-on video walkthroughs of the FDC Compliance Hub. Learn how to use Leader Clarity tools, build self-care habits, and master the I WILL framework through guided demonstrations.",
        videoNarration: "Welcome to the App Training section. This video will guide you through the Leader Clarity and Self-Care features of the FDC Compliance Hub. The Leader Clarity page helps you transform limiting beliefs into actionable commitments. Start with the I WILL Framework. Write down an I CAN'T statement, something holding you back, then reframe it as a positive I WILL commitment with specific action steps. Use the Self-Care Streak Calendar to track your daily wellness habits. Check in each day to build your streak and earn achievement badges for consistency. The Monthly Goal Tracker lets you set and monitor personal leadership objectives with visual progress bars. Review your Leadership Analytics Dashboard to see transformation trends over time. The Reflection Journal captures your growth moments and can be exported for your records. Set up Self-Care Email Reminders to maintain accountability. These tools work together to build strong leadership habits that benefit both you and your team.",
        video: appTrainingGuideVideo,
        steps: [
          "Watch the guided walkthrough video",
          "Practice using the I WILL Framework",
          "Set up your Self-Care Streak tracking",
          "Configure Monthly Goals",
          "Explore the Analytics Dashboard",
          "Set up email reminders for accountability"
        ],
        tips: [
          "Watch with audio for full narration",
          "Pause and practice each feature shown",
          "Return to this video as a refresher",
          "Share with team members for onboarding"
        ]
      },
      {
        id: "dd-services",
        title: "DD Services",
        href: "/dd-services",
        description: "Reference guide for Developmental Disabilities services, waivers, and eligibility.",
        ttsScript: "The DD Services section explains the various waiver types, eligibility requirements, and service definitions. Use this as a quick reference when you need to understand what services are available and how they're structured.",
        videoNarration: "This is the DD Services reference guide, your comprehensive resource for understanding developmental disabilities waivers and services in Ohio. The page organizes information by waiver type: Individual Options, Level One, SELF, and Transitions. Click on any waiver to see its service definitions, eligibility requirements, and key features. The comparison table helps you understand the differences between waivers. Use this section before ISP meetings to refresh your knowledge, or share it with new staff during orientation. Links to official DODD resources are included for detailed information.",
        video: ddServicesVideo,
        steps: [
          "Browse waiver type overviews",
          "Review service definitions",
          "Check eligibility requirements",
          "Compare waiver options",
          "Access official DODD links"
        ],
        tips: [
          "Bookmark frequently referenced pages",
          "Review before ISP meetings",
          "Share with new staff for orientation"
        ]
      },
      {
        id: "compliance-resources",
        title: "Compliance Resources",
        href: "/resources",
        description: "Find contact information, county boards, and state resources for Ohio DD providers.",
        ttsScript: "The Compliance Resources section provides contact information for all 88 Ohio County Boards of Developmental Disabilities. Find your local county board, access their website, and get phone numbers for quick reference. Also includes links to state resources and helpful compliance materials.",
        videoNarration: "This is the Compliance Resources page, your directory for Ohio DD provider contacts and materials. The page features a searchable list of all 88 County Boards of Developmental Disabilities. Type your county name in the search bar to quickly find contact information. Each listing includes the board's phone number, website link, and address. Below the county directory, you'll find links to state-level resources including DODD guidance documents, provider manuals, and regulatory references. Download templates and checklists for common compliance tasks. Bookmark this page for quick access when you need to reach your SSA or find official documentation.",
        video: complianceResourcesVideo,
        steps: [
          "Search for your county board",
          "View contact information",
          "Click to visit board websites",
          "Access state compliance resources",
          "Download helpful guides and templates"
        ],
        tips: [
          "Keep your SSA contact info handy",
          "Bookmark frequently used resources",
          "Build relationships with county staff"
        ]
      }
    ]
  },
  {
    id: "track",
    label: "Track",
    icon: <BarChart3 className="h-5 w-5" />,
    description: "Monitor achievements, deadlines, certifications, and regulatory changes.",
    ttsScript: "The Track section helps you monitor everything important. View achievements, manage your compliance calendar, stay updated on DODD rule changes, track MUI reporting, and manage staff certifications.",
    items: [
      {
        id: "achievements",
        title: "Achievements",
        href: "/achievements",
        description: "Track your compliance milestones and celebrate progress with badges.",
        ttsScript: "The Achievements section gamifies your compliance journey. Earn badges for completing training, maintaining documentation, and meeting goals. This helps motivate staff and provides visible recognition of progress.",
        videoNarration: "Welcome to the Achievements page, where your compliance progress is recognized and celebrated. The page displays badges you've earned for completing training, maintaining documentation, and meeting compliance goals. Each badge shows what you accomplished and when you earned it. The progress section shows achievements you're working toward with completion percentages. Team achievements appear in a separate section so you can celebrate group accomplishments. Share these wins during staff meetings to boost morale. The leaderboard adds friendly competition while tracking overall engagement. Check back regularly to see new achievements unlock as you complete more compliance milestones.",
        video: trainingAchievementsVideo,
        steps: [
          "View earned achievement badges",
          "Check progress toward next achievements",
          "See team accomplishments",
          "Share achievements with staff",
          "Set new achievement goals"
        ],
        tips: [
          "Celebrate team achievements publicly",
          "Use badges to motivate new staff",
          "Review monthly for progress"
        ]
      },
      {
        id: "calendar",
        title: "Calendar",
        href: "/calendar",
        tier: "growth",
        description: "Track deadlines, certifications, reviews, and I WILL commitments in one place.",
        ttsScript: "The Compliance Calendar keeps all your important dates organized. View urgent deadlines at the top, browse upcoming events, and set reminders. Sign in to sync across devices and add custom events for your specific needs.",
        videoNarration: "This is the Compliance Calendar, your central hub for tracking all important dates and deadlines. Urgent items appear at the top with countdown timers showing days remaining. The calendar view displays events by week or month, use the toggle to switch views. Events are color-coded by type: red for certification expirations, blue for scheduled reviews, green for training deadlines, and gold for I WILL commitments. Click any event to see details and add notes. The Add Event button lets you create custom entries for your specific needs. Set up reminder notifications so you never miss a deadline. Export your calendar to sync with external applications. Check this page weekly to stay ahead of all compliance requirements.",
        screenshot: calendarImg,
        video: complianceCalendarVideo,
        steps: [
          "View urgent deadlines first",
          "Browse upcoming events by date",
          "Add custom compliance events",
          "Set reminder notifications",
          "Export calendar entries"
        ],
        tips: [
          "Check urgent deadlines weekly",
          "Review next week every Monday",
          "Color-code by event type"
        ]
      },
      {
        id: "dodd-resources",
        title: "DODD Resources",
        href: "/resources",
        description: "Stay updated on DODD rule changes, guidance documents, and regulatory updates.",
        ttsScript: "The DODD Resources Hub keeps you informed about regulatory changes. Browse recent rule updates, download official guidance documents, and subscribe to alerts for areas that affect your operation.",
        videoNarration: "The DODD Resources Hub keeps you informed about regulatory changes and updates. Recent rule changes appear at the top with impact levels indicated by color coding: red for high impact, yellow for moderate, and blue for informational. Click any update to read the full details and action items. Use the filter options to focus on specific areas that affect your operation. You can download official guidance documents directly from this page. Subscribe to alerts to receive notifications when new updates are posted. Check this section weekly to stay ahead of compliance requirements.",
        video: doddResourcesVideo,
        steps: [
          "Browse recent rule changes",
          "Filter by affected area",
          "Read impact summaries",
          "Download official documents",
          "Subscribe to update alerts"
        ],
        tips: [
          "Check weekly for new updates",
          "Focus on high-impact changes first",
          "Share relevant updates with staff"
        ]
      },
      {
        id: "mui-guide",
        title: "MUI Guide",
        href: "/mui-reporting",
        description: "Reference guide for Major Unusual Incident reporting requirements and procedures.",
        ttsScript: "The MUI Guide explains Major Unusual Incident reporting requirements. Learn what qualifies as an MUI, understand reporting timelines, and follow proper documentation procedures. Timely and accurate reporting is critical for compliance.",
        videoNarration: "This is the MUI Reporting Guide, an essential reference for Major Unusual Incident requirements. The page covers all MUI categories with clear definitions: abuse, neglect, exploitation, and other reportable incidents. Each category explains what qualifies and what doesn't. The timeline section is critical, remember the 4-hour notification rule for immediate reporting. Documentation requirements are listed step by step. You'll also find links to official reporting forms and guidance on investigation procedures. Train all staff on these categories and keep this guide accessible for quick reference during incidents.",
        video: muiGuideVideo,
        steps: [
          "Review MUI category definitions",
          "Understand reporting timelines",
          "Learn documentation requirements",
          "Access reporting forms",
          "Review investigation steps"
        ],
        tips: [
          "Know the 4-hour notification rule",
          "Document everything immediately",
          "Train all staff on MUI categories"
        ]
      },
      {
        id: "certifications",
        title: "Staff Certification Tracker",
        href: "/certifications",
        tier: "professional",
        description: "Manage staff certifications, track expiration dates, and ensure continuous compliance with a comprehensive certification management system.",
        ttsScript: "The Staff Certification Tracker is your complete system for managing staff credentials and preventing certification lapses. This powerful tool helps you stay on top of all your team's certifications in one centralized dashboard.",
        videoNarration: "Welcome to the Staff Certification Tracker, your comprehensive system for managing staff credentials and preventing certification lapses. The dashboard provides an at-a-glance overview with status indicators showing green for current certifications, yellow for those expiring soon, and red for expired credentials. Start by clicking Add Staff Member to create a new employee profile. Then add their certifications with issue dates and expiration dates. The system automatically calculates when renewals are due and displays countdown timers. The tabs let you switch between the Dashboard view, Staff List, and Certifications overview. Use the bulk actions to update multiple records at once. Configure reminder notifications to alert you 90, 60, and 30 days before any certification expires. Upload digital copies of certificates for secure storage and easy access during audits. The reports section lets you export certification status for all staff as a PDF for your records. Review this dashboard regularly to stay ahead of upcoming renewals and maintain continuous compliance.",
        screenshot: certificationImg,
        video: staffCertificationsVideo,
        steps: [
          "View the dashboard for certification status overview",
          "Add staff members with the Add Staff button",
          "Record each certification with issue and expiration dates",
          "Switch between Dashboard, Staff, and Certifications tabs",
          "Configure automatic renewal reminders",
          "Export reports for audit documentation"
        ],
        tips: [
          "Upload digital copies of all certificates",
          "Set reminders 90, 60, and 30 days before expiration",
          "Review the dashboard weekly for upcoming renewals",
          "Use bulk actions to efficiently manage multiple staff"
        ]
      }
    ]
  },
  {
    id: "manage",
    label: "Manage",
    icon: <FolderOpen className="h-5 w-5" />,
    description: "Organize documents, manage teams, handle onboarding, and track activity.",
    ttsScript: "The Manage section handles your operational tasks. Store important documents, manage team members and their access, onboard new staff, and review activity logs for accountability.",
    items: [
      {
        id: "documents",
        title: "Document Vault",
        href: "/documents",
        tier: "agency",
        description: "Store and organize important compliance documents with secure cloud storage and expiration tracking.",
        ttsScript: "The Document Vault is your central hub for organizing compliance documents. Missing or outdated documents are citation magnets, and this vault helps you track what you have, what's expiring, and what's missing.",
        videoNarration: "Welcome to the Document Vault, your central hub for organizing all compliance documents. Missing or outdated documents are citation magnets, and this vault helps you track what you have, what's expiring, and what's missing so you're never scrambling during a survey. Documents are organized into five categories: Policies, Plans of Correction, Training Certificates, Monitoring Forms, and Other Documents. Click on any category card to filter the view. Use the search bar to find specific documents quickly by name or description. Pay attention to expiration badges on each document. Red means expired, yellow means expiring within 30 days, and green means valid and current. Upload new documents using the button in the top right. You can also use voice transcription to add document descriptions. Each document card shows the file name, category, description, and expiration status. Click any document to view details, download, or update the record. The system automatically tracks expiration dates and displays visual alerts so you always know when renewals are coming due. Keep this vault updated regularly to maintain continuous compliance readiness.",
        video: documentVaultVideo,
        steps: [
          "View documents organized by category cards",
          "Use the search bar to find specific documents",
          "Upload new documents with the upload button",
          "Monitor expiration badges: red, yellow, and green",
          "Click documents to view details or download",
          "Keep descriptions updated with voice transcription"
        ],
        tips: [
          "Check expiration badges weekly for upcoming renewals",
          "Use consistent naming conventions for easy searching",
          "Upload documents immediately after receiving them",
          "Review the vault before any scheduled survey"
        ]
      },
      {
        id: "teams",
        title: "Teams",
        href: "/teams",
        tier: "professional",
        description: "Manage team members, assign roles, and control access permissions.",
        ttsScript: "The Teams section manages your staff access. Invite team members, assign roles with appropriate permissions, and track who has access to what. This ensures accountability and protects sensitive information.",
        videoNarration: "Welcome to the Teams management page, where you control staff access and permissions. The team roster displays all members with their roles and status. Click Invite Member to add new staff by email. Assign roles that match their responsibilities: Admin for full access, Manager for department oversight, or Staff for basic features. Each role has predefined permissions that you can customize. The permissions matrix shows exactly who can access what features. Monitor team activity in the activity column to see recent logins and actions. When staff members leave, click their profile and select Remove Access to immediately revoke permissions. Review team access quarterly to ensure everyone has appropriate levels and remove inactive accounts.",
        steps: [
          "Invite team members by email",
          "Assign appropriate roles",
          "Set feature permissions",
          "Monitor team activity",
          "Remove access when needed"
        ],
        tips: [
          "Use least-privilege principle",
          "Review access quarterly",
          "Remove departing staff immediately"
        ]
      },
      {
        id: "onboarding",
        title: "Staff Onboarding Workflow",
        href: "/onboarding",
        description: "Structured onboarding checklists and training paths for new staff members with progress tracking.",
        ttsScript: "The Staff Onboarding Workflow provides structured checklists for new staff members. Track completion of required training, documentation, and orientation tasks to ensure every new team member starts with a solid compliance foundation.",
        videoNarration: "Welcome to the Staff Onboarding Workflow, your structured system for bringing new staff up to speed on compliance requirements. This page shows all active onboarding sessions with their progress status. Click Add New Staff to create an onboarding profile for each new hire. The system generates a customized checklist based on their role and start date. Each onboarding card displays the staff member's name, role, start date, and overall completion percentage. Click on any card to expand the detailed checklist. Required tasks are organized into categories: Required Training, Policy Acknowledgments, Documentation Collection, and Orientation Tasks. Check off items as they're completed and the progress bar updates automatically. The system tracks target completion dates and displays visual alerts for overdue items. You can add notes to each task for special instructions or accommodations. Once all required items are complete, click Mark Complete to finalize the onboarding. Use the filter options to view onboardings by status: In Progress, Completed, or Overdue. This structured approach ensures consistent onboarding across all new hires and maintains compliance from day one.",
        video: staffOnboardingVideo,
        steps: [
          "Click Add New Staff to create an onboarding profile",
          "Enter staff details including role and start date",
          "Review the auto-generated task checklist",
          "Track completion of each required task",
          "Add notes for special instructions",
          "Mark onboarding complete when all tasks are done"
        ],
        tips: [
          "Start onboarding setup before the staff member's first day",
          "Review progress weekly to catch overdue items early",
          "Use notes to document any accommodations or exceptions",
          "Filter by status to prioritize overdue onboardings"
        ]
      },
      {
        id: "activity-log",
        title: "Compliance Log",
        href: "/activity-log",
        tier: "professional",
        description: "Track all user activity and changes for accountability, auditing, and compliance documentation.",
        ttsScript: "The Compliance Log provides a complete audit trail of all system activity. See who made changes, when they occurred, and what was modified. This supports accountability and helps during audits when you need to demonstrate compliance practices.",
        videoNarration: "Welcome to the Compliance Log, your complete audit trail for accountability and compliance documentation. This page displays all system activity in a clear timeline format. Each log entry shows who performed the action, what type of action it was, and exactly when it occurred. The entries are color-coded by action type for quick visual scanning. Use the filter dropdown to narrow results by specific action types like document uploads, status changes, or user logins. The date range selector lets you focus on specific time periods. The search bar finds specific events by keyword. Click any log entry to expand and see detailed information about what was changed, including the specific values before and after the modification. Use the export button to download logs as a PDF or spreadsheet for your permanent audit records. The summary statistics at the top show activity counts by category for the selected time period. Review this log regularly to spot unusual patterns or verify that required compliance activities are being completed. During regulatory audits, this trail demonstrates your accountability practices and helps answer questions about who did what and when.",
        video: complianceLogVideo,
        steps: [
          "View the activity timeline with color-coded entries",
          "Use filters to narrow by action type or date range",
          "Search for specific events by keyword",
          "Click entries to see detailed change information",
          "Export logs as PDF or spreadsheet for records",
          "Review summary statistics for activity patterns"
        ],
        tips: [
          "Review the log weekly to spot unusual patterns",
          "Export comprehensive logs before major audits",
          "Use date filters to isolate specific time periods",
          "Check for gaps in expected routine activities"
        ]
      }
    ]
  },
  {
    id: "new-agency",
    label: "New Agency",
    icon: <Rocket className="h-5 w-5" />,
    description: "Resources for starting a new agency or developing leadership skills.",
    ttsScript: "The New Agency section supports those starting out. The Startup Guide walks you through establishing a new agency step by step. The Leadership section helps develop your management and compliance leadership skills.",
    items: [
      {
        id: "startup-guide",
        title: "Startup Guide",
        href: "/start-agency",
        description: "Step-by-step guide for starting a new DODD provider agency in Ohio.",
        ttsScript: "The Startup Guide is your roadmap for establishing a new agency. Follow the step-by-step modules covering licensing, staffing, billing, and compliance requirements. Track your progress and access helpful resources at each stage.",
        videoNarration: "Welcome to the Start Your Agency page, your complete guide to launching a DODD provider agency in Ohio. The page is organized into expandable modules covering every phase of startup. Begin with Foundation to define your mission and business structure. Then move through Licensing and Certification, where you'll learn about county board applications and state requirements. The Staffing and Hiring section covers background checks, Rapback enrollment, and required qualifications. Operations and Policies guides you through creating essential procedures. Finally, Billing and Revenue explains how to set up billing systems and understand DODD rates. Use the Quick Tools section to access the Provider Type Quiz, Startup Cost Calculator, and Youth Housing Hub. Track your progress as you complete each module.",
        video: startAgencyVideo,
        steps: [
          "Review the startup journey overview",
          "Complete each module in order",
          "Track your progress through stages",
          "Access templates and checklists",
          "Get support resources"
        ],
        tips: [
          "Don't skip the planning phase",
          "Connect with experienced providers",
          "Budget extra time for licensure"
        ]
      },
      {
        id: "provider-types-funding",
        title: "DD Provider Types & Funding",
        href: "/provider-types",
        description: "Comprehensive guide to all Ohio DD provider types including Group Homes, ICF, AFH, Independent Providers, Agency Providers, Youth Housing, and Home Health & Home Care with funding details.",
        ttsScript: "The DD Provider Types and Funding page is your comprehensive reference for understanding all provider models in Ohio's developmental disabilities system, including Home Health and Home Care. Learn about each provider type, their requirements, funding structures, and which model best fits your goals.",
        videoNarration: "Welcome to the DD Provider Types and Funding page, your comprehensive guide to all provider models in Ohio's developmental disabilities system. This page covers seven major provider types, each with unique requirements and funding structures. Group Homes are licensed residential settings serving three to eight individuals with 24-hour staffing. They require DODD certification, county board contracts, and meet specific physical site requirements. ICF, or Intermediate Care Facilities, provide the highest level of medical and habilitative care. ICFs have intensive licensing requirements through both DODD and the Ohio Department of Health, with higher reimbursement rates to match the clinical oversight needed. Adult Family Homes, or AFH, are smaller residential settings where a provider family lives with one to three individuals. They offer a home-like environment with lower startup costs but require specific training and home modifications. Independent Providers work directly with individuals, often providing homemaker personal care, transportation, or supported living services. This model offers flexibility with lower overhead but requires self-employment management skills. Agency Providers operate as businesses employing multiple DSPs to serve individuals across various settings. Agencies can scale services, take on multiple contracts, and build a diversified revenue base. Youth Housing serves aging-out foster youth through programs like Bridges, ILOH, and OHTF. This emerging sector has unique funding streams and outcome requirements focused on housing stability and independence. Home Health and Home Care providers deliver healthcare and personal care services in individuals' homes, contracting with MCOs like Buckeye for HCBS services. This model requires ODH licensing and offers multi-payer revenue streams. Use the Expand All button to view all provider types at once, or click individual sections. The Startup Cost Calculator helps estimate your investment, and the Provider Type Quiz recommends the best model for your situation. Each section includes licensing steps, funding guidance, and audit risk factors.",
        video: providerTypesFundingVideo,
        steps: [
          "Review each provider type section for requirements",
          "Compare Group Home, ICF, AFH, and Agency models",
          "Explore Independent Provider flexibility options",
          "Learn Youth Housing programs: Bridges, ILOH, OHTF",
          "Discover Home Health & Home Care MCO opportunities",
          "Use Expand All to view all types at once",
          "Access the Startup Cost Calculator for estimates"
        ],
        tips: [
          "Take the Provider Type Quiz to find your best fit",
          "Compare funding rates across different models",
          "Consider your experience level when choosing a type",
          "Review audit risk factors for each provider model"
        ]
      },
      {
        id: "provider-type-quiz",
        title: "Provider Type Quiz",
        href: "/provider-types",
        description: "Interactive quiz to help you determine which provider type is right for your situation and goals.",
        ttsScript: "The Provider Type Quiz helps you discover which provider model fits your goals. Answer questions about your experience, resources, and preferences. The quiz recommends the best provider type for you and automatically expands the relevant details so you can learn more.",
        videoNarration: "Welcome to the Provider Type Quiz, an interactive assessment tool designed to help you find the right provider model for your unique situation. Look for the button labeled Which Provider Type is Right For You and click it to begin the assessment. The quiz presents a series of questions about your experience level in the developmental disabilities field, your available financial resources, the types of services you want to provide, and your long-term business goals. Take your time and answer each question honestly for the most accurate recommendation. As you progress through the questions, the system analyzes your responses to determine the best match. Once complete, your results appear with your recommended provider type and a match percentage score. The recommendation explains why this model suits your situation. Click the Learn More button to dive deeper into your recommended provider type. The page automatically scrolls down and expands the accordion section with detailed information about requirements, licensing steps, startup costs, and funding opportunities for that specific model. If your circumstances change or you want to explore other options, you can retake the quiz anytime. Use this tool as your starting point for making an informed decision about your provider journey.",
        video: providerTypeQuizVideo,
        steps: [
          "Click 'Which Provider Type is Right For You?' to start",
          "Answer questions about your experience and resources",
          "Review your match score and recommendation",
          "Click 'Learn More' to expand detailed requirements",
          "Explore funding and startup costs for your match",
          "Retake the quiz anytime to explore other options"
        ],
        tips: [
          "Answer honestly for the most accurate recommendation",
          "The Learn More button scrolls to your matched provider type",
          "Compare your match with other provider types",
          "Retake the quiz if your situation changes"
        ]
      },
      {
        id: "startup-cost-calculator",
        title: "Startup Cost Calculator",
        href: "/provider-types",
        description: "Estimate initial investment costs for different provider models with Simple and Advanced calculation modes.",
        ttsScript: "The Startup Cost Calculator helps you estimate your initial investment for starting a provider agency. Choose Simple mode for a guided questionnaire or Advanced mode with interactive sliders for detailed control over every cost variable.",
        videoNarration: "Welcome to the Startup Cost Calculator, your essential tool for estimating initial investment requirements before launching your provider agency. The calculator offers two distinct modes to fit your planning needs. Simple mode walks you through a guided questionnaire with straightforward questions about your planned operation. It's perfect if you're just exploring options and want quick estimates. Advanced mode provides interactive sliders for precise control over every cost variable, ideal for detailed business planning. Start by selecting your provider type model from the available tabs: ICF, Group Home, Agency, Independent, Shared Living, Youth Housing, Home Health & Home Care, Medical Transportation, Adult Day Services, or Money Manager. Each model has different cost structures and requirements. As you adjust parameters like staff count, bed capacity, and geographic location, the cost breakdown updates in real-time. The calculator organizes costs into clear categories: business formation fees, required certifications and training, insurance premiums, equipment and supplies, facility modifications, and operational reserves for the first few months. Watch the total estimate at the bottom as it updates with each change, showing both a minimum and maximum range for realistic planning. When you're satisfied with your estimate, use the export feature to generate a professional PDF report. This document is perfect for your business plan, loan applications, or investor presentations. Compare costs across different provider models to find the best fit for your budget and goals.",
        video: startupCostCalculatorVideo,
        steps: [
          "Choose Simple or Advanced calculation mode",
          "Select your provider type model from the tabs",
          "Adjust parameters like staff count and capacity",
          "Review real-time cost breakdown by category",
          "Compare estimates across different provider models",
          "Export your calculation as a PDF report"
        ],
        tips: [
          "Start with Simple mode if you're exploring options",
          "Use Advanced mode for detailed business planning",
          "Include a 10-20% contingency buffer in your budget",
          "Compare costs across models before deciding"
        ]
      },
      {
        id: "youth-housing",
        title: "Youth Housing Hub",
        href: "/provider-types#youth-housing",
        description: "Comprehensive resources for serving aging-out youth including Bridges, ILOH, OHTF, and PASSPORT programs with referral tracking, outcome monitoring, and funding guidance.",
        ttsScript: "The Youth Housing Hub provides everything you need to serve aging-out youth. Use the interactive Ohio map to coordinate placements by county, track referrals with real-time notifications, and monitor outcomes for housing stability, employment, and education. Access revenue calculators and funding guidance for Bridges, ILOH, OHTF, and PASSPORT programs.",
        videoNarration: "Welcome to the Youth Housing Hub, your comprehensive resource for serving aging-out foster youth in Ohio. These programs support young adults between ages 18 and 21 as they transition from foster care to independence. Let's explore the four main program pathways. First, Bridges provides short-term transitional support. Youth receive case management, life skills training, and temporary housing assistance as they prepare for independent living. Second, ILOH, Independent Living Ohio Housing, offers subsidized housing combined with supportive services. Youth have more autonomy while still receiving guidance on budgeting, employment, and daily living skills. Third, OHTF, the Ohio Housing Trust Fund, provides longer-term stable housing options with wraparound services tailored to individual needs. Fourth, PASSPORT extends Medicaid waiver services to eligible young adults with disabilities aging out of foster care. The interactive map displays all 88 counties with color-coding showing program availability. Click any county to see coverage details. The Youth Referral Tracker helps you manage placement requests with real-time notifications. Add youth profiles, track their journey through the placement process, and document outcomes. The Outcomes Tracker monitors key success metrics: housing stability, employment status, and educational progress. Use this data for required reporting and program improvement. The revenue calculator estimates funding based on the programs you participate in. This hub centralizes everything you need to successfully serve youth transitioning to independence.",
        video: youthHousingProgramsVideo,
        steps: [
          "Learn about Bridges, ILOH, OHTF, and PASSPORT programs",
          "Explore the interactive Ohio county map",
          "Use the Youth Referral Tracker for placements",
          "Monitor outcomes with the Youth Outcomes Tracker",
          "Calculate revenue with the funding tools",
          "Check county availability for each program"
        ],
        tips: [
          "Youth must be 18-21 and aging out of foster care",
          "Color-coding shows program availability by county",
          "Many agencies participate in multiple programs",
          "Connect with your local PCSA for referral partnerships"
        ]
      },
      {
        id: "leadership",
        title: "Leadership",
        href: "/leadership",
        description: "Develop leadership skills for effective compliance management, team development, and personal wellness with the I WILL framework.",
        ttsScript: "The Leadership section helps you develop as a compliance leader. Transform limiting beliefs into actionable commitments using the I WILL framework. Track your self-care streak, set monthly goals, and build a culture of compliance through strong personal leadership.",
        videoNarration: "Welcome to the Leadership Development section, your comprehensive resource for growing as a compliance leader. This page combines mindset transformation with practical self-care tools. The I CAN'T to I WILL Framework helps you identify limiting beliefs and transform them into actionable commitments. Write down what's holding you back, then reframe it as a positive I WILL statement with specific steps. The Self-Care Streak Calendar tracks your daily wellness habits. Check in each day to build consistency and earn achievement badges for maintaining your streak. The Monthly Goal Tracker lets you set and monitor personal development objectives with visual progress indicators. Use the Leadership Analytics Dashboard to visualize your transformation journey over time. See trends in your I WILL completions and self-care consistency. The Reflection Journal provides a space to document insights and growth moments, with export capability for your records. Finally, set up Self-Care Email Reminders to stay accountable to your wellness goals. Strong leadership starts with taking care of yourself. When you model healthy habits and growth mindset, your entire team benefits.",
        video: leadershipGuideVideo,
        steps: [
          "Transform I CAN'T statements into I WILL commitments",
          "Build your self-care streak with daily check-ins",
          "Set and track monthly leadership goals",
          "Review analytics to see your growth trends",
          "Journal reflections and export for records",
          "Set up email reminders for accountability"
        ],
        tips: [
          "Start each day with a self-care check-in",
          "Reframe one limiting belief per week",
          "Lead by example in wellness and compliance",
          "Review your analytics monthly for patterns"
        ]
      }
    ]
  }
];

export default function UserGuidePage() {
  const [activeCategory, setActiveCategory] = useState(guideCategories[0].id);
  const [activeItem, setActiveItem] = useState<string | null>(null);
  const [completedItems, setCompletedItems] = useState<string[]>([]);
  const [showQuickTour, setShowQuickTour] = useState(false);
  const [showPresentationDialog, setShowPresentationDialog] = useState(false);
  const [sampleDataExpanded, setSampleDataExpanded] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentSpeakingId, setCurrentSpeakingId] = useState<string | null>(null);
  const { isDemoMode, enableDemoMode } = useDemo();
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const currentCategory = guideCategories.find(c => c.id === activeCategory) || guideCategories[0];
  const currentItem = activeItem ? currentCategory.items.find(i => i.id === activeItem) : null;

  // Load voices on mount
  useEffect(() => {
    waitForVoices();
  }, []);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleStartDemoTour = () => {
    if (!isDemoMode) {
      enableDemoMode();
    }
    setShowQuickTour(true);
  };

  const speakText = (text: string, id: string) => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported in your browser");
      return;
    }

    // Check if this is a video narration
    const isVideoNarration = id.startsWith('video-');

    // Stop current speech if same button clicked
    if (isSpeaking && currentSpeakingId === id) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setCurrentSpeakingId(null);
      // Pause video if it was playing
      if (isVideoNarration && videoRef.current) {
        videoRef.current.pause();
      }
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = createNaturalUtterance(addNaturalPauses(text));
    speechRef.current = utterance;
    
    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentSpeakingId(id);
      // Auto-play video when narration starts
      if (isVideoNarration && videoRef.current) {
        const video = videoRef.current;
        video.currentTime = 0;
        video.muted = true; // Mute video so narration is heard
        
        // Ensure video is ready to play
        const playVideo = () => {
          video.play().catch((err) => {
            console.error("Video play failed:", err);
          });
        };
        
        if (video.readyState >= 3) {
          playVideo();
        } else {
          video.addEventListener('canplay', playVideo, { once: true });
        }
      }
    };
    
    utterance.onend = () => {
      setIsSpeaking(false);
      setCurrentSpeakingId(null);
      // Pause video when narration ends
      if (isVideoNarration && videoRef.current) {
        videoRef.current.pause();
        videoRef.current.muted = false; // Unmute for manual playback
      }
    };
    
    utterance.onerror = () => {
      setIsSpeaking(false);
      setCurrentSpeakingId(null);
      // Pause video on error
      if (isVideoNarration && videoRef.current) {
        videoRef.current.pause();
        videoRef.current.muted = false;
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    // Also stop video if playing
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.muted = false;
    }
    setIsSpeaking(false);
    setCurrentSpeakingId(null);
  };

  const markItemComplete = (itemId: string) => {
    if (!completedItems.includes(itemId)) {
      setCompletedItems(prev => [...prev, itemId]);
      toast.success("Section marked complete!");
    }
  };

  const totalItems = guideCategories.reduce((sum, cat) => sum + cat.items.length, 0);
  const progress = Math.round((completedItems.length / totalItems) * 100);

  const generatePDFContent = () => {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>FDC Compliance Hub - Complete User Guide</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            line-height: 1.6; 
            color: #333;
            background: #fff;
          }
          .cover-page {
            height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%);
            color: white;
            text-align: center;
            page-break-after: always;
          }
          .cover-page h1 { font-size: 48px; margin-bottom: 20px; }
          .cover-page h2 { font-size: 24px; font-weight: normal; opacity: 0.9; }
          .cover-page .version { margin-top: 40px; opacity: 0.7; }
          
          .toc-page {
            padding: 60px;
            page-break-after: always;
          }
          .toc-page h2 { 
            color: #1e3a5f; 
            font-size: 28px; 
            margin-bottom: 30px;
            border-bottom: 3px solid #1e3a5f;
            padding-bottom: 10px;
          }
          .toc-category {
            margin-bottom: 20px;
          }
          .toc-category h3 {
            font-size: 16px;
            color: #1e3a5f;
            margin-bottom: 8px;
          }
          .toc-item {
            display: flex;
            justify-content: space-between;
            padding: 8px 0 8px 20px;
            border-bottom: 1px dotted #ddd;
          }
          
          .category-section {
            padding: 40px 60px;
            page-break-after: always;
          }
          .category-header {
            background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%);
            color: white;
            padding: 30px;
            border-radius: 10px;
            margin-bottom: 30px;
          }
          .category-header h2 { font-size: 28px; margin-bottom: 10px; }
          .category-header p { opacity: 0.9; }
          
          .item-section {
            margin-bottom: 40px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 8px;
            border-left: 4px solid #1e3a5f;
          }
          .item-section h3 {
            color: #1e3a5f;
            font-size: 20px;
            margin-bottom: 10px;
          }
          .item-section .tier-badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 12px;
            margin-left: 10px;
          }
          .tier-free { background: #d4edda; color: #155724; }
          .tier-growth { background: #d1ecf1; color: #0c5460; }
          .tier-professional { background: #cce5ff; color: #004085; }
          .tier-agency { background: #e2d5f1; color: #563d7c; }
          
          .steps-list {
            list-style: none;
            padding: 0;
            margin: 20px 0;
          }
          .steps-list li {
            padding: 8px 15px 8px 35px;
            margin: 5px 0;
            background: white;
            border-radius: 4px;
            position: relative;
          }
          .steps-list li::before {
            content: counter(step);
            counter-increment: step;
            position: absolute;
            left: 10px;
            width: 20px;
            height: 20px;
            background: #1e3a5f;
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: bold;
          }
          .steps-list { counter-reset: step; }
          
          .tips-list {
            list-style: none;
            padding: 0;
          }
          .tips-list li {
            padding: 8px 15px;
            margin: 5px 0;
            background: #fff8e6;
            border-radius: 4px;
            border-left: 3px solid #f0ad4e;
          }
          .tips-list li::before {
            content: "💡 ";
          }
          
          @media print {
            .category-section {
              page-break-after: always;
            }
            .cover-page, .category-header {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          }
        </style>
      </head>
      <body>
        <div class="cover-page">
          <h1>📋 FDC Compliance Hub</h1>
          <h2>Complete User Guide</h2>
          <p class="version">Version 3.0 | ${new Date().toLocaleDateString()}</p>
        </div>
        
        <div class="toc-page">
          <h2>📑 Table of Contents</h2>
          ${guideCategories.map((cat) => `
            <div class="toc-category">
              <h3>${cat.label}</h3>
              ${cat.items.map(item => `
                <div class="toc-item">
                  <span>${item.title}${item.tier ? ` (${getTierLabel(item.tier)})` : ' (Free)'}</span>
                </div>
              `).join('')}
            </div>
          `).join('')}
        </div>
        
        ${guideCategories.map((cat) => `
          <div class="category-section">
            <div class="category-header">
              <h2>${cat.label}</h2>
              <p>${cat.description}</p>
            </div>
            
            ${cat.items.map(item => `
              <div class="item-section">
                <h3>
                  ${item.title}
                  <span class="tier-badge tier-${item.tier || 'free'}">${item.tier ? getTierLabel(item.tier) : 'Free'}</span>
                </h3>
                <p style="margin-bottom: 15px; color: #666;">${item.description}</p>
                
                <h4 style="color: #1e3a5f; margin-bottom: 10px;">📝 How to Use</h4>
                <ol class="steps-list">
                  ${item.steps.map(step => `<li>${step}</li>`).join('')}
                </ol>
                
                <h4 style="color: #1e3a5f; margin-bottom: 10px;">💡 Pro Tips</h4>
                <ul class="tips-list">
                  ${item.tips.map(tip => `<li>${tip}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>
        `).join('')}
      </body>
      </html>
    `;
  };

  const handlePrint = () => {
    const content = generatePDFContent();
    openPrintableContent(content, {
      title: "FDC User Guide",
      onError: (error) => toast.error(error)
    });
    toast.success("Print dialog opened");
  };

  const handleSavePDF = () => {
    const content = generatePDFContent();
    openPrintableContent(content, {
      title: "FDC User Guide",
      onError: (error) => toast.error(error)
    });
    toast.info("Use your browser's Print dialog to save as PDF");
  };

  const handleOpenPresentationDialog = () => {
    setShowPresentationDialog(true);
  };

  const handleDownloadPresentation = async () => {
    setShowPresentationDialog(false);
    const previewBaseUrl = "https://dodd-compliance-compass.lovable.app";
    
    // Define route mappings for iframe previews (slides 13-36)
    const iframeRoutes = [
      "/evv", "/evv/visits", "/evv/clients", "/evv/caregivers",
      "/billing", "/billing/claims", "/billing/remittances",
      "/ehr", "/ehr/individuals", "/ehr/care-plans",
      "/compliance", "/compliance/events", "/compliance/documents",
      "/staff", "/staff/certifications", "/staff/training",
      "/dodd-changes", "/game-plan", "/provider-type-quiz",
      "/startup-cost-calculator", "/youth-housing-hub", "/idea-evaluator",
      "/user-guide"
    ];
    
    const slides: SlideContent[] = guideCategories.flatMap((cat, catIndex) => 
      cat.items.map((item, itemIndex) => {
        const globalIndex = guideCategories.slice(0, catIndex).reduce((acc, c) => acc + c.items.length, 0) + itemIndex;
        const slideNum = globalIndex + 1; // 1-indexed
        
        return {
          title: `${cat.label}: ${item.title}`,
          description: item.description,
          steps: item.steps,
          tips: item.tips,
          slideType: slideNum >= 2 && slideNum <= 11 ? 'image' as const : slideNum >= 13 && slideNum <= 36 ? 'iframe' as const : 'default' as const,
          iframeUrl: slideNum >= 13 && slideNum <= 36 && iframeRoutes[slideNum - 13] 
            ? `${previewBaseUrl}${iframeRoutes[slideNum - 13]}`
            : undefined
        };
      })
    );
    
    await downloadPresentation({
      title: "FDC-User-Guide",
      subtitle: "Complete Feature Walkthrough",
      slides,
      onError: (error) => toast.error(error)
    });
    toast.success("Presentation downloaded!");
  };

  const handleLaunchSlideshow = async () => {
    setShowPresentationDialog(false);
    const previewBaseUrl = "https://dodd-compliance-compass.lovable.app";
    
    // Define route mappings for iframe previews (slides 13-36)
    const iframeRoutes = [
      "/evv", "/evv/visits", "/evv/clients", "/evv/caregivers",
      "/billing", "/billing/claims", "/billing/remittances",
      "/ehr", "/ehr/individuals", "/ehr/care-plans",
      "/compliance", "/compliance/events", "/compliance/documents",
      "/staff", "/staff/certifications", "/staff/training",
      "/dodd-changes", "/game-plan", "/provider-type-quiz",
      "/startup-cost-calculator", "/youth-housing-hub", "/idea-evaluator",
      "/user-guide"
    ];
    
    const slides: SlideContent[] = guideCategories.flatMap((cat, catIndex) => 
      cat.items.map((item, itemIndex) => {
        const globalIndex = guideCategories.slice(0, catIndex).reduce((acc, c) => acc + c.items.length, 0) + itemIndex;
        const slideNum = globalIndex + 1; // 1-indexed
        
        return {
          title: `${cat.label}: ${item.title}`,
          description: item.description,
          steps: item.steps,
          tips: item.tips,
          slideType: slideNum >= 2 && slideNum <= 11 ? 'image' as const : slideNum >= 13 && slideNum <= 36 ? 'iframe' as const : 'default' as const,
          iframeUrl: slideNum >= 13 && slideNum <= 36 && iframeRoutes[slideNum - 13] 
            ? `${previewBaseUrl}${iframeRoutes[slideNum - 13]}`
            : undefined
        };
      })
    );
    
    await openPresentation({
      title: "FDC Sales Deck",
      subtitle: "Live Demo Presentation",
      slides,
      onError: (error) => toast.error(error)
    });
    toast.success("Slideshow opened in new window!");
  };

  const handleGeneratePDF = async () => {
    setShowPresentationDialog(false);
    handleSavePDF();
  };

  const handleShowPitchSequence = () => {
    setShowPresentationDialog(false);
    toast.info("Pitch sequence mode - presenting key features in order");
    // Navigate to first category's first item
    setActiveCategory(guideCategories[0].id);
    setActiveItem(guideCategories[0].items[0].id);
  };

  const userGuideFAQs = [
    { question: "How do I take the FocusOS Snapshot?", answer: "Navigate to Get Started, click 'Start Assessment', answer the questions across all 5 domains, and submit to get your results." },
    { question: "Can I track my team's certifications?", answer: "Yes! The Certification Tracker in the Track section allows you to add staff, record certifications with expiration dates, and receive renewal reminders." },
    { question: "How does the Site Prep Checklist work?", answer: "The Site Prep Checklist in the Prepare section guides you through preparing for regulatory inspections. Click items to mark them complete and track your overall progress." },
  ];

  return (
    <Layout>
      <PageSEOConfig page="userGuide" />
      <FAQSchema faqs={userGuideFAQs} />
      
      {showQuickTour && (
        <DemoQuickTour onClose={() => setShowQuickTour(false)} />
      )}

      {/* Presentation Mode Panel */}
      <Sheet open={showPresentationDialog} onOpenChange={setShowPresentationDialog}>
        <SheetContent side="right" className="w-[340px] sm:w-[400px]">
          <SheetHeader className="space-y-1">
            <div className="flex items-center justify-between">
              <SheetTitle className="flex items-center gap-2">
                <Monitor className="h-5 w-5 text-primary" />
                Presentation Mode
              </SheetTitle>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
            <SheetDescription>
              Showing curated sample data for live demos. Personal information is hidden.
            </SheetDescription>
          </SheetHeader>
          
          <div className="space-y-4 py-6">
            {/* Collapsible Status Section */}
            <Collapsible open={sampleDataExpanded} onOpenChange={setSampleDataExpanded}>
              <CollapsibleTrigger className="flex items-center justify-between w-full text-left">
                <span className="text-sm font-medium text-primary">
                  ◈ Sample data is being displayed
                </span>
                <ChevronDown className={cn(
                  "h-4 w-4 transition-transform",
                  sampleDataExpanded ? "" : "-rotate-90"
                )} />
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-3 space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-accent" />
                  <span>User names anonymized</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-accent" />
                  <span>Email addresses hidden</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-accent" />
                  <span>Curated testimonials shown</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-accent" />
                  <span>Polished statistics displayed</span>
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 pt-4">
              <Button onClick={handleLaunchSlideshow} className="w-full justify-start gap-2">
                <Play className="h-4 w-4" />
                Launch Sales Slideshow
              </Button>
              <Button onClick={handleDownloadPresentation} variant="outline" className="w-full justify-start gap-2">
                <Sparkles className="h-4 w-4" />
                Generate Sales Deck PDF
              </Button>
              <Button onClick={handleShowPitchSequence} variant="outline" className="w-full justify-start gap-2">
                <Play className="h-4 w-4" />
                Show Pitch Sequence
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex h-[calc(100vh-4rem)]">
        {/* Sidebar Navigation */}
        <aside className="w-72 border-r bg-muted/30 flex flex-col shrink-0 hidden md:flex">
          {/* Header */}
          <div className="p-4 border-b">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="font-semibold">User Guide</h2>
            </div>
            
            {/* Progress Bar */}
            <div className="space-y-1 mb-4">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress</span>
                <span>{completedItems.length}/{totalItems} ({progress}%)</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Export Buttons */}
            <div className="flex gap-2">
              <Button onClick={handlePrint} variant="outline" size="sm" className="flex-1 gap-1">
                <Printer className="h-3.5 w-3.5" />
                Print
              </Button>
              <Button onClick={handleSavePDF} variant="outline" size="sm" className="flex-1 gap-1">
                <FileText className="h-3.5 w-3.5" />
                PDF
              </Button>
              <Button onClick={handleOpenPresentationDialog} variant="outline" size="sm" className="flex-1 gap-1">
                <Presentation className="h-3.5 w-3.5" />
                PPT
              </Button>
            </div>
          </div>

          {/* Navigation Items */}
          <ScrollArea className="flex-1 p-2">
            <nav className="space-y-1">
              {guideCategories.map((category) => {
                const isActiveCategory = category.id === activeCategory;
                const categoryCompletedCount = category.items.filter(i => completedItems.includes(i.id)).length;
                
                return (
                  <div key={category.id}>
                    <button
                      onClick={() => {
                        setActiveCategory(category.id);
                        setActiveItem(null);
                        stopSpeaking();
                      }}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all",
                        isActiveCategory 
                          ? "bg-primary text-primary-foreground shadow-sm" 
                          : "hover:bg-muted text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <div className={cn(
                        "flex items-center justify-center w-7 h-7 rounded-md shrink-0",
                        isActiveCategory ? "bg-primary-foreground/20" : "bg-muted"
                      )}>
                        {category.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={cn(
                          "text-sm font-medium truncate",
                          isActiveCategory && "text-primary-foreground"
                        )} title={category.label}>
                          {category.label}
                        </div>
                        <div className={cn(
                          "text-xs truncate",
                          isActiveCategory ? "text-primary-foreground/70" : "text-muted-foreground"
                        )}>
                          {categoryCompletedCount}/{category.items.length} complete
                        </div>
                      </div>
                      {isActiveCategory && <ChevronRight className="h-4 w-4 shrink-0" />}
                    </button>

                    {/* Sub-items when category is active */}
                    {isActiveCategory && (
                      <div className="ml-4 mt-1 space-y-1 border-l pl-3">
                        {category.items.map((item) => {
                          const isComplete = completedItems.includes(item.id);
                          const isActiveItem = activeItem === item.id;
                          
                          return (
                            <button
                              key={item.id}
                              onClick={() => {
                                setActiveItem(item.id);
                                stopSpeaking();
                              }}
                              className={cn(
                                "w-full flex items-center gap-2 px-2 py-1.5 rounded text-left text-sm transition-all",
                                isActiveItem 
                                  ? "bg-primary/10 text-primary font-medium" 
                                  : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                              )}
                            >
                              {isComplete ? (
                                <Check className="h-3.5 w-3.5 text-accent shrink-0" />
                              ) : (
                                <Square className="h-3.5 w-3.5 shrink-0 opacity-50" />
                              )}
                              <span className="truncate" title={item.title}>{item.title}</span>
                              {item.tier && (
                                <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 ml-auto shrink-0">
                                  {getTierLabel(item.tier)}
                                </Badge>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </ScrollArea>

          {/* Quick Actions */}
          <div className="p-3 border-t">
            <Button 
              onClick={handleStartDemoTour} 
              variant="outline" 
              size="sm" 
              className="w-full gap-2"
            >
              <Map className="h-4 w-4" />
              Start Demo Tour
            </Button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <motion.div 
            key={`${activeCategory}-${activeItem}`}
            variants={contentVariants}
            initial="hidden"
            animate="visible"
            className="max-w-4xl mx-auto p-6"
          >
            {/* Mobile Navigation */}
            <div className="md:hidden mb-4 space-y-3">
              {/* Mobile Export Buttons */}
              <div className="flex gap-2">
                <Button onClick={handlePrint} variant="outline" size="sm" className="flex-1 gap-1">
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </Button>
                <Button onClick={handleSavePDF} variant="outline" size="sm" className="flex-1 gap-1">
                  <FileText className="h-3.5 w-3.5" />
                  PDF
                </Button>
                <Button onClick={handleOpenPresentationDialog} variant="outline" size="sm" className="flex-1 gap-1">
                  <Presentation className="h-3.5 w-3.5" />
                  PPT
                </Button>
              </div>
              
              {/* Category Navigation */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {guideCategories.map((cat) => (
                  <Button
                    key={cat.id}
                    variant={cat.id === activeCategory ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setActiveItem(null);
                      stopSpeaking();
                    }}
                    className="shrink-0"
                  >
                    {cat.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Category Overview or Item Detail */}
            {!activeItem ? (
              <>
                {/* Category Header */}
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      {currentCategory.icon}
                    </div>
                    <div>
                      <h1 className="text-2xl md:text-3xl font-bold">{currentCategory.label}</h1>
                      <p className="text-muted-foreground">{currentCategory.description}</p>
                    </div>
                  </div>
                  
                  {/* TTS Button for Category */}
                  <Button
                    onClick={() => speakText(currentCategory.ttsScript, `cat-${currentCategory.id}`)}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    {isSpeaking && currentSpeakingId === `cat-${currentCategory.id}` ? (
                      <>
                        <VolumeX className="h-4 w-4" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4" />
                        Listen to Overview
                      </>
                    )}
                  </Button>
                </div>

                {/* Items Grid */}
                <div className="grid md:grid-cols-2 gap-4">
                  {currentCategory.items.map((item) => {
                    const isComplete = completedItems.includes(item.id);
                    
                    return (
                      <Card 
                        key={item.id} 
                        className={cn(
                          "cursor-pointer transition-all hover:shadow-md",
                          isComplete && "border-accent/50 bg-accent/5"
                        )}
                        onClick={() => setActiveItem(item.id)}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-lg flex items-center gap-2">
                              {isComplete && <Check className="h-4 w-4 text-accent" />}
                              {item.title}
                            </CardTitle>
                            <Badge variant="outline" className="text-xs">
                              {item.tier ? getTierLabel(item.tier) : "Free"}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground mb-3">{item.description}</p>
                          <div className="flex items-center justify-between">
                            <Button variant="ghost" size="sm" className="gap-1 text-primary">
                              Learn More <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                speakText(item.ttsScript, item.id);
                              }}
                            >
                              {isSpeaking && currentSpeakingId === item.id ? (
                                <Pause className="h-4 w-4" />
                              ) : (
                                <Volume2 className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                {/* Item Detail View */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveItem(null)}
                  className="mb-4 gap-1"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to {currentCategory.label}
                </Button>

                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{currentCategory.label}</Badge>
                    <Badge variant="outline">
                      {currentItem?.tier ? getTierLabel(currentItem.tier) : "Free"}
                    </Badge>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold mb-2">{currentItem?.title}</h1>
                  <p className="text-muted-foreground text-lg">{currentItem?.description}</p>
                </div>

                {/* TTS Controls */}
                <div className="flex gap-2 mb-6">
                  <Button
                    onClick={() => currentItem && speakText(currentItem.ttsScript, currentItem.id)}
                    variant="outline"
                    className="gap-2"
                  >
                    {isSpeaking && currentSpeakingId === currentItem?.id ? (
                      <>
                        <VolumeX className="h-4 w-4" />
                        Stop Audio
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4" />
                        Listen to Instructions
                      </>
                    )}
                  </Button>
                  <Button asChild variant="default" className="gap-2">
                    <Link to={currentItem?.href || "/"}>
                      <ExternalLink className="h-4 w-4" />
                      Open {currentItem?.title}
                    </Link>
                  </Button>
                </div>

                {/* Video */}
                {currentItem?.video && (
                  <Card className="mb-6 overflow-hidden">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2">
                          <Play className="h-4 w-4 text-primary" />
                          Video Walkthrough
                        </CardTitle>
                        {currentItem.videoNarration && (
                          <Button
                            onClick={() => speakText(currentItem.videoNarration!, `video-${currentItem.id}`)}
                            variant="outline"
                            size="sm"
                            className="gap-2"
                          >
                            {isSpeaking && currentSpeakingId === `video-${currentItem.id}` ? (
                              <>
                                <VolumeX className="h-4 w-4" />
                                Stop Narration
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-4 w-4" />
                                Listen to Narration
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                      {currentItem.videoNarration && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Click "Listen to Narration" for synced audio + video walkthrough
                        </p>
                      )}
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="relative group">
                        <video 
                          ref={videoRef}
                          src={currentItem.video} 
                          controls
                          muted
                          playsInline
                          className="w-full rounded-lg border"
                          poster={currentItem.screenshot}
                        >
                          Your browser does not support the video tag.
                        </video>
                        <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button asChild variant="secondary" size="sm">
                            <Link to={currentItem.href}>
                              <ExternalLink className="h-4 w-4 mr-2" />
                              Try It Now
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Screenshot (fallback when no video) */}
                {currentItem?.screenshot && !currentItem?.video && (
                  <Card className="mb-6 overflow-hidden">
                    <div className="relative group">
                      <img 
                        src={currentItem.screenshot} 
                        alt={`${currentItem.title} screenshot`}
                        className="w-full rounded-lg border"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <Button asChild variant="secondary">
                          <Link to={currentItem.href}>
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Try It Now
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Steps & Tips Grid */}
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  {/* How to Use */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Target className="h-5 w-5 text-primary" />
                        How to Use
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <ol className="space-y-3">
                        {currentItem?.steps.map((step, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-medium shrink-0">
                              {i + 1}
                            </span>
                            <span className="text-sm text-muted-foreground">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </CardContent>
                  </Card>

                  {/* Pro Tips */}
                  <Card className="bg-accent/5 border-accent/20">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-accent" />
                        Pro Tips
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <ul className="space-y-3">
                        {currentItem?.tips.map((tip, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="text-accent">💡</span>
                            <span className="text-sm text-muted-foreground">{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                {/* Action Bar */}
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="py-4">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                      <p className="text-sm text-muted-foreground">
                        Ready to try this feature?
                      </p>
                      <div className="flex items-center gap-3">
                        <Button asChild variant="outline" size="sm">
                          <Link to={currentItem?.href || "/"}>
                            <ExternalLink className="h-4 w-4 mr-1" />
                            Open {currentItem?.title}
                          </Link>
                        </Button>
                        <Button 
                          onClick={() => currentItem && markItemComplete(currentItem.id)}
                          disabled={currentItem ? completedItems.includes(currentItem.id) : false}
                          size="sm"
                          className="gap-1"
                        >
                          {currentItem && completedItems.includes(currentItem.id) ? (
                            <>
                              <Check className="h-4 w-4" />
                              Completed
                            </>
                          ) : (
                            <>
                              Mark Complete
                              <Check className="h-4 w-4" />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {/* Celebration for completing all */}
            {completedItems.length === totalItems && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-6"
              >
                <Card className="bg-gradient-to-r from-accent/10 to-primary/10 border-accent/30">
                  <CardContent className="py-6 text-center">
                    <div className="text-4xl mb-2">🎉</div>
                    <h3 className="text-xl font-bold text-accent-foreground mb-2">
                      You've Completed the User Guide!
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      You're now ready to master compliance with FDC Compliance Hub
                    </p>
                    <Button asChild>
                      <Link to="/command-center">
                        Go to Command Center
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </motion.div>
        </main>
      </div>
    </Layout>
  );
}
