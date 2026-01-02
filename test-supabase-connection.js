// Quick Supabase connection test script
// Run with: node test-supabase-connection.js

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read .env file
let supabaseUrl = '';
let supabaseAnonKey = '';

try {
  const envContent = readFileSync(join(__dirname, '.env'), 'utf-8');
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
  console.error('Error reading .env file:', error.message);
  process.exit(1);
}

console.log('🔍 Testing Supabase Connection...\n');
console.log('URL:', supabaseUrl);
console.log('Anon Key:', supabaseAnonKey.substring(0, 20) + '...\n');

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing environment variables!');
  process.exit(1);
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Test connection
async function testConnection() {
  try {
    console.log('Testing API connection...');
    
    // Try a simple query (table won't exist, but we'll get a response)
    const { data, error } = await supabase
      .from('_test_connection_')
      .select('*')
      .limit(0);
    
    if (error) {
      // If we get a "relation does not exist" error, that means we connected!
      if (error.message.includes('relation') || error.message.includes('does not exist')) {
        console.log('✅ Successfully connected to Supabase!');
        console.log('   (The test table doesn\'t exist, but that\'s expected)');
        console.log('   Connection is working correctly!\n');
        return true;
      } else {
        console.error('❌ Connection failed:', error.message);
        return false;
      }
    }
    
    console.log('✅ Successfully connected to Supabase!');
    return true;
  } catch (error) {
    console.error('❌ Connection test failed:', error.message);
    return false;
  }
}

testConnection().then(success => {
  process.exit(success ? 0 : 1);
});










































