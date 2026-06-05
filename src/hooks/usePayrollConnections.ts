import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export type PayrollProvider = "quickbooks" | "gusto" | "adp" | "paychex";

export interface PayrollConnection {
  id: string;
  user_id: string;
  provider: PayrollProvider;
  company_id: string | null;
  company_name: string | null;
  connected_at: string;
  last_sync_at: string | null;
  sync_enabled: boolean;
  settings: Record<string, unknown>;
}

export function usePayrollConnections() {
  const queryClient = useQueryClient();

  const { data: connections, isLoading, error } = useQuery({
    queryKey: ["payroll-connections"],
    queryFn: async () => {
      // Read from safe view that excludes access_token / refresh_token.
      const { data, error } = await (supabase as any)
        .from("payroll_connections_safe")
        .select("id, user_id, provider, company_id, company_name, connected_at, last_sync_at, sync_enabled, settings")
        .order("connected_at", { ascending: false });

      if (error) throw error;
      return data as PayrollConnection[];
    },
  });

  const initiateOAuth = useMutation({
    mutationFn: async (provider: PayrollProvider) => {
      const { data, error } = await supabase.functions.invoke("payroll-oauth-init", {
        body: { provider },
      });

      if (error) throw error;
      
      if (data.setup_required) {
        throw new Error(data.message);
      }

      return data;
    },
    onSuccess: (data) => {
      // Open OAuth provider in new window (required because preview runs in iframe)
      if (data.authorization_url) {
        const popup = window.open(data.authorization_url, "_blank", "noopener,noreferrer,width=600,height=700");
        if (!popup || popup.closed || typeof popup.closed === 'undefined') {
          // Popup was blocked - copy URL and show message
          navigator.clipboard.writeText(data.authorization_url).catch(() => {});
          toast.info("Popup blocked. The authorization URL has been copied to your clipboard. Paste it in a new browser tab.", { duration: 15000 });
        } else {
          toast.info("Complete the authorization in the new window, then return here");
        }
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const disconnectProvider = useMutation({
    mutationFn: async (provider: PayrollProvider) => {
      const { error } = await supabase
        .from("payroll_connections")
        .delete()
        .eq("provider", provider);

      if (error) throw error;
    },
    onSuccess: (_, provider) => {
      queryClient.invalidateQueries({ queryKey: ["payroll-connections"] });
      toast.success(`${provider} disconnected successfully`);
    },
    onError: () => {
      toast.error("Failed to disconnect provider");
    },
  });

  const updateSyncSettings = useMutation({
    mutationFn: async ({ 
      provider, 
      sync_enabled, 
      settings 
    }: { 
      provider: PayrollProvider; 
      sync_enabled?: boolean; 
      settings?: Record<string, unknown>;
    }) => {
      const updates: Record<string, unknown> = {};
      if (sync_enabled !== undefined) updates.sync_enabled = sync_enabled;
      if (settings) updates.settings = settings;

      const { error } = await supabase
        .from("payroll_connections")
        .update(updates)
        .eq("provider", provider);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payroll-connections"] });
      toast.success("Settings updated");
    },
  });

  const isConnected = (provider: PayrollProvider) => {
    return connections?.some((c) => c.provider === provider) ?? false;
  };

  const getConnection = (provider: PayrollProvider) => {
    return connections?.find((c) => c.provider === provider);
  };

  return {
    connections,
    isLoading,
    error,
    initiateOAuth,
    disconnectProvider,
    updateSyncSettings,
    isConnected,
    getConnection,
  };
}
