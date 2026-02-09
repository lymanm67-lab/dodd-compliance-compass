import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "./use-toast";

export interface BusinessCard {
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
  bio: string | null;
  is_public: boolean;
  zoom_link: string | null;
  teams_link: string | null;
  whatsapp_number: string | null;
  instagram_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface BusinessCardInput {
  full_name: string;
  title?: string;
  company?: string;
  email?: string;
  phone?: string;
  website?: string;
  linkedin_url?: string;
  twitter_handle?: string;
  bio?: string;
  is_public?: boolean;
  zoom_link?: string;
  teams_link?: string;
  whatsapp_number?: string;
  instagram_url?: string;
}

export function useBusinessCard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: businessCard, isLoading, error } = useQuery({
    queryKey: ["businessCard", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from("business_cards")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;
      return data as BusinessCard | null;
    },
    enabled: !!user?.id,
  });

  const saveCard = useMutation({
    mutationFn: async (input: BusinessCardInput) => {
      if (!user?.id) throw new Error("Not authenticated");

      const cardData = {
        ...input,
        user_id: user.id,
      };

      if (businessCard) {
        const { data, error } = await supabase
          .from("business_cards")
          .update(cardData)
          .eq("id", businessCard.id)
          .select()
          .single();

        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from("business_cards")
          .insert(cardData)
          .select()
          .single();

        if (error) throw error;
        return data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["businessCard", user?.id] });
      toast({
        title: "Card saved",
        description: "Your digital business card has been updated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error saving card",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    businessCard,
    isLoading,
    error,
    saveCard: saveCard.mutate,
    isSaving: saveCard.isPending,
  };
}

export function usePublicBusinessCard(userId: string | null) {
  return useQuery({
    queryKey: ["publicBusinessCard", userId],
    queryFn: async () => {
      if (!userId) return null;
      
      const { data, error } = await supabase
        .from("business_cards")
        .select("*")
        .eq("user_id", userId)
        .eq("is_public", true)
        .maybeSingle();

      if (error) throw error;
      return data as BusinessCard | null;
    },
    enabled: !!userId,
  });
}
