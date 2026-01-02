-- Delete All Products Script
-- ⚠️ WARNING: This will permanently delete ALL products from your database
-- Run this in Supabase SQL Editor: https://app.supabase.com/project/ncqpahruildmxehrsnsg/sql

-- Step 1: Delete all products
-- This will cascade delete cart_items and wishlist items automatically
-- Order items will be preserved (they reference products but don't cascade delete)
DELETE FROM products;

-- Step 2: (Optional) Also delete categories and subcategories if you want a clean slate
-- Uncomment the lines below if you want to remove categories/subcategories too

-- DELETE FROM subcategories;
-- DELETE FROM categories;

-- Step 3: (Optional) Clean up order_items that reference deleted products
-- Uncomment if you want to remove order items for deleted products
-- DELETE FROM order_items WHERE product_id NOT IN (SELECT id FROM products);

-- Verify deletion
SELECT COUNT(*) as remaining_products FROM products;
SELECT COUNT(*) as remaining_categories FROM categories;
SELECT COUNT(*) as remaining_subcategories FROM subcategories;

