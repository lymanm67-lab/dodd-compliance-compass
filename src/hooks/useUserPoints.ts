import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface UserPoints {
  total_points: number;
  daily_points: number;
  weekly_points: number;
  monthly_points: number;
  quarterly_points: number;
  annual_points: number;
  streak_bonus: number;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
}

const DEFAULT_POINTS: UserPoints = {
  total_points: 0,
  daily_points: 0,
  weekly_points: 0,
  monthly_points: 0,
  quarterly_points: 0,
  annual_points: 0,
  streak_bonus: 0,
  current_streak: 0,
  longest_streak: 0,
  last_activity_date: null,
};

// Streak bonus thresholds
const STREAK_BONUSES = [
  { days: 30, bonus: 500 },
  { days: 14, bonus: 150 },
  { days: 7, bonus: 75 },
  { days: 3, bonus: 25 },
];

export function useUserPoints() {
  const { user } = useAuth();
  const [points, setPoints] = useState<UserPoints>(DEFAULT_POINTS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load points from database
  const loadPoints = useCallback(async () => {
    if (!user) {
      // Fall back to localStorage for non-authenticated users
      const cached = localStorage.getItem("user-points");
      if (cached) {
        try {
          setPoints(JSON.parse(cached));
        } catch (e) {
          console.error("[UserPoints] Failed to parse cached points:", e);
        }
      }
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await (supabase
        .from("user_points" as any)
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle() as any);

      if (error) throw error;

      if (data) {
        const userPoints: UserPoints = {
          total_points: data.total_points || 0,
          daily_points: data.daily_points || 0,
          weekly_points: data.weekly_points || 0,
          monthly_points: data.monthly_points || 0,
          quarterly_points: data.quarterly_points || 0,
          annual_points: data.annual_points || 0,
          streak_bonus: data.streak_bonus || 0,
          current_streak: data.current_streak || 0,
          longest_streak: data.longest_streak || 0,
          last_activity_date: data.last_activity_date,
        };
        setPoints(userPoints);
        // Cache locally for offline access
        localStorage.setItem("user-points", JSON.stringify(userPoints));
      }
    } catch (error) {
      console.error("[UserPoints] Error loading points:", error);
      // Fall back to localStorage
      const cached = localStorage.getItem("user-points");
      if (cached) {
        try {
          setPoints(JSON.parse(cached));
        } catch (e) {}
      }
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Save points to database
  const savePoints = useCallback(async (newPoints: Partial<UserPoints>) => {
    const updatedPoints = { ...points, ...newPoints };
    
    // Recalculate total
    updatedPoints.total_points = 
      updatedPoints.daily_points +
      updatedPoints.weekly_points +
      updatedPoints.monthly_points +
      updatedPoints.quarterly_points +
      updatedPoints.annual_points +
      updatedPoints.streak_bonus;

    setPoints(updatedPoints);
    localStorage.setItem("user-points", JSON.stringify(updatedPoints));

    if (!user) return;

    setIsSaving(true);
    try {
      await (supabase
        .from("user_points" as any)
        .upsert({
          user_id: user.id,
          ...updatedPoints,
          updated_at: new Date().toISOString(),
        }) as any);
    } catch (error) {
      console.error("[UserPoints] Error saving points:", error);
    } finally {
      setIsSaving(false);
    }
  }, [user, points]);

  // Add points for a specific category
  const addPoints = useCallback(async (
    category: "daily" | "weekly" | "monthly" | "quarterly" | "annual",
    amount: number
  ) => {
    const key = `${category}_points` as keyof UserPoints;
    await savePoints({
      [key]: (points[key] as number) + amount,
    });
  }, [points, savePoints]);

  // Update streak
  const updateStreak = useCallback(async () => {
    const today = new Date().toISOString().split("T")[0];
    const lastActivity = points.last_activity_date;
    
    if (lastActivity === today) return; // Already updated today

    let newStreak = points.current_streak;
    
    if (lastActivity) {
      const lastDate = new Date(lastActivity);
      const todayDate = new Date(today);
      const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        // Consecutive day
        newStreak += 1;
      } else if (diffDays > 1) {
        // Streak broken
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }

    // Calculate streak bonus
    let streakBonus = 0;
    for (const { days, bonus } of STREAK_BONUSES) {
      if (newStreak >= days) {
        streakBonus = bonus;
        break;
      }
    }

    await savePoints({
      current_streak: newStreak,
      longest_streak: Math.max(newStreak, points.longest_streak),
      streak_bonus: streakBonus,
      last_activity_date: today,
    });
  }, [points, savePoints]);

  // Reset points (for testing or admin purposes)
  const resetPoints = useCallback(async () => {
    await savePoints(DEFAULT_POINTS);
  }, [savePoints]);

  // Load on mount and when user changes
  useEffect(() => {
    loadPoints();
  }, [loadPoints]);

  return {
    points,
    isLoading,
    isSaving,
    loadPoints,
    savePoints,
    addPoints,
    updateStreak,
    resetPoints,
    isAuthenticated: !!user,
  };
}
