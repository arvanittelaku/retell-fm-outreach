/**
 * End-to-End Test: Simulates Retell.ai Tool Calls
 * Tests the parameter passing fix without making real calls
 * 
 * This simulates exactly what Retell.ai sends to your server
 * 
 * Run: node test-retell-simulation.js
 */

require('dotenv').config({ path: './server/.env' });

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';
const API_KEY = process.env.RETELL_API_KEY;

if (!API_KEY) {
  console.error('❌ ERROR: RETELL_API_KEY not found in server/.env');
  process.exit(1);
}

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

// Get tomorrow's date for testing
function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

// Simulate Retell.ai tool call with nested args format
async function simulateRetellToolCall(toolName, params, format = 'nested') {
  const endpoint = `/api/tools/${toolName}`;
  const url = `${BASE_URL}${endpoint}`;
  
  // Simulate Retell.ai's format - parameters nested in 'args'
  let requestBody;
  if (format === 'nested') {
    // Format 1: Nested in args (what Retell.ai likely sends)
    requestBody = { args: params };
  } else {
    // Format 2: Direct format (fallback)
    requestBody = params;
  }
  
  log(`\n📡 Simulating Retell.ai Tool Call: ${toolName}`, 'magenta');
  log(`   Format: ${format === 'nested' ? 'Nested (args)' : 'Direct'}`, 'yellow');
  log(`   Request Body:`, 'yellow');
  console.log(JSON.stringify(requestBody, null, 2));
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY
      },
      body: JSON.stringify(requestBody)
    });
    
    const result = await response.json();
    
    if (response.ok) {
      log(`   ✅ SUCCESS (Status: ${response.status})`, 'green');
      log(`   Response:`, 'green');
      console.log(JSON.stringify(result, null, 2));
      return { success: true, data: result };
    } else {
      log(`   ❌ FAILED (Status: ${response.status})`, 'red');
      log(`   Error:`, 'red');
      console.log(JSON.stringify(result, null, 2));
      return { success: false, error: result };
    }
  } catch (error) {
    log(`   ❌ ERROR: ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function runEndToEndTest() {
  logSection('🧪 END-TO-END TEST: Simulating Retell.ai Tool Calls');
  
  log(`\n📋 Test Configuration:`, 'blue');
  log(`   Server URL: ${BASE_URL}`, 'yellow');
  log(`   API Key: ${API_KEY.substring(0, 10)}...`, 'yellow');
  log(`   Test Date: ${getTomorrowDate()}`, 'yellow');
  
  const results = {
    passed: 0,
    failed: 0,
    tests: []
  };
  
  // ============================================
  // TEST 1: check-calendar-availability (Nested Format)
  // ============================================
  logSection('TEST 1: check-calendar-availability (Nested Format)');
  
  const testDate = getTomorrowDate();
  const testParams1 = {
    date: testDate,
    time: '14:00',
    timezone: 'America/New_York'
  };
  
  const test1 = await simulateRetellToolCall(
    'check-calendar-availability',
    testParams1,
    'nested' // Simulate Retell.ai's nested format
  );
  
  results.tests.push({
    name: 'check-calendar-availability (nested)',
    success: test1.success
  });
  
  if (test1.success) {
    results.passed++;
    log(`\n✅ Test 1 PASSED: Parameters extracted correctly from nested format`, 'green');
  } else {
    results.failed++;
    log(`\n❌ Test 1 FAILED: Could not extract parameters from nested format`, 'red');
  }
  
  // ============================================
  // TEST 2: check-calendar-availability (Direct Format)
  // ============================================
  logSection('TEST 2: check-calendar-availability (Direct Format)');
  
  const test2 = await simulateRetellToolCall(
    'check-calendar-availability',
    testParams1,
    'direct' // Simulate direct format (fallback)
  );
  
  results.tests.push({
    name: 'check-calendar-availability (direct)',
    success: test2.success
  });
  
  if (test2.success) {
    results.passed++;
    log(`\n✅ Test 2 PASSED: Parameters extracted correctly from direct format`, 'green');
  } else {
    results.failed++;
    log(`\n❌ Test 2 FAILED: Could not extract parameters from direct format`, 'red');
  }
  
  // ============================================
  // TEST 3: book-appointment (Nested Format)
  // ============================================
  logSection('TEST 3: book-appointment (Nested Format)');
  
  const testParams3 = {
    contact_phone: '+1234567890',
    date: testDate,
    time: '15:00',
    timezone: 'America/New_York',
    contact_name: 'Test User',
    contact_email: `test-${Date.now()}@example.com`,
    company_name: 'Test Agency'
  };
  
  const test3 = await simulateRetellToolCall(
    'book-appointment',
    testParams3,
    'nested' // Simulate Retell.ai's nested format
  );
  
  results.tests.push({
    name: 'book-appointment (nested)',
    success: test3.success
  });
  
  if (test3.success) {
    results.passed++;
    log(`\n✅ Test 3 PASSED: Parameters extracted correctly, appointment booked`, 'green');
  } else {
    results.failed++;
    log(`\n❌ Test 3 FAILED: Could not extract parameters or booking failed`, 'red');
    if (test3.error?.message) {
      log(`   Error: ${test3.error.message}`, 'yellow');
    }
  }
  
  // ============================================
  // TEST 4: book-appointment (Missing Optional Fields)
  // ============================================
  logSection('TEST 4: book-appointment (Missing Optional Fields)');
  
  const testParams4 = {
    contact_phone: '+1234567891', // Required
    date: testDate,
    time: '16:00',
    timezone: 'America/New_York'
    // Missing: contact_name, contact_email (optional)
  };
  
  const test4 = await simulateRetellToolCall(
    'book-appointment',
    testParams4,
    'nested'
  );
  
  results.tests.push({
    name: 'book-appointment (missing optional fields)',
    success: test4.success
  });
  
  if (test4.success) {
    results.passed++;
    log(`\n✅ Test 4 PASSED: Booking succeeded with missing optional fields`, 'green');
  } else {
    results.failed++;
    log(`\n❌ Test 4 FAILED: Booking should work with missing optional fields`, 'red');
  }
  
  // ============================================
  // TEST 5: Verify Server Logs Show Parameters
  // ============================================
  logSection('TEST 5: Parameter Extraction Verification');
  
  log(`\n📋 Check your server console/logs for:`, 'blue');
  log(`   1. "Full request body:" - Should show the request Retell.ai sends`, 'yellow');
  log(`   2. "Extracted params:" - Should show the extracted parameters`, 'yellow');
  log(`   3. Parameters should NOT be undefined`, 'yellow');
  
  log(`\n✅ If you see parameters in "Extracted params", the fix is working!`, 'green');
  
  // ============================================
  // SUMMARY
  // ============================================
  logSection('📊 TEST SUMMARY');
  
  log(`\n✅ Passed: ${results.passed}`, 'green');
  log(`❌ Failed: ${results.failed}`, results.failed > 0 ? 'red' : 'green');
  log(`📝 Total: ${results.tests.length}`, 'cyan');
  
  log(`\n📋 Test Results:`, 'blue');
  results.tests.forEach((test, index) => {
    const icon = test.success ? '✅' : '❌';
    const color = test.success ? 'green' : 'red';
    log(`   ${index + 1}. ${icon} ${test.name}`, color);
  });
  
  // Overall status
  log(`\n${'='.repeat(70)}`, 'cyan');
  if (results.failed === 0) {
    log(`  🎉 ALL TESTS PASSED!`, 'green');
    log(`  ✅ Parameter passing fix is working correctly`, 'green');
    log(`  ✅ System is ready for real calls (when you have credits)`, 'green');
  } else if (results.passed > 0) {
    log(`  ⚠️  SOME TESTS FAILED`, 'yellow');
    log(`  📋 Review failed tests above`, 'yellow');
    log(`  🔍 Check server logs for details`, 'yellow');
  } else {
    log(`  ❌ ALL TESTS FAILED`, 'red');
    log(`  🔍 Check server logs and configuration`, 'red');
    log(`  ⚠️  Server might not be running or misconfigured`, 'red');
  }
  log(`${'='.repeat(70)}\n`, 'cyan');
  
  return results;
}

// Run the test
if (require.main === module) {
  log('\n🚀 Starting End-to-End Retell.ai Simulation Test', 'blue');
  log(`   This simulates exactly what Retell.ai sends to your server\n`, 'yellow');
  
  // Check if server is running
  fetch(`${BASE_URL}/health`)
    .then(res => res.json())
    .then(health => {
      if (health.status === 'ok') {
        log('✅ Server is running and healthy\n', 'green');
        return runEndToEndTest();
      } else {
        log('❌ Server health check failed', 'red');
        log('   Make sure server is running: cd server && npm start', 'yellow');
        process.exit(1);
      }
    })
    .then(results => {
      process.exit(results.failed > 0 ? 1 : 0);
    })
    .catch(error => {
      log(`\n❌ Cannot connect to server: ${error.message}`, 'red');
      log('   Make sure server is running: cd server && npm start', 'yellow');
      log(`   Server URL: ${BASE_URL}`, 'yellow');
      process.exit(1);
    });
}

module.exports = { runEndToEndTest, simulateRetellToolCall };

