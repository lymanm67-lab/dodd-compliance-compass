// Page-specific tour targets for the "Show Me How" interactive highlight feature
// Each page can define its own guided tour steps

export interface TourTarget {
  selector: string;
  title: string;
  description: string;
}

export interface PageTourConfig {
  featureName: string;
  targets: TourTarget[];
}

export const pageTourConfigs: Record<string, PageTourConfig> = {
  "/demo-training": {
    featureName: "Demo Training",
    targets: [
      {
        selector: "[data-demo='feature-cards']",
        title: "Step 1: Explore Features",
        description: "👆 Click any feature card to open it with sample data pre-loaded. Try the 'I WILL™ Commitment Tracker' first!",
      },
      {
        selector: "[data-demo='demo-tabs']",
        title: "Step 2: Browse Demo Data",
        description: "👆 Click these tabs to preview sample Commitments, Calendar events, and Certifications.",
      },
      {
        selector: "[data-demo='feature-cards'] .cursor-pointer:first-child button",
        title: "Step 3: Try It!",
        description: "👆 Click 'Explore' on any card to see the feature in action with sample data.",
      },
    ],
  },
  "/snapshot": {
    featureName: "Compliance Snapshot",
    targets: [
      {
        selector: "[data-demo='start-snapshot']",
        title: "View Demo Results",
        description: "👆 Click here to see sample compliance results and understand how the Snapshot works.",
      },
      {
        selector: "[data-demo='domain-tab']",
        title: "Navigate Domains",
        description: "👆 Click through the 5 SCALE domains to answer compliance questions for each area.",
      },
      {
        selector: "[data-tour='snapshot-calculate']",
        title: "Calculate Your Score",
        description: "👆 After answering all questions, click here to see your compliance status breakdown.",
      },
    ],
  },
  "/calendar": {
    featureName: "Compliance Calendar",
    targets: [
      {
        selector: "[data-demo='filter-type']",
        title: "Event Statistics",
        description: "👆 See at-a-glance stats for urgent deadlines, upcoming events, I WILL™ targets, and completed items.",
      },
      {
        selector: "[data-demo='add-event']",
        title: "Add Events",
        description: "👆 Click here to add new compliance events, reminders, or deadlines to your calendar.",
      },
      {
        selector: "[data-demo='calendar-event']",
        title: "Event Details",
        description: "👆 View event details, mark complete, or delete events from your calendar.",
      },
    ],
  },
  "/certifications": {
    featureName: "Certification Tracker",
    targets: [
      {
        selector: "[data-demo='staff-list']",
        title: "Staff Navigation",
        description: "👆 Use these tabs to switch between Dashboard, Staff, Certifications, and Alerts views.",
      },
      {
        selector: "[data-demo='add-staff']",
        title: "Manage Staff",
        description: "👆 Click the Staff tab to add team members and manage their information.",
      },
      {
        selector: "[data-demo='cert-alerts']",
        title: "Expiration Alerts",
        description: "👆 Check the Alerts tab to see which certifications are expiring soon.",
      },
    ],
  },
  "/site-prep": {
    featureName: "Site Prep Checklist",
    targets: [
      {
        selector: "[data-tour='prep-checklist']",
        title: "Preparation Checklist",
        description: "👆 Work through this checklist to ensure your site is ready for a compliance review.",
      },
      {
        selector: "[data-tour='prep-progress']",
        title: "Track Progress",
        description: "👆 See your overall preparation progress and identify areas needing attention.",
      },
      {
        selector: "[data-tour='prep-export']",
        title: "Export Report",
        description: "👆 Generate a PDF report of your site preparation status.",
      },
    ],
  },
  "/leader-clarity": {
    featureName: "Leader Clarity",
    targets: [
      {
        selector: "[data-tour='clarity-tabs']",
        title: "Navigation Tabs",
        description: "👆 Use these tabs to access Check-In, I CAN'T™/I WILL™ frameworks, Journal, and Self-Care tools.",
      },
      {
        selector: "[data-tour='iwill-tab']",
        title: "I WILL™ Framework",
        description: "👆 Click the 'I WILL™' tab to create actionable leadership commitments using the framework.",
      },
      {
        selector: "[data-tour='selfcare-tab']",
        title: "Self-Care Tools",
        description: "👆 Access breathing exercises, guided meditation, and wellness tracking in the Self-Care tab.",
      },
    ],
  },
  "/dashboard": {
    featureName: "Command Dashboard",
    targets: [
      {
        selector: "[data-tour='dashboard-metrics']",
        title: "Key Metrics",
        description: "👆 See your compliance health at a glance with these key performance indicators.",
      },
      {
        selector: "[data-tour='dashboard-alerts']",
        title: "Priority Alerts",
        description: "👆 Important deadlines and action items that need your attention.",
      },
      {
        selector: "[data-tour='dashboard-quick-actions']",
        title: "Quick Actions",
        description: "👆 Jump to common tasks directly from your dashboard.",
      },
    ],
  },
  "/command-center": {
    featureName: "FocusOS™ Command Center",
    targets: [
      {
        selector: "[data-tour='command-metrics']",
        title: "Compliance Metrics",
        description: "👆 View your key compliance metrics and status indicators at a glance.",
      },
      {
        selector: "[data-tour='command-journey']",
        title: "Success Journey",
        description: "👆 Track your progress on the path to audit success.",
      },
      {
        selector: "[data-tour='command-activity']",
        title: "Recent Activity",
        description: "👆 See your latest compliance actions and updates.",
      },
    ],
  },
  "/evaluate": {
    featureName: "Idea Evaluator",
    targets: [
      {
        selector: "[data-tour='idea-category']",
        title: "Select Your Idea Type",
        description: "👆 Choose what kind of change you're considering for your agency.",
      },
      {
        selector: "[data-tour='idea-description']",
        title: "Describe Your Idea",
        description: "👆 Explain what you want to do and why. Be specific for better results.",
      },
      {
        selector: "[data-tour='idea-submit']",
        title: "Get Your Evaluation",
        description: "👆 Submit to receive an AI-powered compliance risk assessment.",
      },
    ],
  },
  "/documents": {
    featureName: "Document Vault",
    targets: [
      {
        selector: "[data-tour='doc-upload']",
        title: "Upload Documents",
        description: "👆 Click here to upload compliance documents like policies and certificates.",
      },
      {
        selector: "[data-tour='doc-categories']",
        title: "Browse Categories",
        description: "👆 Filter documents by type to quickly find what you need.",
      },
      {
        selector: "[data-tour='doc-search']",
        title: "Search Documents",
        description: "👆 Use search to find specific documents by title or description.",
      },
    ],
  },
};

// Helper to get tour config for current route
export function getTourConfigForRoute(pathname: string): PageTourConfig | null {
  // Exact match first
  if (pageTourConfigs[pathname]) {
    return pageTourConfigs[pathname];
  }
  
  // Try without trailing slash
  const normalizedPath = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (pageTourConfigs[normalizedPath]) {
    return pageTourConfigs[normalizedPath];
  }
  
  return null;
}
