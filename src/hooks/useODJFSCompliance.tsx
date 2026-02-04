import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { addMonths, addYears, format } from "date-fns";

export interface ODJFSComplianceEvent {
  id: string;
  user_id: string;
  event_type: string;
  event_name: string;
  description: string | null;
  agency_source: string;
  due_date: string;
  completed_date: string | null;
  status: string;
  recurrence_pattern: string | null;
  reminder_days: number[];
  last_reminder_sent: string | null;
  related_url: string | null;
  document_path: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type ODJFSEventInsert = Omit<ODJFSComplianceEvent, 'id' | 'created_at' | 'updated_at'>;
export type ODJFSEventUpdate = Partial<ODJFSEventInsert>;

// Pre-defined ODJFS/ODH/ODM compliance events
const STANDARD_COMPLIANCE_EVENTS = [
  // ODH Events
  {
    event_type: 'renewal',
    event_name: 'Home Health Agency License Renewal (HEA-0411)',
    description: 'Annual ODH license renewal for Medicare-certified home health agencies',
    agency_source: 'ODH',
    recurrence_pattern: 'annually',
    related_url: 'https://odh.ohio.gov/know-our-programs/health-care-facility-regulation/home-health-hospice',
  },
  {
    event_type: 'certification',
    event_name: 'ODH Survey Readiness',
    description: 'Prepare for unannounced ODH survey and inspection',
    agency_source: 'ODH',
    recurrence_pattern: 'annually',
    related_url: 'https://odh.ohio.gov/know-our-programs/health-care-facility-regulation',
  },
  // ODJFS Events
  {
    event_type: 'reporting_deadline',
    event_name: 'ODJFS Provider Cost Report',
    description: 'Annual cost report submission for Medicaid reimbursement',
    agency_source: 'ODJFS',
    recurrence_pattern: 'annually',
    related_url: 'https://medicaid.ohio.gov/resources-for-providers/billing/cost-reports',
  },
  {
    event_type: 'certification',
    event_name: 'Background Check Renewal (RAPBACK)',
    description: 'Ensure all staff background checks are current via Ohio BCII',
    agency_source: 'ODJFS',
    recurrence_pattern: 'annually',
    related_url: 'https://jfs.ohio.gov/cdc/bccd.stm',
  },
  {
    event_type: 'training',
    event_name: 'ODJFS Required In-Service Training',
    description: '12-hour annual in-service training requirement for home health aides',
    agency_source: 'ODJFS',
    recurrence_pattern: 'annually',
    related_url: 'https://codes.ohio.gov/ohio-administrative-code/rule-4723-27-08',
  },
  // ODM Events
  {
    event_type: 'reporting_deadline',
    event_name: 'ODM EVV Data Submission',
    description: 'Monthly EVV data aggregation submission to Ohio Medicaid',
    agency_source: 'ODM',
    recurrence_pattern: 'monthly',
    related_url: 'https://medicaid.ohio.gov/providers/evv',
  },
  {
    event_type: 'audit',
    event_name: 'ODM Program Integrity Audit Prep',
    description: 'Maintain documentation for potential Medicaid program integrity audits',
    agency_source: 'ODM',
    recurrence_pattern: 'quarterly',
    related_url: 'https://medicaid.ohio.gov/resources-for-providers/program-integrity',
  },
  {
    event_type: 'renewal',
    event_name: 'Medicaid Provider Agreement Renewal',
    description: 'Renew ODM provider enrollment and agreement',
    agency_source: 'ODM',
    recurrence_pattern: 'annually',
    related_url: 'https://medicaid.ohio.gov/providers/enrollment',
  },
  // CAQH/Credentialing
  {
    event_type: 'certification',
    event_name: 'CAQH ProView Attestation',
    description: 'Quarterly CAQH profile attestation required by MCOs',
    agency_source: 'CAQH',
    recurrence_pattern: 'quarterly',
    related_url: 'https://proview.caqh.org/',
  },
] as const;

const EVENT_TYPES = [
  { id: 'reporting_deadline', label: 'Reporting Deadline', color: 'bg-blue-500' },
  { id: 'renewal', label: 'Renewal', color: 'bg-green-500' },
  { id: 'audit', label: 'Audit', color: 'bg-red-500' },
  { id: 'training', label: 'Training', color: 'bg-purple-500' },
  { id: 'certification', label: 'Certification', color: 'bg-orange-500' },
] as const;

const AGENCY_SOURCES = [
  { id: 'ODJFS', label: 'Ohio Dept. of Job & Family Services', color: 'text-blue-600' },
  { id: 'ODH', label: 'Ohio Dept. of Health', color: 'text-green-600' },
  { id: 'ODM', label: 'Ohio Dept. of Medicaid', color: 'text-purple-600' },
  { id: 'DODD', label: 'Ohio Dept. of DD', color: 'text-orange-600' },
  { id: 'CAQH', label: 'CAQH ProView', color: 'text-teal-600' },
] as const;

export function useODJFSCompliance() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const eventsQuery = useQuery({
    queryKey: ['odjfs-compliance', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('odjfs_compliance_events')
        .select('*')
        .eq('user_id', user.id)
        .order('due_date', { ascending: true });
      
      if (error) throw error;
      return data as ODJFSComplianceEvent[];
    },
    enabled: !!user?.id,
  });

  const addEvent = useMutation({
    mutationFn: async (event: Omit<ODJFSEventInsert, 'user_id'>) => {
      if (!user?.id) throw new Error('User not authenticated');
      const { data, error } = await supabase
        .from('odjfs_compliance_events')
        .insert({ ...event, user_id: user.id })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['odjfs-compliance'] });
      toast.success('Compliance event added');
    },
    onError: (error) => {
      toast.error(`Failed to add event: ${error.message}`);
    },
  });

  const updateEvent = useMutation({
    mutationFn: async ({ id, ...updates }: ODJFSEventUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from('odjfs_compliance_events')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['odjfs-compliance'] });
      toast.success('Event updated');
    },
    onError: (error) => {
      toast.error(`Failed to update: ${error.message}`);
    },
  });

  const deleteEvent = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('odjfs_compliance_events')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['odjfs-compliance'] });
      toast.success('Event deleted');
    },
  });

  const markComplete = useMutation({
    mutationFn: async (id: string) => {
      const event = eventsQuery.data?.find(e => e.id === id);
      if (!event) throw new Error('Event not found');
      
      // If recurring, create next occurrence
      let nextDueDate: Date | null = null;
      if (event.recurrence_pattern) {
        const currentDue = new Date(event.due_date);
        switch (event.recurrence_pattern) {
          case 'monthly':
            nextDueDate = addMonths(currentDue, 1);
            break;
          case 'quarterly':
            nextDueDate = addMonths(currentDue, 3);
            break;
          case 'annually':
            nextDueDate = addYears(currentDue, 1);
            break;
        }
      }

      // Update current event
      const { error } = await supabase
        .from('odjfs_compliance_events')
        .update({
          status: 'completed',
          completed_date: format(new Date(), 'yyyy-MM-dd'),
        })
        .eq('id', id);
      
      if (error) throw error;

      // Create next occurrence if recurring
      if (nextDueDate && user?.id) {
        await supabase.from('odjfs_compliance_events').insert({
          user_id: user.id,
          event_type: event.event_type,
          event_name: event.event_name,
          description: event.description,
          agency_source: event.agency_source,
          due_date: format(nextDueDate, 'yyyy-MM-dd'),
          status: 'upcoming',
          recurrence_pattern: event.recurrence_pattern,
          reminder_days: event.reminder_days,
          related_url: event.related_url,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['odjfs-compliance'] });
      toast.success('Event marked complete');
    },
  });

  // Initialize standard compliance calendar
  const initializeCalendar = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error('User not authenticated');
      
      const existingEvents = eventsQuery.data?.map(e => e.event_name) || [];
      const newEvents = STANDARD_COMPLIANCE_EVENTS.filter(
        e => !existingEvents.includes(e.event_name)
      );
      
      if (newEvents.length === 0) {
        toast.info('All standard events already added');
        return [];
      }
      
      // Set initial due dates based on current date
      const now = new Date();
      const inserts = newEvents.map(event => {
        let dueDate = now;
        switch (event.recurrence_pattern) {
          case 'monthly':
            dueDate = addMonths(now, 1);
            break;
          case 'quarterly':
            dueDate = addMonths(now, 3);
            break;
          case 'annually':
            dueDate = addMonths(now, 6); // Default 6 months out
            break;
        }
        
        return {
          user_id: user.id,
          event_type: event.event_type,
          event_name: event.event_name,
          description: event.description,
          agency_source: event.agency_source,
          due_date: format(dueDate, 'yyyy-MM-dd'),
          status: 'upcoming',
          recurrence_pattern: event.recurrence_pattern,
          reminder_days: [30, 14, 7, 1],
          related_url: event.related_url,
        };
      });
      
      const { data, error } = await supabase
        .from('odjfs_compliance_events')
        .insert(inserts)
        .select();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['odjfs-compliance'] });
      toast.success(`Added ${data?.length || 0} compliance events`);
    },
  });

  // Stats
  const now = new Date();
  const stats = {
    total: eventsQuery.data?.length || 0,
    upcoming: eventsQuery.data?.filter(e => e.status === 'upcoming').length || 0,
    overdue: eventsQuery.data?.filter(e => {
      return e.status !== 'completed' && new Date(e.due_date) < now;
    }).length || 0,
    completedThisMonth: eventsQuery.data?.filter(e => {
      if (!e.completed_date) return false;
      const completed = new Date(e.completed_date);
      return completed.getMonth() === now.getMonth() && completed.getFullYear() === now.getFullYear();
    }).length || 0,
    dueSoon: eventsQuery.data?.filter(e => {
      if (e.status === 'completed') return false;
      const daysUntil = Math.ceil((new Date(e.due_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return daysUntil <= 14 && daysUntil > 0;
    }).length || 0,
  };

  return {
    events: eventsQuery.data || [],
    isLoading: eventsQuery.isLoading,
    error: eventsQuery.error,
    stats,
    addEvent,
    updateEvent,
    deleteEvent,
    markComplete,
    initializeCalendar,
    eventTypes: EVENT_TYPES,
    agencySources: AGENCY_SOURCES,
    standardEvents: STANDARD_COMPLIANCE_EVENTS,
  };
}
