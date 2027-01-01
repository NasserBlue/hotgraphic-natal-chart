-- Client Support Messages, Payment Issues & Feedback Table
CREATE TABLE IF NOT EXISTS public.support_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  user_email TEXT DEFAULT '',
  sender_name TEXT DEFAULT '',
  category TEXT DEFAULT 'general',
  message TEXT NOT NULL,
  context TEXT DEFAULT '',
  status TEXT DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access support_messages" ON public.support_messages;
CREATE POLICY "Service role full access support_messages"
  ON public.support_messages
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
