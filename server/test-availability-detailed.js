/**
 * Detailed Availability Check Test
 * This will show exactly what the GHL API returns
 */

require('dotenv').config();

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';

async function testAvailability() {
  console.log('\n🔍 Testing Calendar Availability Check (Detailed)\n');
  console.log('='.repeat(70));
  
  const testData = {
    date: '2025-12-24',
    time: '15:15',
    timezone: 'America/New_York'
  };
  
  console.log('Test Data:', testData);
  console.log('\n📡 Making request to server...\n');
  
  try {
    const response = await fetch(`${BASE_URL}/api/tools/check-calendar-availability`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testData)
    });
    
    const result = await response.json();
    
    console.log('✅ Server Response:');
    console.log(JSON.stringify(result, null, 2));
    console.log('\n' + '='.repeat(70));
    console.log('\n📋 Next Steps:');
    console.log('1. Check your SERVER CONSOLE (where npm start is running)');
    console.log('2. Look for these log messages:');
    console.log('   - "Making GHL API request: GET ..."');
    console.log('   - "Found X appointments on..."');
    console.log('   - "Endpoint ... failed" (if endpoints failed)');
    console.log('   - "⚠️ Cannot verify calendar availability" (if all failed)');
    console.log('\n3. Share those logs so we can see what actually happened!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testAvailability();

