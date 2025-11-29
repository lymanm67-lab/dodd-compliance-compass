import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { SitePrepItemState, SitePrepStatus } from "@/complianceModels";
import { toast } from "sonner";

interface DbSitePrepProgress {
  id: string;
  user_id: string;
  item_id: string;
  status: string;
  due_date: string | null;
  assigned_to: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export function useSitePrepProgress() {
  const { user } = useAuth();
  const [localStates, setLocalStates] = useLocalStorage<SitePrepItemState[]>("sitePrepStates", []);
  const [dbStates, setDbStates] = useState<SitePrepItemState[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Use database states if logged in, otherwise local storage
  const itemStates = user ? dbStates : localStates;

  // Fetch from database when user is logged in
  const fetchFromDb = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("site_prep_progress")
        .select("*")
        .eq("user_id", user.id);

      if (error) throw error;

      const states: SitePrepItemState[] = (data as DbSitePrepProgress[]).map((row) => ({
        itemId: row.item_id,
        status: row.status as SitePrepStatus,
        dueDate: row.due_date || undefined,
        assignedTo: row.assigned_to || undefined,
        notes: row.notes || undefined,
      }));

      setDbStates(states);
    } catch (error) {
      console.error("Error fetching site prep progress:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Sync local storage to database when user logs in
  const syncLocalToDb = useCallback(async () => {
    if (!user || localStates.length === 0) return;

    setSyncing(true);
    try {
      // Upsert all local states to database
      for (const state of localStates) {
        await supabase
          .from("site_prep_progress")
          .upsert({
            user_id: user.id,
            item_id: state.itemId,
            status: state.status,
            due_date: state.dueDate || null,
            assigned_to: state.assignedTo || null,
            notes: state.notes || null,
          }, {
            onConflict: "user_id,item_id",
          });
      }

      // Clear local storage after sync
      setLocalStates([]);
      
      // Refetch from database
      await fetchFromDb();
      
      toast.success("Your site prep progress has been synced to your account");
    } catch (error) {
      console.error("Error syncing to database:", error);
      toast.error("Failed to sync progress to your account");
    } finally {
      setSyncing(false);
    }
  }, [user, localStates, fetchFromDb, setLocalStates]);

  // Update a single item
  const updateItem = useCallback(async (itemId: string, updates: Partial<SitePrepItemState>) => {
    if (user) {
      // Update in database
      const currentState = dbStates.find((s) => s.itemId === itemId);
      const newStatus = updates.status || currentState?.status || "not_started";

      try {
        const { error } = await supabase
          .from("site_prep_progress")
          .upsert({
            user_id: user.id,
            item_id: itemId,
            status: newStatus,
            due_date: updates.dueDate !== undefined ? updates.dueDate || null : currentState?.dueDate || null,
            assigned_to: updates.assignedTo !== undefined ? updates.assignedTo || null : currentState?.assignedTo || null,
            notes: updates.notes !== undefined ? updates.notes || null : currentState?.notes || null,
          }, {
            onConflict: "user_id,item_id",
          });

        if (error) throw error;

        // Update local state optimistically
        setDbStates((prev) => {
          const existing = prev.find((s) => s.itemId === itemId);
          if (existing) {
            return prev.map((s) =>
              s.itemId === itemId ? { ...s, ...updates, status: newStatus as SitePrepStatus } : s
            );
          }
          return [...prev, { itemId, status: newStatus as SitePrepStatus, ...updates }];
        });
      } catch (error) {
        console.error("Error updating site prep progress:", error);
        toast.error("Failed to save progress");
      }
    } else {
      // Update in local storage
      setLocalStates((prev) => {
        const existing = prev.find((s) => s.itemId === itemId);
        if (existing) {
          return prev.map((s) =>
            s.itemId === itemId ? { ...s, ...updates } : s
          );
        }
        return [...prev, { itemId, status: "not_started" as SitePrepStatus, ...updates }];
      });
    }
  }, [user, dbStates, setLocalStates]);

  // Cycle status for an item
  const cycleStatus = useCallback((itemId: string) => {
    const currentState = itemStates.find((s) => s.itemId === itemId);
    const currentStatus = currentState?.status || "not_started";
    
    const nextStatus: SitePrepStatus =
      currentStatus === "not_started" ? "in_progress" :
      currentStatus === "in_progress" ? "done" : "not_started";

    updateItem(itemId, { status: nextStatus });
  }, [itemStates, updateItem]);

  // Reset all items
  const resetAll = useCallback(async () => {
    if (!confirm("Reset all checklist items? This cannot be undone.")) return;

    if (user) {
      try {
        const { error } = await supabase
          .from("site_prep_progress")
          .delete()
          .eq("user_id", user.id);

        if (error) throw error;

        setDbStates([]);
        toast.success("All progress has been reset");
      } catch (error) {
        console.error("Error resetting progress:", error);
        toast.error("Failed to reset progress");
      }
    } else {
      setLocalStates([]);
    }
  }, [user, setLocalStates]);

  // Get state for a specific item
  const getItemState = useCallback((itemId: string): SitePrepItemState | undefined => {
    return itemStates.find((s) => s.itemId === itemId);
  }, [itemStates]);

  // Get status for a specific item
  const getItemStatus = useCallback((itemId: string): SitePrepStatus => {
    const state = getItemState(itemId);
    return state?.status || "not_started";
  }, [getItemState]);

  // Initial fetch when user logs in
  useEffect(() => {
    if (user) {
      fetchFromDb();
    }
  }, [user, fetchFromDb]);

  // Sync local to db when user logs in and has local data
  useEffect(() => {
    if (user && localStates.length > 0 && !syncing) {
      syncLocalToDb();
    }
  }, [user, localStates.length, syncing, syncLocalToDb]);

  return {
    itemStates,
    loading,
    syncing,
    isLoggedIn: !!user,
    updateItem,
    cycleStatus,
    resetAll,
    getItemState,
    getItemStatus,
    refetch: fetchFromDb,
  };
}
