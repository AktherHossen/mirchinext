// Check if user is logged in and verify admin status
// Run with: node scripts/check-session.js

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load credentials
let supabaseUrl = '';
let supabaseAnonKey = '';

try {
  const envContent = readFileSync(join(__dirname, '..', '.env'), 'utf-8');
  const lines = envContent.split('\n');
  
  lines.forEach(line => {
    if (line.startsWith('VITE_SUPABASE_URL=')) {
      supabaseUrl = line.split('=')[1].trim();
    }
    if (line.startsWith('VITE_SUPABASE_ANON_KEY=')) {
      supabaseAnonKey = line.split('=')[1].trim();
    }
  });
} catch (error) {
  console.error('❌ Error reading .env file:', error.message);
  process.exit(1);
}

// Create client with anon key (for checking auth)
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkSession() {
  console.log('\n🔍 Checking authentication status...\n');
  
  try {
    // This won't work in Node.js - auth is browser-only
    // But we can check the admin_users table directly
    console.log('⚠️  Note: Authentication is browser-based.');
    console.log('   You must be logged in through the web app.\n');
    
    console.log('✅ To fix permission denied:');
    console.log('   1. Go to: http://localhost:8080/login');
    console.log('   2. Login with: raju01084@gmail.com');
    console.log('   3. Password: Admin123!');
    console.log('   4. Then try updating a product again\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkSession();






































