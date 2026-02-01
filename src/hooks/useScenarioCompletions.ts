import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { toast } from "sonner";

export interface ScenarioCompletion {
  id?: string;
  module_type: string;
  category_id: string;
  scenario_id: string;
  selected_answer: string;
  is_correct: boolean;
  points_earned: number;
  completed_at?: string;
}

export function useScenarioCompletions(moduleType: string) {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [completions, setCompletions] = useState<ScenarioCompletion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load completions from database or localStorage
  const loadCompletions = useCallback(async () => {
    setIsLoading(true);
    
    if (isDemoMode) {
      // In demo mode, use localStorage
      try {
        const stored = localStorage.getItem(`scenario-completions-${moduleType}`);
        if (stored) {
          setCompletions(JSON.parse(stored));
        }
      } catch (error) {
        console.error("Error loading demo completions:", error);
      }
      setIsLoading(false);
      return;
    }

    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await (supabase
        .from("scenario_completions" as any)
        .select("*")
        .eq("user_id", user.id)
        .eq("module_type", moduleType) as any);

      if (error) throw error;
      setCompletions(data || []);
    } catch (error) {
      console.error("Error loading completions:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, moduleType, isDemoMode]);

  useEffect(() => {
    loadCompletions();
  }, [loadCompletions]);

  // Save a completion to database
  const saveCompletion = useCallback(async (completion: Omit<ScenarioCompletion, "id" | "completed_at">) => {
    if (isDemoMode) {
      // In demo mode, save to localStorage
      const newCompletion: ScenarioCompletion = {
        ...completion,
        completed_at: new Date().toISOString(),
      };
      
      setCompletions(prev => {
        const existing = prev.findIndex(
          c => c.category_id === completion.category_id && c.scenario_id === completion.scenario_id
        );
        
        const updated = existing >= 0
          ? prev.map((c, i) => i === existing ? newCompletion : c)
          : [...prev, newCompletion];
        
        localStorage.setItem(`scenario-completions-${moduleType}`, JSON.stringify(updated));
        return updated;
      });
      
      return newCompletion;
    }

    if (!user?.id) {
      toast.error("Please sign in to save progress");
      return null;
    }

    try {
      const { data, error } = await (supabase
        .from("scenario_completions" as any)
        .upsert({
          user_id: user.id,
          module_type: moduleType,
          category_id: completion.category_id,
          scenario_id: completion.scenario_id,
          selected_answer: completion.selected_answer,
          is_correct: completion.is_correct,
          points_earned: completion.points_earned,
        }, {
          onConflict: "user_id,module_type,category_id,scenario_id"
        })
        .select()
        .single() as any);

      if (error) throw error;
      
      setCompletions(prev => {
        const existing = prev.findIndex(
          c => c.category_id === completion.category_id && c.scenario_id === completion.scenario_id
        );
        
        return existing >= 0
          ? prev.map((c, i) => i === existing ? data : c)
          : [...prev, data];
      });
      
      return data;
    } catch (error) {
      console.error("Error saving completion:", error);
      toast.error("Failed to save progress");
      return null;
    }
  }, [user?.id, moduleType, isDemoMode]);

  // Get completion for a specific scenario
  const getCompletion = useCallback((categoryId: string, scenarioId: string) => {
    return completions.find(
      c => c.category_id === categoryId && c.scenario_id === scenarioId
    );
  }, [completions]);

  // Get total points for a category
  const getCategoryPoints = useCallback((categoryId: string) => {
    return completions
      .filter(c => c.category_id === categoryId)
      .reduce((sum, c) => sum + c.points_earned, 0);
  }, [completions]);

  // Get total points for all categories
  const getTotalPoints = useCallback(() => {
    return completions.reduce((sum, c) => sum + c.points_earned, 0);
  }, [completions]);

  // Check if all scenarios in a category are completed correctly
  const isCategoryComplete = useCallback((categoryId: string, totalScenarios: number) => {
    const categoryCompletions = completions.filter(
      c => c.category_id === categoryId && c.is_correct
    );
    return categoryCompletions.length >= totalScenarios;
  }, [completions]);

  // Reset completions for a category
  const resetCategory = useCallback(async (categoryId: string) => {
    if (isDemoMode) {
      setCompletions(prev => {
        const updated = prev.filter(c => c.category_id !== categoryId);
        localStorage.setItem(`scenario-completions-${moduleType}`, JSON.stringify(updated));
        return updated;
      });
      return;
    }

    if (!user?.id) return;

    try {
      await (supabase
        .from("scenario_completions" as any)
        .delete()
        .eq("user_id", user.id)
        .eq("module_type", moduleType)
        .eq("category_id", categoryId) as any);

      setCompletions(prev => prev.filter(c => c.category_id !== categoryId));
    } catch (error) {
      console.error("Error resetting category:", error);
    }
  }, [user?.id, moduleType, isDemoMode]);

  return {
    completions,
    isLoading,
    saveCompletion,
    getCompletion,
    getCategoryPoints,
    getTotalPoints,
    isCategoryComplete,
    resetCategory,
    reload: loadCompletions,
  };
}
