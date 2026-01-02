-- Migration: Add image column to subcategories table
-- Run this in Supabase SQL Editor

-- Add image column to subcategories table
ALTER TABLE subcategories 
ADD COLUMN IF NOT EXISTS image TEXT;

-- Add comment for documentation
COMMENT ON COLUMN subcategories.image IS 'URL or path to subcategory image';

