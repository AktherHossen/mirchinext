// Reset password for a user
// Run with: node scripts/reset-password.js email@example.com newpassword

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get email and new password from command line
const email = process.argv[2];
const newPassword = process.argv[3];

if (!email || !newPassword) {
  console.error('❌ Please provide email and new password');
  console.log('\nUsage: node scripts/reset-password.js email@example.com newpassword');
  process.exit(1);
}

if (newPassword.length < 6) {
  console.error('❌ Password must be at least 6 characters');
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
  process.exit(1);
}

// Create admin client
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function resetPassword() {
  console.log(`\n🔧 Resetting password for ${email}...\n`);
  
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
      return;
    }
    
    console.log(`✅ Found user: ${user.email}`);
    console.log(`   User ID: ${user.id}\n`);
    
    // Update password using admin API
    const { data, error } = await supabase.auth.admin.updateUserById(
      user.id,
      { password: newPassword }
    );
    
    if (error) {
      console.error('❌ Error resetting password:', error.message);
      return;
    }
    
    console.log('✅ Password reset successfully!');
    console.log('\n📋 Login Details:');
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${newPassword}`);
    console.log('\n🎉 You can now login with these credentials!\n');
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
  }
}

resetPassword();






































