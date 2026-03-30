
-- Coaching Programs (defined by coach/admin)
CREATE TABLE public.coaching_programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  total_sessions int NOT NULL DEFAULT 8,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Sessions within a program
CREATE TABLE public.coaching_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid REFERENCES public.coaching_programs(id) ON DELETE CASCADE NOT NULL,
  session_number int NOT NULL,
  title text NOT NULL,
  description text,
  topics text[] DEFAULT '{}',
  pdf_filename text,
  created_at timestamptz DEFAULT now()
);

-- Homework assignments per session
CREATE TABLE public.coaching_homework (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES public.coaching_sessions(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Client enrollments (invite-based)
CREATE TABLE public.coaching_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid REFERENCES public.coaching_programs(id) ON DELETE CASCADE NOT NULL,
  client_user_id uuid NOT NULL,
  coach_id uuid NOT NULL,
  invite_code text UNIQUE NOT NULL,
  client_name text,
  client_email text,
  status text DEFAULT 'active',
  enrolled_at timestamptz DEFAULT now(),
  current_session int DEFAULT 1,
  updated_at timestamptz DEFAULT now()
);

-- Client homework completion tracking
CREATE TABLE public.coaching_homework_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id uuid REFERENCES public.coaching_enrollments(id) ON DELETE CASCADE NOT NULL,
  homework_id uuid REFERENCES public.coaching_homework(id) ON DELETE CASCADE NOT NULL,
  completed boolean DEFAULT false,
  notes text,
  file_path text,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(enrollment_id, homework_id)
);

-- Client session notes/reflections
CREATE TABLE public.coaching_session_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id uuid REFERENCES public.coaching_enrollments(id) ON DELETE CASCADE NOT NULL,
  session_id uuid REFERENCES public.coaching_sessions(id) ON DELETE CASCADE NOT NULL,
  notes text,
  coach_feedback text,
  session_completed boolean DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(enrollment_id, session_id)
);

-- RLS
ALTER TABLE public.coaching_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coaching_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coaching_homework ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coaching_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coaching_homework_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coaching_session_notes ENABLE ROW LEVEL SECURITY;

-- Programs: coaches can CRUD their own
CREATE POLICY "Coaches manage own programs" ON public.coaching_programs
  FOR ALL TO authenticated USING (coach_id = auth.uid()) WITH CHECK (coach_id = auth.uid());

-- Sessions: viewable by coach or enrolled clients
CREATE POLICY "View sessions" ON public.coaching_sessions
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.coaching_programs p WHERE p.id = program_id AND p.coach_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.coaching_enrollments e WHERE e.program_id = program_id AND e.client_user_id = auth.uid())
  );
CREATE POLICY "Coach manages sessions" ON public.coaching_sessions
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM public.coaching_programs p WHERE p.id = program_id AND p.coach_id = auth.uid())
  );
CREATE POLICY "Coach updates sessions" ON public.coaching_sessions
  FOR UPDATE TO authenticated USING (
    EXISTS (SELECT 1 FROM public.coaching_programs p WHERE p.id = program_id AND p.coach_id = auth.uid())
  );
CREATE POLICY "Coach deletes sessions" ON public.coaching_sessions
  FOR DELETE TO authenticated USING (
    EXISTS (SELECT 1 FROM public.coaching_programs p WHERE p.id = program_id AND p.coach_id = auth.uid())
  );

-- Homework: viewable by coach or enrolled clients
CREATE POLICY "View homework" ON public.coaching_homework
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.coaching_sessions s 
      JOIN public.coaching_programs p ON p.id = s.program_id
      WHERE s.id = session_id AND (p.coach_id = auth.uid() 
        OR EXISTS (SELECT 1 FROM public.coaching_enrollments e WHERE e.program_id = p.id AND e.client_user_id = auth.uid()))
    )
  );
CREATE POLICY "Coach inserts homework" ON public.coaching_homework
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.coaching_sessions s JOIN public.coaching_programs p ON p.id = s.program_id
      WHERE s.id = session_id AND p.coach_id = auth.uid()
    )
  );
CREATE POLICY "Coach updates homework" ON public.coaching_homework
  FOR UPDATE TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.coaching_sessions s JOIN public.coaching_programs p ON p.id = s.program_id
      WHERE s.id = session_id AND p.coach_id = auth.uid()
    )
  );
CREATE POLICY "Coach deletes homework" ON public.coaching_homework
  FOR DELETE TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.coaching_sessions s JOIN public.coaching_programs p ON p.id = s.program_id
      WHERE s.id = session_id AND p.coach_id = auth.uid()
    )
  );

-- Enrollments: coach sees their clients, clients see their own
CREATE POLICY "View enrollments" ON public.coaching_enrollments
  FOR SELECT TO authenticated USING (coach_id = auth.uid() OR client_user_id = auth.uid());
CREATE POLICY "Coach inserts enrollments" ON public.coaching_enrollments
  FOR INSERT TO authenticated WITH CHECK (coach_id = auth.uid());
CREATE POLICY "Coach updates enrollments" ON public.coaching_enrollments
  FOR UPDATE TO authenticated USING (coach_id = auth.uid());
CREATE POLICY "Coach deletes enrollments" ON public.coaching_enrollments
  FOR DELETE TO authenticated USING (coach_id = auth.uid());

-- Homework progress: clients manage their own, coaches can view
CREATE POLICY "View homework progress" ON public.coaching_homework_progress
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.coaching_enrollments e WHERE e.id = enrollment_id AND (e.client_user_id = auth.uid() OR e.coach_id = auth.uid()))
  );
CREATE POLICY "Client manages progress" ON public.coaching_homework_progress
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM public.coaching_enrollments e WHERE e.id = enrollment_id AND e.client_user_id = auth.uid())
  );
CREATE POLICY "Client updates progress" ON public.coaching_homework_progress
  FOR UPDATE TO authenticated USING (
    EXISTS (SELECT 1 FROM public.coaching_enrollments e WHERE e.id = enrollment_id AND e.client_user_id = auth.uid())
  );

-- Session notes: clients and coaches can manage
CREATE POLICY "View session notes" ON public.coaching_session_notes
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.coaching_enrollments e WHERE e.id = enrollment_id AND (e.client_user_id = auth.uid() OR e.coach_id = auth.uid()))
  );
CREATE POLICY "Insert session notes" ON public.coaching_session_notes
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM public.coaching_enrollments e WHERE e.id = enrollment_id AND (e.client_user_id = auth.uid() OR e.coach_id = auth.uid()))
  );
CREATE POLICY "Update session notes" ON public.coaching_session_notes
  FOR UPDATE TO authenticated USING (
    EXISTS (SELECT 1 FROM public.coaching_enrollments e WHERE e.id = enrollment_id AND (e.client_user_id = auth.uid() OR e.coach_id = auth.uid()))
  );

-- Indexes
CREATE INDEX idx_coaching_enrollments_client ON public.coaching_enrollments(client_user_id);
CREATE INDEX idx_coaching_enrollments_coach ON public.coaching_enrollments(coach_id);
CREATE INDEX idx_coaching_enrollments_invite ON public.coaching_enrollments(invite_code);
CREATE INDEX idx_coaching_homework_progress_enrollment ON public.coaching_homework_progress(enrollment_id);
CREATE INDEX idx_coaching_session_notes_enrollment ON public.coaching_session_notes(enrollment_id);
