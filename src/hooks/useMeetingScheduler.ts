import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "./use-toast";

export interface MeetingAvailability {
  id: string;
  user_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MeetingBooking {
  id: string;
  host_user_id: string;
  guest_name: string;
  guest_email: string;
  meeting_date: string;
  start_time: string;
  end_time: string;
  meeting_type: string | null;
  meeting_link: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function getDayName(day: number) {
  return DAY_NAMES[day] || "";
}

export function useMyAvailability() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: slots, isLoading } = useQuery({
    queryKey: ["meetingAvailability", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("meeting_availability")
        .select("*")
        .eq("user_id", user.id)
        .order("day_of_week")
        .order("start_time");
      if (error) throw error;
      return data as MeetingAvailability[];
    },
    enabled: !!user?.id,
  });

  const addSlot = useMutation({
    mutationFn: async (input: { day_of_week: number; start_time: string; end_time: string; slot_duration_minutes?: number }) => {
      if (!user?.id) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("meeting_availability")
        .insert({ ...input, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meetingAvailability", user?.id] });
      toast({ title: "Availability added" });
    },
    onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const removeSlot = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("meeting_availability").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meetingAvailability", user?.id] });
      toast({ title: "Slot removed" });
    },
    onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return { slots: slots || [], isLoading, addSlot, removeSlot };
}

export function useMyBookings() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["meetingBookings", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("meeting_bookings")
        .select("*")
        .eq("host_user_id", user.id)
        .order("meeting_date", { ascending: true })
        .order("start_time", { ascending: true });
      if (error) throw error;
      return data as MeetingBooking[];
    },
    enabled: !!user?.id,
  });
}

// Public: fetch availability for a specific user
export function usePublicAvailability(userId: string | null) {
  return useQuery({
    queryKey: ["publicAvailability", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("meeting_availability")
        .select("*")
        .eq("user_id", userId)
        .eq("is_active", true)
        .order("day_of_week")
        .order("start_time");
      if (error) throw error;
      return data as MeetingAvailability[];
    },
    enabled: !!userId,
  });
}

// Public: fetch existing bookings for a host on a date (to filter out taken slots)
export function useBookingsForDate(hostUserId: string | null, date: string | null) {
  return useQuery({
    queryKey: ["bookingsForDate", hostUserId, date],
    queryFn: async () => {
      if (!hostUserId || !date) return [];
      const { data, error } = await supabase
        .from("meeting_bookings")
        .select("start_time, end_time")
        .eq("host_user_id", hostUserId)
        .eq("meeting_date", date)
        .eq("status", "confirmed");
      if (error) throw error;
      return data as { start_time: string; end_time: string }[];
    },
    enabled: !!hostUserId && !!date,
  });
}

// Create a Zoom meeting via edge function
export async function createZoomMeeting(input: {
  topic: string;
  start_time: string; // ISO 8601
  duration: number; // minutes
  agenda?: string;
}): Promise<{ join_url: string; start_url: string; meeting_id: number; password: string } | null> {
  try {
    const { data, error } = await supabase.functions.invoke("create-zoom-meeting", {
      body: input,
    });
    if (error) {
      console.error("Zoom meeting creation error:", error);
      return null;
    }
    if (!data?.success) {
      console.error("Zoom meeting creation failed:", data?.error);
      return null;
    }
    return data;
  } catch (e) {
    console.error("Failed to create Zoom meeting:", e);
    return null;
  }
}

// Public: create a booking (with optional auto-Zoom)
export async function createBooking(input: {
  host_user_id: string;
  guest_name: string;
  guest_email: string;
  meeting_date: string;
  start_time: string;
  end_time: string;
  meeting_type?: string;
  meeting_link?: string;
  notes?: string;
  auto_zoom?: boolean;
  zoom_topic?: string;
}) {
  let meetingLink = input.meeting_link;
  let meetingType = input.meeting_type;

  // Auto-create Zoom meeting if requested
  if (input.auto_zoom) {
    const startDateTime = `${input.meeting_date}T${input.start_time}:00`;
    const [sh, sm] = input.start_time.split(":").map(Number);
    const [eh, em] = input.end_time.split(":").map(Number);
    const duration = (eh * 60 + em) - (sh * 60 + sm);

    const zoom = await createZoomMeeting({
      topic: input.zoom_topic || `Meeting with ${input.guest_name}`,
      start_time: startDateTime,
      duration,
      agenda: input.notes || undefined,
    });

    if (zoom) {
      meetingLink = zoom.join_url;
      meetingType = "zoom";
    }
  }

  const { data, error } = await supabase
    .from("meeting_bookings")
    .insert({
      host_user_id: input.host_user_id,
      guest_name: input.guest_name,
      guest_email: input.guest_email,
      meeting_date: input.meeting_date,
      start_time: input.start_time,
      end_time: input.end_time,
      meeting_type: meetingType,
      meeting_link: meetingLink,
      notes: input.notes,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Generate time slots from availability
export function generateTimeSlots(
  startTime: string,
  endTime: string,
  durationMinutes: number
): { start: string; end: string }[] {
  const slots: { start: string; end: string }[] = [];
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  let current = sh * 60 + sm;
  const endMin = eh * 60 + em;

  while (current + durationMinutes <= endMin) {
    const startH = Math.floor(current / 60);
    const startM = current % 60;
    const endSlot = current + durationMinutes;
    const endH = Math.floor(endSlot / 60);
    const endM = endSlot % 60;
    slots.push({
      start: `${String(startH).padStart(2, "0")}:${String(startM).padStart(2, "0")}`,
      end: `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`,
    });
    current = endSlot;
  }
  return slots;
}

export function formatTime12h(time24: string): string {
  const [h, m] = time24.split(":");
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const h12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${h12}:${m} ${ampm}`;
}
