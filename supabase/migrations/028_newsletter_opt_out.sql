-- Migration: 028_newsletter_opt_out
-- Purpose: Allow members and business owners to opt out of automated Victory Web newsletters.

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS newsletter_subscribed boolean NOT NULL DEFAULT true;

GRANT UPDATE (newsletter_subscribed) ON public.profiles TO authenticated;
