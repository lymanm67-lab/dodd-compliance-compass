import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { toast } from "sonner";

// Seat configuration
export const SEAT_CONFIG = {
  includedSeats: 5, // Agency and Enterprise include 5 seats
  pricePerSeat: 50, // $50/seat/month
  eligibleTiers: ["agency", "enterprise"] as const,
};

export interface SeatStatus {
  currentSeats: number;
  includedSeats: number;
  additionalSeatsNeeded: number;
  isAtLimit: boolean;
  canAddMembers: boolean;
  monthlyCostForAdditional: number;
}

export function useTeamSeats(memberCount: number) {
  const { user, session } = useAuth();
  const { tier, subscribed } = useSubscription();
  const [loading, setLoading] = useState(false);

  const isEligibleTier = SEAT_CONFIG.eligibleTiers.includes(tier as typeof SEAT_CONFIG.eligibleTiers[number]);

  const getSeatStatus = useCallback((): SeatStatus => {
    const currentSeats = memberCount;
    const includedSeats = isEligibleTier ? SEAT_CONFIG.includedSeats : 0;
    const additionalSeatsNeeded = Math.max(0, currentSeats - includedSeats);
    const isAtLimit = currentSeats >= includedSeats && !additionalSeatsNeeded;
    const canAddMembers = isEligibleTier && subscribed;

    return {
      currentSeats,
      includedSeats,
      additionalSeatsNeeded,
      isAtLimit: currentSeats >= includedSeats,
      canAddMembers,
      monthlyCostForAdditional: additionalSeatsNeeded * SEAT_CONFIG.pricePerSeat,
    };
  }, [memberCount, isEligibleTier, subscribed]);

  const purchaseAdditionalSeats = useCallback(async (quantity: number) => {
    if (!session?.access_token) {
      toast.error("Please sign in to purchase additional seats");
      return null;
    }

    if (quantity < 1) {
      toast.error("Please select at least 1 seat");
      return null;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-seat-checkout", {
        body: { quantity },
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
        return data.url;
      }

      return null;
    } catch (error) {
      console.error("Error creating seat checkout:", error);
      toast.error("Failed to start checkout. Please try again.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  return {
    seatStatus: getSeatStatus(),
    isEligibleTier,
    loading,
    purchaseAdditionalSeats,
    pricePerSeat: SEAT_CONFIG.pricePerSeat,
    includedSeats: SEAT_CONFIG.includedSeats,
  };
}
