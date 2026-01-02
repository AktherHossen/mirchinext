// Script to run subcategory image migration and ensure storage bucket exists
// Run with: node scripts/run-subcategory-image-migration.js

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
  console.error('❌ Error reading .env file:', error.message);
  console.error('   Make sure you have VITE_SUPABASE_URL and VITE_SUPABASE_SERVICE_KEY in your .env file');
  process.exit(1);
}

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env file');
  console.error('   Required: VITE_SUPABASE_URL and VITE_SUPABASE_SERVICE_KEY');
  process.exit(1);
}

// Create Supabase client with service role (bypasses RLS)
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkColumnExists() {
  console.log('\n🔍 Checking if image column exists in subcategories table...');
  
  try {
    // Try to query the image column
    const { data, error } = await supabase
      .from('subcategories')
      .select('image')
      .limit(1);
    
    if (error) {
      // If error code is about column not existing, return false
      if (error.code === '42703' || error.message.includes('column') && error.message.includes('does not exist')) {
        return false;
      }
      // Other errors might mean the column exists but there's a different issue
      throw error;
    }
    
    // If query succeeds, column exists
    return true;
  } catch (error) {
    // If we get here, column likely doesn't exist
    if (error.code === '42703' || (error.message && error.message.includes('column') && error.message.includes('does not exist'))) {
      return false;
    }
    throw error;
  }
}

async function runMigration() {
  console.log('\n📝 Running database migration...');
  
  // Check if column already exists
  const columnExists = await checkColumnExists();
  
  if (columnExists) {
    console.log('✅ Image column already exists in subcategories table');
    return true;
  }
  
  console.log('⚠️  Column does not exist. Attempting to run migration via REST API...');
  
  // Try to execute SQL via Supabase REST API
  // Note: This requires the Management API or a custom RPC function
  // For now, we'll try using the REST API directly
  try {
    // Extract project ID from URL
    const projectId = supabaseUrl.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1];
    if (!projectId) {
      throw new Error('Could not extract project ID from Supabase URL');
    }
    
    // Use Supabase REST API to execute SQL
    // Note: This endpoint might not be available for all operations
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`
      },
      body: JSON.stringify({
        sql: 'ALTER TABLE subcategories ADD COLUMN IF NOT EXISTS image TEXT;'
      })
    });
    
    // If that doesn't work, try alternative approach
    if (!response.ok) {
      throw new Error('REST API execution not available');
    }
    
    console.log('✅ Migration executed successfully via REST API');
    return true;
  } catch (error) {
    // Fallback to manual instructions
    console.log('⚠️  Automated migration not available. Please run manually.');
    
    // Read migration SQL
    let migrationSQL = '';
    try {
      migrationSQL = readFileSync(join(__dirname, '..', 'add-subcategory-image-migration.sql'), 'utf-8');
    } catch (readError) {
      console.error('❌ Error reading migration file:', readError.message);
      return false;
    }
    
    // Extract project reference from URL for better instructions
    const urlMatch = supabaseUrl.match(/https:\/\/([^.]+)\.supabase\.co/);
    const projectRef = urlMatch ? urlMatch[1] : 'YOUR_PROJECT_ID';
    
    console.log('\n📋 Please run this SQL in Supabase SQL Editor:');
    console.log(`   1. Go to: https://app.supabase.com/project/${projectRef}/sql`);
    console.log('   2. Click "New Query"');
    console.log('   3. Copy and paste the following SQL:\n');
    console.log('─'.repeat(60));
    console.log(migrationSQL.trim());
    console.log('─'.repeat(60));
    console.log('\n   4. Click "Run" (or press Ctrl+Enter) to execute');
    console.log('   5. You should see "Success. No rows returned"');
    
    return false;
  }
}

async function checkStorageBucket() {
  console.log('\n🔍 Checking storage bucket...');
  
  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();
    
    if (error) {
      console.error('❌ Error checking buckets:', error.message);
      return false;
    }
    
    const productImagesBucket = buckets.find(b => b.name === 'product-images');
    
    if (productImagesBucket) {
      console.log('✅ Storage bucket "product-images" exists');
      console.log(`   Public: ${productImagesBucket.public ? 'Yes' : 'No'}`);
      
      if (!productImagesBucket.public) {
        console.log('⚠️  Warning: Bucket is not public. Making it public...');
        const { error: updateError } = await supabase.storage.updateBucket('product-images', {
          public: true
        });
        
        if (updateError) {
          console.error('❌ Error making bucket public:', updateError.message);
          console.log('   Please make it public manually in Supabase Dashboard');
          return false;
        }
        
        console.log('✅ Bucket is now public');
      }
      
      return true;
    } else {
      console.log('⚠️  Storage bucket "product-images" does not exist');
      console.log('   Creating bucket...');
      
      const { data, error: createError } = await supabase.storage.createBucket('product-images', {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
      });
      
      if (createError) {
        console.error('❌ Error creating bucket:', createError.message);
        console.log('\n📋 Please create the bucket manually:');
        console.log('   1. Go to: https://app.supabase.com/project/YOUR_PROJECT_ID/storage/buckets');
        console.log('   2. Click "New bucket"');
        console.log('   3. Name: product-images');
        console.log('   4. Make it Public');
        console.log('   5. Click "Create bucket"');
        return false;
      }
      
      console.log('✅ Storage bucket "product-images" created successfully');
      return true;
    }
  } catch (error) {
    console.error('❌ Error checking storage:', error.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Starting Subcategory Image Migration Setup\n');
  console.log('='.repeat(60));
  
  // Run migration check
  const migrationSuccess = await runMigration();
  
  // Check storage bucket
  const bucketSuccess = await checkStorageBucket();
  
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 Summary:');
  console.log(`   Migration: ${migrationSuccess ? '✅ Complete' : '⚠️  Needs manual execution'}`);
  console.log(`   Storage Bucket: ${bucketSuccess ? '✅ Ready' : '⚠️  Needs setup'}`);
  
  if (!migrationSuccess || !bucketSuccess) {
    console.log('\n⚠️  Some steps need manual completion.');
    console.log('   Please follow the instructions above to complete the setup.');
    process.exit(1);
  } else {
    console.log('\n✅ All setup complete! Subcategory images are ready to use.');
    process.exit(0);
  }
}

main().catch(error => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});

