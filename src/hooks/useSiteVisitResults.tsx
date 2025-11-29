import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export type VisitOutcome = "passed" | "minor_citations" | "major_citations";

export interface SiteVisitResult {
  id: string;
  user_id: string;
  visit_date: string;
  outcome: VisitOutcome;
  citations_count: number;
  surveyor_notes: string | null;
  internal_notes: string | null;
  follow_up_required: boolean;
  follow_up_completed: boolean;
  created_at: string;
  updated_at: string;
}

export function useSiteVisitResults() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [results, setResults] = useState<SiteVisitResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Fetch all visit results for the user
  useEffect(() => {
    if (!user) {
      setResults([]);
      return;
    }

    const fetchResults = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("site_visit_results")
          .select("*")
          .eq("user_id", user.id)
          .order("visit_date", { ascending: false });

        if (error) throw error;
        setResults((data as SiteVisitResult[]) || []);
      } catch (error) {
        console.error("Error fetching visit results:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [user]);

  const saveResult = async (result: {
    visit_date: string;
    outcome: VisitOutcome;
    citations_count?: number;
    surveyor_notes?: string;
    internal_notes?: string;
    follow_up_required?: boolean;
  }) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save your visit results.",
        variant: "destructive",
      });
      return null;
    }

    setSaving(true);
    try {
      const { data, error } = await supabase
        .from("site_visit_results")
        .insert({
          user_id: user.id,
          visit_date: result.visit_date,
          outcome: result.outcome,
          citations_count: result.citations_count || 0,
          surveyor_notes: result.surveyor_notes || null,
          internal_notes: result.internal_notes || null,
          follow_up_required: result.follow_up_required || false,
        })
        .select()
        .single();

      if (error) throw error;

      setResults(prev => [data as SiteVisitResult, ...prev]);
      toast({
        title: "Visit results saved",
        description: "Your site visit outcome has been recorded.",
      });
      return data as SiteVisitResult;
    } catch (error) {
      console.error("Error saving visit result:", error);
      toast({
        title: "Error saving results",
        description: "Please try again.",
        variant: "destructive",
      });
      return null;
    } finally {
      setSaving(false);
    }
  };

  const updateResult = async (id: string, updates: Partial<SiteVisitResult>) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("site_visit_results")
        .update(updates)
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      setResults(prev =>
        prev.map(r => (r.id === id ? { ...r, ...updates } : r))
      );
      toast({
        title: "Updated",
        description: "Visit result updated successfully.",
      });
    } catch (error) {
      console.error("Error updating visit result:", error);
      toast({
        title: "Error updating",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  const deleteResult = async (id: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("site_visit_results")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      setResults(prev => prev.filter(r => r.id !== id));
      toast({
        title: "Deleted",
        description: "Visit result removed.",
      });
    } catch (error) {
      console.error("Error deleting visit result:", error);
    }
  };

  const getLatestResult = () => results[0] || null;

  return {
    results,
    loading,
    saving,
    saveResult,
    updateResult,
    deleteResult,
    getLatestResult,
    isLoggedIn: !!user,
  };
}
