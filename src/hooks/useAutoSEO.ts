import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { pagesSEO } from "@/components/seo/PageSEO";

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
  "/scheduling": "commandCenter",
  "/expenses": "expenseTracker",
};

const SITE_NAME = "FocusOS™ DODD Compliance Platform";
const SITE_ORIGIN = "https://focusosapp.com";

export function useAutoSEO() {
  const location = useLocation();

  useEffect(() => {
    // Always update canonical URL for every route
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    const path = location.pathname === "/" ? "/" : location.pathname.replace(/\/$/, "");
    canonical.setAttribute("href", `${SITE_ORIGIN}${path}`);

    // Update og:url
    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement("meta");
      ogUrl.setAttribute("property", "og:url");
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute("content", `${SITE_ORIGIN}${path}`);

    // Apply page-specific SEO if mapped
    const seoKey = ROUTE_SEO_MAP[location.pathname];
    if (!seoKey) return;

    const seo = pagesSEO[seoKey];
    if (!seo) return;

    document.title = seo.title.includes(SITE_NAME) ? seo.title : `${seo.title} | ${SITE_NAME}`;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", seo.description);

    let metaKeys = document.querySelector('meta[name="keywords"]');
    if (!metaKeys) {
      metaKeys = document.createElement("meta");
      metaKeys.setAttribute("name", "keywords");
      document.head.appendChild(metaKeys);
    }
    metaKeys.setAttribute("content", seo.keywords);
  }, [location.pathname]);
}
