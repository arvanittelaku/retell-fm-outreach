/**
 * Comprehensive Pre-Call Testing Script
 * 
 * Tests everything before making real calls:
 * - Tool endpoints
 * - Data parsing (direct and nested formats)
 * - Optional field handling
 * - Error handling
 * - GHL integration
 * 
 * Run: node test-comprehensive-pre-call.js
 */

require('dotenv').config({ path: './server/.env' });

const API_KEY = process.env.RETELL_API_KEY;
const BASE_URL = process.env.SERVER_URL || 'http://localhost:3000';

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
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  log(`\n${'='.repeat(70)}`, 'cyan');
  log(`  ${title}`, 'cyan');
  log(`${'='.repeat(70)}`, 'cyan');
}

const results = {
  passed: 0,
  failed: 0,
  tests: []
};

async function test(name, endpoint, method, data, expectedStatus = 200, description = '') {
  const testName = `${name}${description ? ` - ${description}` : ''}`;
  log(`\n🧪 Testing: ${testName}`, 'blue');
  log(`   Endpoint: ${endpoint}`, 'blue');
  log(`   Method: ${method}`, 'blue');
  
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY
      },
      body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    const passed = response.status === expectedStatus;
    
    if (passed) {
      log(`   ✅ PASSED (Status: ${response.status})`, 'green');
      results.passed++;
      results.tests.push({ name: testName, status: 'PASSED' });
    } else {
      log(`   ❌ FAILED (Expected: ${expectedStatus}, Got: ${response.status})`, 'red');
      log(`   Response: ${JSON.stringify(result, null, 2)}`, 'yellow');
      results.failed++;
      results.tests.push({ name: testName, status: 'FAILED', error: result });
    }
    
    return { passed, result, status: response.status };
  } catch (error) {
    log(`   ❌ ERROR: ${error.message}`, 'red');
    results.failed++;
    results.tests.push({ name: testName, status: 'ERROR', error: error.message });
    return { passed: false, error: error.message };
  }
}

async function runTests() {
  logSection('🚀 Comprehensive Pre-Call Testing');
  log(`Base URL: ${BASE_URL}`, 'blue');
  log(`API Key: ${API_KEY ? 'Set ✅' : 'Missing ❌'}`, 'blue');
  
  // Test dates (use future dates)
  const testDate = '2025-12-25';
  const testTimezone = 'America/New_York';
  
  // Generate unique phone numbers for each test
  const phoneBase = '+123456789';
  let phoneCounter = 0;
  
  // ==========================================
  // PHASE 1: Check Calendar Availability
  // ==========================================
  logSection('Phase 1: Check Calendar Availability');
  
  // Test 1.1: Direct format
  await test(
    'Check Calendar Availability',
    '/api/tools/check-calendar-availability',
    'POST',
    { date: testDate, time: '14:00', timezone: testTimezone },
    200,
    'Direct Format'
  );
  
  // Test 1.2: Nested format
  await test(
    'Check Calendar Availability',
    '/api/tools/check-calendar-availability',
    'POST',
    { args: { date: testDate, time: '15:00', timezone: testTimezone } },
    200,
    'Nested Format'
  );
  
  // Test 1.3: Missing parameters (should fail)
  await test(
    'Check Calendar Availability',
    '/api/tools/check-calendar-availability',
    'POST',
    { date: testDate },
    400,
    'Missing Parameters (Error Test)'
  );
  
  // ==========================================
  // PHASE 2: Book Appointment - All Fields
  // ==========================================
  logSection('Phase 2: Book Appointment - All Fields');
  
  await test(
    'Book Appointment',
    '/api/tools/book-appointment',
    'POST',
    {
      contact_phone: `${phoneBase}${String(++phoneCounter).padStart(2, '0')}`,
      contact_name: 'Test User Full',
      contact_email: 'test-full@example.com',
      date: testDate,
      time: '14:00',
      timezone: testTimezone,
      company_name: 'Test Company'
    },
    200,
    'All Fields Present'
  );
  
  // ==========================================
  // PHASE 3: Book Appointment - Missing Optional Fields
  // ==========================================
  logSection('Phase 3: Book Appointment - Missing Optional Fields');
  
  // Test 3.1: Missing name
  await test(
    'Book Appointment',
    '/api/tools/book-appointment',
    'POST',
    {
      contact_phone: `${phoneBase}${String(++phoneCounter).padStart(2, '0')}`,
      contact_email: 'test-no-name@example.com',
      date: testDate,
      time: '15:00',
      timezone: testTimezone
    },
    200,
    'Missing Name (Should Use Placeholder)'
  );
  
  // Test 3.2: Missing email
  await test(
    'Book Appointment',
    '/api/tools/book-appointment',
    'POST',
    {
      contact_phone: `${phoneBase}${String(++phoneCounter).padStart(2, '0')}`,
      contact_name: 'Test User No Email',
      date: testDate,
      time: '16:00',
      timezone: testTimezone
    },
    200,
    'Missing Email (Should Use Placeholder)'
  );
  
  // Test 3.3: Missing both name and email
  await test(
    'Book Appointment',
    '/api/tools/book-appointment',
    'POST',
    {
      contact_phone: `${phoneBase}${String(++phoneCounter).padStart(2, '0')}`,
      date: testDate,
      time: '17:00',
      timezone: testTimezone
    },
    200,
    'Missing Both Name and Email (Should Use Placeholders)'
  );
  
  // ==========================================
  // PHASE 4: Book Appointment - Nested Format
  // ==========================================
  logSection('Phase 4: Book Appointment - Nested Format');
  
  await test(
    'Book Appointment',
    '/api/tools/book-appointment',
    'POST',
    {
      args: {
        contact_phone: `${phoneBase}${String(++phoneCounter).padStart(2, '0')}`,
        date: testDate,
        time: '18:00',
        timezone: testTimezone
      }
    },
    200,
    'Nested Format (Args Object)'
  );
  
  // ==========================================
  // PHASE 5: Error Handling
  // ==========================================
  logSection('Phase 5: Error Handling');
  
  // Test 5.1: Missing required fields
  await test(
    'Book Appointment',
    '/api/tools/book-appointment',
    'POST',
    { contact_phone: '+1234567890' },
    400,
    'Missing Required Fields (Error Test)'
  );
  
  // Test 5.2: Invalid date format
  await test(
    'Book Appointment',
    '/api/tools/book-appointment',
    'POST',
    {
      contact_phone: `${phoneBase}${String(++phoneCounter).padStart(2, '0')}`,
      date: '12-25-2025', // Wrong format
      time: '14:00',
      timezone: testTimezone
    },
    400,
    'Invalid Date Format (Error Test)'
  );
  
  // Test 5.3: Invalid time format
  await test(
    'Book Appointment',
    '/api/tools/book-appointment',
    'POST',
    {
      contact_phone: `${phoneBase}${String(++phoneCounter).padStart(2, '0')}`,
      date: testDate,
      time: '2:00 PM', // Wrong format
      timezone: testTimezone
    },
    400,
    'Invalid Time Format (Error Test)'
  );
  
  // ==========================================
  // PHASE 6: Data Parsing Verification
  // ==========================================
  logSection('Phase 6: Data Parsing Verification');
  
  log('\n📋 Check server logs to verify parameter extraction:', 'yellow');
  log('   - Direct format: Should show extracted params correctly', 'yellow');
  log('   - Nested format: Should show extracted params correctly', 'yellow');
  log('   - Both should work identically', 'yellow');
  
  // ==========================================
  // SUMMARY
  // ==========================================
  logSection('📊 Test Results Summary');
  
  log(`\nTotal Tests: ${results.passed + results.failed}`, 'blue');
  log(`✅ Passed: ${results.passed}`, 'green');
  log(`❌ Failed: ${results.failed}`, results.failed > 0 ? 'red' : 'green');
  
  if (results.failed > 0) {
    log(`\n⚠️  Failed Tests:`, 'yellow');
    results.tests
      .filter(t => t.status !== 'PASSED')
      .forEach(t => {
        log(`   - ${t.name}: ${t.status}`, 'red');
        if (t.error) {
          log(`     Error: ${JSON.stringify(t.error)}`, 'yellow');
        }
      });
  }
  
  log(`\n${'='.repeat(70)}`, 'cyan');
  if (results.failed === 0) {
    log(`  ✅ ALL TESTS PASSED - READY FOR REAL CALLS!`, 'green');
    log(`  ✅ System is ready to test with Retell.ai`, 'green');
  } else {
    log(`  ⚠️  SOME TESTS FAILED - FIX ISSUES BEFORE REAL CALLS`, 'yellow');
    log(`  ⚠️  Review failed tests above and fix issues`, 'yellow');
  }
  log(`${'='.repeat(70)}`, 'cyan');
  
  log(`\n💡 Next Steps:`, 'blue');
  log(`   1. Verify all tests passed`, 'blue');
  log(`   2. Check GHL calendar for created appointments`, 'blue');
  log(`   3. Check GHL contacts for created contacts`, 'blue');
  log(`   4. Run: node verify-agent-server-alignment.js`, 'blue');
  log(`   5. When ready, test with real Retell.ai calls`, 'blue');
  
  return results.failed === 0 ? 0 : 1;
}

// Run tests
runTests()
  .then(exitCode => {
    process.exit(exitCode);
  })
  .catch(error => {
    console.error('\n❌ Test suite failed:', error);
    process.exit(1);
  });

