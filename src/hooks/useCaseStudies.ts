import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface ResultMetric {
  label: string;
  value: string;
}

export interface CaseStudy {
  id: string;
  slug: string;
  agency_name: string;
  provider_type: string | null;
  county: string | null;
  headline: string;
  challenge: string | null;
  solution: string | null;
  outcome: string | null;
  result_metrics: ResultMetric[];
  quote_text: string | null;
  quote_author: string | null;
  quote_title: string | null;
  logo_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

function normalize(row: any): CaseStudy {
  return {
    ...row,
    result_metrics: Array.isArray(row.result_metrics) ? row.result_metrics : [],
  } as CaseStudy;
}

/** Published case studies, optionally only the featured ones. */
export function useCaseStudies(options?: { featuredOnly?: boolean; limit?: number }) {
  const { featuredOnly = false, limit } = options ?? {};

  return useQuery({
    queryKey: ["case-studies", featuredOnly, limit ?? null],
    queryFn: async (): Promise<CaseStudy[]> => {
      let query = supabase
        .from("customer_case_studies")
        .select("*")
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (featuredOnly) query = query.eq("is_featured", true);
      if (limit) query = query.limit(limit);

      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []).map(normalize);
    },
  });
}

export function useCaseStudy(slug: string | undefined) {
  return useQuery({
    queryKey: ["case-study", slug],
    enabled: !!slug,
    queryFn: async (): Promise<CaseStudy | null> => {
      const { data, error } = await supabase
        .from("customer_case_studies")
        .select("*")
        .eq("slug", slug!)
        .eq("is_published", true)
        .maybeSingle();
      if (error) throw error;
      return data ? normalize(data) : null;
    },
  });
}

/** Admin view: every case study including drafts. */
export function useAllCaseStudies() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["case-studies-admin"],
    queryFn: async (): Promise<CaseStudy[]> => {
      const { data, error } = await supabase
        .from("customer_case_studies")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map(normalize);
    },
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["case-studies-admin"] });
    queryClient.invalidateQueries({ queryKey: ["case-studies"] });
  };

  const saveCaseStudy = useMutation({
    mutationFn: async (input: Partial<CaseStudy> & { slug: string; agency_name: string; headline: string }) => {
      const payload: any = { ...input, result_metrics: input.result_metrics ?? [] };
      if (input.id) {
        const { error } = await supabase
          .from("customer_case_studies")
          .update(payload)
          .eq("id", input.id);
        if (error) throw error;
      } else {
        delete payload.id;
        const { error } = await supabase.from("customer_case_studies").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      invalidate();
      toast.success("Case study saved");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteCaseStudy = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("customer_case_studies").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      toast.success("Case study deleted");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return { ...query, saveCaseStudy, deleteCaseStudy };
}
