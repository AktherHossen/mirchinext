# Guest Checkout & Authentication Implementation

## Overview
Complete guest checkout and authentication system that allows users to shop without signing up, with seamless cart/wishlist sync when they log in.

## ✅ Implemented Features

### 1. Guest Users
- ✅ Guests can add products to wishlist (stored in localStorage)
- ✅ Guests can add products to cart (stored in localStorage)
- ✅ Guests can checkout without signup (email collection during checkout)

### 2. User Authentication
- ✅ Email + password login
- ✅ Google OAuth login (Supabase)
- ✅ After login, guest cart and wishlist automatically merge with user account

### 3. Header - Single User Icon
- ✅ **When NOT logged in**: Clicking user icon shows dropdown with "Login / Sign up"
- ✅ **When logged in**: Clicking user icon shows dropdown with:
  - My Account
  - Orders
  - Wishlist (with count badge)
  - Admin Panel (if admin)
  - Logout
- ✅ Removed duplicate icons - only ONE user icon in header
- ✅ Wishlist icon remains separate (with count badge)

### 4. Wishlist Behavior
- ✅ **Guest wishlist**: Stored in localStorage
- ✅ **Logged-in wishlist**: Stored in database
- ✅ Automatic sync after login (merges guest + database wishlist)
- ✅ Real-time sync when logged in (changes sync to database)

### 5. Cart Behavior
- ✅ **Guest cart**: Stored in localStorage
- ✅ **Logged-in cart**: Stored in database
- ✅ Automatic merge after login (combines quantities for same products)
- ✅ Real-time sync when logged in

### 6. Checkout
- ✅ **Guest checkout allowed**: No login required
- ✅ Email collection during checkout
- ✅ Guest orders linked to email (user_id = null)
- ✅ User orders linked to user account
- ✅ Order creation with all details

## Files Created/Updated

### New Files
1. `src/pages/Auth.tsx` - Unified login/signup page with tabs
2. `src/pages/AuthCallback.tsx` - OAuth callback handler
3. `src/hooks/useWishlistSync.ts` - Wishlist sync hook
4. `src/hooks/useCartSync.ts` - Cart sync hook

### Updated Files
1. `src/components/Header.tsx` - Single user icon with dropdown menu
2. `src/lib/supabase.ts` - Added Google OAuth support
3. `src/hooks/useAuth.ts` - Simplified auth hook
4. `src/pages/Checkout.tsx` - Guest checkout support, order creation
5. `src/App.tsx` - Added auth routes and sync hooks

## How It Works

### Guest Flow
1. User browses and adds items to cart/wishlist → stored in localStorage
2. User goes to checkout → can checkout as guest
3. User enters email and shipping info → order created with email link
4. If user later logs in → cart/wishlist automatically merges

### Login Flow
1. User clicks user icon → sees "Login / Sign up"
2. User clicks → goes to `/auth` page
3. User can:
   - Switch between Login/Create Account tabs
   - Sign in with email/password
   - Sign in with Google
   - Create new account
4. After login:
   - Guest cart merges with database cart
   - Guest wishlist merges with database wishlist
   - User redirected to last visited page or home

### Cart/Wishlist Sync
- **On Login**: 
  - Fetches database cart/wishlist
  - Merges with localStorage cart/wishlist
  - Updates both localStorage and database
  
- **When Logged In**:
  - Changes to cart/wishlist sync to database automatically
  - Debounced to avoid too many database calls

## Routes

### Public Routes
- `/` - Home
- `/product/:id` - Product detail
- `/category/:categoryName` - Category page
- `/checkout` - **Guest checkout allowed**
- `/auth` - Login/Signup page
- `/auth/callback` - OAuth callback

### User Routes (accessible when logged in)
- `/wishlist` - Wishlist page
- `/account` - Account page
- `/account/orders` - Orders page

## Database

### Orders Table
- Supports guest orders: `user_id` can be NULL
- Guest orders linked via `shipping_address.email`
- User orders linked via `user_id`

### Cart/Wishlist Tables
- Only used when user is logged in
- Guest data stays in localStorage

## Google OAuth Setup

To enable Google login:

1. Go to Supabase Dashboard → Authentication → Providers
2. Enable Google provider
3. Add your Google OAuth credentials:
   - Client ID
   - Client Secret
4. Add authorized redirect URL: `https://your-domain.com/auth/callback`

## Testing

### Test Guest Flow
1. Browse without logging in
2. Add items to cart and wishlist
3. Go to checkout
4. Enter email and shipping info
5. Place order (should work without login)

### Test Login Flow
1. Add items as guest
2. Click user icon → Login / Sign up
3. Sign in or create account
4. Verify cart/wishlist merged
5. Add/remove items → verify syncs to database

### Test Google Login
1. Click user icon → Login / Sign up
2. Click "Continue with Google"
3. Complete Google OAuth
4. Verify redirect and login success

## Notes

- ✅ No UI/layout changes - all existing styles preserved
- ✅ No route name changes
- ✅ Existing product/cart logic unchanged
- ✅ Loading states are non-blocking
- ✅ All sync happens automatically in background
























