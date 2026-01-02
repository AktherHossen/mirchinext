# Supabase Automation Guide

This guide explains how to use the automation scripts to manage your Supabase database without manual operations.

## ⚠️ Security Warning

**IMPORTANT**: Your service role key has been added to your `.env` file. This key:
- Bypasses all Row Level Security (RLS) policies
- Has full access to your database
- **NEVER** expose this in frontend code
- **NEVER** commit it to Git (it's already in `.gitignore`)

## 🚀 Quick Start

### 1. Add Yourself as Admin

```bash
npm run admin:add your-email@example.com
```

This will automatically:
- Find your user by email
- Add you to the `admin_users` table
- Grant you full admin permissions

### 2. List All Admins

```bash
npm run admin:list
```

### 3. Remove Admin Access

```bash
npm run admin:remove user-email@example.com
```

### 4. Get Product Statistics

```bash
npm run admin:stats
```

## 📋 Available Commands

### Admin Management

```bash
# Add admin
npm run admin:add <email>

# Remove admin
npm run admin:remove <email>

# List all admins
npm run admin:list
```

### Product Management

```bash
# Get product statistics
npm run admin:stats

# Update product status (via script)
node scripts/supabase-admin.js update-product <product-id> <status>
```

### Database Migration

```bash
# Prepare migration (shows instructions)
npm run migrate
```

## 🔧 Using the Admin Helper Functions

You can also use the admin functions in your code (server-side only):

```typescript
import { 
  addAdminUser, 
  removeAdminUser, 
  listAdminUsers,
  getProductStats,
  updateProductStatus,
  bulkUpdateProducts,
  cleanupOrphanedData
} from '@/lib/supabaseAdmin';

// Add admin
await addAdminUser('user@example.com');

// Get stats
const stats = await getProductStats();
console.log(stats);

// Update product
await updateProductStatus('product-id', 'active');

// Bulk update
await bulkUpdateProducts([
  { id: 'product-1', price: 10.99, status: 'active' },
  { id: 'product-2', price: 15.99, status: 'active' }
]);
```

## 🛠️ Common Operations

### Adding Multiple Admins

Create a file `scripts/add-admins.js`:

```javascript
import { addAdminUser } from '../src/lib/supabaseAdmin.js';

const emails = [
  'admin1@example.com',
  'admin2@example.com'
];

for (const email of emails) {
  try {
    await addAdminUser(email);
    console.log(`✅ Added ${email}`);
  } catch (error) {
    console.error(`❌ Failed to add ${email}:`, error.message);
  }
}
```

### Bulk Product Updates

```typescript
import { bulkUpdateProducts } from '@/lib/supabaseAdmin';

// Update prices for multiple products
await bulkUpdateProducts([
  { id: 'product-1', price: 10.99 },
  { id: 'product-2', price: 15.99 },
  { id: 'product-3', price: 20.99 }
]);
```

### Cleanup Operations

```typescript
import { cleanupOrphanedData } from '@/lib/supabaseAdmin';

// Remove cart/wishlist items for deleted products
const results = await cleanupOrphanedData();
console.log('Cleaned up:', results);
```

## 📝 What's Automated

✅ **Admin Management**
- Add/remove admin users
- List all admins
- Permission management

✅ **Product Operations**
- Bulk updates
- Status changes
- Statistics

✅ **Data Cleanup**
- Remove orphaned cart items
- Remove orphaned wishlist items
- Clean up deleted product references

✅ **Database Migrations**
- Migration file preparation
- SQL execution guidance

## 🔐 Security Best Practices

1. **Never commit `.env` file** - Already in `.gitignore`
2. **Never use service role key in frontend** - Only in server-side scripts
3. **Rotate keys regularly** - In Supabase Dashboard → Settings → API
4. **Use RLS policies** - Service role bypasses RLS, but regular users should use RLS

## 🆘 Troubleshooting

### "Service role key not configured"
- Make sure `VITE_SUPABASE_SERVICE_KEY` is in your `.env` file
- Restart your dev server after adding it

### "User not found"
- Make sure the user has signed up at least once
- Check the email is correct

### "Permission denied"
- Run `npm run admin:add your-email@example.com` first
- Make sure you're logged in

## 📞 Need Help?

If you need a new automation script, just ask! I can create custom scripts for:
- Bulk data imports
- Data exports
- Custom queries
- Scheduled operations
- And more!






































