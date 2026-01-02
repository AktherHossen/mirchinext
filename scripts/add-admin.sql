-- Quick SQL to add yourself as admin
-- Run this in Supabase SQL Editor: https://app.supabase.com/project/ncqpahruildmxehrsnsg/sql
-- 
-- Replace 'your-email@example.com' with your actual email address

-- Step 1: Find your user ID (replace with your email)
SELECT id, email FROM auth.users WHERE email = 'your-email@example.com';

-- Step 2: Add yourself as admin (replace 'your-user-id-here' with the ID from Step 1)
INSERT INTO admin_users (id, role, permissions)
VALUES (
  'your-user-id-here'::uuid,
  'admin',
  '{"products": true, "orders": true, "users": true}'::jsonb
)
ON CONFLICT (id) DO UPDATE 
SET role = 'admin',
    permissions = '{"products": true, "orders": true, "users": true}'::jsonb;

-- OR use this one-liner (replace with your email):
INSERT INTO admin_users (id, role, permissions)
SELECT 
  id,
  'admin',
  '{"products": true, "orders": true, "users": true}'::jsonb
FROM auth.users
WHERE email = 'your-email@example.com'
ON CONFLICT (id) DO UPDATE 
SET role = 'admin',
    permissions = '{"products": true, "orders": true, "users": true}'::jsonb;

-- Verify it worked:
SELECT * FROM admin_users;






































