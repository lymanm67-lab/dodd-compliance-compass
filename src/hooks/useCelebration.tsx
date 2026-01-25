import { useCallback, useRef } from "react";
import confetti from "canvas-confetti";
import { toast } from "sonner";

export type CelebrationType = 
  | "phase_complete"
  | "milestone_25"
  | "milestone_50"
  | "milestone_75"
  | "milestone_100"
  | "module_complete"
  | "first_task"
  | "streak";

interface CelebrationConfig {
  title: string;
  description: string;
  icon: string;
  colors: string[];
  intensity: "low" | "medium" | "high" | "epic";
}

const celebrationConfigs: Record<CelebrationType, CelebrationConfig> = {
  first_task: {
    title: "🎯 First Step Taken!",
    description: "You've started your 90-day journey. Keep going!",
    icon: "🎯",
    colors: ["#3B82F6", "#60A5FA", "#93C5FD"],
    intensity: "low",
  },
  module_complete: {
    title: "✅ Module Complete!",
    description: "Great work completing this module!",
    icon: "✅",
    colors: ["#22C55E", "#4ADE80", "#86EFAC"],
    intensity: "low",
  },
  phase_complete: {
    title: "🏆 Phase Complete!",
    description: "Outstanding! You've mastered this phase!",
    icon: "🏆",
    colors: ["#F59E0B", "#FBBF24", "#FCD34D", "#22C55E"],
    intensity: "medium",
  },
  milestone_25: {
    title: "🌟 25% Complete!",
    description: "Quarter of the way there. You're building momentum!",
    icon: "🌟",
    colors: ["#8B5CF6", "#A78BFA", "#C4B5FD"],
    intensity: "medium",
  },
  milestone_50: {
    title: "🔥 Halfway There!",
    description: "50% complete! You're crushing it!",
    icon: "🔥",
    colors: ["#F97316", "#FB923C", "#FDBA74", "#FFD700"],
    intensity: "high",
  },
  milestone_75: {
    title: "⚡ 75% Complete!",
    description: "Almost there! The finish line is in sight!",
    icon: "⚡",
    colors: ["#EC4899", "#F472B6", "#F9A8D4", "#FFD700"],
    intensity: "high",
  },
  milestone_100: {
    title: "🎉 100% COMPLETE!",
    description: "AMAZING! You've completed your entire 90-day journey!",
    icon: "🎉",
    colors: ["#FFD700", "#22C55E", "#3B82F6", "#8B5CF6", "#EC4899"],
    intensity: "epic",
  },
  streak: {
    title: "🔥 On a Roll!",
    description: "You're on fire! Keep the streak going!",
    icon: "🔥",
    colors: ["#F97316", "#EF4444", "#DC2626"],
    intensity: "low",
  },
};

export function useCelebration() {
  const lastCelebratedMilestone = useRef<number>(0);
  const celebratedPhases = useRef<Set<string>>(new Set());
  const celebratedModules = useRef<Set<string>>(new Set());

  const triggerConfetti = useCallback((type: CelebrationType) => {
    const config = celebrationConfigs[type];
    
    switch (config.intensity) {
      case "low":
        // Simple burst
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
          colors: config.colors,
        });
        break;

      case "medium":
        // Double burst with delay
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: config.colors,
        });
        setTimeout(() => {
          confetti({
            particleCount: 40,
            spread: 100,
            origin: { y: 0.65 },
            colors: config.colors,
          });
        }, 200);
        break;

      case "high":
        // Side cannons + center burst
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: config.colors,
        });
        setTimeout(() => {
          confetti({
            particleCount: 50,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: config.colors,
          });
          confetti({
            particleCount: 50,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: config.colors,
          });
        }, 250);
        break;

      case "epic":
        // Full celebration with continuous bursts
        const duration = 4000;
        const end = Date.now() + duration;

        const frame = () => {
          confetti({
            particleCount: 4,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 0.7 },
            colors: config.colors,
          });
          confetti({
            particleCount: 4,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.7 },
            colors: config.colors,
          });

          if (Date.now() < end) {
            requestAnimationFrame(frame);
          }
        };
        
        // Initial big burst
        confetti({
          particleCount: 150,
          spread: 100,
          origin: { y: 0.5 },
          colors: config.colors,
          startVelocity: 45,
        });
        
        // Start continuous side bursts
        setTimeout(frame, 300);
        break;
    }
  }, []);

  const celebrate = useCallback((type: CelebrationType, customMessage?: string) => {
    const config = celebrationConfigs[type];
    
    // Trigger confetti
    triggerConfetti(type);
    
    // Show toast notification
    toast.success(config.title, {
      description: customMessage || config.description,
      duration: config.intensity === "epic" ? 6000 : 4000,
      icon: config.icon,
    });
  }, [triggerConfetti]);

  const checkMilestone = useCallback((completedCount: number, totalCount: number): CelebrationType | null => {
    if (totalCount === 0) return null;
    
    const percentage = Math.round((completedCount / totalCount) * 100);
    
    // Check for first task
    if (completedCount === 1 && lastCelebratedMilestone.current === 0) {
      lastCelebratedMilestone.current = 1;
      return "first_task";
    }
    
    // Check milestones in order
    if (percentage >= 100 && lastCelebratedMilestone.current < 100) {
      lastCelebratedMilestone.current = 100;
      return "milestone_100";
    }
    if (percentage >= 75 && lastCelebratedMilestone.current < 75) {
      lastCelebratedMilestone.current = 75;
      return "milestone_75";
    }
    if (percentage >= 50 && lastCelebratedMilestone.current < 50) {
      lastCelebratedMilestone.current = 50;
      return "milestone_50";
    }
    if (percentage >= 25 && lastCelebratedMilestone.current < 25) {
      lastCelebratedMilestone.current = 25;
      return "milestone_25";
    }
    
    return null;
  }, []);

  const checkPhaseComplete = useCallback((phaseId: string, phaseProgress: number): boolean => {
    if (phaseProgress === 100 && !celebratedPhases.current.has(phaseId)) {
      celebratedPhases.current.add(phaseId);
      return true;
    }
    return false;
  }, []);

  const checkModuleComplete = useCallback((moduleId: string, moduleProgress: number): boolean => {
    if (moduleProgress === 100 && !celebratedModules.current.has(moduleId)) {
      celebratedModules.current.add(moduleId);
      return true;
    }
    return false;
  }, []);

  const resetCelebrations = useCallback(() => {
    lastCelebratedMilestone.current = 0;
    celebratedPhases.current.clear();
    celebratedModules.current.clear();
  }, []);

  return {
    celebrate,
    triggerConfetti,
    checkMilestone,
    checkPhaseComplete,
    checkModuleComplete,
    resetCelebrations,
  };
}
