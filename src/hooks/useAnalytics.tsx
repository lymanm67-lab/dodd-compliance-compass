import { useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";

// Analytics event types
type AnalyticsEvent = {
  name: string;
  properties?: Record<string, string | number | boolean>;
};

// Configuration for analytics providers
const ANALYTICS_CONFIG = {
  // Google Analytics 4
  ga4MeasurementId: import.meta.env.VITE_GA4_MEASUREMENT_ID || '',
  // Google Ads
  googleAdsId: 'AW-17974811610',
  // Enable/disable analytics
  enabled: import.meta.env.PROD || import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
};

// Initialize Google Analytics
function initGA4() {
  const trackingId = ANALYTICS_CONFIG.ga4MeasurementId || ANALYTICS_CONFIG.googleAdsId;
  if (!trackingId || typeof window === 'undefined') return;
  
  // Check if already loaded
  if (window.gtag) return;

  // Load gtag script
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${trackingId}`;
  document.head.appendChild(script);

  // Initialize gtag
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(...args: unknown[]) {
    window.dataLayer.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', ANALYTICS_CONFIG.ga4MeasurementId, {
    send_page_view: false,
    anonymize_ip: true,
    cookie_flags: 'SameSite=None;Secure',
  });

  // Configure Google Ads
  if (ANALYTICS_CONFIG.googleAdsId) {
    window.gtag('config', ANALYTICS_CONFIG.googleAdsId);
  }
}

// Track page view
function trackPageView(path: string, title?: string) {
  if (!ANALYTICS_CONFIG.enabled) return;

  // Google Analytics 4
  if (window.gtag && ANALYTICS_CONFIG.ga4MeasurementId) {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_title: title || document.title,
      page_location: window.location.href,
    });
  }

  // Console log in development
  if (import.meta.env.DEV) {
    console.log('[Analytics] Page View:', { path, title });
  }
}

// Track custom event
function trackEvent(event: AnalyticsEvent) {
  if (!ANALYTICS_CONFIG.enabled) return;

  // Google Analytics 4
  if (window.gtag && ANALYTICS_CONFIG.ga4MeasurementId) {
    window.gtag('event', event.name, event.properties);
  }

  // Console log in development
  if (import.meta.env.DEV) {
    console.log('[Analytics] Event:', event);
  }
}

// Track user timing
function trackTiming(name: string, value: number, category?: string) {
  if (!ANALYTICS_CONFIG.enabled) return;

  if (window.gtag && ANALYTICS_CONFIG.ga4MeasurementId) {
    window.gtag('event', 'timing_complete', {
      name,
      value,
      event_category: category,
    });
  }
}

// Track exceptions/errors
function trackError(description: string, fatal: boolean = false) {
  if (!ANALYTICS_CONFIG.enabled) return;

  if (window.gtag && ANALYTICS_CONFIG.ga4MeasurementId) {
    window.gtag('event', 'exception', {
      description,
      fatal,
    });
  }
}

// Set user properties
function setUserProperties(properties: Record<string, string | number | boolean>) {
  if (!ANALYTICS_CONFIG.enabled) return;

  if (window.gtag && ANALYTICS_CONFIG.ga4MeasurementId) {
    window.gtag('set', 'user_properties', properties);
  }
}

// Custom hook for analytics
export function useAnalytics() {
  const location = useLocation();

  // Initialize analytics on mount
  useEffect(() => {
    if (ANALYTICS_CONFIG.enabled) {
      initGA4();
    }
  }, []);

  // Track page views on route change
  useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname]);

  // Memoized tracking functions
  const track = useCallback((eventName: string, properties?: Record<string, string | number | boolean>) => {
    trackEvent({ name: eventName, properties });
  }, []);

  const trackClick = useCallback((elementName: string, properties?: Record<string, string | number | boolean>) => {
    trackEvent({
      name: 'click',
      properties: { element: elementName, ...properties },
    });
  }, []);

  const trackFormSubmit = useCallback((formName: string, success: boolean, properties?: Record<string, string | number | boolean>) => {
    trackEvent({
      name: 'form_submit',
      properties: { form_name: formName, success, ...properties },
    });
  }, []);

  const trackConversion = useCallback((conversionName: string, value?: number, properties?: Record<string, string | number | boolean>) => {
    trackEvent({
      name: 'conversion',
      properties: { conversion_name: conversionName, value, ...properties },
    });
  }, []);

  const trackSearch = useCallback((searchTerm: string, resultsCount?: number) => {
    trackEvent({
      name: 'search',
      properties: { search_term: searchTerm, results_count: resultsCount },
    });
  }, []);

  const trackDownload = useCallback((fileName: string, fileType: string) => {
    trackEvent({
      name: 'file_download',
      properties: { file_name: fileName, file_type: fileType },
    });
  }, []);

  const trackVideoPlay = useCallback((videoName: string, videoId?: string) => {
    trackEvent({
      name: 'video_start',
      properties: { video_name: videoName, video_id: videoId },
    });
  }, []);

  return {
    track,
    trackClick,
    trackFormSubmit,
    trackConversion,
    trackSearch,
    trackDownload,
    trackVideoPlay,
    trackTiming,
    trackError,
    setUserProperties,
  };
}

// Provider component for analytics initialization
export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const { } = useAnalytics();
  return <>{children}</>;
}

// Declare gtag on window
declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    dataLayer: unknown[];
  }
}
