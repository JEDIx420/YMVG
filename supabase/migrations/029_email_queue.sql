-- Migration: 029_email_queue
-- Purpose: Track daily Resend sends and queue overflow transactional emails for next-day UTC reset.

CREATE TABLE IF NOT EXISTS public.email_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  to_email text NOT NULL,
  from_email text NOT NULL,
  reply_to text,
  bcc_email text,
  subject text NOT NULL,
  html text NOT NULL,
  email_type text NOT NULL CHECK (email_type IN ('welcome_approved', 'lead', 'access_request', 'other')),
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'failed')),
  attempts integer NOT NULL DEFAULT 0,
  last_error text,
  resend_email_id text,
  scheduled_for timestamptz NOT NULL DEFAULT timezone('utc'::text, now()),
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_email_queue_status_scheduled
  ON public.email_queue (status, scheduled_for, created_at);

CREATE INDEX IF NOT EXISTS idx_email_queue_sent_at
  ON public.email_queue (status, sent_at DESC);

ALTER TABLE public.email_queue ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON public.email_queue FROM PUBLIC, anon, authenticated;
GRANT ALL PRIVILEGES ON public.email_queue TO service_role;
