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

  const checkRenewals = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');
      const today = new Date();
      const licenses = licensesQuery.data || [];

      const { data: existing } = await supabase
        .from('agency_notifications')
        .select('event_type, source_id')
        .eq('recipient_user_id', user.id)
        .in('event_type', ['odh_renewal_90', 'odh_renewal_30', 'odh_expired'])
        .eq('source_table', 'odh_licenses');

      const seen = new Set((existing || []).map(n => `${n.event_type}:${n.source_id}`));
      const toInsert: any[] = [];

      for (const lic of licenses) {
        if (!lic.expiration_date) continue;
        const days = Math.ceil((new Date(lic.expiration_date).getTime() - today.getTime()) / 86400000);
        let event_type: string | null = null;
        let title = '';
        if (days < 0) {
          event_type = 'odh_expired';
          title = `ODH license EXPIRED: ${lic.business_name}`;
        } else if (days <= 30) {
          event_type = 'odh_renewal_30';
          title = `ODH license expires in ${days} days: ${lic.business_name}`;
        } else if (days <= 90) {
          event_type = 'odh_renewal_90';
          title = `ODH renewal due in ${days} days: ${lic.business_name}`;
        }
        if (!event_type) continue;
        if (seen.has(`${event_type}:${lic.id}`)) continue;
        toInsert.push({
          recipient_user_id: user.id,
          event_type,
          title,
          body: `${lic.license_type}${lic.license_number ? ` • ${lic.license_number}` : ''} • Expires ${lic.expiration_date}`,
          link_url: '/odh-licensure',
          source_table: 'odh_licenses',
          source_id: lic.id,
        });
      }

      if (toInsert.length === 0) return { inserted: 0 };
      const { error } = await supabase.from('agency_notifications').insert(toInsert);
      if (error) throw error;
      return { inserted: toInsert.length };
    },
    onSuccess: ({ inserted }) => {
      if (inserted === 0) toast.success('All licenses checked — no new renewal alerts');
      else toast.success(`${inserted} renewal alert${inserted === 1 ? '' : 's'} added to notifications`);
      queryClient.invalidateQueries({ queryKey: ['agency-notifications'] });
    },
    onError: (error) => {
      toast.error(`Failed to check renewals: ${error.message}`);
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
    checkRenewals,
    licenseTypes: LICENSE_TYPES,
  };
}
