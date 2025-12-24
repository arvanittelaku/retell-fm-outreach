/**
 * Agent Behavior Testing Script
 * Tests key behaviors to ensure optimizations work correctly
 */

const BASE_URL = process.env.SERVER_URL || 'http://localhost:3000';
const API_KEY = process.env.RETELL_API_KEY || process.env.API_KEY;

// Test scenarios
const testScenarios = [
  {
    name: "Tool: check-calendar-availability - Valid Request",
    endpoint: "/api/tools/check-calendar-availability",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY
    },
    body: {
      date: "2025-12-25",
      time: "14:00",
      timezone: "America/New_York"
    },
    expectedStatus: 200,
    expectedFields: ["available", "message"]
  },
  {
    name: "Tool: check-calendar-availability - Missing API Key",
    endpoint: "/api/tools/check-calendar-availability",
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: {
      date: "2025-12-25",
      time: "14:00",
      timezone: "America/New_York"
    },
    expectedStatus: 401,
    expectedFields: ["error", "message"]
  },
  {
    name: "Tool: check-calendar-availability - Invalid Date",
    endpoint: "/api/tools/check-calendar-availability",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY
    },
    body: {
      date: "invalid-date",
      time: "14:00",
      timezone: "America/New_York"
    },
    expectedStatus: 400,
    expectedFields: ["available", "message"]
  },
  {
    name: "Tool: book-appointment - Valid Request",
    endpoint: "/api/tools/book-appointment",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY
    },
    body: {
      contact_name: "Test User",
      contact_email: "test@example.com",
      contact_phone: "+1234567890",
      company_name: "Test Agency",
      date: "2025-12-25",
      time: "14:00",
      timezone: "America/New_York"
    },
    expectedStatus: 200,
    expectedFields: ["success", "message"]
  },
  {
    name: "Tool: book-appointment - Missing Required Fields",
    endpoint: "/api/tools/book-appointment",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY
    },
    body: {
      contact_name: "Test User"
      // Missing email, phone, date, time, timezone
    },
    expectedStatus: 400,
    expectedFields: ["success", "message"]
  },
  {
    name: "Tool: book-appointment - Invalid Email",
    endpoint: "/api/tools/book-appointment",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY
    },
    body: {
      contact_name: "Test User",
      contact_email: "invalid-email",
      contact_phone: "+1234567890",
      date: "2025-12-25",
      time: "14:00",
      timezone: "America/New_York"
    },
    expectedStatus: 400,
    expectedFields: ["success", "message"]
  },
  {
    name: "Health Check",
    endpoint: "/health",
    method: "GET",
    headers: {},
    body: null,
    expectedStatus: 200,
    expectedFields: ["status", "ghl"]
  }
];

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function runTest(test) {
  try {
    const url = `${BASE_URL}${test.endpoint}`;
    const options = {
      method: test.method,
      headers: test.headers
    };

    if (test.body) {
      options.body = JSON.stringify(test.body);
    }

    const response = await fetch(url, options);
    const data = await response.json();

    // Check status code
    const statusMatch = response.status === test.expectedStatus;
    
    // Check expected fields
    const fieldsMatch = test.expectedFields.every(field => 
      data.hasOwnProperty(field)
    );

    if (statusMatch && fieldsMatch) {
      log(`✅ ${test.name}`, 'green');
      return { success: true, test: test.name };
    } else {
      log(`❌ ${test.name}`, 'red');
      if (!statusMatch) {
        log(`   Expected status ${test.expectedStatus}, got ${response.status}`, 'yellow');
      }
      if (!fieldsMatch) {
        const missing = test.expectedFields.filter(f => !data.hasOwnProperty(f));
        log(`   Missing fields: ${missing.join(', ')}`, 'yellow');
      }
      return { success: false, test: test.name, details: { status: response.status, data } };
    }
  } catch (error) {
    log(`❌ ${test.name} - Error: ${error.message}`, 'red');
    return { success: false, test: test.name, error: error.message };
  }
}

async function runAllTests() {
  log('\n🧪 Starting Agent Behavior Tests...\n', 'blue');
  
  if (!API_KEY) {
    log('⚠️  WARNING: RETELL_API_KEY not set. Some tests may fail.\n', 'yellow');
  }

  const results = [];
  
  for (const test of testScenarios) {
    const result = await runTest(test);
    results.push(result);
    await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between tests
  }

  // Summary
  const passed = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  log('\n📊 Test Results Summary:', 'blue');
  log(`✅ Passed: ${passed}/${results.length}`, 'green');
  if (failed > 0) {
    log(`❌ Failed: ${failed}/${results.length}`, 'red');
    log('\nFailed Tests:', 'yellow');
    results.filter(r => !r.success).forEach(r => {
      log(`  - ${r.test}`, 'yellow');
    });
  } else {
    log('🎉 All tests passed!', 'green');
  }

  return { passed, failed, total: results.length };
}

// Run tests if executed directly
if (require.main === module) {
  runAllTests()
    .then(({ passed, failed }) => {
      process.exit(failed > 0 ? 1 : 0);
    })
    .catch(error => {
      console.error('Test execution error:', error);
      process.exit(1);
    });
}

module.exports = { runAllTests, runTest };

