import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type SubscriptionTier = "free" | "starter" | "growth" | "professional" | "agency" | "enterprise"; // "free" = no active subscription

interface SubscriptionState {
  subscribed: boolean;
  tier: SubscriptionTier;
  subscriptionEnd: string | null;
  isConsultingClient: boolean;
  isTrial: boolean;
  trialEnd: string | null;
  loading: boolean;
  error: string | null;
}

interface SubscriptionContextType extends SubscriptionState {
  checkSubscription: () => Promise<void>;
  createCheckout: (priceId: string, isAnnual?: boolean, couponId?: string, mode?: "subscription" | "payment") => Promise<string | null>;
  openCustomerPortal: () => Promise<void>;
  hasFeatureAccess: (feature: string) => boolean;
}

// Feature access by tier
const TIER_FEATURES: Record<SubscriptionTier, string[]> = {
  free: [
    "static_resources", "basic_training", "dodd_changes_basic",
    "mui_reporting_basic", "waiver_comparison", "lifecourse_framework",
    "county_boards_directory", "provider_search", "county_map",
    // Agency Lifecycle - Free
    "agency_starting_basic", "agency_sustaining_basic",
    // Sustaining Page - Free (Assessment + Daily/Weekly)
    "sustaining_assessment", "sustaining_daily_weekly",
    // Agency Types - Free (basic info only)
    "agency_types_basic",
    // NEW: Loan Provider Integration (free lead magnet)
    "loan_provider_integration",
    // NEW: DSP Survey submission (free - lead capture)
    "dsp_survey_submit",
    // NEW: Expense Tracker - Basic (manual entry only, free lead magnet)
    "expense_tracker_basic"
  ],
  starter: [
    "snapshot_limited", "static_resources", "basic_training", "dodd_changes_basic",
    "mui_reporting_basic", "waiver_comparison", "lifecourse_framework",
    "county_boards_directory", "provider_search", "county_map",
    // Agency Lifecycle - Starter
    "agency_starting_basic", "agency_sustaining_basic",
    // Sustaining Page - Starter (+ Monthly)
    "sustaining_assessment", "sustaining_daily_weekly", "sustaining_monthly",
    // Agency Types - Starter
    "agency_types_basic",
    // NEW: Loan Provider Integration
    "loan_provider_integration",
    "dsp_survey_submit",
    // NEW: Expense Tracker - Basic (manual entry)
    "expense_tracker_basic"
  ],
  growth: [
    "snapshot_limited", "static_resources", "basic_training", "dodd_changes_basic",
    "mui_reporting_basic", "waiver_comparison", "lifecourse_framework",
    "county_boards_directory", "provider_search", "county_map",
    "county_favorites", "county_contact_forms",
    "idea_evaluator_limited", "saved_ideas", "compliance_calendar",
    "incident_reporting", // MUI Incident Workflow
    // Agency Lifecycle - Growth
    "agency_starting_full", "agency_sustaining_full", "audit_scenarios_limited",
    // Sustaining Page - Growth (+ Quarterly/Annual, Huddle, Reminders)
    "sustaining_assessment", "sustaining_daily_weekly", "sustaining_monthly",
    "sustaining_quarterly_annual", "sustaining_weekly_huddle", "sustaining_reminder_setup",
    // Agency Types with Lifecycle - Growth
    "agency_types_lifecycle", "youth_housing_lifecycle",
    // NEW: Growth tier features
    "loan_provider_integration",
    "county_board_tracker",
    "mobile_clock_in",
    // NEW: 99-score enablers (Growth tier)
    "dsp_survey_submit", "dsp_compensation_basic",
    "provider_health_score", "peer_benchmarking", "roi_calculator",
    // NEW: Expense Tracker - AI scan + reports (Growth)
    "expense_tracker_basic", "expense_tracker_ai", "expense_tracker_reports"
  ],
  professional: [
    "snapshot_unlimited", "static_resources", "basic_training", "dodd_changes_basic",
    "mui_reporting_full", "waiver_comparison", "lifecourse_framework",
    "county_boards_directory", "provider_search", "county_map",
    "county_favorites", "county_contact_forms", "county_comparison",
    "idea_evaluator_unlimited", "saved_ideas", "compliance_calendar",
    "pdf_exports", "certification_tracker", "site_prep", "live_dodd_sync",
    "incident_reporting", // MUI Incident Workflow
    // Agency Lifecycle - Professional
    "agency_starting_full", "agency_sustaining_full", "audit_scenarios_full", "agency_succession_basic",
    // Sustaining Page - Professional (+ Audit Scenarios, HR Hub Basic, PDF Export)
    "sustaining_assessment", "sustaining_daily_weekly", "sustaining_monthly",
    "sustaining_quarterly_annual", "sustaining_weekly_huddle", "sustaining_reminder_setup",
    "sustaining_audit_scenarios", "sustaining_hr_hub_basic", "sustaining_pdf_export",
    // Agency Types with Full Lifecycle - Professional
    "agency_types_lifecycle", "youth_housing_lifecycle", "youth_housing_advanced",
    // NEW: Professional tier features
    "loan_provider_integration",
    "county_board_tracker",
    "mobile_clock_in",
    "staff_retention_dashboard",
    "mco_claim_submission",
    // NEW: 99-score enablers (Professional tier - full analytics)
    "dsp_survey_submit", "dsp_compensation_basic", "dsp_compensation_full",
    "provider_health_score", "peer_benchmarking", "roi_calculator",
    // NEW: Expense Tracker - Full (exports + billable tracking)
    "expense_tracker_basic", "expense_tracker_ai", "expense_tracker_reports", 
    "expense_tracker_exports", "expense_tracker_billable",
    // Video script generation (Pro+)
    "video_script_generation"
  ],
  agency: [
    "snapshot_unlimited", "static_resources", "basic_training",
    "mui_reporting_full", "waiver_comparison", "lifecourse_framework",
    "county_boards_directory", "provider_search", "county_map",
    "county_favorites", "county_contact_forms", "county_comparison",
    "idea_evaluator_unlimited", "saved_ideas", "compliance_calendar",
    "pdf_exports", "certification_tracker", "site_prep", "live_dodd_sync",
    "document_vault", "poc_helper", "iwill_tracker", "mindset_tools", "ai_assistant",
    "dodd_changes_full", "agency_startup_full",
    "incident_reporting", // MUI Incident Workflow
    // Agency Lifecycle - Agency
    "agency_starting_full", "agency_sustaining_full", "audit_scenarios_full", "agency_succession_full",
    // Sustaining Page - Agency (Full Access including HR Hub Full, Networking, History)
    "sustaining_assessment", "sustaining_daily_weekly", "sustaining_monthly",
    "sustaining_quarterly_annual", "sustaining_weekly_huddle", "sustaining_reminder_setup",
    "sustaining_audit_scenarios", "sustaining_hr_hub_basic", "sustaining_hr_hub_full",
    "sustaining_pdf_export", "sustaining_networking", "sustaining_assessment_history",
    // Agency Types with Full Lifecycle & Advanced - Agency
    "agency_types_lifecycle", "youth_housing_lifecycle", "youth_housing_advanced", "youth_housing_full",
    // NEW: Agency tier features
    "loan_provider_integration",
    "county_board_tracker",
    "mobile_clock_in",
    "staff_retention_dashboard",
    "mco_claim_submission",
    "revenue_forecasting",
    "legal_document_templates",
    "family_portal",
    // NEW: 99-score enablers (Agency tier - full analytics)
    "dsp_survey_submit", "dsp_compensation_basic", "dsp_compensation_full",
    "provider_health_score", "peer_benchmarking", "roi_calculator",
    // NEW: Expense Tracker - Full (Agency tier)
    "expense_tracker_basic", "expense_tracker_ai", "expense_tracker_reports", 
    "expense_tracker_exports", "expense_tracker_billable",
    // Video script generation (Pro+)
    "video_script_generation",
    // Outreach call preview (Agency+)
    "outreach_call_preview"
  ],
  enterprise: [
    "snapshot_unlimited", "static_resources", "basic_training",
    "mui_reporting_full", "waiver_comparison", "lifecourse_framework",
    "county_boards_directory", "provider_search", "county_map",
    "county_favorites", "county_contact_forms", "county_comparison",
    "idea_evaluator_unlimited", "saved_ideas", "compliance_calendar",
    "pdf_exports", "certification_tracker", "site_prep", "live_dodd_sync",
    "document_vault", "poc_helper", "iwill_tracker", "mindset_tools", "ai_assistant",
    "dodd_changes_full", "agency_startup_full",
    "teams", "command_dashboard", "progress_analytics", "priority_support",
    "incident_reporting", // MUI Incident Workflow
    // Agency Lifecycle - Enterprise
    "agency_starting_full", "agency_sustaining_full", "audit_scenarios_full", "agency_succession_full",
    // Sustaining Page - Enterprise (Full Access)
    "sustaining_assessment", "sustaining_daily_weekly", "sustaining_monthly",
    "sustaining_quarterly_annual", "sustaining_weekly_huddle", "sustaining_reminder_setup",
    "sustaining_audit_scenarios", "sustaining_hr_hub_basic", "sustaining_hr_hub_full",
    "sustaining_pdf_export", "sustaining_networking", "sustaining_assessment_history",
    // Agency Types with Full Lifecycle & All Features - Enterprise
    "agency_types_lifecycle", "youth_housing_lifecycle", "youth_housing_advanced", "youth_housing_full",
    // NEW: Enterprise tier features (ALL features)
    "loan_provider_integration",
    "county_board_tracker",
    "mobile_clock_in",
    "staff_retention_dashboard",
    "mco_claim_submission",
    "revenue_forecasting",
    "legal_document_templates",
    "family_portal",
    "buyer_marketplace",
    "payroll_integration",
    // NEW: 99-score enablers (Enterprise tier - ALL analytics + churn)
    "dsp_survey_submit", "dsp_compensation_basic", "dsp_compensation_full",
    "provider_health_score", "peer_benchmarking", "roi_calculator",
    "churn_prediction_alerts",
    // NEW: Expense Tracker - Full (Enterprise tier)
    "expense_tracker_basic", "expense_tracker_ai", "expense_tracker_reports", 
    "expense_tracker_exports", "expense_tracker_billable",
    // Video features (Enterprise = full worker, Pro+ = script only)
    "video_script_generation", "video_worker",
    // Outreach call preview (Agency+)
    "outreach_call_preview"
  ],
};

// Price configuration - Quarterly billing (prevents quick churn) with 15% annual discount
export const SUBSCRIPTION_TIERS: Record<string, {
  name: string;
  quarterlyPrice: number;
  annualPrice: number;
  monthlyEquivalent: number;
  annualMonthlyEquivalent: number;
  annualDiscount: number;
  priceId: string;
  annualPriceId: string;
  productId: string;
  features: string[];
  popular?: boolean;
  tagline?: string;
  clientRange?: string;
  trialDays?: number;
}> = {
  starter: {
    name: "Starter",
    quarterlyPrice: 447,
    annualPrice: 1609,
    monthlyEquivalent: 149,
    annualMonthlyEquivalent: 134,
    annualDiscount: 10,
    priceId: "price_1TUu8tKM3bFtsNWNOpl1AJck",
    annualPriceId: "price_1TUtA0KM3bFtsNWNNGwq00lt",
    productId: "prod_UTqfMldk9yY9aX",
    tagline: "Solo providers (<4 clients)",
    clientRange: "<4 clients",
    trialDays: 15,
    features: [
      "Operations Assessment",
      "Daily/Weekly Checklists",
      "Warning Indicators",
      "Static compliance resources",
      "Loan Provider Integration",
    ],
  },
  growth: {
    name: "Growth",
    quarterlyPrice: 627,
    annualPrice: 2257,
    monthlyEquivalent: 209,
    annualMonthlyEquivalent: 188,
    annualDiscount: 10,
    priceId: "price_1Sw7GMLMtnFcNpvTeB5ieIeX",
    annualPriceId: "price_1Sy7XhLMtnFcNpvTQdId5e8O",
    productId: "prod_Ttv6Png8nsxHtE",
    tagline: "Small agencies (5-15 clients)",
    clientRange: "5-15 clients",
    trialDays: 15,
    features: [
      "Everything in Starter",
      "EVV Mobile Clock-In",
      "County Board Tracker",
      "Compliance Reminders",
      "Quarterly/Annual Cycles",
      "Weekly Huddle Agendas",
    ],
  },
  professional: {
    name: "Professional",
    quarterlyPrice: 1047.15,
    annualPrice: 3769.74,
    monthlyEquivalent: 349.05,
    annualMonthlyEquivalent: 314.15,
    annualDiscount: 10,
    priceId: "price_1TYVLXKM3bFtsNWNQGr8HA9q",
    annualPriceId: "price_1TYVLaKM3bFtsNWNgqh5KdiG",
    productId: "prod_UTqmvCPmU0Dc72",
    tagline: "Mid-size agencies (5-15 clients)",
    clientRange: "5-15 clients",
    trialDays: 15,
    features: [
      "Everything in Starter",
      "EVV Mobile Clock-In",
      "County Board Tracker",
      "Compliance Reminders",
      "837P Claims Automation",
      "MCO Claim Submission",
      "Staff Retention Dashboard",
      "Full Audit Scenarios",
      "PDF/Print Exports",
      "Basic HR Hub",
      "Weekly Group Coaching (Office Hours, recorded)",
      "Private Provider Community Access",
      "On-Demand Coaching Library",
    ],
  },
  agency: {
    name: "Agency",
    quarterlyPrice: 1467.50,
    annualPrice: 5283,
    monthlyEquivalent: 489.17,
    annualMonthlyEquivalent: 440.25,
    annualDiscount: 10,
    priceId: "price_1TYVLeKM3bFtsNWNgrltHT3G",
    annualPriceId: "price_1TYVLhKM3bFtsNWNDtsEJMFj",
    productId: "prod_UTqnlLS31JBiTc",
    tagline: "Large agencies (15-30 clients)",
    clientRange: "15-30 clients",
    trialDays: 15,
    features: [
      "Everything in Professional",
      "Revenue Forecasting",
      "Legal Document Templates",
      "Family Portal",
      "Full HR Hub Access",
      "Vendor Partner Network (Payroll, MCO, Insurance, Lending)",
      "Audit Readiness History",
      "Monthly 1:1 Strategy Call (30 min)",
      "Priority Slack/DM Support",
    ],
    popular: true,
  },
  enterprise: {
    name: "Enterprise",
    quarterlyPrice: 2517,
    annualPrice: 9061.20,
    monthlyEquivalent: 839,
    annualMonthlyEquivalent: 755.10,
    annualDiscount: 10,
    priceId: "price_1TYVLlKM3bFtsNWNL6wrIs5h",
    annualPriceId: "price_1TYVLoKM3bFtsNWNfYB3FBw2",
    productId: "prod_UTs68Ddt0nPU2R",
    tagline: "Multi-location (30+ clients)",
    clientRange: "30+ clients",
    trialDays: 15,
    features: [
      "Everything in Agency",
      "Unlimited Seats (no per-seat fees)",
      "Multi-Location & Multi-State Support",
      "Buyer Marketplace",
      "Payroll Integration (QuickBooks, Gusto, ADP)",
      "Teams & Collaboration",
      "Command Dashboard",
      "White-Label Options",
      "API Access & Webhooks",
      "SOC 2 Compliance Tracking",
      "Custom SSO / SAML",
      "Dedicated Success Manager",
      "Quarterly Executive Business Review",
      "24/7 Priority Support",
      "Custom Onboarding & Training",
    ],
  },
};

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { user, session } = useAuth();
  const [state, setState] = useState<SubscriptionState>({
    subscribed: false,
    tier: "free",
    subscriptionEnd: null,
    isConsultingClient: false,
    isTrial: false,
    trialEnd: null,
    loading: true,
    error: null,
  });

  const checkSubscription = useCallback(async () => {
    if (!user) {
      setState(prev => ({ 
        ...prev, 
        subscribed: false, 
        tier: "free", 
        loading: false 
      }));
      return;
    }

    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      // Always get a fresh session to ensure token is valid
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !sessionData.session?.access_token) {
        // Try to refresh the session
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
        
        if (refreshError || !refreshData.session?.access_token) {
          console.error("Session refresh failed:", refreshError);
          setState(prev => ({ 
            ...prev, 
            subscribed: false, 
            tier: "free", 
            loading: false,
            error: "Session expired. Please log in again."
          }));
          return;
        }
      }
      
      // Get the current session after potential refresh
      const { data: currentSession } = await supabase.auth.getSession();
      const accessToken = currentSession.session?.access_token;
      
      if (!accessToken) {
        setState(prev => ({ 
          ...prev, 
          subscribed: false, 
          tier: "free", 
          loading: false 
        }));
        return;
      }
      
      const { data, error } = await supabase.functions.invoke("check-subscription", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (error) {
        // Check if it's a JWT error and try to refresh once more
        const errorMessage = error.message || '';
        if (errorMessage.includes('JWT') || errorMessage.includes('token')) {
          const { data: retrySession } = await supabase.auth.refreshSession();
          if (retrySession.session?.access_token) {
            const { data: retryData, error: retryError } = await supabase.functions.invoke("check-subscription", {
              headers: {
                Authorization: `Bearer ${retrySession.session.access_token}`,
              },
            });
            
            if (!retryError && retryData) {
              setState({
                subscribed: retryData.subscribed,
                tier: retryData.tier as SubscriptionTier,
                subscriptionEnd: retryData.subscription_end,
                isConsultingClient: retryData.is_consulting_client || false,
                isTrial: retryData.is_trial || false,
                trialEnd: retryData.trial_end || null,
                loading: false,
                error: null,
              });
              return;
            }
          }
        }
        throw error;
      }

      setState({
        subscribed: data.subscribed,
        tier: data.tier as SubscriptionTier,
        subscriptionEnd: data.subscription_end,
        isConsultingClient: data.is_consulting_client || false,
        isTrial: data.is_trial || false,
        trialEnd: data.trial_end || null,
        loading: false,
        error: null,
      });
    } catch (error) {
      console.error("Error checking subscription:", error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : "Failed to check subscription",
      }));
    }
  }, [user]);

  const createCheckout = useCallback(async (priceId: string, isAnnual = false, couponId?: string, mode?: "subscription" | "payment"): Promise<string | null> => {
    if (!session?.access_token) {
      throw new Error("You must be logged in to subscribe");
    }

    // Check for referral code in URL or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const referralCode = urlParams.get("ref") || localStorage.getItem("focusos_referral_code") || undefined;

    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { priceId, isAnnual, couponId, referralCode, mode },
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;
      // Clear stored referral code after successful checkout creation
      if (referralCode) localStorage.removeItem("focusos_referral_code");
      return data.url;
    } catch (error) {
      console.error("Error creating checkout:", error);
      throw error;
    }
  }, [session?.access_token]);

  const openCustomerPortal = useCallback(async () => {
    if (!session?.access_token) {
      throw new Error("You must be logged in to manage subscription");
    }

    try {
      const { data, error } = await supabase.functions.invoke("customer-portal", {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;
      
      if (data.url) {
        window.open(data.url, "_blank");
      }
    } catch (error) {
      console.error("Error opening customer portal:", error);
      throw error;
    }
  }, [session?.access_token]);

  const hasFeatureAccess = useCallback((feature: string): boolean => {
    return TIER_FEATURES[state.tier]?.includes(feature) || false;
  }, [state.tier]);

  // Check subscription on mount and when user changes
  useEffect(() => {
    if (user) {
      checkSubscription();
    } else {
      setState(prev => ({ 
        ...prev, 
        subscribed: false, 
        tier: "free", 
        loading: false 
      }));
    }
  }, [user, checkSubscription]);

  // Periodic refresh every 5 minutes
  useEffect(() => {
    if (!user) return;
    
    const interval = setInterval(checkSubscription, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user, checkSubscription]);

  return (
    <SubscriptionContext.Provider
      value={{
        ...state,
        checkSubscription,
        createCheckout,
        openCustomerPortal,
        hasFeatureAccess,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error("useSubscription must be used within a SubscriptionProvider");
  }
  return context;
}
