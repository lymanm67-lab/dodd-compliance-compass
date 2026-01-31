import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AssessmentResult {
  id: string;
  user_id: string;
  answers: Record<string, number>;
  score: number;
  grade: string;
  grade_label: string;
  completed_at: string;
}

export function useOperationsAssessment() {
  const { user } = useAuth();
  const [savedResult, setSavedResult] = useState<AssessmentResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load saved assessment result
  useEffect(() => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    const loadResult = async () => {
      try {
        const { data, error } = await supabase
          .from("operations_assessment_results")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (error) throw error;
        
        if (data) {
          setSavedResult({
            ...data,
            answers: data.answers as Record<string, number>
          });
        }
      } catch (error) {
        console.error("Error loading assessment result:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadResult();
  }, [user?.id]);

  // Save or update assessment result
  const saveResult = async (
    answers: Record<string, number>,
    score: number,
    grade: { grade: string; label: string }
  ) => {
    if (!user?.id) {
      toast.error("Please sign in to save your results");
      return false;
    }

    setIsSaving(true);
    try {
      const resultData = {
        user_id: user.id,
        answers,
        score,
        grade: grade.grade,
        grade_label: grade.label,
        completed_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from("operations_assessment_results")
        .upsert(resultData, { onConflict: "user_id" })
        .select()
        .single();

      if (error) throw error;

      setSavedResult({
        ...data,
        answers: data.answers as Record<string, number>
      });
      
      toast.success("Assessment saved!", {
        description: `Your score of ${score}% has been recorded.`
      });
      
      return true;
    } catch (error) {
      console.error("Error saving assessment:", error);
      toast.error("Failed to save assessment");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Clear saved result (retake assessment)
  const clearResult = () => {
    setSavedResult(null);
  };

  return {
    savedResult,
    isLoading,
    isSaving,
    saveResult,
    clearResult,
    isCompleted: !!savedResult
  };
}
