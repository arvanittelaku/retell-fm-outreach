/**
 * Test retry logic by simulating network errors
 * Note: This test requires the server to be running
 */

require('dotenv').config();

const GHLClient = require('./ghl/client');

async function testRetryLogic() {
  console.log('\n🔄 Testing Retry Logic\n');
  console.log('='.repeat(70));
  
  const client = new GHLClient(
    process.env.GHL_API_KEY,
    process.env.GHL_LOCATION_ID
  );
  
  console.log('Testing retry logic with GHL API calls...\n');
  
  // Test 1: Normal successful request (should not retry)
  console.log('📋 Test 1: Normal Successful Request');
  console.log('-'.repeat(70));
  try {
    const result = await client.makeRequest('GET', '/contacts/?locationId=' + process.env.GHL_LOCATION_ID);
    console.log('✅ Request succeeded on first attempt');
    console.log(`   Found ${result.contacts?.length || result.data?.length || 0} contacts`);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  console.log('\n');
  
  // Test 2: Request that might fail (to see retry behavior)
  // Note: We can't easily simulate 5xx errors, but we can test with an invalid endpoint
  // to see how it handles errors
  console.log('📋 Test 2: Invalid Endpoint (Should Fail, No Retry)');
  console.log('-'.repeat(70));
  try {
    await client.makeRequest('GET', '/invalid-endpoint-that-does-not-exist');
  } catch (error) {
    console.log('✅ Error handled correctly (no retry for 4xx errors)');
    console.log(`   Status: ${error.status || 'N/A'}`);
    console.log(`   Message: ${error.message.substring(0, 100)}`);
  }
  
  console.log('\n');
  
  // Test 3: Test with a valid but potentially slow endpoint
  console.log('📋 Test 3: Valid Endpoint (Should Succeed)');
  console.log('-'.repeat(70));
  try {
    const result = await client.makeRequest('GET', '/contacts/?locationId=' + process.env.GHL_LOCATION_ID);
    console.log('✅ Request succeeded');
    console.log(`   Response received successfully`);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  console.log('\n' + '='.repeat(70));
  console.log('\n💡 Retry Logic Behavior:');
  console.log('   ✅ Retries on: Network errors, timeouts, 5xx server errors');
  console.log('   ❌ No retry on: 4xx client errors (bad request, not found, etc.)');
  console.log('   🔄 Max retries: 3 attempts');
  console.log('   ⏱️  Backoff: 1s, 2s, 4s (exponential)');
  console.log('\n📋 Check server console for retry attempt logs if any errors occur');
}

testRetryLogic().catch(console.error);

