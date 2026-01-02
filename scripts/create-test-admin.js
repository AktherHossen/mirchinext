// Script to create a test admin user with credentials
// Run with: node scripts/create-test-admin.js
// Or with custom credentials: node scripts/create-test-admin.js admin@test.com TestPassword123!

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Default test credentials (can be overridden via command line)
const DEFAULT_EMAIL = 'admin@test.com';
const DEFAULT_PASSWORD = 'Admin123!';

// Get credentials from command line or use defaults
const email = process.argv[2] || DEFAULT_EMAIL;
const password = process.argv[3] || DEFAULT_PASSWORD;

// Load Supabase credentials from .env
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
  console.log('\n💡 Make sure you have a .env file with:');
  console.log('   VITE_SUPABASE_URL=your-supabase-url');
  console.log('   VITE_SUPABASE_SERVICE_KEY=your-service-role-key');
  process.exit(1);
}

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env file');
  console.log('   Required: VITE_SUPABASE_URL and VITE_SUPABASE_SERVICE_KEY');
  process.exit(1);
}

// Create Supabase admin client
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createTestAdmin() {
  console.log('\n🔧 Creating test admin user...\n');
  console.log(`   Email: ${email}`);
  console.log(`   Password: ${password}\n`);
  
  try {
    // Check if user already exists
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) {
      console.error('❌ Error fetching users:', listError.message);
      return;
    }
    
    const existingUser = users.find(u => u.email === email);
    
    if (existingUser) {
      console.log('⚠️  User already exists. Updating password and admin status...');
      
      // Update password
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        existingUser.id,
        { password: password }
      );
      
      if (updateError) {
        console.error('❌ Error updating password:', updateError.message);
        return;
      }
      
      // Add to admin_users table
      const { error: adminError } = await supabase
        .from('admin_users')
        .upsert({
          id: existingUser.id,
          role: 'admin',
          permissions: { products: true, orders: true, users: true }
        }, {
          onConflict: 'id'
        });
      
      if (adminError) {
        console.error('❌ Error adding admin access:', adminError.message);
        return;
      }
      
      console.log('✅ Test admin user updated successfully!\n');
      console.log('📋 Test Admin Credentials:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`   Email:    ${email}`);
      console.log(`   Password: ${password}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
      console.log('🎉 You can now login at: http://localhost:8080/admin/login\n');
      
    } else {
      // Create new user
      console.log('📝 Creating new user account...');
      
      const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
        email: email,
        password: password,
        email_confirm: true, // Auto-confirm email
        user_metadata: {
          full_name: 'Test Admin',
          role: 'admin'
        }
      });
      
      if (createError) {
        console.error('❌ Error creating user:', createError.message);
        return;
      }
      
      console.log('✅ User created successfully!');
      console.log(`   User ID: ${newUser.user.id}\n`);
      
      // Add to admin_users table
      console.log('🔐 Adding admin privileges...');
      
      const { error: adminError } = await supabase
        .from('admin_users')
        .upsert({
          id: newUser.user.id,
          role: 'admin',
          permissions: { products: true, orders: true, users: true }
        }, {
          onConflict: 'id'
        });
      
      if (adminError) {
        console.error('❌ Error adding admin access:', adminError.message);
        console.log('   User was created but admin access failed.');
        console.log('   You may need to add manually to admin_users table.');
        return;
      }
      
      console.log('✅ Admin privileges granted!\n');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📋 TEST ADMIN CREDENTIALS');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`   Email:    ${email}`);
      console.log(`   Password: ${password}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
      console.log('🎉 Test admin user created successfully!');
      console.log('   Login at: http://localhost:8080/admin/login\n');
    }
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    console.error('   Stack:', error.stack);
  }
}

createTestAdmin();


