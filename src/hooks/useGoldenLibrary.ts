import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface GoldenLibraryItem {
  id: string;
  title: string;
  description: string | null;
  tier: number;
  category: string;
  content: string | null;
  file_path: string | null;
  file_name: string | null;
  metadata: any;
  rule_references: string[];
  effective_date: string | null;
  version: number;
  status: string;
  approved_by: string | null;
  approved_at: string | null;
  retired_at: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export function useGoldenLibrary() {
  const { user } = useAuth();
  const [items, setItems] = useState<GoldenLibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from("golden_library_items")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(200);
    setItems((data as GoldenLibraryItem[]) || []);
    setLoading(false);
  };

  const createItem = async (item: Partial<GoldenLibraryItem>) => {
    if (!user) return null;
    const insertData = { ...item, user_id: user.id } as any;
    const { data, error } = await supabase
      .from("golden_library_items")
      .insert(insertData)
      .select()
      .single();
    if (error) throw error;
    await fetchItems();
    return data;
  };

  const updateItem = async (id: string, updates: Partial<GoldenLibraryItem>) => {
    const { error } = await supabase
      .from("golden_library_items")
      .update(updates)
      .eq("id", id);
    if (error) throw error;
    await fetchItems();
  };

  const approveItem = async (id: string) => {
    await updateItem(id, {
      status: "approved",
      approved_at: new Date().toISOString(),
      approved_by: user?.email || "admin",
    } as any);
  };

  const retireItem = async (id: string) => {
    await updateItem(id, {
      status: "retired",
      retired_at: new Date().toISOString(),
    } as any);
  };

  useEffect(() => {
    fetchItems();
  }, [user]);

  return { items, loading, fetchItems, createItem, updateItem, approveItem, retireItem };
}
