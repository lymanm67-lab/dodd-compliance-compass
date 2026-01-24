import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

export interface DODDTrainingEvent {
  id: string;
  title: string;
  description: string | null;
  event_date: string | null;
  event_time: string | null;
  location: string | null;
  event_type: string;
  registration_url: string | null;
  source_url: string;
  is_empathy_training: boolean;
  created_at: string;
  updated_at: string;
  has_reminder?: boolean;
}

export function useDODDTrainingEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState<DODDTrainingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchEvents = async () => {
    try {
      // Fetch training events
      const { data: trainingData, error: trainingError } = await supabase
        .from("dodd_training_events")
        .select("*")
        .order("event_date", { ascending: true });

      if (trainingError) throw trainingError;

      // If user is logged in, check for reminders
      let eventsWithReminders = trainingData || [];
      
      if (user) {
        const { data: reminders } = await supabase
          .from("training_event_reminders")
          .select("training_event_id")
          .eq("user_id", user.id);

        const reminderIds = new Set(reminders?.map(r => r.training_event_id) || []);
        
        eventsWithReminders = (trainingData || []).map(event => ({
          ...event,
          has_reminder: reminderIds.has(event.id),
        }));
      }

      setEvents(eventsWithReminders as DODDTrainingEvent[]);
    } catch (error: any) {
      console.error("Error fetching DODD training events:", error);
    } finally {
      setLoading(false);
    }
  };

  const syncTrainingEvents = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("scrape-dodd-training");
      
      if (error) throw error;
      
      toast({
        title: "Training Events Synced",
        description: data.message || `Found ${data.total_events} events`,
      });
      
      await fetchEvents();
      return data;
    } catch (error: any) {
      console.error("Error syncing training events:", error);
      toast({
        title: "Sync Failed",
        description: "Could not fetch latest training events from DODD.",
        variant: "destructive",
      });
      throw error;
    } finally {
      setSyncing(false);
    }
  };

  const toggleReminder = async (eventId: string) => {
    if (!user) {
      toast({
        title: "Sign in Required",
        description: "Please sign in to set reminders for training events.",
        variant: "destructive",
      });
      return;
    }

    const event = events.find(e => e.id === eventId);
    if (!event) return;

    try {
      if (event.has_reminder) {
        // Remove reminder
        const { error } = await supabase
          .from("training_event_reminders")
          .delete()
          .eq("user_id", user.id)
          .eq("training_event_id", eventId);

        if (error) throw error;

        setEvents(prev => prev.map(e => 
          e.id === eventId ? { ...e, has_reminder: false } : e
        ));

        toast({
          title: "Reminder Removed",
          description: `You won't receive reminders for "${event.title}"`,
        });
      } else {
        // Add reminder
        const { error } = await supabase
          .from("training_event_reminders")
          .insert({
            user_id: user.id,
            training_event_id: eventId,
            reminder_days_before: 7,
          });

        if (error) throw error;

        setEvents(prev => prev.map(e => 
          e.id === eventId ? { ...e, has_reminder: true } : e
        ));

        toast({
          title: "Reminder Set",
          description: `You'll be notified 7 days before "${event.title}"`,
        });
      }
    } catch (error: any) {
      console.error("Error toggling reminder:", error);
      toast({
        title: "Error",
        description: "Failed to update reminder.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [user]);

  // Computed properties
  const upcomingEvents = events.filter(e => {
    if (!e.event_date) return true; // Include events without dates
    return new Date(e.event_date) >= new Date();
  });

  const empathyEvents = events.filter(e => e.is_empathy_training);
  
  const upcomingEmpathyEvents = upcomingEvents.filter(e => e.is_empathy_training);

  const eventsWithReminders = events.filter(e => e.has_reminder);

  return {
    events,
    upcomingEvents,
    empathyEvents,
    upcomingEmpathyEvents,
    eventsWithReminders,
    loading,
    syncing,
    syncTrainingEvents,
    toggleReminder,
    refetch: fetchEvents,
  };
}
