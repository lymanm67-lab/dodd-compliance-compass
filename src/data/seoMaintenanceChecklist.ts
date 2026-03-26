// SEO Maintenance Checklist - Review Quarterly
// Last Updated: March 2026

export const seoMaintenanceChecklist = {
  lastReviewDate: "2026-03-26",
  nextReviewDate: "2026-06-26", // Quarterly
  
  competitors: [
    { name: "Therap", url: "therapservices.net", focus: "DD Documentation/EHR", keywords: ["DD documentation software", "IDD service tracking"] },
    { name: "Sandata", url: "sandata.com", focus: "EVV/Home Care", keywords: ["EVV software", "home care technology"] },
    { name: "HHAeXchange", url: "hhaexchange.com", focus: "Home Care Platform", keywords: ["home care management", "Medicaid EVV"] },
    { name: "Brittco", url: "brittco.com", focus: "DD Billing", keywords: ["DODD billing", "Ohio DD billing software"] },
    { name: "Primary Solutions", url: "primarysolutions.com", focus: "EHR/Billing", keywords: ["DD EHR", "developmental disabilities software"] },
    { name: "ClearCare/WellSky", url: "wellsky.com", focus: "Personal Care", keywords: ["personal care software", "home health platform"] },
  ],
  
  targetKeywords: {
    highPriority: [
      "Ohio DODD audit checklist",
      "DODD compliance software", 
      "Ohio DODD billing software",
      "DSP wages Ohio 2026",
      "Plan of Correction template DODD",
      "Ohio DD provider software",
      "HCBS compliance platform",
      "DD provider scheduling software",
    ],
    mediumPriority: [
      "DODD certification tracking",
      "Ohio Medicaid MCO billing",
      "837P claim generation Ohio",
      "EVV Ohio DODD",
      "DD provider audit preparation",
      "multi-state HCBS compliance",
      "caregiver scheduling software",
      "home health route optimization",
      "executive dashboard DD providers",
    ],
    longTail: [
      "Buckeye Health Plan billing codes",
      "CareSource Ohio claim submission",
      "T1019 billing Ohio",
      "DODD incident reporting requirements",
      "Ohio DD staff training requirements",
      "EVV to payroll integration HCBS",
      "SOC 2 compliance DD providers",
      "OASIS-E1 clinical documentation",
      "multi-location agency management DD",
      "referral pipeline DD services",
    ]
  },
  
  seoLandingPages: [
    { path: "/ohio-dodd-audit-checklist", target: "DODD audit checklist", status: "live" },
    { path: "/dodd-compliance-software", target: "DODD compliance software", status: "live" },
    { path: "/dsp-wages-ohio", target: "DSP wages Ohio", status: "live" },
    { path: "/plan-of-correction-template", target: "POC template", status: "live" },
    { path: "/ohio-dodd-billing-software", target: "DODD billing software", status: "live" },
    { path: "/ohio-evv-compliance", target: "EVV compliance Ohio", status: "live" },
    // Enterprise feature pages (Phase 1-4)
    { path: "/multi-location", target: "multi-location management", status: "live" },
    { path: "/report-builder", target: "custom reporting DD", status: "live" },
    { path: "/scheduling", target: "caregiver scheduling", status: "live" },
    { path: "/executive-dashboard", target: "executive KPI dashboard", status: "live" },
    { path: "/multi-state", target: "multi-state compliance", status: "live" },
    { path: "/route-optimization", target: "home care route planning", status: "live" },
    { path: "/security-compliance", target: "SOC 2 readiness", status: "live" },
    { path: "/payroll-integrations", target: "EVV payroll integration", status: "live" },
  ],
  
  quarterlyTasks: [
    "Update year in page titles (e.g., '2025' → '2026')",
    "Review competitor keyword rankings (Therap, Sandata, HHAeXchange)",
    "Update DSP wage data from survey submissions",
    "Refresh FAQ content based on user questions",
    "Check for broken internal links across 60+ routes",
    "Update service code rates if Ohio Medicaid changes",
    "Add new keywords for emerging competitor features",
    "Submit updated sitemap to Google Search Console",
    "Audit new enterprise pages for meta descriptions and OG tags",
    "Review multi-state landing page SEO for IN, PA, MI, KY, WV",
  ],
  
  monthlyTasks: [
    "Check Google Search Console for crawl errors",
    "Review top performing pages and optimize",
    "Monitor competitor new features/pages",
    "Update meta descriptions for low CTR pages",
    "Verify canonical tags on all enterprise feature pages",
    "Check blog post indexing status",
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
