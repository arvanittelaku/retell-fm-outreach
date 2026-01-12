require('dotenv').config();

// Use built-in fetch (Node.js 18+) or require node-fetch if needed
let fetch;
try {
  fetch = globalThis.fetch || require('node-fetch');
} catch (e) {
  console.error('❌ fetch is not available. Please use Node.js 18+ or install node-fetch');
  process.exit(1);
}

const API_BASE = process.env.TEST_URL || 'http://localhost:3000';
const API_KEY = process.env.RETELL_API_KEY || process.env.API_KEY;

async function testPostAvailability() {
  console.log('🧪 Testing POST availability check...\n');
  console.log('='.repeat(80));
  
  const testData = {
    date: '2025-12-30',
    time: '11:00',
    timezone: 'Europe/London'
  };
  
  console.log('📋 Test Data:');
  console.log(JSON.stringify(testData, null, 2));
  console.log('\n');
  
  try {
    console.log(`📡 Calling: POST ${API_BASE}/api/tools/check-calendar-availability`);
    console.log('⏳ Waiting for response...\n');
    
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (API_KEY) {
      headers['X-API-Key'] = API_KEY;
    } else {
      console.warn('⚠️  WARNING: No API key found. Request may fail with 401.');
    }
    
    const response = await fetch(`${API_BASE}/api/tools/check-calendar-availability`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(testData)
    });
    
    const result = await response.json();
    
    console.log('✅ Response Status:', response.status);
    console.log('📋 Response Body:');
    console.log(JSON.stringify(result, null, 2));
    console.log('\n');
    
    if (result.available === null) {
      console.log('⚠️  Result: available is null (unable to verify)');
      console.log('   This means POST also failed - GHL likely doesn\'t support querying appointments');
    } else if (result.available === true) {
      console.log('✅ SUCCESS: POST worked! available is true');
    } else if (result.available === false) {
      console.log('✅ SUCCESS: POST worked! available is false (slot is taken)');
    }
    
    console.log('\n' + '='.repeat(80));
    console.log('📝 Check server logs above to see which endpoint was tried (POST vs GET)');
    
  } catch (error) {
    console.error('❌ Error testing:', error.message);
    if (error.stack) {
      console.error('Stack:', error.stack);
    }
  }
}

testPostAvailability();

