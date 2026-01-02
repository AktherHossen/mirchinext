# ⚠️ IMPORTANT: Run Database Migration

## The Error You're Seeing

The error "Could not find the 'payment_intent_id' column" means the database migration hasn't been run yet.

## Quick Fix (2 minutes)

### Option 1: Run Migration in Supabase Dashboard (Recommended)

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Click on **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy and paste this SQL:

```sql
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS payment_intent_id TEXT;

CREATE INDEX IF NOT EXISTS idx_orders_payment_intent_id ON orders(payment_intent_id);
```

6. Click **Run** (or press Ctrl+Enter)
7. You should see "Success. No rows returned"

✅ **Done!** The payment system will now work correctly.

### Option 2: Use the Migration File

The migration file is already created at: `add-payment-intent-id-migration.sql`

Just copy its contents and run it in Supabase SQL Editor.

## What This Does

- Adds `payment_intent_id` column to the `orders` table
- Allows tracking Stripe payment intents with orders
- Creates an index for faster lookups

## After Running Migration

1. Refresh your checkout page
2. Try making a payment
3. It should work without errors!

## Note

The code is now smart enough to work even without this column (it will retry without it), but it's better to run the migration for full functionality.


