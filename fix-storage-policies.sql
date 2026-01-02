-- Fix Storage Bucket RLS Policies for product-images bucket
-- Run this in Supabase SQL Editor

-- First, ensure the bucket exists and is public
-- (This should already be done, but just in case)

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public read access" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated updates" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated deletes" ON storage.objects;

-- Policy 1: Allow anyone to read files from product-images bucket
CREATE POLICY "Allow public read access"
ON storage.objects
FOR SELECT
USING (bucket_id = 'product-images');

-- Policy 2: Allow authenticated users to upload files to product-images bucket
CREATE POLICY "Allow authenticated uploads"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'product-images' 
  AND auth.role() = 'authenticated'
);

-- Policy 3: Allow authenticated users to update files in product-images bucket
CREATE POLICY "Allow authenticated updates"
ON storage.objects
FOR UPDATE
USING (
  bucket_id = 'product-images' 
  AND auth.role() = 'authenticated'
);

-- Policy 4: Allow authenticated users to delete files in product-images bucket
CREATE POLICY "Allow authenticated deletes"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'product-images' 
  AND auth.role() = 'authenticated'
);

-- Verify the bucket is public
-- Note: You may need to set this manually in the Supabase Dashboard:
-- Storage → product-images → Settings → Make Public

