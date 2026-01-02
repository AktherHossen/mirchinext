-- Migration: Add per_kg_price column to products table
-- Run this in Supabase SQL Editor

-- Add per_kg_price column if it doesn't exist
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS per_kg_price DECIMAL(10, 2);

-- Optional: Calculate per_kg_price for existing products based on price and unit
-- This will update products that have kg or g in their unit field
UPDATE products
SET per_kg_price = CASE
  WHEN unit IS NOT NULL AND price > 0 THEN
    CASE
      -- If unit contains 'kg' (case insensitive)
      WHEN LOWER(unit) LIKE '%kg%' AND LOWER(unit) NOT LIKE '%g%' THEN
        CASE
          WHEN CAST(REGEXP_REPLACE(unit, '[^0-9.]', '', 'g') AS DECIMAL) > 0 
          THEN price / CAST(REGEXP_REPLACE(unit, '[^0-9.]', '', 'g') AS DECIMAL)
          ELSE NULL
        END
      -- If unit contains 'g' but not 'kg' (grams)
      WHEN LOWER(unit) LIKE '%g%' AND LOWER(unit) NOT LIKE '%kg%' THEN
        CASE
          WHEN CAST(REGEXP_REPLACE(unit, '[^0-9.]', '', 'g') AS DECIMAL) > 0 
          THEN price / (CAST(REGEXP_REPLACE(unit, '[^0-9.]', '', 'g') AS DECIMAL) / 1000)
          ELSE NULL
        END
      ELSE NULL
    END
  ELSE NULL
END
WHERE per_kg_price IS NULL 
  AND unit IS NOT NULL 
  AND price > 0
  AND (LOWER(unit) LIKE '%kg%' OR LOWER(unit) LIKE '%g%');

-- Add comment to column
COMMENT ON COLUMN products.per_kg_price IS 'Price per kg (from Excel or calculated from price and unit)';







