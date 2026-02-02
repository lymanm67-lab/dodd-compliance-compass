// SEO Maintenance Checklist - Review Quarterly
// Last Updated: February 2025

export const seoMaintenanceChecklist = {
  lastReviewDate: "2025-02-02",
  nextReviewDate: "2025-05-02", // Quarterly
  
  competitors: [
    { name: "Brittco", url: "brittco.com", focus: "Billing", keywords: ["DODD billing", "Ohio DD billing software"] },
    { name: "Primary Solutions", url: "primarysolutions.com", focus: "EHR/Billing", keywords: ["DD EHR", "developmental disabilities software"] },
    { name: "AvePoint", url: "avepoint.com", focus: "Compliance (generic)", keywords: ["compliance management"] },
    { name: "Anecdotes", url: "anecdotes.ai", focus: "Compliance AI", keywords: ["compliance automation"] },
    { name: "ERP Solutions", url: "erpsolutions.com", focus: "Generic ERP", keywords: ["healthcare ERP"] }
  ],
  
  targetKeywords: {
    highPriority: [
      "Ohio DODD audit checklist",
      "DODD compliance software", 
      "Ohio DODD billing software",
      "DSP wages Ohio 2025",
      "Plan of Correction template DODD",
      "Ohio DD provider software"
    ],
    mediumPriority: [
      "DODD certification tracking",
      "Ohio Medicaid MCO billing",
      "837P claim generation Ohio",
      "EVV Ohio DODD",
      "DD provider audit preparation"
    ],
    longTail: [
      "Buckeye Health Plan billing codes",
      "CareSource Ohio claim submission",
      "T1019 billing Ohio",
      "DODD incident reporting requirements",
      "Ohio DD staff training requirements"
    ]
  },
  
  seoLandingPages: [
    { path: "/ohio-dodd-audit-checklist", target: "DODD audit checklist", status: "live" },
    { path: "/dodd-compliance-software", target: "DODD compliance software", status: "live" },
    { path: "/dsp-wages-ohio", target: "DSP wages Ohio", status: "live" },
    { path: "/plan-of-correction-template", target: "POC template", status: "live" },
    { path: "/ohio-dodd-billing-software", target: "DODD billing software", status: "live" },
    { path: "/ohio-evv-compliance", target: "EVV compliance Ohio", status: "live" }
  ],
  
  quarterlyTasks: [
    "Update year in page titles (e.g., '2025' → '2026')",
    "Review competitor keyword rankings",
    "Update DSP wage data from survey submissions",
    "Refresh FAQ content based on user questions",
    "Check for broken internal links",
    "Update service code rates if Ohio Medicaid changes",
    "Add new keywords for emerging competitor features",
    "Submit updated sitemap to Google Search Console"
  ],
  
  monthlyTasks: [
    "Check Google Search Console for crawl errors",
    "Review top performing pages and optimize",
    "Monitor competitor new features/pages",
    "Update meta descriptions for low CTR pages"
  ]
};

// Helper to check if SEO review is due
export function isSEOReviewDue(): boolean {
  const nextReview = new Date(seoMaintenanceChecklist.nextReviewDate);
  return new Date() >= nextReview;
}

// Helper to get days until next review
export function daysUntilSEOReview(): number {
  const nextReview = new Date(seoMaintenanceChecklist.nextReviewDate);
  const today = new Date();
  const diffTime = nextReview.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}
