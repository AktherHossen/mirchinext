# 🔧 Fix All Payment Errors - Complete Guide

## Critical Issues Found

1. **RLS Policy Error**: "new row violates row-level security policy for table 'orders'"
2. **401 Unauthorized**: Authentication issues with Supabase
3. **400 Bad Request from Stripe**: Invalid payment data

## ✅ Step 1: Fix RLS Policy (REQUIRED - 2 minutes)

The RLS policy is blocking guest checkout. Run this SQL in Supabase:

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Click **SQL Editor** → **New Query**
3. Copy and paste this SQL:

```sql
-- Fix RLS Policy for Orders to Allow Guest Checkout
DROP POLICY IF EXISTS "Users can create own orders" ON orders;
CREATE POLICY "Anyone can create orders" ON orders
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view own orders" ON orders;
CREATE POLICY "Users can view own orders" ON orders
  FOR SELECT USING (
    auth.uid() = user_id OR user_id IS NULL
  );

DROP POLICY IF EXISTS "Users can insert order items" ON order_items;
CREATE POLICY "Anyone can insert order items" ON order_items
  FOR INSERT WITH CHECK (true);
```

4. Click **Run**
5. ✅ Done!

**Or use the file**: `fix-orders-rls-policy.sql`

## ✅ Step 2: Run Payment Intent Migration (If Not Done)

Run this SQL to add the `payment_intent_id` column:

```sql
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS payment_intent_id TEXT;

CREATE INDEX IF NOT EXISTS idx_orders_payment_intent_id ON orders(payment_intent_id);
```

**Or use the file**: `add-payment-intent-id-migration.sql`

## ✅ Step 3: Verify Stripe Configuration

1. Check `.env` file has:
   ```env
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_51Sgus6AZXcNy9MQLZWmhvx00Str0tn21c1QquePW1TuDMXIohgaayMs3MKVWa6UepZeAkl2rvWaqpXktrw83mR8W00DUVpfRkL
   ```

2. Verify Edge Function is deployed:
   - Go to Supabase Dashboard → Edge Functions
   - Check `create-payment-intent` exists
   - Verify `STRIPE_SECRET_KEY` is set in Secrets

## ✅ Step 4: Test Payment

1. Refresh your checkout page
2. Add items to cart
3. Go to checkout
4. Select "Credit / Debit Card"
5. Enter test card: `4242 4242 4242 4242`
6. Fill in all required fields
7. Click "Complete order"
8. Payment should work! ✅

## 🔍 Troubleshooting

### Still Getting RLS Error?
- Make sure you ran the SQL from Step 1
- Check Supabase Dashboard → Authentication → Policies
- Verify the policy was created successfully

### Still Getting 401 Error?
- Check if you're logged in (try logging out and back in)
- Verify Supabase URL and anon key in `.env`
- Restart your dev server after changing `.env`

### Still Getting 400 from Stripe?
- Check browser console for specific error
- Verify Edge Function is working: `npm run test:payment`
- Make sure Stripe secret key is correct in Supabase secrets

### Payment Element Not Showing?
- Check `.env` has `VITE_STRIPE_PUBLISHABLE_KEY`
- Restart dev server
- Clear browser cache

## 📋 Quick Checklist

- [ ] RLS policy updated (Step 1)
- [ ] Payment intent column added (Step 2)
- [ ] Stripe publishable key in `.env`
- [ ] Edge Function deployed
- [ ] Stripe secret key in Supabase secrets
- [ ] Dev server restarted
- [ ] Tested with test card

## 🎉 After Fixing

Your payment system should now:
- ✅ Allow guest checkout
- ✅ Process Stripe payments correctly
- ✅ Create orders successfully
- ✅ Handle errors gracefully


