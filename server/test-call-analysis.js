/**
 * Test the processCallAnalysis function with sample data
 */

require('dotenv').config();

const BASE_URL = process.env.SERVER_URL || 'http://localhost:3000';

async function testCallAnalysis() {
  console.log('\n🧪 Testing Call Analysis Function\n');
  console.log('='.repeat(70));
  
  // Test Case 1: Call with appointment booked
  console.log('\n📞 Test Case 1: Call with Appointment Booked');
  console.log('-'.repeat(70));
  
  const appointmentBookedPayload = {
    event: 'call_analyzed',
    call: {
      call_id: 'test_call_analysis_1',
      direction: 'outbound',
      from_number: '+12137725581',
      to_number: '+1234567890',
      metadata: {
        contact_name: 'Test User',
        contact_email: 'test@example.com',
        company_name: 'Test Company'
      },
      transcript: 'Agent: Would you like to schedule a call? User: Yes, that sounds good. Agent: Great! I\'ve booked your appointment for tomorrow at 2pm.',
      analysis: {
        summary: 'Appointment successfully booked for tomorrow at 2pm',
        sentiment: 'positive',
        topics: ['appointment', 'scheduling', 'interest']
      },
      tool_calls: [
        {
          tool_name: 'book-appointment',
          function_name: 'book-appointment',
          result: {
            success: true,
            appointment_id: 'test_appt_123',
            message: 'Appointment booked successfully'
          }
        }
      ]
    }
  };
  
  try {
    const response = await fetch(`${BASE_URL}/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointmentBookedPayload)
    });
    
    const result = await response.json();
    console.log('✅ Response:', result);
    console.log('✅ Status:', response.status);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  // Wait a bit for processing
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Test Case 2: Call with objections
  console.log('\n📞 Test Case 2: Call with Objections');
  console.log('-'.repeat(70));
  
  const objectionsPayload = {
    event: 'call_analyzed',
    call: {
      call_id: 'test_call_analysis_2',
      direction: 'outbound',
      from_number: '+12137725581',
      to_number: '+1234567891',
      metadata: {
        contact_name: 'Objection User',
        contact_email: 'objection@example.com',
        company_name: 'Objection Company'
      },
      transcript: 'Agent: Would you be interested? User: Not really, I\'m too busy right now. Maybe call back later.',
      analysis: {
        summary: 'User expressed objections - too busy, wants to be called back later',
        sentiment: 'neutral',
        topics: ['objection', 'busy', 'follow-up']
      },
      tool_calls: []
    }
  };
  
  try {
    const response = await fetch(`${BASE_URL}/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(objectionsPayload)
    });
    
    const result = await response.json();
    console.log('✅ Response:', result);
    console.log('✅ Status:', response.status);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  // Wait a bit for processing
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Test Case 3: Positive call without appointment
  console.log('\n📞 Test Case 3: Positive Call Without Appointment');
  console.log('-'.repeat(70));
  
  const positivePayload = {
    event: 'call_analyzed',
    call: {
      call_id: 'test_call_analysis_3',
      direction: 'outbound',
      from_number: '+12137725581',
      to_number: '+1234567892',
      metadata: {
        contact_name: 'Positive User',
        contact_email: 'positive@example.com',
        company_name: 'Positive Company'
      },
      transcript: 'Agent: What do you think? User: Yes, I\'m very interested! Sounds good. Agent: Great! I\'ll send you more information via email.',
      analysis: {
        summary: 'User expressed high interest, requested email information',
        sentiment: 'positive',
        topics: ['interest', 'email', 'information']
      },
      tool_calls: []
    }
  };
  
  try {
    const response = await fetch(`${BASE_URL}/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(positivePayload)
    });
    
    const result = await response.json();
    console.log('✅ Response:', result);
    console.log('✅ Status:', response.status);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  console.log('\n' + '='.repeat(70));
  console.log('\n✅ Call Analysis Tests Complete!');
  console.log('\n📋 Check your server console for:');
  console.log('   - Call analysis processing logs');
  console.log('   - Contact updates in GHL');
  console.log('   - Tags and custom fields updates');
  console.log('\n📋 Check GHL dashboard for updated contacts with:');
  console.log('   - Call outcome tags');
  console.log('   - Interest level indicators');
  console.log('   - Objection tags (if applicable)');
}

testCallAnalysis().catch(console.error);

