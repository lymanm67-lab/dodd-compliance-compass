
-- Live Polls table (presenter-created)
CREATE TABLE public.live_polls (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  code VARCHAR(10) NOT NULL UNIQUE,
  question TEXT NOT NULL,
  poll_type VARCHAR(20) NOT NULL DEFAULT 'multiple_choice',
  options JSONB DEFAULT '[]'::jsonb,
  status VARCHAR(20) NOT NULL DEFAULT 'draft',
  allow_multiple BOOLEAN DEFAULT false,
  show_results_to_audience BOOLEAN DEFAULT true,
  total_votes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at TIMESTAMPTZ
);

-- Live Poll Votes table (anonymous, no auth required)
CREATE TABLE public.live_poll_votes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  poll_id UUID NOT NULL REFERENCES public.live_polls(id) ON DELETE CASCADE,
  option_index INTEGER,
  text_response TEXT,
  voter_id VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_live_polls_code ON public.live_polls(code);
CREATE INDEX idx_live_polls_status ON public.live_polls(status);
CREATE INDEX idx_live_polls_user_id ON public.live_polls(user_id);
CREATE INDEX idx_live_poll_votes_poll_id ON public.live_poll_votes(poll_id);
CREATE UNIQUE INDEX idx_live_poll_votes_unique ON public.live_poll_votes(poll_id, voter_id);

-- Enable RLS
ALTER TABLE public.live_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_poll_votes ENABLE ROW LEVEL SECURITY;

-- Polls: owners can CRUD their own
CREATE POLICY "Users can view their own polls"
  ON public.live_polls FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view active polls by code"
  ON public.live_polls FOR SELECT
  USING (status = 'active');

CREATE POLICY "Users can create polls"
  ON public.live_polls FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own polls"
  ON public.live_polls FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own polls"
  ON public.live_polls FOR DELETE
  USING (auth.uid() = user_id);

-- Votes: anyone can insert (anonymous), anyone can read for active polls
CREATE POLICY "Anyone can vote on active polls"
  ON public.live_poll_votes FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.live_polls WHERE id = poll_id AND status = 'active')
  );

CREATE POLICY "Anyone can view votes"
  ON public.live_poll_votes FOR SELECT
  USING (true);

-- Enable realtime for live results
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_poll_votes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_polls;

-- Updated_at trigger
CREATE TRIGGER update_live_polls_updated_at
  BEFORE UPDATE ON public.live_polls
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
