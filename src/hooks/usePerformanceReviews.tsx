import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export const REVIEW_TYPES = [
  { id: "annual", label: "Annual" },
  { id: "quarterly", label: "Quarterly" },
  { id: "30_day", label: "30-Day" },
  { id: "60_day", label: "60-Day" },
  { id: "90_day", label: "90-Day" },
  { id: "probationary", label: "Probationary" },
  { id: "exit", label: "Exit" },
  { id: "other", label: "Other" },
] as const;

export const REVIEW_STATUSES = [
  { id: "draft", label: "Draft" },
  { id: "pending_review", label: "Pending Review" },
  { id: "acknowledged", label: "Acknowledged" },
  { id: "completed", label: "Completed" },
] as const;

export function usePerformanceReviews() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["performance-reviews", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("employee_performance_reviews")
        .select("*").eq("user_id", user.id)
        .order("review_period_end", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const addReview = useMutation({
    mutationFn: async (p: any) => {
      if (!user?.id) throw new Error("Not authenticated");
      const { data, error } = await supabase.from("employee_performance_reviews")
        .insert({ ...p, user_id: user.id }).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["performance-reviews"] }); toast.success("Review saved"); },
    onError: (e) => toast.error(`Failed: ${e.message}`),
  });

  const updateReview = useMutation({
    mutationFn: async ({ id, ...updates }: any) => {
      const { error } = await supabase.from("employee_performance_reviews").update(updates).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["performance-reviews"] }); toast.success("Updated"); },
    onError: (e) => toast.error(`Failed: ${e.message}`),
  });

  const deleteReview = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("employee_performance_reviews").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["performance-reviews"] }); toast.success("Deleted"); },
    onError: (e) => toast.error(`Failed: ${e.message}`),
  });

  return {
    reviews: query.data || [],
    isLoading: query.isLoading,
    addReview, updateReview, deleteReview,
  };
}
