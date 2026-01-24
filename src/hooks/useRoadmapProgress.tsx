import { useState, useEffect, useCallback } from "react";

export interface RoadmapStep {
  id: string;
  completed: boolean;
  completedAt?: string;
}

const STORAGE_KEY = "roadmap-progress";

const DEFAULT_STEPS: RoadmapStep[] = [
  { id: "snapshot", completed: false },
  { id: "free-tools", completed: false },
  { id: "framework", completed: false },
  { id: "pricing", completed: false },
];

export function useRoadmapProgress() {
  const [steps, setSteps] = useState<RoadmapStep[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Failed to load roadmap progress:", e);
    }
    return DEFAULT_STEPS;
  });

  // Save to localStorage whenever steps change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(steps));
    } catch (e) {
      console.error("Failed to save roadmap progress:", e);
    }
  }, [steps]);

  const markComplete = useCallback((stepId: string) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === stepId
          ? { ...step, completed: true, completedAt: new Date().toISOString() }
          : step
      )
    );
  }, []);

  const isComplete = useCallback(
    (stepId: string) => {
      return steps.find((s) => s.id === stepId)?.completed ?? false;
    },
    [steps]
  );

  const completedCount = steps.filter((s) => s.completed).length;
  const totalSteps = steps.length;
  const progressPercent = Math.round((completedCount / totalSteps) * 100);

  const resetProgress = useCallback(() => {
    setSteps(DEFAULT_STEPS);
  }, []);

  return {
    steps,
    markComplete,
    isComplete,
    completedCount,
    totalSteps,
    progressPercent,
    resetProgress,
  };
}