-- Migration: Add variant_skus column to products table
-- Run this in Supabase SQL Editor

-- Add variant_skus column to store SKU codes of variant products from Excel
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS variant_skus TEXT[];

-- Add comment to explain the column
COMMENT ON COLUMN products.variant_skus IS 'Array of SKU codes for variant products listed in Excel Varient columns';

