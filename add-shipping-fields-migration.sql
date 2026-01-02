-- Migration: Add Shipping Method and Tracking Number to Orders
-- Run this in Supabase SQL Editor

-- Add shipping_method column to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS shipping_method TEXT;

-- Add tracking_number column to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS tracking_number TEXT;

-- Create index for faster lookups by tracking number
CREATE INDEX IF NOT EXISTS idx_orders_tracking_number ON orders(tracking_number) WHERE tracking_number IS NOT NULL;

-- Create index for faster lookups by shipping method
CREATE INDEX IF NOT EXISTS idx_orders_shipping_method ON orders(shipping_method) WHERE shipping_method IS NOT NULL;

-- Add comment for documentation
COMMENT ON COLUMN orders.shipping_method IS 'The shipping carrier method (DHL, DPD, Hermes, GLS, etc.)';
COMMENT ON COLUMN orders.tracking_number IS 'The tracking number for the selected shipping method';

