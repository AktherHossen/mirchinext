// Test script for create-payment-intent Edge Function
// This script tests if the payment system is working correctly

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read .env file
let supabaseUrl = '';
let supabaseAnonKey = '';

try {
  const envPath = join(__dirname, '..', '.env');
  const envContent = readFileSync(envPath, 'utf-8');
  const lines = envContent.split('\n');

  for (const line of lines) {
    if (line.startsWith('VITE_SUPABASE_URL=')) {
      supabaseUrl = line.split('=')[1].trim();
    }
    if (line.startsWith('VITE_SUPABASE_ANON_KEY=')) {
      supabaseAnonKey = line.split('=')[1].trim();
    }
  }
} catch (error) {
  console.error('❌ Could not read .env file:', error.message);
  process.exit(1);
}

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase configuration in .env file!');
  console.error('   Make sure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set');
  process.exit(1);
}

console.log('🧪 Testing Payment Intent Function...\n');
console.log('📋 Configuration:');
console.log('   Supabase URL:', supabaseUrl);
console.log('   Anon Key:', supabaseAnonKey.substring(0, 20) + '...\n');

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Test the Edge Function
async function testPaymentIntent() {
  try {
    console.log('📤 Calling create-payment-intent function...');
    console.log('   Test payload: { amount: 10.99, currency: "eur" }\n');

    const { data, error } = await supabase.functions.invoke('create-payment-intent', {
      body: {
        amount: 10.99,
        currency: 'eur'
      }
    });

    if (error) {
      console.error('❌ Function call failed!');
      console.error('   Error:', error.message);
      console.error('   Full error:', JSON.stringify(error, null, 2));
      
      if (error.message.includes('Function not found') || error.message.includes('404')) {
        console.error('\n💡 The function might not be deployed yet.');
        console.error('   Please deploy it first:');
        console.error('   1. Go to Supabase Dashboard → Edge Functions');
        console.error('   2. Create function: create-payment-intent');
        console.error('   3. Copy code from: supabase/functions/create-payment-intent/index.ts');
        console.error('   4. Deploy the function');
      } else if (error.message.includes('secret') || error.message.includes('STRIPE_SECRET_KEY')) {
        console.error('\n💡 Stripe secret key might not be set.');
        console.error('   Please add it:');
        console.error('   1. Go to Supabase Dashboard → Settings → Edge Functions → Secrets');
        console.error('   2. Add secret: STRIPE_SECRET_KEY');
        console.error('   3. Value: sk_test_51Sgus6AZXcNy9MQLAo65wl6WLzspY2KivBaKIzB2Hk5eNZ9KZZDYli4EOOCNaF2mJrAAcK7Dd2VkEIxrlBtB8pmj00FgzhMxUp');
      }
      return false;
    }

    if (!data) {
      console.error('❌ No data returned from function');
      return false;
    }

    console.log('📥 Raw response:', JSON.stringify(data, null, 2));
    console.log('');

    // Check if we got the expected response
    if (data.clientSecret && data.paymentIntentId) {
      console.log('✅ Payment Intent created successfully!\n');
      console.log('📦 Response:');
      console.log('   Payment Intent ID:', data.paymentIntentId);
      console.log('   Client Secret:', data.clientSecret.substring(0, 30) + '...');
      console.log('\n✅ Payment system is working correctly!');
      return true;
    } else if (data.error) {
      console.error('❌ Function returned an error:');
      console.error('   Error:', data.error);
      
      if (data.error.includes('secret') || data.error.includes('STRIPE_SECRET_KEY')) {
        console.error('\n💡 Stripe secret key is not configured.');
        console.error('   Please add it in Supabase Dashboard:');
        console.error('   Settings → Edge Functions → Secrets → Add: STRIPE_SECRET_KEY');
      }
      return false;
    } else {
      console.error('❌ Unexpected response format!');
      console.error('   The function exists but is not returning the expected format.');
      console.error('   Expected: { clientSecret: string, paymentIntentId: string }');
      console.error('   Received:', JSON.stringify(data, null, 2));
      console.error('\n💡 The function code might not be correct.');
      console.error('   Please verify:');
      console.error('   1. The function code matches: supabase/functions/create-payment-intent/index.ts');
      console.error('   2. The function is deployed with the correct code');
      console.error('   3. Stripe secret key is set in Supabase secrets');
      return false;
    }
  } catch (error) {
    console.error('❌ Test failed with exception:');
    console.error('   Error:', error.message);
    console.error('\n💡 Make sure:');
    console.error('   1. Supabase URL and Anon Key are correct');
    console.error('   2. Edge Function is deployed');
    console.error('   3. You have network connectivity');
    return false;
  }
}

// Run the test
testPaymentIntent().then(success => {
  console.log('\n' + '='.repeat(50));
  if (success) {
    console.log('✅ All tests passed! Payment system is ready.');
  } else {
    console.log('❌ Tests failed. Please check the errors above.');
  }
  console.log('='.repeat(50));
  process.exit(success ? 0 : 1);
});

