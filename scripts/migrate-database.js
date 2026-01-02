// Database Migration Script
// Automatically runs SQL migrations from supabase-migration.sql
// Run with: node scripts/migrate-database.js

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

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

// Read migration file
let migrationSQL = '';
try {
  migrationSQL = readFileSync(join(__dirname, '..', 'supabase-migration.sql'), 'utf-8');
} catch (error) {
  console.error('❌ Error reading migration file:', error.message);
  process.exit(1);
}

// Execute migration
async function runMigration() {
  console.log('🚀 Starting database migration...\n');
  
  // Split SQL into individual statements
  const statements = migrationSQL
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));
  
  console.log(`📝 Found ${statements.length} SQL statements to execute\n`);
  
  // Note: Supabase JS client doesn't support raw SQL execution
  // You'll need to use the REST API or run this in Supabase SQL Editor
  console.log('⚠️  Note: This script prepares the migration.');
  console.log('   For security, run the SQL directly in Supabase SQL Editor:\n');
  console.log('   1. Go to: https://app.supabase.com/project/ncqpahruildmxehrsnsg/sql');
  console.log('   2. Copy the contents of supabase-migration.sql');
  console.log('   3. Paste and run in SQL Editor\n');
  
  console.log('✅ Migration file is ready at: supabase-migration.sql');
}

runMigration().catch(console.error);






































