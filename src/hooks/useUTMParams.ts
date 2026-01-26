import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

export interface UTMParams {
  source: string | null;
  medium: string | null;
  campaign: string | null;
  content: string | null;
  term: string | null;
}

export type TrafficSource = "paid" | "search" | "social" | "referral" | "direct" | "email";

export function useUTMParams() {
  const [searchParams] = useSearchParams();
  const [utmParams, setUtmParams] = useState<UTMParams>({
    source: null,
    medium: null,
    campaign: null,
    content: null,
    term: null,
  });

  useEffect(() => {
    const params: UTMParams = {
      source: searchParams.get("utm_source"),
      medium: searchParams.get("utm_medium"),
      campaign: searchParams.get("utm_campaign"),
      content: searchParams.get("utm_content"),
      term: searchParams.get("utm_term"),
    };
    
    setUtmParams(params);

    // Store in sessionStorage for persistence across page navigation
    if (params.source || params.medium || params.campaign) {
      sessionStorage.setItem("utm_params", JSON.stringify(params));
    }
  }, [searchParams]);

  // Check sessionStorage for previously captured UTMs
  useEffect(() => {
    if (!utmParams.source && !utmParams.medium) {
      const stored = sessionStorage.getItem("utm_params");
      if (stored) {
        try {
          setUtmParams(JSON.parse(stored));
        } catch {
          // Ignore parse errors
        }
      }
    }
  }, [utmParams.source, utmParams.medium]);

  const getTrafficSource = (): TrafficSource => {
    const { source, medium } = utmParams;
    
    // Paid traffic detection
    if (medium === "cpc" || medium === "ppc" || medium === "paid" || 
        medium === "paidsocial" || medium === "display" ||
        source === "google_ads" || source === "facebook_ads" || 
        source === "linkedin_ads" || source === "bing_ads") {
      return "paid";
    }
    
    // Social traffic
    if (medium === "social" || source === "facebook" || source === "linkedin" || 
        source === "twitter" || source === "instagram") {
      return "social";
    }
    
    // Email traffic
    if (medium === "email" || source === "newsletter" || source === "email") {
      return "email";
    }
    
    // Referral traffic
    if (medium === "referral" || source) {
      return "referral";
    }
    
    // Check for organic search referrer
    if (typeof document !== "undefined") {
      const referrer = document.referrer;
      if (referrer.includes("google.com") || referrer.includes("bing.com") || 
          referrer.includes("yahoo.com") || referrer.includes("duckduckgo.com")) {
        return "search";
      }
    }
    
    return "direct";
  };

  const isPaidTraffic = (): boolean => getTrafficSource() === "paid";
  const isSearchTraffic = (): boolean => getTrafficSource() === "search";

  return {
    utmParams,
    trafficSource: getTrafficSource(),
    isPaidTraffic: isPaidTraffic(),
    isSearchTraffic: isSearchTraffic(),
  };
}
