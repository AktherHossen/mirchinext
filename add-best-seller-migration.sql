-- Add best_seller column to products table
-- Run this in Supabase SQL Editor

ALTER TABLE products 
ADD COLUMN IF NOT EXISTS best_seller BOOLEAN DEFAULT false;

-- Create index for better performance when filtering best sellers
CREATE INDEX IF NOT EXISTS idx_products_best_seller ON products(best_seller) WHERE best_seller = true;

-- Add comment to column
COMMENT ON COLUMN products.best_seller IS 'Indicates if the product is a best seller';


