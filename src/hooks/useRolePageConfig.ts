import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type RoleConfigKeys =
  | "webhook_url"
  | "owner_primary_cta_url"
  | "owner_secondary_cta_url"
  | "admin_primary_cta_url"
  | "staff_primary_cta_url"
  | "default_share_message"
  | "headline"
  | "subheadline"
  | "owner_button_title"
  | "owner_button_desc"
  | "admin_button_title"
  | "admin_button_desc"
  | "staff_button_title"
  | "staff_button_desc";

export function useRolePageConfig() {
  return useQuery({
    queryKey: ["role-page-config"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("role_page_config")
        .select("config_key, config_value");
      if (error) throw error;
      const map: Record<string, string> = {};
      data?.forEach((row: { config_key: string; config_value: string }) => {
        map[row.config_key] = row.config_value;
      });
      return map as Record<RoleConfigKeys, string>;
    },
    staleTime: 1000 * 60 * 5,
  });
}
