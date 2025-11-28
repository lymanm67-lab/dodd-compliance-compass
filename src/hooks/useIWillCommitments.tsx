import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

export interface IWillCommitment {
  id: string;
  user_id: string;
  intent: string;
  why: string | null;
  implement: string | null;
  learn: string | null;
  launch: string | null;
  target_date: string | null;
  status: string;
  progress: number;
  reminder_frequency: string;
  last_reminder_sent: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateCommitmentData {
  intent: string;
  why?: string;
  implement?: string;
  learn?: string;
  launch?: string;
  target_date?: string;
  reminder_frequency?: string;
}

export function useIWillCommitments() {
  const { user } = useAuth();
  const [commitments, setCommitments] = useState<IWillCommitment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCommitments = async () => {
    if (!user) {
      setCommitments([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("iwill_commitments")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCommitments(data || []);
    } catch (error: any) {
      console.error("Error fetching commitments:", error);
      toast({
        title: "Error",
        description: "Failed to load commitments.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createCommitment = async (data: CreateCommitmentData) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save your commitments.",
        variant: "destructive",
      });
      return null;
    }

    try {
      const { data: newCommitment, error } = await supabase
        .from("iwill_commitments")
        .insert({
          user_id: user.id,
          intent: data.intent,
          why: data.why || null,
          implement: data.implement || null,
          learn: data.learn || null,
          launch: data.launch || null,
          target_date: data.target_date || null,
          reminder_frequency: data.reminder_frequency || "weekly",
        })
        .select()
        .single();

      if (error) throw error;

      setCommitments((prev) => [newCommitment, ...prev]);
      toast({
        title: "Commitment saved!",
        description: "Your I WILL commitment has been tracked.",
      });
      return newCommitment;
    } catch (error: any) {
      console.error("Error creating commitment:", error);
      toast({
        title: "Error",
        description: "Failed to save commitment.",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateCommitment = async (id: string, updates: Partial<IWillCommitment>) => {
    try {
      const { error } = await supabase
        .from("iwill_commitments")
        .update(updates)
        .eq("id", id);

      if (error) throw error;

      setCommitments((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
      );
      toast({
        title: "Updated",
        description: "Commitment updated successfully.",
      });
    } catch (error: any) {
      console.error("Error updating commitment:", error);
      toast({
        title: "Error",
        description: "Failed to update commitment.",
        variant: "destructive",
      });
    }
  };

  const updateProgress = async (id: string, progress: number) => {
    const status = progress >= 100 ? "completed" : "active";
    await updateCommitment(id, { progress, status });
  };

  const deleteCommitment = async (id: string) => {
    try {
      const { error } = await supabase
        .from("iwill_commitments")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setCommitments((prev) => prev.filter((c) => c.id !== id));
      toast({
        title: "Deleted",
        description: "Commitment removed.",
      });
    } catch (error: any) {
      console.error("Error deleting commitment:", error);
      toast({
        title: "Error",
        description: "Failed to delete commitment.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchCommitments();
  }, [user]);

  const activeCommitments = commitments.filter((c) => c.status === "active");
  const completedCommitments = commitments.filter((c) => c.status === "completed");

  return {
    commitments,
    activeCommitments,
    completedCommitments,
    loading,
    createCommitment,
    updateCommitment,
    updateProgress,
    deleteCommitment,
    refetch: fetchCommitments,
  };
}