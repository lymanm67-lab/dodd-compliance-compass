import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface ConsultantActivity {
  id: string;
  user_id: string;
  client_id: string;
  activity_type: string;
  title: string;
  description: string | null;
  activity_date: string;
  created_at: string;
}

export type NewActivityInput = {
  client_id: string;
  activity_type: string;
  title: string;
  description?: string;
  activity_date?: string;
};

export function useConsultantActivities(clientId?: string) {
  const queryClient = useQueryClient();

  const { data: activities = [], isLoading } = useQuery({
    queryKey: ["consultant-activities", clientId],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      let query = supabase
        .from("consultant_activities")
        .select("*")
        .order("activity_date", { ascending: false });
      if (clientId) query = query.eq("client_id", clientId);
      const { data, error } = await query;
      if (error) throw error;
      return data as ConsultantActivity[];
    },
  });

  const addActivity = useMutation({
    mutationFn: async (input: NewActivityInput) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("consultant_activities").insert({
        ...input,
        user_id: user.id,
        activity_date: input.activity_date || new Date().toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consultant-activities"] });
      toast.success("Activity logged");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteActivity = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("consultant_activities").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consultant-activities"] });
      toast.success("Activity removed");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return { activities, isLoading, addActivity, deleteActivity };
}
