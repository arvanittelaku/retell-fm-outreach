/**
 * Direct GHL API Test - Bypasses our server to test GHL endpoints directly
 * This tests if the GHL endpoints work with your GHL_API_KEY
 */

require('dotenv').config();

const GHLCalendar = require('./server/ghl/calendar');

async function testGHLDirectly() {
  console.log('🧪 Testing GHL API directly (bypassing our server)...\n');
  console.log('='.repeat(80));
  
  // Check if GHL credentials are set
  if (!process.env.GHL_API_KEY || !process.env.GHL_LOCATION_ID || !process.env.GHL_CALENDAR_ID) {
    console.error('❌ ERROR: GHL credentials not set in .env file');
    console.error('   Required: GHL_API_KEY, GHL_LOCATION_ID, GHL_CALENDAR_ID');
    process.exit(1);
  }
  
  console.log('✅ GHL Credentials found:');
  console.log(`   Location ID: ${process.env.GHL_LOCATION_ID}`);
  console.log(`   Calendar ID: ${process.env.GHL_CALENDAR_ID}`);
  console.log(`   API Key: ${process.env.GHL_API_KEY.substring(0, 10)}...\n`);
  
  // Initialize GHL calendar client
  const calendar = new GHLCalendar(
    process.env.GHL_API_KEY,
    process.env.GHL_LOCATION_ID,
    process.env.GHL_CALENDAR_ID
  );
  
  // Test availability check - Use tomorrow's date to ensure it's in the future
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const testDate = tomorrow.toISOString().split('T')[0]; // YYYY-MM-DD format
  const testTime = '11:00';
  const testTimezone = 'Europe/London';
  
  console.log('📋 Test Parameters:');
  console.log(`   Date: ${testDate}`);
  console.log(`   Time: ${testTime}`);
  console.log(`   Timezone: ${testTimezone}\n`);
  
  console.log('📡 Calling calendar.checkAvailability()...\n');
  
  try {
    const result = await calendar.checkAvailability(testDate, testTime, testTimezone);
    
    console.log('✅ Result:');
    console.log(JSON.stringify(result, null, 2));
    console.log('\n');
    
    if (result.available === true) {
      console.log('✅ SUCCESS: Slot is AVAILABLE');
    } else if (result.available === false) {
      console.log('✅ SUCCESS: Slot is NOT AVAILABLE (taken)');
    } else if (result.available === null) {
      console.log('⚠️  WARNING: Unable to verify availability (all GHL endpoints failed)');
      console.log('   This means the GHL API endpoints are not working');
      console.log('   Check server logs above to see which endpoints were tried');
    }
    
    console.log('\n' + '='.repeat(80));
    console.log('📝 Check the server logs above to see which GHL endpoint was used');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stack) {
      console.error('Stack:', error.stack);
    }
    if (error.status) {
      console.error('Status:', error.status);
    }
    if (error.response) {
      console.error('Response:', JSON.stringify(error.response, null, 2));
    }
  }
}

testGHLDirectly();

