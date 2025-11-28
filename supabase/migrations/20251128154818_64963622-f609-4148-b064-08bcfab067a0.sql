-- Create certification types table (predefined certification types)
CREATE TABLE public.certification_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  validity_months INTEGER NOT NULL DEFAULT 12,
  is_required BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insert default DODD certification types
INSERT INTO public.certification_types (name, description, validity_months, is_required) VALUES
  ('CPR', 'Cardiopulmonary Resuscitation certification', 24, true),
  ('First Aid', 'First Aid certification', 24, true),
  ('Medication Administration', 'DODD Medication Administration certification', 12, true),
  ('DODD Core Training', 'Ohio DODD required core competency training', 12, true),
  ('Rights & Dignity', 'Individual rights and dignity training', 12, true),
  ('Positive Behavior Support', 'Behavior support and intervention training', 12, false),
  ('Delegated Nursing', 'Delegated nursing tasks certification', 12, false),
  ('Driver Safety', 'Safe driving and transportation training', 24, false);

-- Enable RLS on certification_types (public read, admin write)
ALTER TABLE public.certification_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view certification types"
  ON public.certification_types FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage certification types"
  ON public.certification_types FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Create staff members table
CREATE TABLE public.staff_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  position TEXT,
  hire_date DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'terminated')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on staff_members
ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own staff"
  ON public.staff_members FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own staff"
  ON public.staff_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own staff"
  ON public.staff_members FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own staff"
  ON public.staff_members FOR DELETE
  USING (auth.uid() = user_id);

-- Create staff certifications table
CREATE TABLE public.staff_certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID NOT NULL REFERENCES public.staff_members(id) ON DELETE CASCADE,
  certification_type_id UUID NOT NULL REFERENCES public.certification_types(id) ON DELETE CASCADE,
  issue_date DATE NOT NULL,
  expiration_date DATE NOT NULL,
  certificate_number TEXT,
  issuing_organization TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(staff_id, certification_type_id)
);

-- Enable RLS on staff_certifications
ALTER TABLE public.staff_certifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view certifications for their staff"
  ON public.staff_certifications FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.staff_members 
      WHERE staff_members.id = staff_certifications.staff_id 
      AND staff_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create certifications for their staff"
  ON public.staff_certifications FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.staff_members 
      WHERE staff_members.id = staff_certifications.staff_id 
      AND staff_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update certifications for their staff"
  ON public.staff_certifications FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.staff_members 
      WHERE staff_members.id = staff_certifications.staff_id 
      AND staff_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete certifications for their staff"
  ON public.staff_certifications FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.staff_members 
      WHERE staff_members.id = staff_certifications.staff_id 
      AND staff_members.user_id = auth.uid()
    )
  );

-- Create updated_at trigger function if not exists
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
CREATE TRIGGER set_staff_members_updated_at
  BEFORE UPDATE ON public.staff_members
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_staff_certifications_updated_at
  BEFORE UPDATE ON public.staff_certifications
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();