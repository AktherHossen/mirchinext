# Fix "Permission Denied" Error

You're seeing "Permission denied" because you're not in the `admin_users` table. Here are **3 ways** to fix it:

## ✅ Method 1: Use the Script (Easiest)

Run this command with your email:

```bash
npm run admin:add your-email@example.com
```

**Example:**
```bash
npm run admin:add akther@example.com
```

This will automatically:
- Find your user account
- Add you to admin_users table
- Grant full permissions

## ✅ Method 2: Run SQL in Supabase Dashboard

1. Go to: https://app.supabase.com/project/ncqpahruildmxehrsnsg/sql
2. Copy and paste this SQL (replace with YOUR email):

```sql
INSERT INTO admin_users (id, role, permissions)
SELECT 
  id,
  'admin',
  '{"products": true, "orders": true, "users": true}'::jsonb
FROM auth.users
WHERE email = 'YOUR-EMAIL@example.com'
ON CONFLICT (id) DO UPDATE 
SET role = 'admin',
    permissions = '{"products": true, "orders": true, "users": true}'::jsonb;
```

3. Click **Run**
4. Refresh your browser
5. Try updating a product again

## ✅ Method 3: Manual Steps

1. Go to Supabase Dashboard → SQL Editor
2. Find your user ID:
   ```sql
   SELECT id, email FROM auth.users WHERE email = 'your-email@example.com';
   ```
3. Copy the `id` value
4. Add yourself as admin:
   ```sql
   INSERT INTO admin_users (id, role, permissions)
   VALUES (
     'paste-your-id-here'::uuid,
     'admin',
     '{"products": true, "orders": true, "users": true}'::jsonb
   );
   ```

## 🔍 Verify It Worked

Run this to check:
```sql
SELECT * FROM admin_users;
```

You should see your user ID listed.

## ⚠️ Important Notes

- **You must be logged in** at least once before you can be added as admin
- If you get "user not found", go to http://localhost:8080/login and sign up/login first
- After adding yourself as admin, **refresh your browser** (Ctrl+Shift+R or Cmd+Shift+R)
- The permission check happens on every request, so you need to refresh

## 🎯 After Fixing

Once you're added as admin:
1. ✅ Refresh your browser
2. ✅ Try updating a product
3. ✅ It should work now!

---

**Need help?** Share your email and I can create the exact SQL for you!






































