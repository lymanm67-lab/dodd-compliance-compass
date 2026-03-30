import { supabase } from "@/integrations/supabase/client";

/**
 * After saving a receipt, update matching budget category actuals.
 * Finds active budgets whose period covers the receipt date, then
 * increments the actual_amount for the matching category name.
 */
export async function syncReceiptToBudget(
  userId: string,
  categoryName: string | null,
  amount: number,
  receiptDate: string
) {
  if (!categoryName || amount <= 0) return;

  try {
    // Find active budgets covering this receipt date
    const { data: budgets } = await supabase
      .from("budgets")
      .select("id")
      .eq("user_id", userId)
      .eq("is_active", true)
      .lte("period_start", receiptDate)
      .gte("period_end", receiptDate);

    if (!budgets || budgets.length === 0) return;

    for (const budget of budgets) {
      // Find matching budget category
      const { data: cats } = await supabase
        .from("budget_categories")
        .select("id, actual_amount")
        .eq("budget_id", budget.id)
        .ilike("category_name", categoryName)
        .limit(1);

      if (cats && cats.length > 0) {
        const cat = cats[0];
        await supabase
          .from("budget_categories")
          .update({ actual_amount: (cat.actual_amount || 0) + amount } as any)
          .eq("id", cat.id);
      }
    }
  } catch (err) {
    console.error("Budget sync error:", err);
    // Non-blocking — receipt is already saved
  }
}
