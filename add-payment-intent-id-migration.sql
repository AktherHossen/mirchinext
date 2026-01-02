-- Migration: Add payment_intent_id column to orders table
-- This allows tracking Stripe payment intents with orders

ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS payment_intent_id TEXT;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_orders_payment_intent_id ON orders(payment_intent_id);

-- Add comment
COMMENT ON COLUMN orders.payment_intent_id IS 'Stripe Payment Intent ID for tracking payments';


