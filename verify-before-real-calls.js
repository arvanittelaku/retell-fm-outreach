/**
 * COMPREHENSIVE PRE-CALL VERIFICATION
 * 
 * Tests EVERYTHING before real calls to ensure no issues.
 * This is the final verification - if this passes, you're ready!
 * 
 * Run: node verify-before-real-calls.js
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

// Colors for output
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
  console.log(`\n${'='.repeat(80)}`);
  log(title, 'cyan');
  console.log('='.repeat(80));
}

// Get server URL from user or use default
const SERVER_URL = process.env.SERVER_URL || 'http://localhost:3000';
const API_KEY = process.env.RETELL_API_KEY || '8bf34957b5997aba80508c834f8128b7d7ba7214f1d47734fefc3dea3f0da804';

let testsPassed = 0;
let testsFailed = 0;
const failures = [];

// Test function
async function test(name, testFn) {
  try {
    await testFn();
    log(`✅ ${name}`, 'green');
    testsPassed++;
    return true;
  } catch (error) {
    log(`❌ ${name}`, 'red');
    log(`   Error: ${error.message}`, 'red');
    failures.push({ name, error: error.message });
    testsFailed++;
    return false;
  }
}

// HTTP request helper
function makeRequest(url, options, data = null) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const httpModule = isHttps ? https : http;
    
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: options.headers || {}
    };

    const req = httpModule.request(requestOptions, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          const parsed = body ? JSON.parse(body) : {};
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, body: body });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

// Get current date in YYYY-MM-DD format
function getCurrentDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Get tomorrow's date
function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function runVerification() {
  logSection('🚀 COMPREHENSIVE PRE-CALL VERIFICATION');
  log(`Server URL: ${SERVER_URL}`, 'blue');
  log(`API Key: ${API_KEY.substring(0, 20)}...`, 'blue');
  console.log('');

  // ==========================================
  // TEST 1: Server Health Check
  // ==========================================
  logSection('1. SERVER HEALTH CHECK');
  
  await test('Server is accessible', async () => {
    const response = await makeRequest(`${SERVER_URL}/health`);
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}`);
    }
  });

  // ==========================================
  // TEST 2: Authentication
  // ==========================================
  logSection('2. AUTHENTICATION VERIFICATION');
  
  await test('Authentication works (with API key)', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        date: getCurrentDate(),
        time: '14:00',
        timezone: 'America/New_York'
      }
    );
    
    if (response.status === 401 || response.status === 403) {
      throw new Error('Authentication failed - check API key');
    }
    if (response.status === 404) {
      throw new Error('Endpoint not found - check server URL');
    }
  });

  await test('Authentication fails without API key', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      },
      {
        date: getCurrentDate(),
        time: '14:00',
        timezone: 'America/New_York'
      }
    );
    
    if (response.status !== 401 && response.status !== 403) {
      throw new Error('Expected 401/403 without API key, got ' + response.status);
    }
  });

  // ==========================================
  // TEST 3: Tool Schema Verification
  // ==========================================
  logSection('3. TOOL SCHEMA VERIFICATION');
  
  // Test check-calendar-availability
  await test('check-calendar-availability: Direct format (req.body)', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        date: getCurrentDate(),
        time: '14:00',
        timezone: 'America/New_York'
      }
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}. Response: ${JSON.stringify(response.body)}`);
    }
    if (!response.body.hasOwnProperty('available')) {
      throw new Error('Response missing "available" property');
    }
  });

  await test('check-calendar-availability: Nested format (req.body.args)', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        args: {
          date: getCurrentDate(),
          time: '14:00',
          timezone: 'America/New_York'
        }
      }
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}. Response: ${JSON.stringify(response.body)}`);
    }
    if (!response.body.hasOwnProperty('available')) {
      throw new Error('Response missing "available" property');
    }
  });

  await test('check-calendar-availability: Missing required field', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        date: getCurrentDate(),
        time: '14:00'
        // Missing timezone
      }
    );
    
    if (response.status !== 400) {
      throw new Error(`Expected 400 for missing field, got ${response.status}`);
    }
  });

  await test('check-calendar-availability: Invalid date format', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        date: 'Dec 24', // Wrong format
        time: '14:00',
        timezone: 'America/New_York'
      }
    );
    
    if (response.status !== 400) {
      throw new Error(`Expected 400 for invalid date format, got ${response.status}`);
    }
  });

  await test('check-calendar-availability: Invalid time format', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        date: getCurrentDate(),
        time: '2 PM', // Wrong format
        timezone: 'America/New_York'
      }
    );
    
    if (response.status !== 400) {
      throw new Error(`Expected 400 for invalid time format, got ${response.status}`);
    }
  });

  // ==========================================
  // TEST 4: book-appointment Verification
  // ==========================================
  logSection('4. BOOK-APPOINTMENT VERIFICATION');
  
  await test('book-appointment: Direct format with all fields', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/book-appointment`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        contact_phone: '+1234567890',
        date: getTomorrowDate(),
        time: '14:00',
        timezone: 'America/New_York',
        contact_name: 'Test User',
        contact_email: '[email protected]',
        company_name: 'Test Company'
      }
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}. Response: ${JSON.stringify(response.body)}`);
    }
    if (!response.body.hasOwnProperty('success') && !response.body.hasOwnProperty('appointment_id')) {
      throw new Error('Response missing success/appointment_id property');
    }
  });

  await test('book-appointment: Nested format (req.body.args)', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/book-appointment`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        args: {
          contact_phone: '+1234567891',
          date: getTomorrowDate(),
          time: '15:00',
          timezone: 'America/New_York'
        }
      }
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}. Response: ${JSON.stringify(response.body)}`);
    }
  });

  await test('book-appointment: Missing optional fields (name, email)', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/book-appointment`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        contact_phone: '+1234567892',
        date: getTomorrowDate(),
        time: '16:00',
        timezone: 'America/New_York'
        // Missing contact_name and contact_email (optional)
      }
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200 even without optional fields, got ${response.status}. Response: ${JSON.stringify(response.body)}`);
    }
  });

  await test('book-appointment: Missing required field (contact_phone)', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/book-appointment`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        date: getTomorrowDate(),
        time: '14:00',
        timezone: 'America/New_York'
        // Missing contact_phone (required)
      }
    );
    
    if (response.status !== 400) {
      throw new Error(`Expected 400 for missing required field, got ${response.status}`);
    }
  });

  await test('book-appointment: Invalid phone format', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/book-appointment`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        contact_phone: '123-456-7890', // Wrong format (should be E.164)
        date: getTomorrowDate(),
        time: '14:00',
        timezone: 'America/New_York'
      }
    );
    
    if (response.status !== 400) {
      throw new Error(`Expected 400 for invalid phone format, got ${response.status}`);
    }
  });

  await test('book-appointment: Invalid email format', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/book-appointment`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        contact_phone: '+1234567893',
        date: getTomorrowDate(),
        time: '14:00',
        timezone: 'America/New_York',
        contact_email: 'invalid-email' // Wrong format
      }
    );
    
    if (response.status !== 400) {
      throw new Error(`Expected 400 for invalid email format, got ${response.status}`);
    }
  });

  // ==========================================
  // TEST 5: Date Format Verification
  // ==========================================
  logSection('5. DATE FORMAT VERIFICATION');
  
  await test('Date format: YYYY-MM-DD (correct)', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        date: '2025-12-24', // Correct format
        time: '14:00',
        timezone: 'America/New_York'
      }
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200 for correct date format, got ${response.status}`);
    }
  });

  await test('Date format: Past date rejected', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        date: '2020-01-01', // Past date
        time: '14:00',
        timezone: 'America/New_York'
      }
    );
    
    if (response.status !== 400) {
      throw new Error(`Expected 400 for past date, got ${response.status}`);
    }
  });

  // ==========================================
  // TEST 6: Time Format Verification
  // ==========================================
  logSection('6. TIME FORMAT VERIFICATION');
  
  await test('Time format: HH:MM 24-hour (correct)', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        date: getCurrentDate(),
        time: '14:00', // Correct format
        timezone: 'America/New_York'
      }
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200 for correct time format, got ${response.status}`);
    }
  });

  await test('Time format: 12-hour format rejected', async () => {
    const response = await makeRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY
        }
      },
      {
        date: getCurrentDate(),
        time: '2:00 PM', // Wrong format
        timezone: 'America/New_York'
      }
    );
    
    if (response.status !== 400) {
      throw new Error(`Expected 400 for 12-hour time format, got ${response.status}`);
    }
  });

  // ==========================================
  // FINAL SUMMARY
  // ==========================================
  logSection('📊 VERIFICATION SUMMARY');
  
  log(`Tests Passed: ${testsPassed}`, 'green');
  log(`Tests Failed: ${testsFailed}`, testsFailed > 0 ? 'red' : 'green');
  
  if (failures.length > 0) {
    log('\n❌ FAILURES:', 'red');
    failures.forEach((failure, index) => {
      log(`${index + 1}. ${failure.name}`, 'red');
      log(`   ${failure.error}`, 'yellow');
    });
    
    log('\n⚠️  DO NOT PROCEED WITH REAL CALLS UNTIL ALL TESTS PASS', 'red');
    log('Fix the issues above and run this verification again.', 'yellow');
  } else {
    log('\n✅ ALL TESTS PASSED!', 'green');
    log('✅ Server is ready for real calls!', 'green');
    log('✅ Tool configurations are correct!', 'green');
    log('✅ Authentication is working!', 'green');
    log('✅ All formats are validated!', 'green');
    log('\n🚀 You are ready to make real calls!', 'cyan');
  }
  
  console.log('');
}

// Run verification
runVerification().catch(error => {
  log(`\n❌ FATAL ERROR: ${error.message}`, 'red');
  process.exit(1);
});

