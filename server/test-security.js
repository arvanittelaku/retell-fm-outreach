/**
 * Test security features with the configured API key
 */

require('dotenv').config();

const BASE_URL = process.env.SERVER_URL || 'http://localhost:3000';
const API_KEY = process.env.RETELL_API_KEY;

async function testSecurity() {
  console.log('\n🔒 Testing Security Features\n');
  console.log('='.repeat(70));
  
  if (!API_KEY) {
    console.error('❌ RETELL_API_KEY not set in .env file');
    return;
  }
  
  console.log('✅ API Key loaded from .env');
  console.log(`   Key length: ${API_KEY.length} characters`);
  console.log(`   Key preview: ${API_KEY.substring(0, 8)}...${API_KEY.substring(API_KEY.length - 8)}\n`);
  
  // Test 1: Request without API key (should fail)
  console.log('📋 Test 1: Request WITHOUT API Key (Should Fail)');
  console.log('-'.repeat(70));
  try {
    const response = await fetch(`${BASE_URL}/api/tools/check-calendar-availability`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: '2025-12-24',
        time: '14:00',
        timezone: 'America/New_York'
      })
    });
    
    const result = await response.json();
    if (response.status === 401 || response.status === 403) {
      console.log('✅ Security working! Request rejected without API key');
      console.log(`   Status: ${response.status}`);
      console.log(`   Message: ${result.message || result.error}`);
    } else {
      console.log('⚠️  Request succeeded without API key (security may not be enforced)');
      console.log(`   Status: ${response.status}`);
    }
  } catch (error) {
    console.log('✅ Request failed (expected):', error.message);
  }
  
  console.log('\n');
  
  // Test 2: Request with API key (should succeed)
  console.log('📋 Test 2: Request WITH API Key (Should Succeed)');
  console.log('-'.repeat(70));
  try {
    const response = await fetch(`${BASE_URL}/api/tools/check-calendar-availability`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY
      },
      body: JSON.stringify({
        date: '2025-12-24',
        time: '14:00',
        timezone: 'America/New_York'
      })
    });
    
    const result = await response.json();
    if (response.status === 200) {
      console.log('✅ Request succeeded with API key!');
      console.log(`   Status: ${response.status}`);
      console.log(`   Response:`, JSON.stringify(result, null, 2));
    } else {
      console.log('❌ Request failed even with API key');
      console.log(`   Status: ${response.status}`);
      console.log(`   Response:`, JSON.stringify(result, null, 2));
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  console.log('\n');
  
  // Test 3: Request with wrong API key (should fail)
  console.log('📋 Test 3: Request WITH WRONG API Key (Should Fail)');
  console.log('-'.repeat(70));
  try {
    const response = await fetch(`${BASE_URL}/api/tools/check-calendar-availability`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': 'wrong-key-12345'
      },
      body: JSON.stringify({
        date: '2025-12-24',
        time: '14:00',
        timezone: 'America/New_York'
      })
    });
    
    const result = await response.json();
    if (response.status === 403) {
      console.log('✅ Security working! Wrong API key rejected');
      console.log(`   Status: ${response.status}`);
      console.log(`   Message: ${result.message || result.error}`);
    } else {
      console.log('⚠️  Request succeeded with wrong key (security issue!)');
      console.log(`   Status: ${response.status}`);
    }
  } catch (error) {
    console.log('✅ Request failed (expected):', error.message);
  }
  
  console.log('\n' + '='.repeat(70));
  console.log('\n✅ Security Tests Complete!');
  console.log('\n📋 Next Steps:');
  console.log('1. Configure Retell.ai to use this API key in tool calls');
  console.log('2. Test with a real call to verify everything works');
  console.log('3. (Optional) Set RETELL_WEBHOOK_SECRET for webhook verification');
}

testSecurity().catch(console.error);

