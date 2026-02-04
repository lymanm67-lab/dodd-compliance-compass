import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export interface MCOCredential {
  id: string;
  user_id: string;
  mco_name: string;
  mco_provider_id: string | null;
  npi: string | null;
  application_status: string;
  application_date: string | null;
  approval_date: string | null;
  expiration_date: string | null;
  recredential_due_date: string | null;
  contract_effective_date: string | null;
  contract_termination_date: string | null;
  caqh_id: string | null;
  caqh_attested_date: string | null;
  portal_username: string | null;
  portal_url: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  required_documents: string[];
  submitted_documents: string[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type MCOCredentialInsert = Omit<MCOCredential, 'id' | 'created_at' | 'updated_at'>;
export type MCOCredentialUpdate = Partial<MCOCredentialInsert>;

export const OHIO_MCOS = [
  { 
    id: 'buckeye', 
    name: 'Buckeye Health Plan', 
    color: 'bg-blue-500',
    portalUrl: 'https://www.buckeyehealthplan.com/providers.html',
    phone: '1-866-246-4358'
  },
  { 
    id: 'caresource', 
    name: 'CareSource', 
    color: 'bg-green-500',
    portalUrl: 'https://www.caresource.com/providers/',
    phone: '1-800-488-0134'
  },
  { 
    id: 'molina', 
    name: 'Molina Healthcare', 
    color: 'bg-teal-500',
    portalUrl: 'https://www.molinahealthcare.com/providers/',
    phone: '1-855-322-4079'
  },
  { 
    id: 'uhc', 
    name: 'UnitedHealthcare Community Plan', 
    color: 'bg-orange-500',
    portalUrl: 'https://www.uhccommunityplan.com/oh/providers',
    phone: '1-800-895-2017'
  },
  { 
    id: 'aetna', 
    name: 'Aetna Better Health of Ohio', 
    color: 'bg-purple-500',
    portalUrl: 'https://www.aetnabetterhealth.com/ohio/providers',
    phone: '1-855-364-0974'
  },
  { 
    id: 'amerihealth', 
    name: 'AmeriHealth Caritas Ohio', 
    color: 'bg-red-500',
    portalUrl: 'https://www.amerihealthcaritasoh.com/provider/',
    phone: '1-833-764-8070'
  },
] as const;

const APPLICATION_STATUSES = [
  { id: 'not_started', label: 'Not Started', color: 'bg-gray-100 text-gray-800' },
  { id: 'in_progress', label: 'In Progress', color: 'bg-blue-100 text-blue-800' },
  { id: 'pending_review', label: 'Pending Review', color: 'bg-yellow-100 text-yellow-800' },
  { id: 'approved', label: 'Approved', color: 'bg-green-100 text-green-800' },
  { id: 'denied', label: 'Denied', color: 'bg-red-100 text-red-800' },
  { id: 'expired', label: 'Expired', color: 'bg-orange-100 text-orange-800' },
] as const;

export function useMCOCredentialing() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const credentialsQuery = useQuery({
    queryKey: ['mco-credentials', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('mco_credentialing')
        .select('*')
        .eq('user_id', user.id)
        .order('mco_name', { ascending: true });
      
      if (error) throw error;
      return data as MCOCredential[];
    },
    enabled: !!user?.id,
  });

  const addCredential = useMutation({
    mutationFn: async (credential: Omit<MCOCredentialInsert, 'user_id'>) => {
      if (!user?.id) throw new Error('User not authenticated');
      const { data, error } = await supabase
        .from('mco_credentialing')
        .insert({ ...credential, user_id: user.id })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mco-credentials'] });
      toast.success('MCO credentialing record added');
    },
    onError: (error) => {
      toast.error(`Failed to add credentialing: ${error.message}`);
    },
  });

  const updateCredential = useMutation({
    mutationFn: async ({ id, ...updates }: MCOCredentialUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from('mco_credentialing')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mco-credentials'] });
      toast.success('Credentialing updated');
    },
    onError: (error) => {
      toast.error(`Failed to update: ${error.message}`);
    },
  });

  const deleteCredential = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('mco_credentialing')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mco-credentials'] });
      toast.success('Credentialing record deleted');
    },
    onError: (error) => {
      toast.error(`Failed to delete: ${error.message}`);
    },
  });

  // Initialize all MCOs for new users
  const initializeAllMCOs = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');
      
      const existingMCOs = credentialsQuery.data?.map(c => c.mco_name) || [];
      const newMCOs = OHIO_MCOS.filter(mco => !existingMCOs.includes(mco.name));
      
      if (newMCOs.length === 0) return [];
      
      const inserts = newMCOs.map(mco => ({
        user_id: user.id,
        mco_name: mco.name,
        portal_url: mco.portalUrl,
        application_status: 'not_started',
      }));
      
      const { data, error } = await supabase
        .from('mco_credentialing')
        .insert(inserts)
        .select();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mco-credentials'] });
      toast.success('MCO credentialing tracker initialized');
    },
  });

  // Stats
  const stats = {
    total: OHIO_MCOS.length,
    approved: credentialsQuery.data?.filter(c => c.application_status === 'approved').length || 0,
    inProgress: credentialsQuery.data?.filter(c => c.application_status === 'in_progress' || c.application_status === 'pending_review').length || 0,
    expiringSoon: credentialsQuery.data?.filter(c => {
      if (!c.expiration_date) return false;
      const daysUntil = Math.ceil((new Date(c.expiration_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return daysUntil <= 60 && daysUntil > 0;
    }).length || 0,
  };

  return {
    credentials: credentialsQuery.data || [],
    isLoading: credentialsQuery.isLoading,
    error: credentialsQuery.error,
    stats,
    addCredential,
    updateCredential,
    deleteCredential,
    initializeAllMCOs,
    mcos: OHIO_MCOS,
    statuses: APPLICATION_STATUSES,
  };
}
