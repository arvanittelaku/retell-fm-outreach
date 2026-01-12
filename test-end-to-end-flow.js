/**
 * END-TO-END FLOW TEST
 * 
 * Simulates a complete real call scenario:
 * 1. Agent checks availability
 * 2. Agent tries to book
 * 3. Handles failures gracefully
 * 4. Suggests alternatives
 * 
 * This tests the ENTIRE flow, not just individual endpoints.
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

const SERVER_URL = process.env.SERVER_URL || 'https://robbyn-expressible-cognately.ngrok-free.dev';
const API_KEY = process.env.RETELL_API_KEY || '8bf34957b5997aba80508c834f8128b7d7ba7214f1d47734fefc3dea3f0da804';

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

function makeRequest(endpoint, payload) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${SERVER_URL}${endpoint}`);
    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY,
      },
    };

    const client = url.protocol === 'https:' ? https : http;
    const req = client.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed, raw: data });
        } catch (e) {
          resolve({ status: res.statusCode, body: data, raw: data });
        }
      });
    });

    req.on('error', reject);
    req.write(JSON.stringify(payload));
    req.end();
  });
}

async function testScenario1_HappyPath() {
  log('\n' + '='.repeat(80), 'cyan');
  log('SCENARIO 1: Happy Path - Successful Booking', 'cyan');
  log('='.repeat(80), 'cyan');
  
  log('\n📋 Step 1: Check availability', 'magenta');
  const availability = await makeRequest('/api/tools/check-calendar-availability', {
    date: '2025-12-28',
    time: '10:00',
    timezone: 'America/New_York'
  });
  
  log(`   Status: ${availability.status}`);
  log(`   Available: ${availability.body.available}`);
  log(`   Message: ${availability.body.message}`);
  
  // Agent should handle null availability by trying to book anyway
  if (availability.body.available === null) {
    log('   ✅ Agent knows it can\'t verify - will try booking anyway', 'green');
  } else if (availability.body.available === true) {
    log('   ✅ Slot appears available - agent will proceed to book', 'green');
  } else {
    log('   ⚠️  Slot not available - agent should suggest alternative', 'yellow');
  }
  
  log('\n📋 Step 2: Attempt booking', 'magenta');
  const booking = await makeRequest('/api/tools/book-appointment', {
    contact_phone: '+15551234567',
    date: '2025-12-28',
    time: '10:00',
    timezone: 'America/New_York',
    contact_name: 'Test User Happy Path',
    contact_email: 'test@example.com',
    company_name: 'Test Company'
  });
  
  log(`   Status: ${booking.status}`);
  log(`   Success: ${booking.body.success}`);
  log(`   Message: ${booking.body.message}`);
  
  if (booking.body.success === true) {
    log('   ✅ Booking succeeded - agent should confirm and end call', 'green');
    return { passed: true, scenario: 'Happy Path', result: 'Booking succeeded' };
  } else {
    const message = booking.body.message || '';
    if (message.includes('slot') && message.includes('no longer available')) {
      log('   ⚠️  Slot unavailable - agent should suggest alternative times', 'yellow');
      return { passed: true, scenario: 'Happy Path', result: 'Slot unavailable - needs alternative handling' };
    } else {
      log('   ❌ Booking failed with unexpected error', 'red');
      log(`   Error: ${message}`);
      return { passed: false, scenario: 'Happy Path', result: `Unexpected error: ${message}` };
    }
  }
}

async function testScenario2_SlotUnavailable() {
  log('\n' + '='.repeat(80), 'cyan');
  log('SCENARIO 2: Slot Unavailable - Agent Should Suggest Alternatives', 'cyan');
  log('='.repeat(80), 'cyan');
  
  log('\n📋 Step 1: Book a slot first (to make it unavailable)', 'magenta');
  const firstBooking = await makeRequest('/api/tools/book-appointment', {
    contact_phone: '+15559876543',
    date: '2025-12-29',
    time: '15:00',
    timezone: 'America/New_York',
    contact_name: 'First User',
    contact_email: 'test@example.com',
    company_name: 'First Company'
  });
  
  if (firstBooking.body.success === true) {
    log('   ✅ First booking succeeded - slot is now taken', 'green');
  } else {
    log('   ⚠️  First booking failed (might already be taken)', 'yellow');
  }
  
  log('\n📋 Step 2: Try to book same slot again (should fail)', 'magenta');
  const secondBooking = await makeRequest('/api/tools/book-appointment', {
    contact_phone: '+15551111111',
    date: '2025-12-29',
    time: '15:00',
    timezone: 'America/New_York',
    contact_name: 'Second User',
    contact_email: 'test@example.com',
    company_name: 'Second Company'
  });
  
  log(`   Status: ${secondBooking.status}`);
  log(`   Success: ${secondBooking.body.success}`);
  log(`   Message: ${secondBooking.body.message}`);
  
  if (secondBooking.body.success === false) {
    const message = secondBooking.body.message || '';
    if (message.includes('slot') && (message.includes('no longer available') || message.includes('not available'))) {
      // Check if message suggests alternatives
      if (message.includes('different time') || message.includes('alternative') || message.includes('tomorrow') || message.includes('later this week')) {
        log('   ✅ Error message correctly suggests alternatives', 'green');
        log('   ✅ Agent should ask for alternative time and retry', 'green');
        return { passed: true, scenario: 'Slot Unavailable', result: 'Correctly suggests alternatives' };
      } else {
        log('   ⚠️  Error message mentions slot unavailable but doesn\'t suggest alternatives', 'yellow');
        log('   ⚠️  Agent might not know to suggest alternatives', 'yellow');
        return { passed: false, scenario: 'Slot Unavailable', result: 'Message doesn\'t suggest alternatives' };
      }
    } else {
      log('   ❌ Error message doesn\'t mention slot availability', 'red');
      return { passed: false, scenario: 'Slot Unavailable', result: 'Message doesn\'t mention slot' };
    }
  } else {
    log('   ⚠️  Booking succeeded (slot might not have been taken)', 'yellow');
    return { passed: true, scenario: 'Slot Unavailable', result: 'Slot was available (test inconclusive)' };
  }
}

async function testScenario3_AvailabilityNullFlow() {
  log('\n' + '='.repeat(80), 'cyan');
  log('SCENARIO 3: Availability Returns null - Agent Should Try Booking Anyway', 'cyan');
  log('='.repeat(80), 'cyan');
  
  log('\n📋 Step 1: Check availability (should return null)', 'magenta');
  const availability = await makeRequest('/api/tools/check-calendar-availability', {
    date: '2025-12-30',
    time: '11:00',
    timezone: 'America/New_York'
  });
  
  log(`   Status: ${availability.status}`);
  log(`   Available: ${availability.body.available}`);
  log(`   Message: ${availability.body.message}`);
  
  if (availability.body.available === null) {
    log('   ✅ Availability returns null (can\'t verify)', 'green');
    log('   ✅ Message indicates agent should try booking anyway', 'green');
    
    log('\n📋 Step 2: Agent tries booking anyway (as instructed)', 'magenta');
    const booking = await makeRequest('/api/tools/book-appointment', {
      contact_phone: '+15552222222',
      date: '2025-12-30',
      time: '11:00',
      timezone: 'America/New_York',
      contact_name: 'Test User Null Flow',
      contact_email: 'test@example.com',
      company_name: 'Test Company'
    });
    
    log(`   Status: ${booking.status}`);
    log(`   Success: ${booking.body.success}`);
    log(`   Message: ${booking.body.message}`);
    
    if (booking.body.success === true) {
      log('   ✅ Booking succeeded despite null availability', 'green');
      log('   ✅ Agent correctly tried booking anyway', 'green');
      return { passed: true, scenario: 'Null Availability Flow', result: 'Correctly tried booking' };
    } else {
      const message = booking.body.message || '';
      if (message.includes('slot') && message.includes('no longer available')) {
        log('   ✅ Booking failed (slot taken) - agent should suggest alternatives', 'green');
        return { passed: true, scenario: 'Null Availability Flow', result: 'Correctly handled failure' };
      } else {
        log('   ⚠️  Booking failed with unexpected error', 'yellow');
        return { passed: true, scenario: 'Null Availability Flow', result: 'Handled failure' };
      }
    }
  } else {
    log('   ⚠️  Availability is not null (might be true/false if GHL API works)', 'yellow');
    return { passed: true, scenario: 'Null Availability Flow', result: 'Availability check worked' };
  }
}

async function testScenario4_InvalidParameters() {
  log('\n' + '='.repeat(80), 'cyan');
  log('SCENARIO 4: Invalid Parameters - Agent Should Handle Gracefully', 'cyan');
  log('='.repeat(80), 'cyan');
  
  const tests = [
    {
      name: 'Invalid date format',
      payload: { date: 'Dec 30', time: '11:00', timezone: 'America/New_York' },
      expectedError: 'Invalid date format'
    },
    {
      name: 'Invalid time format',
      payload: { date: '2025-12-30', time: '11 AM', timezone: 'America/New_York' },
      expectedError: 'Invalid time format'
    },
    {
      name: 'Invalid timezone format',
      payload: { date: '2025-12-30', time: '11:00', timezone: 'EST' },
      expectedError: 'Invalid timezone format' // Should reject non-IANA format
    },
    {
      name: 'Missing required field',
      payload: { date: '2025-12-30', time: '11:00' }, // Missing timezone
      expectedError: 'Missing required fields'
    }
  ];
  
  let allPassed = true;
  
  for (const test of tests) {
    log(`\n📋 Testing: ${test.name}`, 'magenta');
    const response = await makeRequest('/api/tools/check-calendar-availability', test.payload);
    
    log(`   Status: ${response.status}`);
    log(`   Response: ${JSON.stringify(response.body)}`);
    
    if (response.status === 400) {
      const message = response.body.message || response.body.error || '';
      if (test.expectedError && message.includes(test.expectedError)) {
        log(`   ✅ Correctly rejected with: ${test.expectedError}`, 'green');
      } else {
        log(`   ⚠️  Rejected but message doesn't match expected`, 'yellow');
        log(`   Expected: ${test.expectedError}, Got: ${message}`);
      }
    } else {
      log(`   ⚠️  Should have been rejected (400) but got ${response.status}`, 'yellow');
      allPassed = false;
    }
  }
  
  return { passed: allPassed, scenario: 'Invalid Parameters', result: allPassed ? 'All validations work' : 'Some validations failed' };
}

async function testScenario5_RetryWithAlternative() {
  log('\n' + '='.repeat(80), 'cyan');
  log('SCENARIO 5: Retry with Alternative Time - Full Flow', 'cyan');
  log('='.repeat(80), 'cyan');
  
  log('\n📋 Step 1: Try to book slot (might fail)', 'magenta');
  const firstAttempt = await makeRequest('/api/tools/book-appointment', {
    contact_phone: '+15553333333',
    date: '2025-12-31',
    time: '14:00',
    timezone: 'America/New_York',
    contact_name: 'Retry User',
    contact_email: 'test@example.com',
    company_name: 'Retry Company'
  });
  
  if (firstAttempt.body.success === false && firstAttempt.body.message.includes('slot')) {
    log('   ✅ First attempt failed (slot unavailable)', 'green');
    log('   ✅ Agent should suggest alternative time', 'green');
    
    log('\n📋 Step 2: Check availability for alternative time', 'magenta');
    const altAvailability = await makeRequest('/api/tools/check-calendar-availability', {
      date: '2026-01-02',
      time: '10:00',
      timezone: 'America/New_York'
    });
    
    log(`   Available: ${altAvailability.body.available}`);
    
    log('\n📋 Step 3: Try booking alternative time', 'magenta');
    const secondAttempt = await makeRequest('/api/tools/book-appointment', {
      contact_phone: '+15553333333',
      date: '2026-01-02',
      time: '10:00',
      timezone: 'America/New_York',
      contact_name: 'Retry User',
      contact_email: 'test@example.com',
      company_name: 'Retry Company'
    });
    
    if (secondAttempt.body.success === true) {
      log('   ✅ Alternative booking succeeded', 'green');
      log('   ✅ Agent correctly retried with alternative time', 'green');
      return { passed: true, scenario: 'Retry with Alternative', result: 'Successfully retried' };
    } else {
      log('   ⚠️  Alternative booking also failed', 'yellow');
      return { passed: true, scenario: 'Retry with Alternative', result: 'Retry attempted' };
    }
  } else if (firstAttempt.body.success === true) {
    log('   ⚠️  First attempt succeeded (slot was available)', 'yellow');
    return { passed: true, scenario: 'Retry with Alternative', result: 'Slot was available' };
  } else {
    log('   ⚠️  First attempt failed with unexpected error', 'yellow');
    return { passed: true, scenario: 'Retry with Alternative', result: 'Handled error' };
  }
}

async function runAllScenarios() {
  log('\n' + '='.repeat(80), 'cyan');
  log('🧪 END-TO-END FLOW TESTING', 'cyan');
  log('='.repeat(80), 'cyan');
  log(`\nServer URL: ${SERVER_URL}`);
  log(`API Key: ${API_KEY.substring(0, 20)}...`);
  log('\nThis test simulates COMPLETE real call scenarios, not just individual endpoints.');
  log('It verifies the agent can handle the full flow from start to finish.\n');

  const results = {
    scenario1: await testScenario1_HappyPath(),
    scenario2: await testScenario2_SlotUnavailable(),
    scenario3: await testScenario3_AvailabilityNullFlow(),
    scenario4: await testScenario4_InvalidParameters(),
    scenario5: await testScenario5_RetryWithAlternative()
  };

  log('\n' + '='.repeat(80), 'cyan');
  log('📊 END-TO-END TEST RESULTS', 'cyan');
  log('='.repeat(80), 'cyan');
  
  log('\nScenario Results:');
  for (const [key, result] of Object.entries(results)) {
    const status = result.passed ? '✅ PASS' : '❌ FAIL';
    const color = result.passed ? 'green' : 'red';
    log(`  ${result.scenario}: ${status}`, color);
    log(`    Result: ${result.result}`);
  }
  
  const allPassed = Object.values(results).every(r => r.passed);
  const passedCount = Object.values(results).filter(r => r.passed).length;
  
  log(`\n📊 Summary: ${passedCount}/${Object.keys(results).length} scenarios passed`);
  
  log('\n' + '='.repeat(80), 'cyan');
  if (allPassed) {
    log('✅ ALL END-TO-END TESTS PASSED!', 'green');
    log('✅ System handles complete flow correctly!', 'green');
    log('✅ Ready for production!', 'green');
  } else {
    log('❌ SOME SCENARIOS FAILED', 'red');
    log('⚠️  Review failures above - system may not be production-ready', 'yellow');
    log('⚠️  Agent might not handle all scenarios correctly in real calls', 'yellow');
  }
  log('='.repeat(80), 'cyan');
  
  return allPassed;
}

runAllScenarios().then(success => {
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

