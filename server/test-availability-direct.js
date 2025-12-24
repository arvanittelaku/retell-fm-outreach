/**
 * Direct test of calendar availability check
 * This bypasses the HTTP layer and tests the function directly
 */

require('dotenv').config();

const GHLCalendar = require('./ghl/calendar');

async function testDirect() {
  console.log('\n🧪 Testing Calendar Availability Check DIRECTLY\n');
  console.log('='.repeat(70));
  
  // Initialize calendar
  const calendar = new GHLCalendar(
    process.env.GHL_API_KEY,
    process.env.GHL_LOCATION_ID,
    process.env.GHL_CALENDAR_ID
  );
  
  console.log('Calendar initialized:', {
    hasApiKey: !!process.env.GHL_API_KEY,
    locationId: process.env.GHL_LOCATION_ID,
    calendarId: process.env.GHL_CALENDAR_ID
  });
  
  // Test availability check
  const testDate = '2025-12-24';
  const testTime = '15:15';
  const testTimezone = 'America/New_York';
  
  console.log('\n📞 Calling checkAvailability directly...\n');
  
  try {
    const result = await calendar.checkAvailability(testDate, testTime, testTimezone);
    
    console.log('\n✅ Result:', result);
    console.log('\n' + '='.repeat(70));
    
  } catch (error) {
    console.error('\n❌ Error:', error);
    console.error('Stack:', error.stack);
  }
}

testDirect();

