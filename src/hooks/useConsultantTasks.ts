import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface ConsultantTask {
  id: string;
  user_id: string;
  client_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  priority: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export type NewTaskInput = {
  client_id: string;
  title: string;
  description?: string;
  due_date?: string;
  priority?: string;
};

export function useConsultantTasks(clientId?: string) {
  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["consultant-tasks", clientId],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      let query = supabase
        .from("consultant_tasks")
        .select("*")
        .order("due_date", { ascending: true, nullsFirst: false });
      if (clientId) query = query.eq("client_id", clientId);
      const { data, error } = await query;
      if (error) throw error;
      return data as ConsultantTask[];
    },
  });

  const addTask = useMutation({
    mutationFn: async (input: NewTaskInput) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("consultant_tasks").insert({
        ...input,
        user_id: user.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consultant-tasks"] });
      toast.success("Task created");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const updateTask = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ConsultantTask> & { id: string }) => {
      const { error } = await supabase.from("consultant_tasks").update(updates).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consultant-tasks"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteTask = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("consultant_tasks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consultant-tasks"] });
      toast.success("Task deleted");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return { tasks, isLoading, addTask, updateTask, deleteTask };
}
