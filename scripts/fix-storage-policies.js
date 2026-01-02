// Script to fix storage bucket RLS policies
// Run with: node scripts/fix-storage-policies.js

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
  process.exit(1);
}

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env file');
  process.exit(1);
}

// Create Supabase client with service role (bypasses RLS)
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function fixStoragePolicies() {
  console.log('\n🔧 Fixing Storage Bucket RLS Policies...\n');
  
  // Read the SQL file
  let sqlContent = '';
  try {
    sqlContent = readFileSync(join(__dirname, '..', 'fix-storage-policies.sql'), 'utf-8');
  } catch (error) {
    console.error('❌ Error reading SQL file:', error.message);
    return false;
  }
  
  // Note: Supabase JS client doesn't support raw SQL execution
  // We need to use the REST API or run it manually
  console.log('⚠️  Storage policies need to be set via SQL Editor');
  console.log('\n📋 Please run this SQL in Supabase SQL Editor:');
  console.log('   1. Go to: https://app.supabase.com/project/ncqpahruildmxehrsnsg/sql');
  console.log('   2. Click "New Query"');
  console.log('   3. Copy and paste the following SQL:\n');
  console.log('─'.repeat(70));
  console.log(sqlContent);
  console.log('─'.repeat(70));
  console.log('\n   4. Click "Run" to execute');
  console.log('   5. Also verify the bucket is public:');
  console.log('      - Go to: https://app.supabase.com/project/ncqpahruildmxehrsnsg/storage/buckets');
  console.log('      - Click on "product-images" bucket');
  console.log('      - Go to "Settings" tab');
  console.log('      - Make sure "Public bucket" is enabled');
  console.log('      - Click "Save"');
  
  return false;
}

async function checkBucketStatus() {
  console.log('\n🔍 Checking storage bucket status...\n');
  
  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();
    
    if (error) {
      console.error('❌ Error checking buckets:', error.message);
      return false;
    }
    
    const productImagesBucket = buckets.find(b => b.name === 'product-images');
    
    if (!productImagesBucket) {
      console.log('⚠️  Storage bucket "product-images" does not exist');
      return false;
    }
    
    console.log('✅ Storage bucket "product-images" exists');
    console.log(`   Public: ${productImagesBucket.public ? 'Yes ✅' : 'No ⚠️'}`);
    console.log(`   Created: ${productImagesBucket.created_at}`);
    
    if (!productImagesBucket.public) {
      console.log('\n⚠️  Bucket is not public. Making it public...');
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
  } catch (error) {
    console.error('❌ Error checking storage:', error.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Storage Policy Fix Script\n');
  console.log('='.repeat(70));
  
  const bucketOk = await checkBucketStatus();
  const policiesOk = await fixStoragePolicies();
  
  console.log('\n' + '='.repeat(70));
  console.log('\n📊 Summary:');
  console.log(`   Bucket Status: ${bucketOk ? '✅ Ready' : '⚠️  Needs attention'}`);
  console.log(`   RLS Policies: ${policiesOk ? '✅ Set' : '⚠️  Need manual setup'}`);
  
  if (!policiesOk) {
    console.log('\n⚠️  Please follow the instructions above to fix RLS policies.');
    console.log('   After running the SQL, try uploading an image again.');
  } else {
    console.log('\n✅ All storage policies are configured correctly!');
  }
}

main().catch(error => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});

