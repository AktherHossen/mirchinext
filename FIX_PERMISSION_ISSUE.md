# Fix "Permission Denied" When Updating Products

## The Problem

You're getting "Permission denied" because you need to be **logged in** for the RLS (Row Level Security) policy to work.

The RLS policy checks: `EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid())`

- ✅ You ARE in the `admin_users` table
- ❌ But `auth.uid()` returns `null` if you're not logged in
- ❌ So the policy blocks your update

## Solution: Log In First!

### Step 1: Go to Login Page
1. Open: http://localhost:8080/login
2. Or click the "Login" button in the header

### Step 2: Enter Your Credentials
- **Email**: `raju01084@gmail.com`
- **Password**: `Admin123!`

### Step 3: After Logging In
1. You'll be redirected to `/admin`
2. Navigate to Products
3. Click "Edit" on any product
4. **Now it should work!** ✅

## Why This Happens

Supabase RLS (Row Level Security) uses `auth.uid()` to check permissions:
- When you're **logged in**: `auth.uid()` = your user ID
- When you're **not logged in**: `auth.uid()` = `null`

The policy checks:
```sql
EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid())
```

If `auth.uid()` is `null`, this check fails, and you get "Permission denied".

## Verify You're Logged In

After logging in, check:
1. Look at the header - you should see a "Logout" button (not "Login")
2. The admin panel should be accessible
3. Try updating a product - it should work now

## Still Not Working?

If you're logged in but still getting "Permission denied":

1. **Refresh your browser** (Ctrl+Shift+R or Cmd+Shift+R)
2. **Check your session**:
   - Open browser DevTools (F12)
   - Go to Application/Storage → Local Storage
   - Look for `supabase.auth.token`
3. **Log out and log back in**
4. **Verify admin status**:
   ```sql
   SELECT * FROM admin_users WHERE id = 'ca070114-99dc-460d-beaf-c5717274cf5c';
   ```

## Quick Test

Run this to verify you're in admin_users:
```sql
SELECT id, role, permissions FROM admin_users 
WHERE id = 'ca070114-99dc-460d-beaf-c5717274cf5c';
```

You should see your admin record.

---

**Remember**: Always log in before trying to update products!




