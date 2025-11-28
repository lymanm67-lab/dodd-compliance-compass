import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

export interface ComplianceEvent {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  event_type: string;
  event_date: string;
  reminder_days: number;
  is_recurring: boolean;
  recurrence_pattern: string | null;
  status: string;
  related_entity_type: string | null;
  related_entity_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateEventData {
  title: string;
  description?: string;
  event_type: string;
  event_date: string;
  reminder_days?: number;
  is_recurring?: boolean;
  recurrence_pattern?: string;
  related_entity_type?: string;
  related_entity_id?: string;
}

export function useComplianceEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState<ComplianceEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = async () => {
    if (!user) {
      setEvents([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("compliance_events")
        .select("*")
        .eq("user_id", user.id)
        .order("event_date", { ascending: true });

      if (error) throw error;
      setEvents((data as ComplianceEvent[]) || []);
    } catch (error: any) {
      console.error("Error fetching events:", error);
      toast({
        title: "Error",
        description: "Failed to load compliance events.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createEvent = async (data: CreateEventData) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to create events.",
        variant: "destructive",
      });
      return null;
    }

    try {
      const { data: newEvent, error } = await supabase
        .from("compliance_events")
        .insert({
          user_id: user.id,
          title: data.title,
          description: data.description || null,
          event_type: data.event_type,
          event_date: data.event_date,
          reminder_days: data.reminder_days ?? 7,
          is_recurring: data.is_recurring ?? false,
          recurrence_pattern: data.recurrence_pattern || null,
          related_entity_type: data.related_entity_type || null,
          related_entity_id: data.related_entity_id || null,
        })
        .select()
        .single();

      if (error) throw error;

      setEvents((prev) => [...prev, newEvent as ComplianceEvent].sort(
        (a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime()
      ));
      toast({
        title: "Event Created",
        description: "Compliance event has been added to your calendar.",
      });
      return newEvent;
    } catch (error: any) {
      console.error("Error creating event:", error);
      toast({
        title: "Error",
        description: "Failed to create event.",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateEvent = async (id: string, updates: Partial<ComplianceEvent>) => {
    try {
      const { error } = await supabase
        .from("compliance_events")
        .update(updates)
        .eq("id", id);

      if (error) throw error;

      setEvents((prev) =>
        prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
      );
      toast({
        title: "Updated",
        description: "Event updated successfully.",
      });
    } catch (error: any) {
      console.error("Error updating event:", error);
      toast({
        title: "Error",
        description: "Failed to update event.",
        variant: "destructive",
      });
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      const { error } = await supabase
        .from("compliance_events")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setEvents((prev) => prev.filter((e) => e.id !== id));
      toast({
        title: "Deleted",
        description: "Event removed from calendar.",
      });
    } catch (error: any) {
      console.error("Error deleting event:", error);
      toast({
        title: "Error",
        description: "Failed to delete event.",
        variant: "destructive",
      });
    }
  };

  const markComplete = async (id: string) => {
    await updateEvent(id, { status: "completed" });
  };

  useEffect(() => {
    fetchEvents();
  }, [user]);

  // Computed properties
  const upcomingEvents = events.filter((e) => e.status === "upcoming");
  const completedEvents = events.filter((e) => e.status === "completed");
  const urgentEvents = upcomingEvents.filter((e) => {
    const daysUntil = Math.ceil(
      (new Date(e.event_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    return daysUntil <= 7;
  });

  return {
    events,
    upcomingEvents,
    completedEvents,
    urgentEvents,
    loading,
    createEvent,
    updateEvent,
    deleteEvent,
    markComplete,
    refetch: fetchEvents,
  };
}
