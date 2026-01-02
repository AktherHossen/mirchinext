# Next Steps: Integrating Supabase into Your E-Commerce App

Now that Supabase is connected, here's a step-by-step guide to integrate it into your MIRCHICART application.

## 🎯 Priority 1: Set Up Database Tables

### Step 1: Create Database Schema in Supabase

1. Go to your Supabase Dashboard: https://app.supabase.com/project/ncqpahruildmxehrsnsg
2. Click on **SQL Editor** in the left sidebar
3. Run the following SQL to create your tables:

```sql
-- Products Table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  original_price DECIMAL(10, 2),
  image TEXT NOT NULL,
  category TEXT NOT NULL,
  sub_category TEXT NOT NULL,
  rating DECIMAL(3, 2) DEFAULT 0,
  reviews INTEGER DEFAULT 0,
  description TEXT,
  unit TEXT NOT NULL,
  in_stock BOOLEAN DEFAULT true,
  discount INTEGER,
  tags TEXT[],
  nutrition_info JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users Table (extends Supabase auth.users)
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  phone TEXT,
  address JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Cart Items Table
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  selected_weight TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Wishlist Table
CREATE TABLE wishlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Orders Table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  order_number TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'pending',
  total_amount DECIMAL(10, 2) NOT NULL,
  shipping_cost DECIMAL(10, 2) DEFAULT 0,
  tax DECIMAL(10, 2) DEFAULT 0,
  payment_method TEXT,
  shipping_address JSONB,
  billing_address JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order Items Table
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_price DECIMAL(10, 2) NOT NULL,
  quantity INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Products (public read access)
CREATE POLICY "Products are viewable by everyone" ON products
  FOR SELECT USING (true);

-- RLS Policies for User Profiles
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for Cart Items
CREATE POLICY "Users can manage own cart" ON cart_items
  FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for Wishlist
CREATE POLICY "Users can manage own wishlist" ON wishlist
  FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for Orders
CREATE POLICY "Users can view own orders" ON orders
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own orders" ON orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for Order Items
CREATE POLICY "Users can view own order items" ON order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );
```

### Step 2: Set Up Storage for Product Images

1. Go to **Storage** in Supabase Dashboard
2. Create a bucket named `product-images`
3. Set it to **Public** (so images can be accessed without authentication)
4. Add policy: "Anyone can view product images"

## 🎯 Priority 2: Migrate Products to Supabase

### Option A: Use SQL Editor (Quick)
Run a migration script to insert all your products at once.

### Option B: Create Migration Script
I can help you create a script to migrate your existing products from `src/lib/products.ts` to Supabase.

## 🎯 Priority 3: Set Up Authentication

1. **Enable Email Auth** (usually enabled by default)
2. **Optional: Enable OAuth providers** (Google, GitHub, etc.)
3. **Create Login/Signup Components**

## 🎯 Priority 4: Integrate with Your App

### What to Integrate:
1. **Products**: Fetch from Supabase instead of local file
2. **Cart**: Sync with Supabase for logged-in users
3. **Wishlist**: Sync with Supabase for logged-in users
4. **Orders**: Save orders to Supabase
5. **User Profiles**: Store user information

## 📋 Recommended Order of Implementation

1. ✅ **Create Database Tables** (Priority 1)
2. ✅ **Migrate Products** (Priority 2)
3. ✅ **Set Up Authentication UI** (Priority 3)
4. ✅ **Integrate Products API** (Priority 4)
5. ✅ **Sync Cart with Database** (Priority 4)
6. ✅ **Sync Wishlist with Database** (Priority 4)
7. ✅ **Save Orders to Database** (Priority 4)

## 🚀 Quick Start: What Would You Like to Do First?

I can help you with:
- **A**: Create the database tables (I'll provide the SQL)
- **B**: Create a migration script to move products to Supabase
- **C**: Set up authentication (login/signup pages)
- **D**: Create API hooks to fetch products from Supabase
- **E**: All of the above (full integration)

Let me know which option you'd like to start with!










































