import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface FoundingMemberState {
  isFoundingMember: boolean;
  perks: {
    badge: boolean;
    consulting_discount: number;
    mock_audit_discount: number;
    event_discount: number;
  } | null;
  loading: boolean;
}

const FOUNDING_COUPON_ID = "3HrEK99w";
const FOUNDING_PROMO_CODE = "FOUNDING2026";

export function useFoundingMember() {
  const { user } = useAuth();
  const [state, setState] = useState<FoundingMemberState>({
    isFoundingMember: false,
    perks: null,
    loading: true,
  });

  const checkFoundingStatus = useCallback(async () => {
    if (!user) {
      setState({ isFoundingMember: false, perks: null, loading: false });
      return;
    }

    try {
      // Use any type for now since the table was just created
      const { data, error } = await (supabase as any)
        .from("founding_members")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Error checking founding member status:", error);
        setState(prev => ({ ...prev, loading: false }));
        return;
      }

      if (data) {
        setState({
          isFoundingMember: true,
          perks: data.perks as any,
          loading: false,
        });
      } else {
        setState({ isFoundingMember: false, perks: null, loading: false });
      }
    } catch (error) {
      console.error("Founding member check error:", error);
      setState(prev => ({ ...prev, loading: false }));
    }
  }, [user]);

  useEffect(() => {
    checkFoundingStatus();
  }, [checkFoundingStatus]);

  return {
    ...state,
    couponId: FOUNDING_COUPON_ID,
    promoCode: FOUNDING_PROMO_CODE,
    checkFoundingStatus,
  };
}

// Helper to check if a promo URL param is active
export function isFoundingPromoActive(searchParams: URLSearchParams): boolean {
  const promo = searchParams.get("promo");
  return promo === FOUNDING_PROMO_CODE || promo === "founding";
}

// Get the expiration date (72 hours from a set start time)
// For webinar promo, this should be set per-webinar. Default: 72h from now for demo purposes
export function getFoundingPromoExpiry(): Date {
  // In production, this would be a server-provided timestamp per webinar
  // For now, use localStorage to persist a consistent 72h window
  const STORAGE_KEY = "founding_promo_start";
  const stored = localStorage.getItem(STORAGE_KEY);
  
  if (stored) {
    const expiry = new Date(parseInt(stored) + 72 * 60 * 60 * 1000);
    return expiry;
  }
  
  const now = Date.now();
  localStorage.setItem(STORAGE_KEY, now.toString());
  return new Date(now + 72 * 60 * 60 * 1000);
}
