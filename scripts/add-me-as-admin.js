// Quick script to add yourself as admin
// Run with: node scripts/add-me-as-admin.js your-email@example.com

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get email from command line
const email = process.argv[2];

if (!email) {
  console.error('❌ Please provide your email address');
  console.log('\nUsage: node scripts/add-me-as-admin.js your-email@example.com');
  process.exit(1);
}

// Load credentials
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
  console.error('❌ Error reading .env file:', error.message);
  process.exit(1);
}

if (!supabaseServiceKey) {
  console.error('❌ Service role key not found in .env file');
  console.log('   Make sure VITE_SUPABASE_SERVICE_KEY is set');
  process.exit(1);
}

// Create admin client
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function addAdmin() {
  console.log(`\n🔧 Adding ${email} as admin...\n`);
  
  try {
    // Get user ID from email
    const { data: { users }, error: userError } = await supabase.auth.admin.listUsers();
    
    if (userError) {
      console.error('❌ Error fetching users:', userError.message);
      return;
    }
    
    const user = users.find(u => u.email === email);
    
    if (!user) {
      console.error(`❌ User with email ${email} not found`);
      console.log('\n💡 Make sure you have signed up/logged in at least once in the app');
      console.log('   Go to: http://localhost:8080/login');
      return;
    }
    
    console.log(`✅ Found user: ${user.email}`);
    console.log(`   User ID: ${user.id}\n`);
    
    // Add to admin_users table
    const { data, error } = await supabase
      .from('admin_users')
      .upsert({
        id: user.id,
        role: 'admin',
        permissions: { products: true, orders: true, users: true }
      }, {
        onConflict: 'id'
      })
      .select();
    
    if (error) {
      console.error('❌ Error adding admin:', error.message);
      console.error('   Details:', error);
      return;
    }
    
    console.log('✅ Successfully added as admin!');
    console.log('\n📋 Admin Details:');
    console.log(`   Email: ${email}`);
    console.log(`   Role: admin`);
    console.log(`   Permissions: products, orders, users`);
    console.log('\n🎉 You can now update products!');
    console.log('   Refresh your browser and try updating a product again.\n');
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
  }
}

addAdmin();






































