// Supabase Admin Helper Functions
// These functions use the service role key for admin operations
// ⚠️ NEVER use these in frontend code - only in server-side or admin scripts

import { createClient } from '@supabase/supabase-js';

// Get service role key from environment (only available server-side)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseServiceKey = import.meta.env.VITE_SUPABASE_SERVICE_KEY || '';

// Create admin client (bypasses RLS)
export const supabaseAdmin = supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  : null;

/**
 * Add a user as admin
 */
export async function addAdminUser(email: string) {
  if (!supabaseAdmin) {
    throw new Error('Service role key not configured');
  }

  // Get user by email
  const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers();
  if (listError) throw listError;

  const user = users.find(u => u.email === email);
  if (!user) {
    throw new Error(`User with email ${email} not found`);
  }

  // Add to admin_users table
  const { data, error } = await supabaseAdmin
    .from('admin_users')
    .upsert({
      id: user.id,
      role: 'admin',
      permissions: { products: true, orders: true, users: true }
    }, {
      onConflict: 'id'
    });

  if (error) throw error;
  return data;
}

/**
 * Remove admin access from a user
 */
export async function removeAdminUser(email: string) {
  if (!supabaseAdmin) {
    throw new Error('Service role key not configured');
  }

  // Get user by email
  const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers();
  if (listError) throw listError;

  const user = users.find(u => u.email === email);
  if (!user) {
    throw new Error(`User with email ${email} not found`);
  }

  // Remove from admin_users table
  const { error } = await supabaseAdmin
    .from('admin_users')
    .delete()
    .eq('id', user.id);

  if (error) throw error;
  return { success: true };
}

/**
 * List all admin users
 */
export async function listAdminUsers() {
  if (!supabaseAdmin) {
    throw new Error('Service role key not configured');
  }

  const { data, error } = await supabaseAdmin
    .from('admin_users')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Update product status
 */
export async function updateProductStatus(productId: string, status: 'active' | 'inactive' | 'draft') {
  if (!supabaseAdmin) {
    throw new Error('Service role key not configured');
  }

  const { data, error } = await supabaseAdmin
    .from('products')
    .update({ status })
    .eq('id', productId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Bulk update products
 */
export async function bulkUpdateProducts(updates: Array<{ id: string; [key: string]: any }>) {
  if (!supabaseAdmin) {
    throw new Error('Service role key not configured');
  }

  const results = [];
  for (const update of updates) {
    const { id, ...data } = update;
    const { data: result, error } = await supabaseAdmin
      .from('products')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      results.push({ id, error: error.message });
    } else {
      results.push({ id, success: true, data: result });
    }
  }

  return results;
}

/**
 * Get product statistics
 */
export async function getProductStats() {
  if (!supabaseAdmin) {
    throw new Error('Service role key not configured');
  }

  const { data, error } = await supabaseAdmin
    .from('products')
    .select('id, status, in_stock, category');

  if (error) throw error;

  const stats = {
    total: data.length,
    active: data.filter(p => p.status === 'active').length,
    inactive: data.filter(p => p.status === 'inactive').length,
    draft: data.filter(p => p.status === 'draft').length,
    inStock: data.filter(p => p.in_stock).length,
    outOfStock: data.filter(p => !p.in_stock).length,
    byCategory: {} as Record<string, number>
  };

  data.forEach(product => {
    const cat = product.category || 'Uncategorized';
    stats.byCategory[cat] = (stats.byCategory[cat] || 0) + 1;
  });

  return stats;
}

/**
 * Clean up orphaned data
 */
export async function cleanupOrphanedData() {
  if (!supabaseAdmin) {
    throw new Error('Service role key not configured');
  }

  const results = {
    cartItems: 0,
    wishlistItems: 0,
    orderItems: 0
  };

  // Clean up cart items for deleted products
  const { data: products } = await supabaseAdmin.from('products').select('id');
  const productIds = new Set(products?.map(p => p.id) || []);

  const { data: cartItems } = await supabaseAdmin.from('cart_items').select('product_id');
  const orphanedCartItems = cartItems?.filter(item => !productIds.has(item.product_id)) || [];
  
  if (orphanedCartItems.length > 0) {
    const { error } = await supabaseAdmin
      .from('cart_items')
      .delete()
      .in('product_id', orphanedCartItems.map(item => item.product_id));
    if (!error) results.cartItems = orphanedCartItems.length;
  }

  // Clean up wishlist items for deleted products
  const { data: wishlistItems } = await supabaseAdmin.from('wishlist').select('product_id');
  const orphanedWishlistItems = wishlistItems?.filter(item => !productIds.has(item.product_id)) || [];
  
  if (orphanedWishlistItems.length > 0) {
    const { error } = await supabaseAdmin
      .from('wishlist')
      .delete()
      .in('product_id', orphanedWishlistItems.map(item => item.product_id));
    if (!error) results.wishlistItems = orphanedWishlistItems.length;
  }

  return results;
}






































