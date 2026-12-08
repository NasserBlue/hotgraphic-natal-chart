-- VIP Unlimited & 7-Day Free Trial columns on user_credits
ALTER TABLE public.user_credits
  ADD COLUMN IF NOT EXISTS is_vip BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS trial_until TIMESTAMPTZ DEFAULT NULL;
