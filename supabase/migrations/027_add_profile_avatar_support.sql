-- Migration: 027_add_profile_avatar_support
-- Purpose: Add avatar_url column to public.profiles, grant column update privileges,
--          and provision the 'avatars' storage bucket with secure RLS policies.
-- Dependencies: 023_lock_profile_insert_privileges.sql, 025_fix_create_my_business_ambiguity.sql.

-- 1. Add avatar_url to public.profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_url text;

-- 2. Grant column update privilege to authenticated users
GRANT UPDATE (avatar_url)
  ON public.profiles
  TO authenticated;

-- 3. Provision 'avatars' public storage bucket idempotently
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5 MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- 4. Storage Policies for 'avatars' bucket
DROP POLICY IF EXISTS "Allow public avatar view" ON storage.objects;
CREATE POLICY "Allow public avatar view"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Allow authenticated avatar insert" ON storage.objects;
CREATE POLICY "Allow authenticated avatar insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
  );

DROP POLICY IF EXISTS "Allow authenticated avatar update" ON storage.objects;
CREATE POLICY "Allow authenticated avatar update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
  );

DROP POLICY IF EXISTS "Allow authenticated avatar delete" ON storage.objects;
CREATE POLICY "Allow authenticated avatar delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
  );
