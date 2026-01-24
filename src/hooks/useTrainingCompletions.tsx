import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

export interface TrainingCompletion {
  id: string;
  user_id: string;
  staff_id: string;
  training_event_id: string | null;
  training_name: string;
  completion_date: string;
  expiration_date: string | null;
  certificate_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  staff_member?: {
    id: string;
    first_name: string;
    last_name: string;
  };
  training_event?: {
    id: string;
    title: string;
    is_empathy_training: boolean;
  };
}

export interface NewTrainingCompletion {
  staff_id: string;
  training_event_id?: string | null;
  training_name: string;
  completion_date: string;
  expiration_date?: string | null;
  certificate_url?: string | null;
  notes?: string | null;
}

export function useTrainingCompletions() {
  const { user } = useAuth();
  const [completions, setCompletions] = useState<TrainingCompletion[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCompletions = async () => {
    if (!user) {
      setCompletions([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("staff_training_completions")
        .select(`
          *,
          staff_members (
            id,
            first_name,
            last_name
          ),
          dodd_training_events (
            id,
            title,
            is_empathy_training
          )
        `)
        .eq("user_id", user.id)
        .order("completion_date", { ascending: false });

      if (error) throw error;

      const mapped = (data || []).map((item: any) => ({
        ...item,
        staff_member: item.staff_members,
        training_event: item.dodd_training_events,
      }));

      setCompletions(mapped);
    } catch (error: any) {
      console.error("Error fetching training completions:", error);
      toast({
        title: "Error",
        description: "Failed to load training completions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addCompletion = async (completion: NewTrainingCompletion) => {
    if (!user) {
      toast({
        title: "Sign in Required",
        description: "Please sign in to record training completions.",
        variant: "destructive",
      });
      return null;
    }

    try {
      const { data, error } = await supabase
        .from("staff_training_completions")
        .insert({
          user_id: user.id,
          staff_id: completion.staff_id,
          training_event_id: completion.training_event_id || null,
          training_name: completion.training_name,
          completion_date: completion.completion_date,
          expiration_date: completion.expiration_date || null,
          certificate_url: completion.certificate_url || null,
          notes: completion.notes || null,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Training Recorded",
        description: `${completion.training_name} completion has been recorded.`,
      });

      await fetchCompletions();
      return data;
    } catch (error: any) {
      console.error("Error adding training completion:", error);
      toast({
        title: "Error",
        description: "Failed to record training completion.",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateCompletion = async (id: string, updates: Partial<NewTrainingCompletion>) => {
    try {
      const { error } = await supabase
        .from("staff_training_completions")
        .update(updates)
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Training Updated",
        description: "Training record has been updated.",
      });

      await fetchCompletions();
    } catch (error: any) {
      console.error("Error updating training completion:", error);
      toast({
        title: "Error",
        description: "Failed to update training record.",
        variant: "destructive",
      });
    }
  };

  const deleteCompletion = async (id: string) => {
    try {
      const { error } = await supabase
        .from("staff_training_completions")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Training Removed",
        description: "Training record has been deleted.",
      });

      await fetchCompletions();
    } catch (error: any) {
      console.error("Error deleting training completion:", error);
      toast({
        title: "Error",
        description: "Failed to delete training record.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchCompletions();
  }, [user]);

  // Computed properties
  const getCompletionsByStaff = (staffId: string) => {
    return completions.filter((c) => c.staff_id === staffId);
  };

  const getExpiringCompletions = (daysAhead: number = 30) => {
    const now = new Date();
    const futureDate = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
    
    return completions.filter((c) => {
      if (!c.expiration_date) return false;
      const expDate = new Date(c.expiration_date);
      return expDate >= now && expDate <= futureDate;
    });
  };

  const getEmpathyCompletions = () => {
    return completions.filter((c) => c.training_event?.is_empathy_training);
  };

  const recentCompletions = completions.slice(0, 10);

  return {
    completions,
    recentCompletions,
    loading,
    addCompletion,
    updateCompletion,
    deleteCompletion,
    getCompletionsByStaff,
    getExpiringCompletions,
    getEmpathyCompletions,
    refetch: fetchCompletions,
  };
}
