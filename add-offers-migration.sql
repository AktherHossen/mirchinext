-- Add offers & deals columns to products table
-- Run this in Supabase SQL Editor

ALTER TABLE products 
ADD COLUMN IF NOT EXISTS is_offer BOOLEAN DEFAULT false;

ALTER TABLE products 
ADD COLUMN IF NOT EXISTS compare_at_price DECIMAL(10, 2);

ALTER TABLE products 
ADD COLUMN IF NOT EXISTS discount_value INTEGER;

-- Create index for better performance when filtering offers
CREATE INDEX IF NOT EXISTS idx_products_is_offer ON products(is_offer) WHERE is_offer = true;

-- Add comments to columns
COMMENT ON COLUMN products.is_offer IS 'Indicates if the product is on offer';
COMMENT ON COLUMN products.compare_at_price IS 'Original price to show with strikethrough (compare at price)';
COMMENT ON COLUMN products.discount_value IS 'Discount percentage or amount to display in badge';

