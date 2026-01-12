/**
 * Test Google Sheets Integration Only (No Real Calls)
 * 
 * This test simulates a call_ended webhook without making actual calls.
 * It tests the Google Sheets integration directly.
 * 
 * Run: node server/test-google-sheets-only.js
 */

const { saveCallSummaryToCSV } = require('./utils/callSummary');

async function testGoogleSheetsIntegration() {
  console.log('\n🧪 Testing Google Sheets Integration (No Real Calls)\n');
  console.log('='.repeat(70));
  
  // Test Case 1: Successful booking with full metadata
  console.log('\n📋 Test Case 1: Successful Appointment Booking (Full Metadata)\n');
  const testCall1 = {
    call_id: 'test_gs_booking_001',
    direction: 'outbound',
    to_number: '+1234567890',
    from_number: '+12137725581',
    duration: 180,
    end_reason: 'user_hangup',
    metadata: {
      first_name: 'John',
      last_name: 'Doe',
      contact_name: 'John Doe',
      contact_email: 'john.doe@example.com',
      email: 'john.doe@example.com',
      company_name: 'Test Marketing Agency'
    },
    transcript: 'Agent: Hi John, this is Sarah from Finish Maker. User: Hi, what can I help you with? Agent: I help agencies deliver development work without hiring. User: That sounds interesting. Agent: Would you be open to a discovery call? User: Yes, that would be great. Agent: Perfect, I can try to book tomorrow at 2 PM. Should I go ahead? User: Yes, please.',
    tool_calls: [
      {
        tool_name: 'book-appointment',
        parameters: {
          date: '2025-01-15',
          time: '14:00'
        },
        result: {
          success: true,
          appointment_id: 'test_appt_123'
        }
      }
    ],
    analysis: {
      summary: 'Successfully booked discovery call. High interest expressed.'
    }
  };
  
  try {
    console.log('📤 Sending test data to Google Sheets...');
    const result1 = await saveCallSummaryToCSV(testCall1);
    console.log('✅ Test 1 Result:', result1 ? 'SUCCESS' : 'FAILED');
    if (result1) {
      console.log('   ✓ Data should appear in your Google Sheet');
      console.log('   ✓ Check your Google Sheet now!');
    } else {
      console.log('   ✗ Failed to save to Google Sheets');
      console.log('   → Check server logs for error details');
    }
  } catch (error) {
    console.error('❌ Test 1 Error:', error.message);
    console.error('   → Make sure environment variables are set correctly');
    console.error('   → Make sure sheet is shared with service account');
  }
  
  // Test Case 2: No booking, low interest
  console.log('\n📋 Test Case 2: No Booking, Low Interest\n');
  const testCall2 = {
    call_id: 'test_gs_no_booking_002',
    direction: 'outbound',
    to_number: '+1234567891',
    from_number: '+12137725581',
    duration: 60,
    end_reason: 'user_hangup',
    metadata: {
      first_name: 'Jane',
      last_name: 'Smith',
      contact_name: 'Jane Smith',
      contact_email: 'jane@example.com',
      email: 'jane@example.com',
      company_name: 'Another Agency'
    },
    transcript: 'Agent: Hi Jane, this is Sarah from Finish Maker. User: Hi. Agent: I help agencies with development work. User: Not interested, thanks. Agent: I understand. Thanks for your time.',
    tool_calls: [],
    analysis: {
      summary: 'Low interest. Prospect declined.'
    }
  };
  
  try {
    console.log('📤 Sending test data to Google Sheets...');
    const result2 = await saveCallSummaryToCSV(testCall2);
    console.log('✅ Test 2 Result:', result2 ? 'SUCCESS' : 'FAILED');
    if (result2) {
      console.log('   ✓ Data should appear in your Google Sheet');
    }
  } catch (error) {
    console.error('❌ Test 2 Error:', error.message);
  }
  
  // Test Case 3: Medium interest, follow-up needed
  console.log('\n📋 Test Case 3: Medium Interest, Follow-up Needed\n');
  const testCall3 = {
    call_id: 'test_gs_followup_003',
    direction: 'outbound',
    to_number: '+1234567892',
    from_number: '+12137725581',
    duration: 120,
    end_reason: 'user_hangup',
    metadata: {
      first_name: 'Bob',
      last_name: 'Johnson',
      contact_name: 'Bob Johnson',
      contact_email: 'bob@example.com',
      email: 'bob@example.com',
      company_name: 'SaaS Agency Inc'
    },
    transcript: 'Agent: Hi Bob, this is Sarah from Finish Maker. User: Hi. Agent: I help agencies with development work. User: Maybe, I need to think about it. Agent: That makes sense. Would it be helpful if I followed up in a month? User: Yes, that would be good. Agent: Perfect. I will follow up then.',
    tool_calls: [],
    analysis: {
      summary: 'Medium interest. Follow-up call needed in one month.'
    }
  };
  
  try {
    console.log('📤 Sending test data to Google Sheets...');
    const result3 = await saveCallSummaryToCSV(testCall3);
    console.log('✅ Test 3 Result:', result3 ? 'SUCCESS' : 'FAILED');
    if (result3) {
      console.log('   ✓ Data should appear in your Google Sheet');
    }
  } catch (error) {
    console.error('❌ Test 3 Error:', error.message);
  }
  
  console.log('\n' + '='.repeat(70));
  console.log('\n✅ Google Sheets Integration Tests Complete!');
  console.log('\n📋 Next Steps:');
  console.log('   1. Open your Google Sheet: "Finish Maker Call Summarizes"');
  console.log('   2. Check if you see:');
  console.log('      - Headers in row 1 (Call ID, Date, Time, First Name, etc.)');
  console.log('      - 3 test rows with data');
  console.log('   3. If data appears → ✅ Google Sheets integration works!');
  console.log('   4. If no data → Check:');
  console.log('      - Environment variables in .env file');
  console.log('      - Sheet is shared with service account email');
  console.log('      - Credentials file is in server/ folder');
  console.log('      - Server logs for error messages');
  console.log('');
}

// Load environment variables FIRST
require('dotenv').config({ path: './server/.env' });

// Check if environment variables are set
if (!process.env.GOOGLE_SHEETS_SPREADSHEET_ID) {
  console.error('\n❌ ERROR: GOOGLE_SHEETS_SPREADSHEET_ID not set in environment variables');
  console.error('   → Add it to server/.env file');
  console.error('   → Format: GOOGLE_SHEETS_SPREADSHEET_ID=your-spreadsheet-id');
  console.error('\n   Current .env path:', require('path').resolve('./server/.env'));
  process.exit(1);
}

testGoogleSheetsIntegration().catch(error => {
  console.error('\n❌ Fatal Error:', error.message);
  console.error('\n📋 Troubleshooting:');
  console.error('   1. Check server/.env file has GOOGLE_SHEETS_SPREADSHEET_ID');
  console.error('   2. Check google-sheets-credentials.json is in server/ folder');
  console.error('   3. Check sheet is shared with service account email');
  console.error('   4. Check server logs for detailed error messages');
  process.exit(1);
});

