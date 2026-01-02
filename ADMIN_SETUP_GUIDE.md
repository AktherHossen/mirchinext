# Admin E-Commerce Backend Setup Guide

## 🎉 What's Been Created

I've built a custom e-commerce backend similar to Shopify with the following features:

### ✅ Features Implemented:

1. **Database Schema with Profit Tracking**
   - Cost price (buying rate) field
   - Auto-calculated profit amount and profit margin
   - Support for SKU, multiple images, and product variants

2. **Admin Dashboard** (`/admin`)
   - Overview with stats
   - Quick access to all admin features

3. **Product Management** (`/admin/products`)
   - View all products in a table
   - See cost price, selling price, profit, and margin
   - Edit and delete products
   - Search and filter products

4. **Add/Edit Products** (`/admin/products/new`, `/admin/products/:id/edit`)
   - Shopify-like product form
   - Cost price and selling price fields
   - Real-time profit calculation
   - Product status management
   - Inventory management

5. **Excel Import** (`/admin/import`)
   - Upload Excel files (.xlsx, .xls)
   - Auto-parse product data
   - Bulk import products
   - Preview before import

## 📋 Setup Instructions

### Step 1: Update Database Schema

1. Go to your Supabase Dashboard: https://app.supabase.com/project/ncqpahruildmxehrsnsg
2. Click **SQL Editor**
3. Open the updated `supabase-migration.sql` file
4. Copy and paste the entire SQL script
5. Click **Run** to create/update all tables

The updated schema includes:
- Enhanced `products` table with `cost_price`, `profit_amount`, and `profit_margin`
- Auto-calculated profit fields (computed columns)
- `admin_users` table for role management
- `product_imports` table to track Excel imports

### Step 2: Access Admin Panel

1. Make sure you're logged in to your app
2. Navigate to: `http://localhost:8080/admin`

### Step 3: Set Up Your First Admin User

Run this SQL in Supabase to make your user an admin:

```sql
-- Replace 'your-user-id' with your actual user ID
-- You can get it from: SELECT id FROM auth.users WHERE email = 'your-email@example.com';

INSERT INTO admin_users (id, role, permissions)
VALUES (
  'your-user-id'::uuid,
  'admin',
  '{"products": true, "orders": true, "users": true}'::jsonb
)
ON CONFLICT (id) DO NOTHING;
```

## 📊 How to Use

### Adding Products Manually

1. Go to `/admin/products`
2. Click "Add Product"
3. Fill in the form:
   - **Cost Price**: Your buying rate/cost price
   - **Selling Price**: Price you sell to customers
   - Profit and margin will be calculated automatically!
4. Click "Create Product"

### Importing Products from Excel

1. Prepare your Excel file with these columns:
   - `Item Name` or `name` - Product name
   - `Price ($)` or `price` - Selling price
   - `Cost Price` or `cost_price` - Your buying rate
   - `Seller SKU` or `sku` - Product SKU (optional)
   - `Category Path` or `category` - Product category
   - `Description` - Product description
   - `Image URL 1` or `image_url_1` - Product image
   - `Quantity` - Stock quantity

2. Go to `/admin/import`
3. Select your Excel file
4. Review the preview
5. Click "Import Products"

### Viewing Profit Margins

- In the products list (`/admin/products`), you'll see:
  - **Cost Price**: Your buying rate
  - **Selling Price**: Customer price
  - **Profit**: Auto-calculated profit amount
  - **Margin**: Profit margin percentage

- Profit margin colors:
  - 🟢 Green: ≥20% (Good margin)
  - 🟡 Yellow: 10-20% (Moderate)
  - 🔴 Red: <10% (Low margin)

## 🗂️ Excel File Format

Your Excel file should have columns like this:

| Item Name | Price ($) | Cost Price | Seller SKU | Category Path | Description | Image URL 1 | Quantity |
|-----------|-----------|------------|------------|---------------|-------------|-------------|----------|
| Product 1 | 10.99     | 7.50       | SKU-001    | Electronics    | Description | https://... | 100      |

**Required columns:**
- Item Name / name
- Price ($) / price
- Category Path / category

**Optional but recommended:**
- Cost Price / cost_price (for profit tracking)
- Seller SKU / sku
- Description
- Image URL 1 / image_url_1
- Quantity

## 🔐 Security Notes

- Currently, the admin panel is accessible to anyone logged in
- For production, you should:
  1. Check user permissions in the admin routes
  2. Only allow users in `admin_users` table to access admin features
  3. Add authentication middleware

## 🚀 Next Steps

1. ✅ Run the database migration
2. ✅ Set yourself as an admin user
3. ✅ Start adding products or importing from Excel
4. ✅ View profit margins and manage inventory

## 📝 API Routes Created

- `GET /admin` - Admin dashboard
- `GET /admin/products` - List all products
- `GET /admin/products/new` - Add new product form
- `GET /admin/products/:id/edit` - Edit product form
- `POST /admin/import` - Import products from Excel

All product data is stored in Supabase and automatically synced to the frontend!

## 💡 Tips

- Always set the cost price to track profit accurately
- Use SKU codes for better product organization
- Import products in bulk using Excel for faster setup
- Monitor profit margins regularly to optimize pricing

Need help? Check the console for errors or visit `/supabase-test` to verify your connection!










































