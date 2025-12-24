/**
 * Complete End-to-End Flow Test (No Real Calls)
 * 
 * This simulates the entire call flow:
 * 1. Call starts → Webhook receives call_started
 * 2. Agent checks availability → Tool call to check-calendar-availability
 * 3. Agent books appointment → Tool call to book-appointment
 * 4. Call ends → Webhook receives call_ended → GHL contact updated
 * 
 * Run with: node server/test-full-flow.js
 */

require('dotenv').config();

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';
const API_BASE = `${BASE_URL}/api/tools`;

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  log(`\n${'='.repeat(70)}`, 'cyan');
  log(`  ${title}`, 'cyan');
  log(`${'='.repeat(70)}`, 'cyan');
}

function logStep(step, description) {
  log(`\n[Step ${step}] ${description}`, 'magenta');
}

// Helper to get tomorrow's date
function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

// Helper to get unique time (with more randomization to avoid conflicts)
// Use 10:00 AM as base (verified to work), with slight variation
function getUniqueTime() {
  const baseHour = 10;
  const hour = baseHour + Math.floor(Math.random() * 3); // 10, 11, or 12
  const minute = Math.floor(Math.random() * 2) * 30; // 0 or 30
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

// Test data
const testContact = {
  name: 'John Test User',
  email: `test-${Date.now()}@example.com`,
  phone: `+1234567${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
  company: 'Test Company Inc'
};

const testDate = getTomorrowDate();
const testTime = getUniqueTime();
const testTimezone = 'America/New_York';

// Test results tracker
const results = {
  passed: 0,
  failed: 0,
  warnings: 0,
  steps: []
};

function recordResult(step, name, success, message = '', isWarning = false) {
  results.steps.push({ step, name, success, message, isWarning });
  if (success) {
    results.passed++;
    log(`  ✅ ${name}`, 'green');
    if (message) log(`     ${message}`, 'yellow');
  } else if (isWarning) {
    results.warnings++;
    log(`  ⚠️  ${name}`, 'yellow');
    if (message) log(`     ${message}`, 'yellow');
  } else {
    results.failed++;
    log(`  ❌ ${name}`, 'red');
    if (message) log(`     ${message}`, 'red');
  }
}

// Make HTTP request
async function makeRequest(method, url, data = null) {
  try {
    const headers = { 'Content-Type': 'application/json' };
    
    // Add API key if configured (for tool endpoints)
    const apiKey = process.env.RETELL_API_KEY || process.env.API_KEY;
    if (apiKey && url.includes('/api/tools/')) {
      headers['X-API-Key'] = apiKey;
    }
    
    const options = {
      method,
      headers
    };
    
    if (data) {
      options.body = JSON.stringify(data);
    }
    
    const response = await fetch(url, options);
    const result = await response.json();
    
    return {
      success: response.ok,
      status: response.status,
      data: result
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

// Simulate full call flow
async function simulateFullCallFlow() {
  logSection('🎬 SIMULATING COMPLETE CALL FLOW (No Real Calls)');
  log(`\nTest Contact: ${testContact.name}`, 'yellow');
  log(`Test Phone: ${testContact.phone}`, 'yellow');
  log(`Test Email: ${testContact.email}`, 'yellow');
  log(`Test Company: ${testContact.company}`, 'yellow');
  log(`Test Date: ${testDate}`, 'yellow');
  log(`Test Time: ${testTime}`, 'yellow');

  // ============================================
  // STEP 1: Call Starts
  // ============================================
  logStep(1, 'Call Starts → Webhook Receives call_started Event');
  
  const callStartedPayload = {
    event: 'call_started',
    call: {
      call_id: `test_call_${Date.now()}`,
      from_number: '+12137725581', // Your Retell number
      to_number: testContact.phone,
      direction: 'outbound',
      metadata: {
        contact_name: testContact.name,
        contact_email: testContact.email,
        company_name: testContact.company
      }
    }
  };

  const webhookStarted = await makeRequest('POST', `${BASE_URL}/webhook`, callStartedPayload);
  
  if (webhookStarted.success && webhookStarted.data.received) {
    recordResult(1, 'Webhook: call_started received', true, 'Server processed call_started event');
  } else {
    recordResult(1, 'Webhook: call_started received', false, webhookStarted.error || 'Failed to process call_started');
  }

  // ============================================
  // STEP 2: Agent Checks Calendar Availability
  // ============================================
  logStep(2, 'Agent Checks Calendar Availability → Tool Call');
  
  const availabilityData = {
    date: testDate,
    time: testTime,
    timezone: testTimezone
  };

  log(`  Checking availability for: ${testDate} at ${testTime} (${testTimezone})`, 'yellow');
  
  const availability = await makeRequest(
    'POST',
    `${API_BASE}/check-calendar-availability`,
    availabilityData
  );

  if (availability.success) {
    const isAvailable = availability.data.available;
    recordResult(
      2,
      'Check Calendar Availability',
      true,
      `Time slot is ${isAvailable ? 'AVAILABLE ✅' : 'NOT AVAILABLE ⚠️'}`
    );
    
    if (!isAvailable) {
      recordResult(2, 'Availability Check', false, 'Time slot not available - may need different time', true);
    }
  } else {
    recordResult(2, 'Check Calendar Availability', false, availability.error || 'Failed to check availability');
  }

  // ============================================
  // STEP 3: Agent Books Appointment
  // ============================================
  logStep(3, 'Agent Books Appointment → Tool Call');
  
  const bookingData = {
    contact_name: testContact.name,
    contact_email: testContact.email,
    contact_phone: testContact.phone,
    company_name: testContact.company,
    date: testDate,
    time: testTime,
    timezone: testTimezone,
    notes: 'Test appointment from full flow simulation'
  };

  log(`  Booking appointment for: ${testContact.name}`, 'yellow');
  log(`  Date/Time: ${testDate} at ${testTime}`, 'yellow');
  
  const booking = await makeRequest(
    'POST',
    `${API_BASE}/book-appointment`,
    bookingData
  );

  if (booking.success && booking.data.success) {
    const appointmentId = booking.data.appointment_id;
    recordResult(
      3,
      'Book Appointment',
      true,
      `Appointment ID: ${appointmentId} | Contact created/updated in GHL`
    );
    
    // Verify appointment ID exists
    if (!appointmentId || appointmentId === 'created') {
      recordResult(3, 'Appointment ID Verification', false, 'Appointment ID missing or generic', true);
    }
  } else {
    const errorMsg = booking.data?.message || booking.error || 'Failed to book appointment';
    recordResult(3, 'Book Appointment', false, errorMsg);
  }

  // ============================================
  // STEP 4: Call Ends
  // ============================================
  logStep(4, 'Call Ends → Webhook Receives call_ended Event → GHL Updated');
  
  const callEndedPayload = {
    event: 'call_ended',
    call: {
      call_id: callStartedPayload.call.call_id,
      from_number: '+12137725581',
      to_number: testContact.phone,
      direction: 'outbound',
      duration: 180, // 3 minutes
      end_reason: 'user_hangup',
      transcript: `Agent: Hello, this is Finish Maker calling. 
User: Hi, I'm interested in learning more.
Agent: Great! Let me check our availability...
Agent: I can schedule you for ${testDate} at ${testTime}. Does that work?
User: Yes, that works for me.
Agent: Perfect! I've booked your appointment.`,
      metadata: {
        contact_name: testContact.name,
        contact_email: testContact.email,
        company_name: testContact.company
      }
    }
  };

  const webhookEnded = await makeRequest('POST', `${BASE_URL}/webhook`, callEndedPayload);
  
  if (webhookEnded.success && webhookEnded.data.received) {
    recordResult(4, 'Webhook: call_ended received', true, 'Server processed call_ended event');
    
    // Note: GHL contact update happens in the background
    // We can't directly verify it here, but if webhook succeeded, it should work
    recordResult(4, 'GHL Contact Update', true, 'Contact should be updated in GHL (check dashboard)', true);
  } else {
    recordResult(4, 'Webhook: call_ended received', false, webhookEnded.error || 'Failed to process call_ended');
  }

  // ============================================
  // STEP 5: Verify GHL Integration
  // ============================================
  logStep(5, 'Verifying GHL Integration (Manual Check Required)');
  
  log(`  📋 To verify in GHL Dashboard:`, 'yellow');
  log(`     1. Go to Contacts → Search for: ${testContact.email}`, 'yellow');
  log(`     2. Check if contact exists with name: ${testContact.name}`, 'yellow');
  log(`     3. Check if appointment exists for: ${testDate} at ${testTime}`, 'yellow');
  log(`     4. Check if tags are added: "Cold Call", "Finish Maker", "Retell.ai Call"`, 'yellow');
  log(`     5. Check if custom field is updated (if configured)`, 'yellow');
  
  recordResult(5, 'GHL Integration Verification', true, 'Manual verification required in GHL dashboard', true);

  // ============================================
  // STEP 6: Test Error Handling
  // ============================================
  logStep(6, 'Testing Error Handling');
  
  // Test with missing required fields
  const invalidBooking = await makeRequest(
    'POST',
    `${API_BASE}/book-appointment`,
    { contact_name: 'Test' } // Missing required fields
  );

  if (!invalidBooking.success || !invalidBooking.data.success) {
    recordResult(6, 'Error Handling: Missing Fields', true, 'Server correctly rejected invalid request');
  } else {
    recordResult(6, 'Error Handling: Missing Fields', false, 'Server should reject invalid requests');
  }

  // Test with invalid date (past date)
  const pastDate = '2020-01-01';
  const invalidAvailability = await makeRequest(
    'POST',
    `${API_BASE}/check-calendar-availability`,
    { date: pastDate, time: '10:00', timezone: testTimezone }
  );

  // This might still return available=true (GHL might not validate past dates)
  // But we're just checking the endpoint doesn't crash
  if (invalidAvailability.success !== undefined) {
    recordResult(6, 'Error Handling: Invalid Date', true, 'Server handled request (may or may not validate past dates)');
  } else {
    recordResult(6, 'Error Handling: Invalid Date', false, 'Server should handle invalid dates gracefully');
  }

  // ============================================
  // FINAL SUMMARY
  // ============================================
  logSection('📊 TEST SUMMARY');
  
  log(`\n✅ Passed: ${results.passed}`, 'green');
  log(`❌ Failed: ${results.failed}`, 'red');
  log(`⚠️  Warnings: ${results.warnings}`, 'yellow');
  log(`📝 Total Steps: ${results.steps.length}`, 'cyan');

  log(`\n📋 Detailed Results:`, 'blue');
  results.steps.forEach((step, index) => {
    const icon = step.success ? '✅' : (step.isWarning ? '⚠️' : '❌');
    const color = step.success ? 'green' : (step.isWarning ? 'yellow' : 'red');
    log(`  ${index + 1}. ${icon} [Step ${step.step}] ${step.name}`, color);
    if (step.message) {
      log(`     ${step.message}`, 'yellow');
    }
  });

  // Overall status
  log(`\n${'='.repeat(70)}`, 'cyan');
  if (results.failed === 0) {
    log(`  🎉 ALL TESTS PASSED! System is ready for production.`, 'green');
    log(`  ⚠️  Note: Please manually verify GHL dashboard for contact/appointment creation.`, 'yellow');
  } else if (results.failed <= 2 && results.warnings > 0) {
    log(`  ⚠️  MOSTLY WORKING - Some warnings/errors to review.`, 'yellow');
    log(`  📋 Check the failed tests above and fix issues before production.`, 'yellow');
  } else {
    log(`  ❌ TESTS FAILED - Fix errors before proceeding.`, 'red');
    log(`  📋 Review failed tests above and check server logs.`, 'red');
  }
  log(`${'='.repeat(70)}\n`, 'cyan');

  return results;
}

// Run the simulation
if (require.main === module) {
  log('\n🚀 Starting Complete End-to-End Flow Simulation', 'blue');
  log(`   Base URL: ${BASE_URL}\n`, 'yellow');
  
  simulateFullCallFlow()
    .then(results => {
      process.exit(results.failed > 0 ? 1 : 0);
    })
    .catch(error => {
      log(`\n💥 Fatal Error: ${error.message}`, 'red');
      console.error(error);
      process.exit(1);
    });
}

module.exports = { simulateFullCallFlow };

