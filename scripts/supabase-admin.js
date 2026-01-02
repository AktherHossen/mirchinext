// Supabase Admin Automation Script
// This script helps automate common Supabase operations
// Run with: node scripts/supabase-admin.js [command]

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load credentials from .env
let supabaseUrl = '';
let supabaseServiceKey = '';

try {
  const envContent = readFileSync(join(__dirname, '..', '.env'), 'utf-8');
  const lines = envContent.split('\n');
  
  lines.forEach(line => {
    if (line.startsWith('VITE_SUPABASE_URL=')) {
      supabaseUrl = line.split('=')[1].trim();
    }
    if (line.startsWith('VITE_SUPABASE_SERVICE_KEY=')) {
      supabaseServiceKey = line.split('=')[1].trim();
    }
  });
} catch (error) {
  console.error('Error reading .env file:', error.message);
  process.exit(1);
}

// Create Supabase client with service role (bypasses RLS)
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Commands
const commands = {
  // Add user as admin
  async addAdmin(email) {
    console.log(`\n🔧 Adding ${email} as admin...`);
    
    // Get user ID from email
    const { data: users, error: userError } = await supabase.auth.admin.listUsers();
    if (userError) {
      console.error('❌ Error fetching users:', userError.message);
      return;
    }
    
    const user = users.users.find(u => u.email === email);
    if (!user) {
      console.error(`❌ User with email ${email} not found`);
      return;
    }
    
    // Add to admin_users table
    const { data, error } = await supabase
      .from('admin_users')
      .upsert({
        id: user.id,
        role: 'admin',
        permissions: { products: true, orders: true, users: true }
      }, {
        onConflict: 'id'
      });
    
    if (error) {
      console.error('❌ Error adding admin:', error.message);
      return;
    }
    
    console.log(`✅ Successfully added ${email} as admin!`);
    console.log(`   User ID: ${user.id}`);
  },

  // List all admins
  async listAdmins() {
    console.log('\n📋 Listing all admins...');
    
    const { data, error } = await supabase
      .from('admin_users')
      .select('*');
    
    if (error) {
      console.error('❌ Error fetching admins:', error.message);
      return;
    }
    
    if (!data || data.length === 0) {
      console.log('   No admins found');
      return;
    }
    
    console.log(`\n   Found ${data.length} admin(s):\n`);
    data.forEach(admin => {
      console.log(`   - ID: ${admin.id}`);
      console.log(`     Role: ${admin.role}`);
      console.log(`     Permissions: ${JSON.stringify(admin.permissions)}`);
      console.log(`     Created: ${admin.created_at}\n`);
    });
  },

  // Remove admin
  async removeAdmin(email) {
    console.log(`\n🗑️  Removing admin access for ${email}...`);
    
    const { data: users, error: userError } = await supabase.auth.admin.listUsers();
    if (userError) {
      console.error('❌ Error fetching users:', userError.message);
      return;
    }
    
    const user = users.users.find(u => u.email === email);
    if (!user) {
      console.error(`❌ User with email ${email} not found`);
      return;
    }
    
    const { error } = await supabase
      .from('admin_users')
      .delete()
      .eq('id', user.id);
    
    if (error) {
      console.error('❌ Error removing admin:', error.message);
      return;
    }
    
    console.log(`✅ Successfully removed admin access for ${email}`);
  },

  // Get product stats
  async productStats() {
    console.log('\n📊 Product Statistics...');
    
    const { data, error } = await supabase
      .from('products')
      .select('id, status, in_stock');
    
    if (error) {
      console.error('❌ Error fetching products:', error.message);
      return;
    }
    
    const total = data.length;
    const active = data.filter(p => p.status === 'active').length;
    const inStock = data.filter(p => p.in_stock).length;
    
    console.log(`\n   Total Products: ${total}`);
    console.log(`   Active: ${active}`);
    console.log(`   In Stock: ${inStock}`);
    console.log(`   Out of Stock: ${total - inStock}`);
  },

  // Update product status
  async updateProductStatus(productId, status) {
    console.log(`\n🔄 Updating product ${productId} status to ${status}...`);
    
    const { error } = await supabase
      .from('products')
      .update({ status })
      .eq('id', productId);
    
    if (error) {
      console.error('❌ Error updating product:', error.message);
      return;
    }
    
    console.log(`✅ Product status updated successfully`);
  },

  // Help
  help() {
    console.log(`
🔧 Supabase Admin Automation Tool

Usage: node scripts/supabase-admin.js [command] [args...]

Commands:
  add-admin <email>          Add a user as admin
  remove-admin <email>       Remove admin access from a user
  list-admins                List all admin users
  product-stats              Show product statistics
  update-product <id> <status>  Update product status (active/inactive/draft)
  help                       Show this help message

Examples:
  node scripts/supabase-admin.js add-admin user@example.com
  node scripts/supabase-admin.js list-admins
  node scripts/supabase-admin.js product-stats
    `);
  }
};

// Main execution
const [,, command, ...args] = process.argv;

if (!command || command === 'help') {
  commands.help();
} else if (commands[command.replace('-', '')]) {
  const cmdName = command.replace(/-/g, '');
  commands[cmdName](...args).catch(console.error);
} else {
  console.error(`❌ Unknown command: ${command}`);
  commands.help();
  process.exit(1);
}






































