import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

export interface AccountabilityPartner {
  id: string;
  user_id: string;
  partner_email: string;
  partner_name: string;
  status: string;
  commitment_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreatePartnerData {
  partner_email: string;
  partner_name: string;
  commitment_id?: string;
}

export function useAccountabilityPartners() {
  const { user } = useAuth();
  const [partners, setPartners] = useState<AccountabilityPartner[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPartners = async () => {
    if (!user) {
      setPartners([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("accountability_partners")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPartners((data as AccountabilityPartner[]) || []);
    } catch (error: any) {
      console.error("Error fetching partners:", error);
      toast({
        title: "Error",
        description: "Failed to load accountability partners.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addPartner = async (data: CreatePartnerData) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to add accountability partners.",
        variant: "destructive",
      });
      return null;
    }

    try {
      const { data: newPartner, error } = await supabase
        .from("accountability_partners")
        .insert({
          user_id: user.id,
          partner_email: data.partner_email,
          partner_name: data.partner_name,
          commitment_id: data.commitment_id || null,
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;

      setPartners((prev) => [newPartner as AccountabilityPartner, ...prev]);
      toast({
        title: "Partner Added",
        description: `${data.partner_name} has been added as your accountability partner.`,
      });

      // Trigger email notification
      try {
        await supabase.functions.invoke("send-partner-invite", {
          body: {
            partner_email: data.partner_email,
            partner_name: data.partner_name,
            user_name: user.email,
          },
        });
      } catch (emailError) {
        console.log("Email notification skipped:", emailError);
      }

      return newPartner;
    } catch (error: any) {
      console.error("Error adding partner:", error);
      toast({
        title: "Error",
        description: "Failed to add accountability partner.",
        variant: "destructive",
      });
      return null;
    }
  };

  const updatePartner = async (id: string, updates: Partial<AccountabilityPartner>) => {
    try {
      const { error } = await supabase
        .from("accountability_partners")
        .update(updates)
        .eq("id", id);

      if (error) throw error;

      setPartners((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
      );
      toast({
        title: "Updated",
        description: "Partner updated successfully.",
      });
    } catch (error: any) {
      console.error("Error updating partner:", error);
      toast({
        title: "Error",
        description: "Failed to update partner.",
        variant: "destructive",
      });
    }
  };

  const removePartner = async (id: string) => {
    try {
      const { error } = await supabase
        .from("accountability_partners")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setPartners((prev) => prev.filter((p) => p.id !== id));
      toast({
        title: "Removed",
        description: "Accountability partner removed.",
      });
    } catch (error: any) {
      console.error("Error removing partner:", error);
      toast({
        title: "Error",
        description: "Failed to remove partner.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchPartners();
  }, [user]);

  return {
    partners,
    loading,
    addPartner,
    updatePartner,
    removePartner,
    refetch: fetchPartners,
  };
}
