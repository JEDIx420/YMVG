-- Future profiles start opted out. Historical true defaults do not prove permission.
-- Newsletter eligibility also requires swir_newsletter metadata under lib/privacy.ts.
-- This migration makes no changes to existing member rows, files or sent mail.
BEGIN;
SET LOCAL lock_timeout = '3s';
ALTER TABLE public.profiles ALTER COLUMN newsletter_subscribed SET DEFAULT false;

-- Minimise completed queue receipts even for sends made by an older deployment.
CREATE OR REPLACE FUNCTION public.minimise_completed_delivery() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW.status IN ('sent','failed') THEN
    NEW.to_email := '';
    NEW.from_email := '';
    NEW.reply_to := NULL;
    NEW.bcc_email := NULL;
    NEW.subject := '';
    NEW.html := '';
    NEW.last_error := NULL;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.minimise_completed_delivery() FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE TRIGGER minimise_completed_delivery
  BEFORE INSERT OR UPDATE OF status ON public.email_queue
  FOR EACH ROW EXECUTE FUNCTION public.minimise_completed_delivery();

-- Limit photo management to each member’s own folder. Preserve existing public listing visibility.
ALTER POLICY "Allow authenticated avatar insert" ON storage.objects
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
ALTER POLICY "Allow authenticated avatar update" ON storage.objects
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text)
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
ALTER POLICY "Allow authenticated avatar delete" ON storage.objects
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
COMMIT;
