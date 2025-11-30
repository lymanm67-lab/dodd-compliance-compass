import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface RevenueItem {
  id: string;
  serviceName: string;
  clientCount: number;
  hoursPerWeek: number;
  estimatedAnnual: number;
  evaluationStatus?: "green" | "yellow" | "red" | "pending";
  evaluationScore?: number;
  addedAt: string;
}

const LOCAL_STORAGE_KEY = "billable-services-revenue-items";

export function useRevenueCalculator() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [items, setItems] = useState<RevenueItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Load items from localStorage for non-authenticated users
  useEffect(() => {
    if (!user && !isDemoMode) {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        try {
          setItems(JSON.parse(saved));
        } catch (e) {
          console.error("Error loading saved revenue items:", e);
        }
      }
    }
  }, [user, isDemoMode]);

  // Save to localStorage whenever items change (for non-authenticated users)
  useEffect(() => {
    if (!user && !isDemoMode && items.length > 0) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, user, isDemoMode]);

  const addItem = useCallback((item: Omit<RevenueItem, "id" | "addedAt">) => {
    const newItem: RevenueItem = {
      ...item,
      id: crypto.randomUUID(),
      addedAt: new Date().toISOString(),
      evaluationStatus: "pending",
    };

    setItems((prev) => {
      // Check if service already exists
      const existing = prev.find((i) => i.serviceName === item.serviceName);
      if (existing) {
        // Update existing item
        toast.info(`Updated ${item.serviceName} in your dashboard`);
        return prev.map((i) =>
          i.serviceName === item.serviceName
            ? { ...i, clientCount: item.clientCount, hoursPerWeek: item.hoursPerWeek, estimatedAnnual: item.estimatedAnnual }
            : i
        );
      }
      toast.success(`Added ${item.serviceName} to revenue dashboard`);
      return [...prev, newItem];
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    toast.success("Removed from dashboard");
  }, []);

  const clearAll = useCallback(() => {
    setItems([]);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    toast.success("Cleared all items");
  }, []);

  const updateItemStatus = useCallback(
    (serviceName: string, status: "green" | "yellow" | "red", score: number) => {
      setItems((prev) =>
        prev.map((item) =>
          item.serviceName === serviceName
            ? { ...item, evaluationStatus: status, evaluationScore: score }
            : item
        )
      );
    },
    []
  );

  const getTotalRevenue = useCallback(() => {
    return items.reduce((sum, item) => sum + item.estimatedAnnual, 0);
  }, [items]);

  const getTotalClients = useCallback(() => {
    return items.reduce((sum, item) => sum + item.clientCount, 0);
  }, [items]);

  return {
    items,
    loading,
    addItem,
    removeItem,
    clearAll,
    updateItemStatus,
    getTotalRevenue,
    getTotalClients,
  };
}
