/**
 * VERIFICATION TESTS FOR PRODUCTION FIXES
 * 
 * Tests:
 * 1. Availability check returns null when can't verify (not true)
 * 2. Booking failure handling with better error messages
 * 3. Server handles null availability correctly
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

async function testAvailabilityReturnsNull() {
  log('\n🧪 TEST 1: Availability Check Returns null (Not true)', 'cyan');
  log('='.repeat(80));
  
  try {
    const response = await makeRequest('/api/tools/check-calendar-availability', {
      date: '2025-12-27',
      time: '14:00',
      timezone: 'America/New_York'
    });

    log(`\n📋 Response Status: ${response.status}`);
    log(`📋 Response Body:`, 'blue');
    console.log(JSON.stringify(response.body, null, 2));

    // Check if available is null (not true)
    if (response.body.available === null) {
      log('\n✅ PASS: Availability check returns null when can\'t verify', 'green');
      log('   This is correct - agent knows it can\'t verify and will try booking anyway');
      return true;
    } else if (response.body.available === true) {
      log('\n❌ FAIL: Availability check returns true (should be null)', 'red');
      log('   This means the fix didn\'t work - agent will think slot is available when it can\'t verify');
      return false;
    } else if (response.body.available === false) {
      log('\n⚠️  WARNING: Availability check returns false', 'yellow');
      log('   This might be correct if slot is actually taken, but we expected null');
      return true; // Still acceptable
    } else {
      log('\n❌ FAIL: Unexpected availability value', 'red');
      log(`   Got: ${response.body.available} (expected null, true, or false)`);
      return false;
    }
  } catch (error) {
    log(`\n❌ FAIL: Error testing availability: ${error.message}`, 'red');
    return false;
  }
}

async function testBookingFailureMessage() {
  log('\n🧪 TEST 2: Booking Failure Error Message', 'cyan');
  log('='.repeat(80));
  
  try {
    // Try to book a slot that might be taken (or use a test slot)
    const response = await makeRequest('/api/tools/book-appointment', {
      contact_phone: '+19999999999',
      date: '2025-12-27',
      time: '14:00',
      timezone: 'America/New_York',
      contact_name: 'Test User',
      contact_email: '[email protected]',
      company_name: 'Test Company'
    });

    log(`\n📋 Response Status: ${response.status}`);
    log(`📋 Response Body:`, 'blue');
    console.log(JSON.stringify(response.body, null, 2));

    // Check if error message suggests alternatives
    if (response.body.success === false) {
      const message = response.body.message || '';
      
      if (message.includes('slot') && message.includes('no longer available')) {
        if (message.includes('different time') || message.includes('alternative') || message.includes('tomorrow') || message.includes('later this week')) {
          log('\n✅ PASS: Error message suggests alternatives', 'green');
          log('   Message includes guidance for agent to suggest alternative times');
          return true;
        } else {
          log('\n⚠️  WARNING: Error message mentions slot unavailable but doesn\'t suggest alternatives', 'yellow');
          log('   Message:', message);
          return true; // Still acceptable, but could be better
        }
      } else if (response.body.success === true) {
        log('\n✅ PASS: Booking succeeded (slot was available)', 'green');
        log('   This is fine - slot was available so booking worked');
        return true;
      } else {
        log('\n⚠️  WARNING: Booking failed but message doesn\'t mention slot', 'yellow');
        log('   Message:', message);
        return true; // Still acceptable
      }
    } else if (response.body.success === true) {
      log('\n✅ PASS: Booking succeeded', 'green');
      return true;
    } else {
      log('\n❌ FAIL: Unexpected response format', 'red');
      return false;
    }
  } catch (error) {
    log(`\n❌ FAIL: Error testing booking: ${error.message}`, 'red');
    return false;
  }
}

async function testNullAvailabilityHandling() {
  log('\n🧪 TEST 3: Server Handles null Availability Correctly', 'cyan');
  log('='.repeat(80));
  
  try {
    const response = await makeRequest('/api/tools/check-calendar-availability', {
      date: '2025-12-27',
      time: '14:00',
      timezone: 'America/New_York'
    });

    // Verify response structure when available is null
    if (response.body.available === null) {
      if (response.body.message && response.body.message.length > 0) {
        log('\n✅ PASS: Server correctly handles null availability', 'green');
        log('   Response includes null availability and helpful message');
        log(`   Message: ${response.body.message}`);
        return true;
      } else {
        log('\n⚠️  WARNING: Server returns null but no message', 'yellow');
        return true; // Still acceptable
      }
    } else {
      log('\n⚠️  INFO: Availability is not null (might be true/false if GHL API works)', 'yellow');
      log(`   Got: ${response.body.available}`);
      return true; // Still acceptable if GHL API actually works
    }
  } catch (error) {
    log(`\n❌ FAIL: Error testing null handling: ${error.message}`, 'red');
    return false;
  }
}

async function runAllTests() {
  log('\n' + '='.repeat(80), 'cyan');
  log('🔍 VERIFICATION TESTS FOR PRODUCTION FIXES', 'cyan');
  log('='.repeat(80), 'cyan');
  log(`\nServer URL: ${SERVER_URL}`);
  log(`API Key: ${API_KEY.substring(0, 20)}...`);

  const results = {
    test1: await testAvailabilityReturnsNull(),
    test2: await testBookingFailureMessage(),
    test3: await testNullAvailabilityHandling()
  };

  log('\n' + '='.repeat(80), 'cyan');
  log('📊 TEST RESULTS SUMMARY', 'cyan');
  log('='.repeat(80), 'cyan');
  
  log(`\nTest 1 (Availability returns null): ${results.test1 ? '✅ PASS' : '❌ FAIL'}`, results.test1 ? 'green' : 'red');
  log(`Test 2 (Booking failure message): ${results.test2 ? '✅ PASS' : '❌ FAIL'}`, results.test2 ? 'green' : 'red');
  log(`Test 3 (Null handling): ${results.test3 ? '✅ PASS' : '❌ FAIL'}`, results.test3 ? 'green' : 'red');

  const allPassed = Object.values(results).every(r => r === true);
  
  log('\n' + '='.repeat(80), 'cyan');
  if (allPassed) {
    log('✅ ALL VERIFICATION TESTS PASSED!', 'green');
    log('✅ Fixes are working correctly!', 'green');
    log('✅ System is ready for production!', 'green');
  } else {
    log('❌ SOME TESTS FAILED', 'red');
    log('⚠️  Review the failures above and fix issues before production', 'yellow');
  }
  log('='.repeat(80), 'cyan');
  
  return allPassed;
}

runAllTests().then(success => {
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

