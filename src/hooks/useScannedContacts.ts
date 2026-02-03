import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "./use-toast";

export interface ScannedContact {
  id: string;
  user_id: string;
  full_name: string;
  title: string | null;
  company: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  linkedin_url: string | null;
  twitter_handle: string | null;
  notes: string | null;
  source_type: string;
  source_user_id: string | null;
  scanned_at: string;
  created_at: string;
  updated_at: string;
}

export interface ScannedContactInput {
  full_name: string;
  title?: string;
  company?: string;
  email?: string;
  phone?: string;
  website?: string;
  linkedin_url?: string;
  twitter_handle?: string;
  notes?: string;
  source_type: "qr_scan" | "ocr" | "manual";
  source_user_id?: string;
}

export function useScannedContacts() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: contacts = [], isLoading, error } = useQuery({
    queryKey: ["scannedContacts", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from("scanned_contacts")
        .select("*")
        .eq("user_id", user.id)
        .order("scanned_at", { ascending: false });

      if (error) throw error;
      return data as ScannedContact[];
    },
    enabled: !!user?.id,
  });

  const saveContact = useMutation({
    mutationFn: async (input: ScannedContactInput) => {
      if (!user?.id) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("scanned_contacts")
        .insert({
          ...input,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scannedContacts", user?.id] });
      toast({
        title: "Contact saved",
        description: "The contact has been added to your list.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error saving contact",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteContact = useMutation({
    mutationFn: async (contactId: string) => {
      const { error } = await supabase
        .from("scanned_contacts")
        .delete()
        .eq("id", contactId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scannedContacts", user?.id] });
      toast({
        title: "Contact deleted",
        description: "The contact has been removed.",
      });
    },
  });

  const updateContact = useMutation({
    mutationFn: async ({ id, ...input }: Partial<ScannedContactInput> & { id: string }) => {
      const { data, error } = await supabase
        .from("scanned_contacts")
        .update(input)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scannedContacts", user?.id] });
      toast({
        title: "Contact updated",
        description: "The contact has been updated.",
      });
    },
  });

  return {
    contacts,
    isLoading,
    error,
    saveContact: saveContact.mutate,
    deleteContact: deleteContact.mutate,
    updateContact: updateContact.mutate,
    isSaving: saveContact.isPending,
  };
}
