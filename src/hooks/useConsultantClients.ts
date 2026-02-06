import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface ConsultantClientRecord {
  id: string;
  user_id: string;
  agency_name: string;
  contact_name: string;
  contact_email: string | null;
  contact_phone: string | null;
  provider_type: string;
  status: string;
  compliance_score: number;
  open_issues: number;
  revenue: number;
  next_review: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type NewClientInput = {
  agency_name: string;
  contact_name: string;
  contact_email?: string;
  contact_phone?: string;
  provider_type: string;
  status?: string;
  pipeline_stage?: string;
  compliance_score?: number;
  revenue?: number;
  next_review?: string;
  notes?: string;
  contracted_services?: string[];
};

export function useConsultantClients() {
  const queryClient = useQueryClient();

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ["consultant-clients"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data, error } = await supabase
        .from("consultant_client_records")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as ConsultantClientRecord[];
    },
  });

  const addClient = useMutation({
    mutationFn: async (input: NewClientInput) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase
        .from("consultant_client_records")
        .insert({ ...input, user_id: user.id });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consultant-clients"] });
      toast.success("Client added successfully");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const deleteClient = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("consultant_client_records")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consultant-clients"] });
      toast.success("Client removed");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const updateClient = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<NewClientInput> }) => {
      const { error } = await supabase
        .from("consultant_client_records")
        .update(updates)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consultant-clients"] });
      toast.success("Client updated");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const batchAddClients = useMutation({
    mutationFn: async (inputs: NewClientInput[]) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const rows = inputs.map(input => ({ ...input, user_id: user.id }));
      const { error } = await supabase
        .from("consultant_client_records")
        .insert(rows);
      if (error) throw error;
      return rows.length;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ["consultant-clients"] });
      toast.success(`${count} clients imported successfully`);
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  return { clients, isLoading, addClient, updateClient, deleteClient, batchAddClients };
}
