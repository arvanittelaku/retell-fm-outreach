/**
 * Simple Tool Testing Script
 * Automatically uses API key from .env file
 */

require('dotenv').config({ path: './server/.env' });

const BASE_URL = process.env.SERVER_URL || 'https://robbyn-expressible-cognately.ngrok-free.dev';
const API_KEY = process.env.RETELL_API_KEY;

if (!API_KEY) {
  console.error('❌ ERROR: RETELL_API_KEY not found in server/.env');
  console.error('Please set RETELL_API_KEY in server/.env file');
  process.exit(1);
}

console.log('🧪 Testing Tools with ngrok URL...\n');
console.log(`Base URL: ${BASE_URL}`);
console.log(`API Key: ${API_KEY.substring(0, 10)}...\n`);

async function testTool(name, endpoint, body) {
  try {
    console.log(`Testing ${name}...`);
    
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY
      },
      body: JSON.stringify(body)
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log(`✅ ${name}: SUCCESS`);
      console.log(`   Response:`, JSON.stringify(data, null, 2));
      return true;
    } else {
      console.log(`❌ ${name}: FAILED`);
      console.log(`   Status: ${response.status}`);
      console.log(`   Response:`, JSON.stringify(data, null, 2));
      return false;
    }
  } catch (error) {
    console.log(`❌ ${name}: ERROR`);
    console.log(`   ${error.message}`);
    return false;
  }
}

async function runTests() {
  // Test 1: check-calendar-availability
  const test1 = await testTool(
    'check-calendar-availability',
    '/api/tools/check-calendar-availability',
    {
      date: '2025-12-25',
      time: '14:00',
      timezone: 'America/New_York'
    }
  );

  console.log('');

  // Test 2: book-appointment
  const test2 = await testTool(
    'book-appointment',
    '/api/tools/book-appointment',
    {
      contact_name: 'Test User',
      contact_email: 'test@example.com',
      contact_phone: '+1234567890',
      company_name: 'Test Agency',
      date: '2025-12-25',
      time: '14:00',
      timezone: 'America/New_York'
    }
  );

  console.log('\n📊 Summary:');
  console.log(`✅ check-calendar-availability: ${test1 ? 'PASS' : 'FAIL'}`);
  console.log(`✅ book-appointment: ${test2 ? 'PASS' : 'FAIL'}`);

  if (test1 && test2) {
    console.log('\n🎉 All tools working correctly!');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests failed. Check the errors above.');
    process.exit(1);
  }
}

runTests();

