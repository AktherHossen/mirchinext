-- Fix RLS Policy for Orders to Allow Guest Checkout
-- This allows both authenticated users and guest users to create orders

-- Drop the existing policy
DROP POLICY IF EXISTS "Users can create own orders" ON orders;

-- Create new policy that allows:
-- 1. Authenticated users to create orders with their user_id
-- 2. Guest users (not logged in) to create orders with user_id = NULL
CREATE POLICY "Users can create own orders" ON orders
  FOR INSERT WITH CHECK (
    auth.uid() = user_id OR user_id IS NULL
  );

-- Also allow public to insert orders (for guest checkout)
-- This is safer for e-commerce
DROP POLICY IF EXISTS "Anyone can create orders" ON orders;
CREATE POLICY "Anyone can create orders" ON orders
  FOR INSERT WITH CHECK (true);

-- Allow users to view their own orders
DROP POLICY IF EXISTS "Users can view own orders" ON orders;
CREATE POLICY "Users can view own orders" ON orders
  FOR SELECT USING (
    auth.uid() = user_id OR user_id IS NULL
  );

-- Allow admins to view all orders
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;
CREATE POLICY "Admins can view all orders" ON orders
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid())
  );

-- Allow inserting order items for any order (they're linked via order_id)
DROP POLICY IF EXISTS "Users can insert order items" ON order_items;
CREATE POLICY "Users can insert order items" ON order_items
  FOR INSERT WITH CHECK (true);


