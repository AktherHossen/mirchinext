# Supabase Setup Guide

## Step 1: Create a Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in your project details and wait for it to be created

## Step 2: Get Your API Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (under "Project URL")
   - **anon public** key (under "Project API keys")

## Step 3: Configure Environment Variables

1. Create a `.env` file in the root of your project (if it doesn't exist)
2. Add the following variables:

```env
VITE_SUPABASE_URL=your-project-url-here
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Replace `your-project-url-here` and `your-anon-key-here` with the values from Step 2.

**Example:**
```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Step 4: Restart Your Development Server

After adding the environment variables, restart your dev server:

```bash
npm run dev
```

## Usage Examples

### Authentication

```typescript
import { signIn, signUp, signOut, getCurrentUser } from '@/lib/supabase';

// Sign in
await signIn('user@example.com', 'password123');

// Sign up
await signUp('user@example.com', 'password123');

// Sign out
await signOut();

// Get current user
const user = await getCurrentUser();
```

### Database Queries

```typescript
import { supabase } from '@/lib/supabase';

// Fetch data
const { data, error } = await supabase
  .from('products')
  .select('*');

// Insert data
const { data, error } = await supabase
  .from('products')
  .insert([{ name: 'Product Name', price: 10.99 }]);

// Update data
const { data, error } = await supabase
  .from('products')
  .update({ price: 12.99 })
  .eq('id', 'product-id');

// Delete data
const { data, error } = await supabase
  .from('products')
  .delete()
  .eq('id', 'product-id');
```

### Real-time Subscriptions

```typescript
import { supabase } from '@/lib/supabase';

// Subscribe to changes
const subscription = supabase
  .channel('products')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'products' },
    (payload) => {
      console.log('Change received!', payload);
    }
  )
  .subscribe();

// Unsubscribe
subscription.unsubscribe();
```

## Next Steps

- Set up your database tables in the Supabase dashboard
- Configure Row Level Security (RLS) policies
- Set up authentication providers (email, OAuth, etc.)
- Create storage buckets for images/files

For more information, visit the [Supabase Documentation](https://supabase.com/docs).










































