import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "./use-toast";

export interface AffiliateProfile {
  referral_code: string;
  stripe_onboarding_complete: boolean;
  commission_rate: number;
  commission_duration_months: number;
  min_payout_threshold: number;
  status: string;
  created_at: string;
}

export interface AffiliateStats {
  total_referrals: number;
  signed_up: number;
  subscribed: number;
  total_earned: number;
  total_paid: number;
  pending_amount: number;
}

export interface AffiliateData {
  enrolled: boolean;
  profile?: AffiliateProfile;
  stats?: AffiliateStats;
}

export function useAffiliate() {
  const { user } = useAuth();
  const [data, setData] = useState<AffiliateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  const checkStatus = useCallback(async () => {
    if (!user) {
      setData(null);
      setLoading(false);
      return;
    }

    try {
      const { data: result, error } = await supabase.functions.invoke("affiliate-manage", {
        body: { action: "check_status" },
      });
      if (error) throw error;
      setData(result);
    } catch (err) {
      console.error("Failed to check affiliate status:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const enroll = async () => {
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to join the affiliate program.", variant: "destructive" });
      return;
    }

    setEnrolling(true);
    try {
      const { data: result, error } = await supabase.functions.invoke("affiliate-manage", {
        body: { action: "enroll" },
      });
      if (error) throw error;

      if (result.already_enrolled) {
        toast({ title: "Already enrolled", description: `Your referral code is ${result.referral_code}` });
        await checkStatus();
        return;
      }

      if (result.onboarding_url) {
        window.open(result.onboarding_url, "_blank");
        toast({ title: "Enrollment started!", description: "Complete your payout setup in the new tab." });
      }

      await checkStatus();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to enroll";
      toast({ title: "Enrollment failed", description: msg, variant: "destructive" });
    } finally {
      setEnrolling(false);
    }
  };

  const getOnboardingLink = async () => {
    try {
      const { data: result, error } = await supabase.functions.invoke("affiliate-manage", {
        body: { action: "onboarding_link" },
      });
      if (error) throw error;
      if (result.url) window.open(result.url, "_blank");
    } catch (err) {
      toast({ title: "Error", description: "Failed to get onboarding link", variant: "destructive" });
    }
  };

  const getDashboardLink = async () => {
    try {
      const { data: result, error } = await supabase.functions.invoke("affiliate-manage", {
        body: { action: "dashboard_link" },
      });
      if (error) throw error;
      if (result.url) window.open(result.url, "_blank");
    } catch (err) {
      toast({ title: "Error", description: "Failed to open payout dashboard", variant: "destructive" });
    }
  };

  const referralLink = data?.profile?.referral_code
    ? `${window.location.origin}/pricing?ref=${data.profile.referral_code}`
    : null;

  return {
    data,
    loading,
    enrolling,
    enroll,
    checkStatus,
    getOnboardingLink,
    getDashboardLink,
    referralLink,
  };
}
