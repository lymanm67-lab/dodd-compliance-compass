
-- Meeting availability: weekly recurring time slots
CREATE TABLE public.meeting_availability (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0=Sunday
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  slot_duration_minutes INTEGER NOT NULL DEFAULT 30,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Meeting bookings
CREATE TABLE public.meeting_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  host_user_id UUID NOT NULL,
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  meeting_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  meeting_type TEXT DEFAULT 'zoom', -- zoom, teams
  meeting_link TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.meeting_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_bookings ENABLE ROW LEVEL SECURITY;

-- Availability: owners can CRUD
CREATE POLICY "Users can manage their own availability"
  ON public.meeting_availability FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Availability: anyone can read (for booking page)
CREATE POLICY "Anyone can view availability"
  ON public.meeting_availability FOR SELECT
  USING (is_active = true);

-- Bookings: hosts can view their bookings
CREATE POLICY "Hosts can view their bookings"
  ON public.meeting_bookings FOR SELECT
  USING (auth.uid() = host_user_id);

-- Bookings: anyone can create (guests booking)
CREATE POLICY "Anyone can create bookings"
  ON public.meeting_bookings FOR INSERT
  WITH CHECK (true);

-- Bookings: hosts can update their bookings
CREATE POLICY "Hosts can update their bookings"
  ON public.meeting_bookings FOR UPDATE
  USING (auth.uid() = host_user_id);

-- Bookings: hosts can delete their bookings
CREATE POLICY "Hosts can delete their bookings"
  ON public.meeting_bookings FOR DELETE
  USING (auth.uid() = host_user_id);

-- Triggers for updated_at
CREATE TRIGGER update_meeting_availability_updated_at
  BEFORE UPDATE ON public.meeting_availability
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_meeting_bookings_updated_at
  BEFORE UPDATE ON public.meeting_bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
