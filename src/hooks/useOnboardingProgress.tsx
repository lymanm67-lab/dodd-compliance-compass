import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import type { Json } from "@/integrations/supabase/types";

interface OnboardingStep {
  step_id: string;
  step_name: string;
  completed: boolean;
  skipped: boolean;
  completed_at: string | null;
  metadata: Json;
}

interface OnboardingProgressState {
  steps: OnboardingStep[];
  currentStepIndex: number;
  isComplete: boolean;
  isLoading: boolean;
  percentComplete: number;
}

// Default steps - actual steps vary by provider type but we need a fallback
const DEFAULT_STEPS = [
  { id: "provider_type", name: "Provider Type" },
  { id: "agency_info", name: "Organization Info" },
  { id: "notifications", name: "Notifications" },
  { id: "goals", name: "Goals" },
];

export function useOnboardingProgress() {
  const { user } = useAuth();
  const [state, setState] = useState<OnboardingProgressState>({
    steps: [],
    currentStepIndex: 0,
    isComplete: false,
    isLoading: true,
    percentComplete: 0,
  });

  // Fetch onboarding progress from database
  const fetchProgress = useCallback(async () => {
    if (!user) {
      setState(prev => ({ ...prev, isLoading: false }));
      return;
    }

    try {
      const { data, error } = await supabase
        .from("onboarding_progress")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Map existing progress to steps
      const stepsWithProgress = DEFAULT_STEPS.map((step) => {
        const existingProgress = data?.find(p => p.step_id === step.id);
        return {
          step_id: step.id,
          step_name: step.name,
          completed: existingProgress?.completed ?? false,
          skipped: existingProgress?.skipped ?? false,
          completed_at: existingProgress?.completed_at ?? null,
          metadata: existingProgress?.metadata ?? {},
        };
      });

      // Find the first incomplete step
      const firstIncompleteIndex = stepsWithProgress.findIndex(
        s => !s.completed && !s.skipped
      );
      const currentStepIndex = firstIncompleteIndex === -1 
        ? stepsWithProgress.length - 1 
        : firstIncompleteIndex;

      const completedCount = stepsWithProgress.filter(s => s.completed).length;
      const isComplete = completedCount === stepsWithProgress.length;
      const percentComplete = Math.round((completedCount / stepsWithProgress.length) * 100);

      setState({
        steps: stepsWithProgress,
        currentStepIndex,
        isComplete,
        isLoading: false,
        percentComplete,
      });
    } catch (error) {
      console.error("Error fetching onboarding progress:", error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [user]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  // Mark a step as complete
  const completeStep = useCallback(async (
    stepId: string, 
    metadata?: Json
  ) => {
    if (!user) return { success: false, error: "Not authenticated" };

    try {
      const step = DEFAULT_STEPS.find(s => s.id === stepId);
      if (!step) return { success: false, error: "Invalid step" };

      // Check if record exists
      const { data: existing } = await supabase
        .from("onboarding_progress")
        .select("id")
        .eq("user_id", user.id)
        .eq("step_id", stepId)
        .maybeSingle();

      if (existing) {
        const { error: updateError } = await supabase
          .from("onboarding_progress")
          .update({
            completed: true,
            completed_at: new Date().toISOString(),
            metadata: metadata ?? {},
          })
          .eq("id", existing.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("onboarding_progress")
          .insert({
            user_id: user.id,
            step_id: stepId,
            step_name: step.name,
            completed: true,
            completed_at: new Date().toISOString(),
            metadata: metadata ?? {},
          });
        if (insertError) throw insertError;
      }

      await fetchProgress();
      return { success: true };
    } catch (error) {
      console.error("Error completing step:", error);
      return { success: false, error: "Failed to save progress" };
    }
  }, [user, fetchProgress]);

  // Skip a step
  const skipStep = useCallback(async (stepId: string) => {
    if (!user) return { success: false, error: "Not authenticated" };

    try {
      const step = DEFAULT_STEPS.find(s => s.id === stepId);
      if (!step) return { success: false, error: "Invalid step" };

      // Check if record exists
      const { data: existing } = await supabase
        .from("onboarding_progress")
        .select("id")
        .eq("user_id", user.id)
        .eq("step_id", stepId)
        .maybeSingle();

      if (existing) {
        const { error: updateError } = await supabase
          .from("onboarding_progress")
          .update({ skipped: true })
          .eq("id", existing.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("onboarding_progress")
          .insert({
            user_id: user.id,
            step_id: stepId,
            step_name: step.name,
            skipped: true,
            metadata: {},
          });
        if (insertError) throw insertError;
      }

      await fetchProgress();
      return { success: true };
    } catch (error) {
      console.error("Error skipping step:", error);
      return { success: false, error: "Failed to save progress" };
    }
  }, [user, fetchProgress]);

  // Complete all onboarding
  const completeOnboarding = useCallback(async (
    allMetadata?: Record<string, Json>
  ) => {
    if (!user) return { success: false, error: "Not authenticated" };

    try {
      for (const step of DEFAULT_STEPS) {
        // Check if record exists
        const { data: existing } = await supabase
          .from("onboarding_progress")
          .select("id")
          .eq("user_id", user.id)
          .eq("step_id", step.id)
          .maybeSingle();

        if (existing) {
          await supabase
            .from("onboarding_progress")
            .update({
              completed: true,
              completed_at: new Date().toISOString(),
              metadata: allMetadata?.[step.id] ?? {},
            })
            .eq("id", existing.id);
        } else {
          await supabase
            .from("onboarding_progress")
            .insert({
              user_id: user.id,
              step_id: step.id,
              step_name: step.name,
              completed: true,
              completed_at: new Date().toISOString(),
              metadata: allMetadata?.[step.id] ?? {},
            });
        }
      }
      
      // Also set localStorage for backwards compatibility
      localStorage.setItem("onboarding-complete", "true");
      
      await fetchProgress();
      return { success: true };
    } catch (error) {
      console.error("Error completing onboarding:", error);
      return { success: false, error: "Failed to complete onboarding" };
    }
  }, [user, fetchProgress]);

  // Reset onboarding (for testing/admin purposes)
  const resetOnboarding = useCallback(async () => {
    if (!user) return { success: false, error: "Not authenticated" };

    try {
      const { error } = await supabase
        .from("onboarding_progress")
        .delete()
        .eq("user_id", user.id);

      if (error) throw error;

      localStorage.removeItem("onboarding-complete");
      localStorage.removeItem("agency-settings");
      
      await fetchProgress();
      return { success: true };
    } catch (error) {
      console.error("Error resetting onboarding:", error);
      return { success: false, error: "Failed to reset onboarding" };
    }
  }, [user, fetchProgress]);

  return {
    ...state,
    completeStep,
    skipStep,
    completeOnboarding,
    resetOnboarding,
    refetch: fetchProgress,
  };
}
