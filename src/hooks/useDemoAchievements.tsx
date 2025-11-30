import { useCallback, useEffect, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { useDemoAnalytics } from "./useDemoAnalytics";
import { toast } from "sonner";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: "exploration" | "engagement" | "mastery" | "social";
  requirement: {
    type: "features_visited" | "scenarios_explored" | "time_spent" | "tour_completed" | "feedback_submitted" | "specific_features" | "combo";
    value: number | string[];
  };
  points: number;
  rarity: "common" | "uncommon" | "rare" | "legendary";
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: string;
}

const ACHIEVEMENTS: Achievement[] = [
  // Exploration achievements
  {
    id: "first_steps",
    name: "First Steps",
    description: "Visit your first demo feature",
    icon: "👣",
    category: "exploration",
    requirement: { type: "features_visited", value: 1 },
    points: 10,
    rarity: "common",
  },
  {
    id: "curious_explorer",
    name: "Curious Explorer",
    description: "Visit 3 different features",
    icon: "🔍",
    category: "exploration",
    requirement: { type: "features_visited", value: 3 },
    points: 25,
    rarity: "common",
  },
  {
    id: "feature_hunter",
    name: "Feature Hunter",
    description: "Visit 5 different features",
    icon: "🎯",
    category: "exploration",
    requirement: { type: "features_visited", value: 5 },
    points: 50,
    rarity: "uncommon",
  },
  {
    id: "completionist",
    name: "Completionist",
    description: "Explore all 9 demo features",
    icon: "🏆",
    category: "exploration",
    requirement: { type: "features_visited", value: 9 },
    points: 100,
    rarity: "rare",
  },
  
  // Engagement achievements
  {
    id: "scenario_switcher",
    name: "Scenario Switcher",
    description: "Try 2 different demo scenarios",
    icon: "🔄",
    category: "engagement",
    requirement: { type: "scenarios_explored", value: 2 },
    points: 30,
    rarity: "common",
  },
  {
    id: "scenario_master",
    name: "Scenario Master",
    description: "Explore all demo scenarios",
    icon: "🎭",
    category: "engagement",
    requirement: { type: "scenarios_explored", value: 4 },
    points: 75,
    rarity: "uncommon",
  },
  {
    id: "dedicated_learner",
    name: "Dedicated Learner",
    description: "Spend 5 minutes exploring the demo",
    icon: "📚",
    category: "engagement",
    requirement: { type: "time_spent", value: 300 },
    points: 40,
    rarity: "uncommon",
  },
  {
    id: "deep_diver",
    name: "Deep Diver",
    description: "Spend 15 minutes in the demo",
    icon: "🤿",
    category: "engagement",
    requirement: { type: "time_spent", value: 900 },
    points: 80,
    rarity: "rare",
  },
  
  // Mastery achievements
  {
    id: "tour_graduate",
    name: "Tour Graduate",
    description: "Complete the interactive tour",
    icon: "🎓",
    category: "mastery",
    requirement: { type: "tour_completed", value: 1 },
    points: 50,
    rarity: "uncommon",
  },
  {
    id: "compliance_pro",
    name: "Compliance Pro",
    description: "Visit Dashboard, Calendar, and Site Prep",
    icon: "✅",
    category: "mastery",
    requirement: { type: "specific_features", value: ["Dashboard", "Compliance Calendar", "Site Prep Checklist"] },
    points: 60,
    rarity: "uncommon",
  },
  {
    id: "training_champion",
    name: "Training Champion",
    description: "Visit Training and Certifications features",
    icon: "🏅",
    category: "mastery",
    requirement: { type: "specific_features", value: ["Training Module", "Certification Tracker"] },
    points: 45,
    rarity: "uncommon",
  },
  {
    id: "documentation_wizard",
    name: "Documentation Wizard",
    description: "Explore Documents and Compliance Report",
    icon: "📋",
    category: "mastery",
    requirement: { type: "specific_features", value: ["Document Vault", "Compliance Report"] },
    points: 45,
    rarity: "uncommon",
  },
  
  // Social achievements
  {
    id: "feedback_giver",
    name: "Feedback Giver",
    description: "Submit feedback about the demo",
    icon: "💬",
    category: "social",
    requirement: { type: "feedback_submitted", value: 1 },
    points: 35,
    rarity: "common",
  },
  
  // Combo achievements
  {
    id: "power_user",
    name: "Power User",
    description: "Complete tour, give feedback, and explore 5+ features",
    icon: "⚡",
    category: "mastery",
    requirement: { type: "combo", value: ["tour_completed", "feedback_submitted", "features_5"] },
    points: 150,
    rarity: "legendary",
  },
  {
    id: "demo_legend",
    name: "Demo Legend",
    description: "Unlock 10 other achievements",
    icon: "👑",
    category: "mastery",
    requirement: { type: "combo", value: ["achievements_10"] },
    points: 200,
    rarity: "legendary",
  },
];

const ACHIEVEMENTS_KEY = "demo-achievements";

export function useDemoAchievements() {
  const [unlockedAchievements, setUnlockedAchievements] = useLocalStorage<UnlockedAchievement[]>(
    ACHIEVEMENTS_KEY,
    []
  );
  const { summary } = useDemoAnalytics();

  const checkAchievement = useCallback(
    (achievement: Achievement): boolean => {
      if (!summary) return false;

      const { type, value } = achievement.requirement;

      switch (type) {
        case "features_visited":
          return summary.featuresVisited.length >= (value as number);
        case "scenarios_explored":
          return summary.scenariosExplored.length >= (value as number);
        case "time_spent":
          return summary.timeSpentSeconds >= (value as number);
        case "tour_completed":
          return summary.completedTour;
        case "feedback_submitted":
          return summary.feedbackSubmitted;
        case "specific_features":
          return (value as string[]).every((f) =>
            summary.featuresVisited.includes(f)
          );
        case "combo":
          return (value as string[]).every((condition) => {
            if (condition === "tour_completed") return summary.completedTour;
            if (condition === "feedback_submitted") return summary.feedbackSubmitted;
            if (condition === "features_5") return summary.featuresVisited.length >= 5;
            if (condition === "achievements_10") return unlockedAchievements.length >= 10;
            return false;
          });
        default:
          return false;
      }
    },
    [summary, unlockedAchievements.length]
  );

  const unlockAchievement = useCallback(
    (achievementId: string) => {
      const isAlreadyUnlocked = unlockedAchievements.some((a) => a.id === achievementId);
      if (isAlreadyUnlocked) return;

      const achievement = ACHIEVEMENTS.find((a) => a.id === achievementId);
      if (!achievement) return;

      const newUnlocked: UnlockedAchievement = {
        id: achievementId,
        unlockedAt: new Date().toISOString(),
      };

      setUnlockedAchievements((prev) => [...prev, newUnlocked]);

      // Show toast notification
      toast.success(
        `🎉 Achievement Unlocked: ${achievement.name}!`,
        {
          description: `${achievement.icon} ${achievement.description} (+${achievement.points} pts)`,
          duration: 5000,
        }
      );
    },
    [unlockedAchievements, setUnlockedAchievements]
  );

  // Check for new achievements when summary changes
  useEffect(() => {
    if (!summary) return;

    ACHIEVEMENTS.forEach((achievement) => {
      const isUnlocked = unlockedAchievements.some((a) => a.id === achievement.id);
      if (!isUnlocked && checkAchievement(achievement)) {
        unlockAchievement(achievement.id);
      }
    });
  }, [summary, unlockedAchievements, checkAchievement, unlockAchievement]);

  const totalPoints = useMemo(() => {
    return unlockedAchievements.reduce((total, unlocked) => {
      const achievement = ACHIEVEMENTS.find((a) => a.id === unlocked.id);
      return total + (achievement?.points || 0);
    }, 0);
  }, [unlockedAchievements]);

  const progress = useMemo(() => {
    return {
      unlocked: unlockedAchievements.length,
      total: ACHIEVEMENTS.length,
      percentage: Math.round((unlockedAchievements.length / ACHIEVEMENTS.length) * 100),
    };
  }, [unlockedAchievements]);

  const getAchievementProgress = useCallback(
    (achievement: Achievement): number => {
      if (!summary) return 0;

      const { type, value } = achievement.requirement;

      switch (type) {
        case "features_visited":
          return Math.min(100, (summary.featuresVisited.length / (value as number)) * 100);
        case "scenarios_explored":
          return Math.min(100, (summary.scenariosExplored.length / (value as number)) * 100);
        case "time_spent":
          return Math.min(100, (summary.timeSpentSeconds / (value as number)) * 100);
        case "tour_completed":
          return summary.completedTour ? 100 : 0;
        case "feedback_submitted":
          return summary.feedbackSubmitted ? 100 : 0;
        case "specific_features": {
          const matched = (value as string[]).filter((f) =>
            summary.featuresVisited.includes(f)
          ).length;
          return Math.round((matched / (value as string[]).length) * 100);
        }
        default:
          return 0;
      }
    },
    [summary]
  );

  const resetAchievements = useCallback(() => {
    setUnlockedAchievements([]);
  }, [setUnlockedAchievements]);

  return {
    achievements: ACHIEVEMENTS,
    unlockedAchievements,
    totalPoints,
    progress,
    checkAchievement,
    getAchievementProgress,
    resetAchievements,
    isUnlocked: (id: string) => unlockedAchievements.some((a) => a.id === id),
  };
}
