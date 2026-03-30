import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export interface Budget {
  id: string;
  user_id: string;
  name: string;
  provider_type: string;
  period_type: string;
  period_start: string;
  period_end: string;
  total_amount: number;
  is_active: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface BudgetCategory {
  id: string;
  budget_id: string;
  category_name: string;
  planned_amount: number;
  actual_amount: number;
  sort_order: number;
}

export function useBudgets() {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBudgets = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("budgets")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching budgets:", error);
    } else {
      setBudgets((data as Budget[]) || []);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const createBudget = async (
    budget: Omit<Budget, "id" | "user_id" | "created_at" | "updated_at">,
    categories: { category_name: string; planned_amount: number; sort_order: number }[]
  ) => {
    if (!user) return null;

    const { data: newBudget, error } = await supabase
      .from("budgets")
      .insert({ ...budget, user_id: user.id } as any)
      .select()
      .single();

    if (error) {
      toast.error("Failed to create budget");
      console.error(error);
      return null;
    }

    if (categories.length > 0) {
      const catRows = categories.map((c) => ({
        budget_id: (newBudget as any).id,
        category_name: c.category_name,
        planned_amount: c.planned_amount,
        actual_amount: 0,
        sort_order: c.sort_order,
      }));

      const { error: catError } = await supabase
        .from("budget_categories")
        .insert(catRows as any);

      if (catError) {
        console.error("Error inserting budget categories:", catError);
        toast.error("Budget created but categories failed");
      }
    }

    toast.success("Budget created!");
    fetchBudgets();
    return newBudget as Budget;
  };

  const deleteBudget = async (id: string) => {
    const { error } = await supabase.from("budgets").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete budget");
    } else {
      toast.success("Budget deleted");
      fetchBudgets();
    }
  };

  const fetchBudgetCategories = async (budgetId: string): Promise<BudgetCategory[]> => {
    const { data, error } = await supabase
      .from("budget_categories")
      .select("*")
      .eq("budget_id", budgetId)
      .order("sort_order");

    if (error) {
      console.error(error);
      return [];
    }
    return (data as BudgetCategory[]) || [];
  };

  return { budgets, loading, createBudget, deleteBudget, fetchBudgets, fetchBudgetCategories };
}
