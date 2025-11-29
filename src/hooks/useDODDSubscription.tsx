import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface DODDSubscription {
  id: string;
  user_id: string;
  impact_levels: string[];
  affected_areas: string[];
  email_notifications: boolean;
  notify_all: boolean;
  notification_frequency: 'instant' | 'daily' | 'weekly' | 'none';
  last_digest_sent: string | null;
  created_at: string;
  updated_at: string;
}

type SubscriptionInput = Omit<DODDSubscription, "id" | "user_id" | "created_at" | "updated_at" | "last_digest_sent">;

export function useDODDSubscription() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: subscription, isLoading } = useQuery({
    queryKey: ["dodd-subscription", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from("dodd_subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      
      if (error) throw error;
      return data as DODDSubscription | null;
    },
    enabled: !!user?.id,
  });

  const upsertMutation = useMutation({
    mutationFn: async (input: SubscriptionInput) => {
      if (!user?.id) throw new Error("Not authenticated");

      const { data: existing } = await supabase
        .from("dodd_subscriptions")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from("dodd_subscriptions")
          .update(input)
          .eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("dodd_subscriptions")
          .insert({ ...input, user_id: user.id });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dodd-subscription"] });
      toast.success("Subscription preferences saved");
    },
    onError: (error) => {
      console.error("Failed to save subscription:", error);
      toast.error("Failed to save subscription preferences");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("Not authenticated");
      
      const { error } = await supabase
        .from("dodd_subscriptions")
        .delete()
        .eq("user_id", user.id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dodd-subscription"] });
      toast.success("Subscription removed");
    },
    onError: (error) => {
      console.error("Failed to delete subscription:", error);
      toast.error("Failed to remove subscription");
    },
  });

  return {
    subscription,
    isLoading,
    upsertSubscription: upsertMutation.mutate,
    deleteSubscription: deleteMutation.mutate,
    isUpdating: upsertMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
