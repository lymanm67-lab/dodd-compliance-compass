import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { pagesSEO } from "@/components/seo/PageSEO";

/**
 * Route-to-SEO key mapping for pages that don't have explicit PageSEOConfig.
 * This auto-sets document.title and meta description based on current route.
 */
const ROUTE_SEO_MAP: Record<string, keyof typeof pagesSEO> = {
  "/billing": "billing",
  "/evv": "evv",
  "/ehr": "ehr",
  "/hr-hub": "hrHub",
  "/incident-reporting": "incidentReporting",
  "/digital-labor": "digitalLabor",
  "/email-marketing": "emailMarketing",
  "/affiliate": "affiliate",
  "/county-board-portal": "countyBoard",
  "/indiana": "indiana",
  "/bulk-import": "bulkImport",
  "/compliance-pdf-report": "compliancePDF",
  "/payroll-integrations": "payrollIntegrations",
  "/changelog": "changelog",
  "/notifications": "notifications",
  "/profile": "profile",
  "/faq": "faq",
  "/achievements": "achievements",
  "/waiver-comparison": "waiverComparison",
  "/dodd-forms": "doddForms",
  "/mco-credentialing": "mcoCredentialing",
  "/odh-licensure": "odhLicensure",
  "/succession-planning": "successionPlanning",
  "/training-matrix": "trainingMatrix",
  "/consultant-dashboard": "consultantDashboard",
  "/community": "communityForum",
  "/expenses": "expenseTracker",
  "/group-coaching": "groupCoaching",
  "/first-30-days": "first30Days",
  "/install": "install",
  "/referral-program": "referralProgram",
  "/verify": "staffVerification",
  "/live-polls": "livePoll",
  "/roadmap": "platformRoadmap",
  "/command-center": "commandCenter",
};

const SITE_NAME = "FocusOS™ DODD Compliance Platform";

/**
 * Auto-applies SEO meta tags for pages that don't explicitly use PageSEOConfig.
 * Place this in a top-level layout component (e.g., App.tsx or ConditionalLayout).
 */
export function useAutoSEO() {
  const location = useLocation();

  useEffect(() => {
    const seoKey = ROUTE_SEO_MAP[location.pathname];
    if (!seoKey) return;

    const seo = pagesSEO[seoKey];
    if (!seo) return;

    // Set title
    document.title = seo.title.includes(SITE_NAME) ? seo.title : `${seo.title} | ${SITE_NAME}`;

    // Set or create meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", seo.description);

    // Set or create meta keywords
    let metaKeys = document.querySelector('meta[name="keywords"]');
    if (!metaKeys) {
      metaKeys = document.createElement("meta");
      metaKeys.setAttribute("name", "keywords");
      document.head.appendChild(metaKeys);
    }
    metaKeys.setAttribute("content", seo.keywords);
  }, [location.pathname]);
}