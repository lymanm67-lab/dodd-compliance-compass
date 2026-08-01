import { useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { contentKey, isMeaningful, mergeNamespace } from "@/lib/contentKeys";

export interface SiteContentRow {
  key: string;
  value: string | null;
  kind: string;
  updated_at: string;
  updated_by: string | null;
}

export const SITE_CONTENT_QUERY_KEY = ["site_content"] as const;

async function fetchSiteContent(): Promise<Record<string, string>> {
  const { data, error } = await supabase
    .from("site_content")
    .select("key, value");
  if (error) throw error;
  const map: Record<string, string> = {};
  for (const row of data ?? []) {
    if (isMeaningful(row.value)) map[row.key] = row.value as string;
  }
  return map;
}

/**
 * Loads every site_content row once and caches it for the session.
 * `get(key, fallback)` returns the saved value, or the hardcoded fallback.
 */
export function useSiteContent() {
  const { data, isLoading, error } = useQuery({
    queryKey: SITE_CONTENT_QUERY_KEY,
    queryFn: fetchSiteContent,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });

  const get = useCallback(
    (key: string, fallback = "") => {
      const value = data?.[key];
      return isMeaningful(value) ? value : fallback;
    },
    [data]
  );

  return { overrides: data ?? {}, get, isLoading, error };
}

/** Merge a namespace's defaults with any saved overrides. */
export function useContentNamespace<T extends Record<string, string>>(
  namespace: string,
  defaults: T
): T {
  const { overrides } = useSiteContent();
  return mergeNamespace(namespace, defaults, overrides);
}

/** Upsert a single content key (admin only, enforced by RLS). */
export function useSaveContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      key,
      value,
      kind = "text",
    }: {
      key: string;
      value: string;
      kind?: string;
    }) => {
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase
        .from("site_content")
        .upsert(
          { key, value, kind, updated_by: userData.user?.id ?? null },
          { onConflict: "key" }
        );
      if (error) throw error;
      return { key, value };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SITE_CONTENT_QUERY_KEY });
    },
  });
}

/** Delete the row so the original hardcoded copy returns. */
export function useResetContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (key: string) => {
      const { error } = await supabase.from("site_content").delete().eq("key", key);
      if (error) throw error;
      return key;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SITE_CONTENT_QUERY_KEY });
    },
  });
}

export { contentKey };
