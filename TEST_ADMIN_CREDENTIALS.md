# Test Admin Credentials

This document contains the test admin credentials for the application.

## Quick Setup

Run this command to create a test admin user:

```bash
npm run admin:create-test
```

This will create a test admin user with the following default credentials:

- **Email:** `admin@test.com`
- **Password:** `Admin123!`

## Custom Credentials

You can also create a test admin with custom credentials:

```bash
node scripts/create-test-admin.js your-email@example.com YourPassword123!
```

## Default Test Credentials

```
Email:    admin@test.com
Password: Admin123!
```

## Login

After running the script, you can login at:

**Admin Login URL:** `http://localhost:8080/admin/login`

## What the Script Does

1. Creates a new user account in Supabase Auth (or updates existing one)
2. Sets the password to the specified value
3. Auto-confirms the email (no email verification needed)
4. Adds the user to the `admin_users` table with full permissions
5. Grants access to:
   - Products management
   - Orders management
   - Users management

## Requirements

- `.env` file with:
  - `VITE_SUPABASE_URL` - Your Supabase project URL
  - `VITE_SUPABASE_SERVICE_KEY` - Your Supabase service role key (admin key)

## Security Note

⚠️ **For Production:** 
- Change the default password immediately
- Use strong, unique passwords
- Consider using environment variables for test credentials
- Never commit credentials to version control

## Troubleshooting

### User Already Exists
If the user already exists, the script will:
- Update the password
- Ensure admin privileges are granted

### Missing Service Role Key
Make sure your `.env` file contains:
```
VITE_SUPABASE_SERVICE_KEY=your-service-role-key-here
```

You can find this in your Supabase Dashboard → Settings → API → Service Role Key

### Cannot Login
1. Make sure the script ran successfully
2. Check that the user exists in `admin_users` table
3. Verify your Supabase connection is working
4. Try refreshing the browser (Ctrl+Shift+R or Cmd+Shift+R)


