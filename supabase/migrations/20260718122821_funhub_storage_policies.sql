/*
# Storage bucket policies for FunHub

## Overview
Allow authenticated users to upload avatars, posts, and reels to public buckets.
Anyone (anon) can read since buckets are public.

## Policies
- SELECT: anon+authenticated (public reads)
- INSERT/UPDATE/DELETE: authenticated only (any authenticated user can upload; RLS on the
  referencing tables enforces ownership of the records that point to the files)
*/

-- Avatars bucket
DROP POLICY IF EXISTS "avatars_read" ON storage.objects;
CREATE POLICY "avatars_read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_write" ON storage.objects;
CREATE POLICY "avatars_write" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_update" ON storage.objects;
CREATE POLICY "avatars_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_delete" ON storage.objects;
CREATE POLICY "avatars_delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'avatars');

-- Posts bucket
DROP POLICY IF EXISTS "posts_read" ON storage.objects;
CREATE POLICY "posts_read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'posts');

DROP POLICY IF EXISTS "posts_write" ON storage.objects;
CREATE POLICY "posts_write" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'posts');

DROP POLICY IF EXISTS "posts_update" ON storage.objects;
CREATE POLICY "posts_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'posts');

DROP POLICY IF EXISTS "posts_delete" ON storage.objects;
CREATE POLICY "posts_delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'posts');

-- Reels bucket
DROP POLICY IF EXISTS "reels_read" ON storage.objects;
CREATE POLICY "reels_read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'reels');

DROP POLICY IF EXISTS "reels_write" ON storage.objects;
CREATE POLICY "reels_write" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'reels');

DROP POLICY IF EXISTS "reels_update" ON storage.objects;
CREATE POLICY "reels_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'reels');

DROP POLICY IF EXISTS "reels_delete" ON storage.objects;
CREATE POLICY "reels_delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'reels');
