import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface Achievement {
  id: string;
  achievement_id: string;
  achievement_name: string;
  achievement_description: string | null;
  achievement_category: "milestone" | "streak" | "completion" | "special";
  points_awarded: number;
  badge_icon: string | null;
  badge_color: string | null;
  unlocked_at: string;
}

// Predefined achievements
export const ACHIEVEMENT_DEFINITIONS = {
  // Milestone achievements
  snapshot_complete: {
    name: "SCALE Master",
    description: "Completed the Compliance Snapshot assessment",
    category: "milestone" as const,
    points: 100,
    icon: "Award",
    color: "text-amber-500",
  },
  site_prep_complete: {
    name: "Site Ready",
    description: "Completed all Site Preparation requirements",
    category: "milestone" as const,
    points: 200,
    icon: "Building2",
    color: "text-emerald-500",
  },
  game_plan_complete: {
    name: "Strategic Planner",
    description: "Completed the 90-Day Game Plan",
    category: "milestone" as const,
    points: 300,
    icon: "Target",
    color: "text-blue-500",
  },
  training_complete: {
    name: "Training Champion",
    description: "Completed all required training modules",
    category: "milestone" as const,
    points: 500,
    icon: "GraduationCap",
    color: "text-purple-500",
  },
  // Streak achievements
  streak_3: {
    name: "Getting Started",
    description: "Maintained a 3-day activity streak",
    category: "streak" as const,
    points: 25,
    icon: "Flame",
    color: "text-orange-400",
  },
  streak_7: {
    name: "Week Warrior",
    description: "Maintained a 7-day activity streak",
    category: "streak" as const,
    points: 75,
    icon: "Flame",
    color: "text-orange-500",
  },
  streak_14: {
    name: "Fortnight Fighter",
    description: "Maintained a 14-day activity streak",
    category: "streak" as const,
    points: 150,
    icon: "Flame",
    color: "text-orange-600",
  },
  streak_30: {
    name: "Monthly Master",
    description: "Maintained a 30-day activity streak",
    category: "streak" as const,
    points: 500,
    icon: "Flame",
    color: "text-red-500",
  },
  // Completion achievements
  first_checklist: {
    name: "First Steps",
    description: "Completed your first checklist item",
    category: "completion" as const,
    points: 10,
    icon: "CheckCircle2",
    color: "text-green-500",
  },
  daily_champion: {
    name: "Daily Champion",
    description: "Completed all daily tasks",
    category: "completion" as const,
    points: 50,
    icon: "Star",
    color: "text-yellow-500",
  },
  // Special achievements
  early_adopter: {
    name: "Early Adopter",
    description: "One of the first users of FocusOS",
    category: "special" as const,
    points: 100,
    icon: "Sparkles",
    color: "text-pink-500",
  },
  // First 30 Days Roadmap achievements
  roadmap_foundation: {
    name: "Foundation Builder",
    description: "Completed the Foundation phase (Days 1–2) of Your First 30 Days",
    category: "milestone" as const,
    points: 150,
    icon: "Settings",
    color: "text-blue-500",
  },
  roadmap_operations: {
    name: "Operations Pro",
    description: "Completed the Core Operations phase (Days 3–5)",
    category: "milestone" as const,
    points: 250,
    icon: "Zap",
    color: "text-amber-500",
  },
  roadmap_golive: {
    name: "Launch Captain",
    description: "Went fully operational — completed the Go Live phase (Days 6–7)",
    category: "milestone" as const,
    points: 500,
    icon: "Rocket",
    color: "text-green-500",
  },
  roadmap_optimize: {
    name: "Optimization Expert",
    description: "Completed the Test & Optimize phase (Days 8–30)",
    category: "milestone" as const,
    points: 300,
    icon: "TrendingUp",
    color: "text-purple-500",
  },
  roadmap_complete: {
    name: "30-Day Champion",
    description: "Completed all phases of Your First 30 Days roadmap",
    category: "special" as const,
    points: 1000,
    icon: "Trophy",
    color: "text-amber-500",
  },
};

export function useUserAchievements() {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load achievements from database
  const loadAchievements = useCallback(async () => {
    if (!user) {
      // Fall back to localStorage
      const cached = localStorage.getItem("user-achievements");
      if (cached) {
        try {
          setAchievements(JSON.parse(cached));
        } catch (e) {}
      }
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await (supabase
        .from("user_achievements" as any)
        .select("*")
        .eq("user_id", user.id)
        .order("unlocked_at", { ascending: false }) as any);

      if (error) throw error;

      if (data) {
        setAchievements(data as Achievement[]);
        localStorage.setItem("user-achievements", JSON.stringify(data));
      }
    } catch (error) {
      console.error("[UserAchievements] Error loading achievements:", error);
      const cached = localStorage.getItem("user-achievements");
      if (cached) {
        try {
          setAchievements(JSON.parse(cached));
        } catch (e) {}
      }
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Check if achievement is already unlocked
  const hasAchievement = useCallback((achievementId: string) => {
    return achievements.some(a => a.achievement_id === achievementId);
  }, [achievements]);

  // Unlock an achievement
  const unlockAchievement = useCallback(async (
    achievementId: keyof typeof ACHIEVEMENT_DEFINITIONS
  ): Promise<{ unlocked: boolean; points: number }> => {
    if (hasAchievement(achievementId)) {
      return { unlocked: false, points: 0 };
    }

    const definition = ACHIEVEMENT_DEFINITIONS[achievementId];
    if (!definition) {
      console.error(`[UserAchievements] Unknown achievement: ${achievementId}`);
      return { unlocked: false, points: 0 };
    }

    const newAchievement: Partial<Achievement> = {
      achievement_id: achievementId,
      achievement_name: definition.name,
      achievement_description: definition.description,
      achievement_category: definition.category,
      points_awarded: definition.points,
      badge_icon: definition.icon,
      badge_color: definition.color,
      unlocked_at: new Date().toISOString(),
    };

    // Update local state immediately
    const fullAchievement = { ...newAchievement, id: crypto.randomUUID() } as Achievement;
    setAchievements(prev => [fullAchievement, ...prev]);
    localStorage.setItem("user-achievements", JSON.stringify([fullAchievement, ...achievements]));

    // Save to database if authenticated
    if (user) {
      try {
        await (supabase
          .from("user_achievements" as any)
          .insert({
            user_id: user.id,
            ...newAchievement,
          }) as any);
      } catch (error) {
        console.error("[UserAchievements] Error saving achievement:", error);
      }
    }

    return { unlocked: true, points: definition.points };
  }, [user, achievements, hasAchievement]);

  // Get achievements by category
  const getAchievementsByCategory = useCallback((category: Achievement["achievement_category"]) => {
    return achievements.filter(a => a.achievement_category === category);
  }, [achievements]);

  // Get total points from achievements
  const getTotalAchievementPoints = useCallback(() => {
    return achievements.reduce((sum, a) => sum + a.points_awarded, 0);
  }, [achievements]);

  // Load on mount
  useEffect(() => {
    loadAchievements();
  }, [loadAchievements]);

  return {
    achievements,
    isLoading,
    loadAchievements,
    hasAchievement,
    unlockAchievement,
    getAchievementsByCategory,
    getTotalAchievementPoints,
    isAuthenticated: !!user,
  };
}
