/**
 * Test script for call summarization functionality
 * 
 * Run: node server/test-call-summary.js
 */

const { saveCallSummaryToCSV, generateCallSummary } = require('./utils/callSummary');

async function testCallSummary() {
  console.log('\n🧪 Testing Call Summary Functionality\n');
  console.log('='.repeat(70));
  
  // Test Case 1: Successful booking
  console.log('\n📋 Test Case 1: Successful Appointment Booking\n');
  const testCall1 = {
    call_id: 'test_call_booking_001',
    direction: 'outbound',
    to_number: '+1234567890',
    from_number: '+12137725581',
    duration: 180,
    end_reason: 'user_hangup',
    metadata: {
      contact_name: 'John Doe',
      contact_email: 'john@example.com',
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
    const result1 = await saveCallSummaryToCSV(testCall1);
    console.log('✅ Test 1 Result:', result1 ? 'SUCCESS' : 'FAILED');
    if (result1) {
      const summary1 = generateCallSummary(testCall1);
      console.log('   Summary:', summary1.summary);
      console.log('   Outcome:', summary1.callOutcome);
      console.log('   Interest Level:', summary1.interestLevel);
    }
  } catch (error) {
    console.error('❌ Test 1 Error:', error.message);
  }
  
  // Test Case 2: No booking, low interest
  console.log('\n📋 Test Case 2: No Booking, Low Interest\n');
  const testCall2 = {
    call_id: 'test_call_no_booking_002',
    direction: 'outbound',
    to_number: '+1234567891',
    from_number: '+12137725581',
    duration: 60,
    end_reason: 'user_hangup',
    metadata: {
      contact_name: 'Jane Smith',
      contact_email: 'jane@example.com',
      company_name: 'Another Agency'
    },
    transcript: 'Agent: Hi Jane, this is Sarah from Finish Maker. User: Hi. Agent: I help agencies with development work. User: Not interested, thanks. Agent: I understand. Thanks for your time.',
    tool_calls: [],
    analysis: {
      summary: 'Low interest. Prospect declined.'
    }
  };
  
  try {
    const result2 = await saveCallSummaryToCSV(testCall2);
    console.log('✅ Test 2 Result:', result2 ? 'SUCCESS' : 'FAILED');
    if (result2) {
      const summary2 = generateCallSummary(testCall2);
      console.log('   Summary:', summary2.summary);
      console.log('   Outcome:', summary2.callOutcome);
      console.log('   Interest Level:', summary2.interestLevel);
      console.log('   Objections:', summary2.objections);
    }
  } catch (error) {
    console.error('❌ Test 2 Error:', error.message);
  }
  
  // Test Case 3: Medium interest, follow-up needed
  console.log('\n📋 Test Case 3: Medium Interest, Follow-up Needed\n');
  const testCall3 = {
    call_id: 'test_call_followup_003',
    direction: 'outbound',
    to_number: '+1234567892',
    from_number: '+12137725581',
    duration: 120,
    end_reason: 'user_hangup',
    metadata: {
      contact_name: 'Bob Johnson',
      contact_email: 'bob@example.com',
      company_name: 'SaaS Agency Inc'
    },
    transcript: 'Agent: Hi Bob, this is Sarah from Finish Maker. User: Hi. Agent: I help agencies with development work. User: Maybe, I need to think about it. Agent: That makes sense. Would it be helpful if I followed up in a month? User: Yes, that would be good. Agent: Perfect. I will follow up then.',
    tool_calls: [],
    analysis: {
      summary: 'Medium interest. Follow-up call needed in one month.'
    }
  };
  
  try {
    const result3 = await saveCallSummaryToCSV(testCall3);
    console.log('✅ Test 3 Result:', result3 ? 'SUCCESS' : 'FAILED');
    if (result3) {
      const summary3 = generateCallSummary(testCall3);
      console.log('   Summary:', summary3.summary);
      console.log('   Outcome:', summary3.callOutcome);
      console.log('   Interest Level:', summary3.interestLevel);
      console.log('   Next Steps:', summary3.nextSteps);
    }
  } catch (error) {
    console.error('❌ Test 3 Error:', error.message);
  }
  
  console.log('\n' + '='.repeat(70));
  console.log('\n✅ Call Summary Tests Complete!');
  console.log('\n📋 Check the following:');
  console.log('   1. call_summaries.csv file was created in project root');
  console.log('   2. File contains headers and 3 test rows');
  console.log('   3. Each row has all required columns');
  console.log('\n💡 You can open call_summaries.csv in Excel or Google Sheets to view the results.');
  console.log('');
}

testCallSummary().catch(console.error);

