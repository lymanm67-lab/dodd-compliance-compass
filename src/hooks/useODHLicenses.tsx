import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export interface ODHLicense {
  id: string;
  user_id: string;
  license_type: string;
  license_number: string | null;
  business_name: string;
  license_status: string;
  issue_date: string | null;
  expiration_date: string | null;
  renewal_due_date: string | null;
  application_date: string | null;
  last_inspection_date: string | null;
  next_inspection_due: string | null;
  odh_portal_url: string | null;
  document_path: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type ODHLicenseInsert = Omit<ODHLicense, 'id' | 'created_at' | 'updated_at'>;
export type ODHLicenseUpdate = Partial<ODHLicenseInsert>;

const LICENSE_TYPES = [
  { id: 'HEA-0411', name: 'Home Health Agency (HHA)', description: 'Medicare-certified home health services' },
  { id: 'HEA-0412', name: 'Home Care Agency', description: 'Non-medical home care services' },
  { id: 'HEA-0413', name: 'Hospice', description: 'End-of-life care services' },
  { id: 'HEA-0414', name: 'PASSPORT Provider', description: 'Ohio PASSPORT waiver services' },
] as const;

export function useODHLicenses() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const licensesQuery = useQuery({
    queryKey: ['odh-licenses', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('odh_licenses')
        .select('*')
        .eq('user_id', user.id)
        .order('expiration_date', { ascending: true });
      
      if (error) throw error;
      return data as ODHLicense[];
    },
    enabled: !!user?.id,
  });

  const addLicense = useMutation({
    mutationFn: async (license: Omit<ODHLicenseInsert, 'user_id'>) => {
      if (!user?.id) throw new Error('User not authenticated');
      const { data, error } = await supabase
        .from('odh_licenses')
        .insert({ ...license, user_id: user.id })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['odh-licenses'] });
      toast.success('License added successfully');
    },
    onError: (error) => {
      toast.error(`Failed to add license: ${error.message}`);
    },
  });

  const updateLicense = useMutation({
    mutationFn: async ({ id, ...updates }: ODHLicenseUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from('odh_licenses')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['odh-licenses'] });
      toast.success('License updated successfully');
    },
    onError: (error) => {
      toast.error(`Failed to update license: ${error.message}`);
    },
  });

  const deleteLicense = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('odh_licenses')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['odh-licenses'] });
      toast.success('License deleted');
    },
    onError: (error) => {
      toast.error(`Failed to delete license: ${error.message}`);
    },
  });

  // Calculate license stats
  const stats = {
    total: licensesQuery.data?.length || 0,
    active: licensesQuery.data?.filter(l => l.license_status === 'active').length || 0,
    expiringSoon: licensesQuery.data?.filter(l => {
      if (!l.expiration_date) return false;
      const daysUntilExpiration = Math.ceil((new Date(l.expiration_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return daysUntilExpiration <= 90 && daysUntilExpiration > 0;
    }).length || 0,
    expired: licensesQuery.data?.filter(l => l.license_status === 'expired').length || 0,
  };

  return {
    licenses: licensesQuery.data || [],
    isLoading: licensesQuery.isLoading,
    error: licensesQuery.error,
    stats,
    addLicense,
    updateLicense,
    deleteLicense,
    licenseTypes: LICENSE_TYPES,
  };
}
