import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface HRLifecycleProgress {
  id: string;
  user_id: string;
  step_id: string;
  completed: boolean;
  notes: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export function useHRLifecycleProgress() {
  const queryClient = useQueryClient();

  const { data: progress = [], isLoading } = useQuery({
    queryKey: ["hr-lifecycle-progress"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data, error } = await supabase
        .from("hr_lifecycle_progress")
        .select("*");
      if (error) throw error;
      return data as HRLifecycleProgress[];
    },
  });

  const upsertStep = useMutation({
    mutationFn: async ({
      step_id,
      completed,
      notes,
    }: {
      step_id: string;
      completed: boolean;
      notes?: string | null;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase
        .from("hr_lifecycle_progress")
        .upsert(
          {
            user_id: user.id,
            step_id,
            completed,
            notes: notes ?? null,
            completed_at: completed ? new Date().toISOString() : null,
          },
          { onConflict: "user_id,step_id" }
        );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hr-lifecycle-progress"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const getStep = (step_id: string) =>
    progress.find((p) => p.step_id === step_id);

  const completedCount = progress.filter((p) => p.completed).length;

  return { progress, isLoading, upsertStep, getStep, completedCount };
}
