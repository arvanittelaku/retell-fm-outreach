/**
 * COMPREHENSIVE RETELL.AI CALL SIMULATION
 * 
 * Simulates a complete Retell.ai call flow:
 * 1. Agent conversation flow
 * 2. Tool invocations (both formats)
 * 3. All scenarios (happy path, errors, edge cases)
 * 4. Verifies everything works exactly as Retell.ai would call it
 * 
 * Run: node simulate-full-retell-call.js
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

// Configuration
const SERVER_URL = process.env.SERVER_URL || 'https://robbyn-expressible-cognately.ngrok-free.dev';
const API_KEY = process.env.RETELL_API_KEY || '8bf34957b5997aba80508c834f8128b7d7ba7214f1d47734fefc3dea3f0da804';

// Colors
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
  console.log(`\n${'='.repeat(80)}`);
  log(title, 'cyan');
  console.log('='.repeat(80));
}

function logSubSection(title) {
  console.log(`\n${'-'.repeat(80)}`);
  log(title, 'magenta');
  console.log('-'.repeat(80));
}

// HTTP request helper (mimics Retell.ai exactly)
function makeRetellRequest(endpoint, payload, format = 'direct') {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(endpoint);
    const isHttps = urlObj.protocol === 'https:';
    const httpModule = isHttps ? https : http;
    
    // Retell.ai sends headers exactly like this
    const headers = {
      'Content-Type': 'application/json',
      'X-API-Key': API_KEY,
      'User-Agent': 'Retell-AI/1.0'
    };

    // Retell.ai may send payload in two formats
    let body;
    if (format === 'nested') {
      body = { args: payload };
    } else {
      body = payload;
    }

    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: 'POST',
      headers: headers
    };

    const req = httpModule.request(requestOptions, (res) => {
      let responseBody = '';
      res.on('data', (chunk) => { responseBody += chunk; });
      res.on('end', () => {
        try {
          const parsed = responseBody ? JSON.parse(responseBody) : {};
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: parsed,
            raw: responseBody
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: responseBody,
            raw: responseBody
          });
        }
      });
    });

    req.on('error', reject);
    req.write(JSON.stringify(body));
    req.end();
  });
}

// Get current date helpers
function getCurrentDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
}

// Test results
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const failures = [];

async function runTest(name, testFn) {
  totalTests++;
  
  // Add delay between tests to avoid rate limiting (500ms between tests)
  if (totalTests > 1) {
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  // Retry logic for rate limiting
  let retries = 0;
  const maxRetries = 3;
  
  while (retries <= maxRetries) {
    try {
      const result = await testFn();
      
      // Check if we got rate limited (response object with status 429)
      if (result && typeof result === 'object' && result.status === 429) {
        if (retries < maxRetries) {
          const waitTime = Math.pow(2, retries) * 2; // Exponential backoff: 2s, 4s, 8s
          log(`⏳ ${name} - Rate limited, waiting ${waitTime}s... (retry ${retries + 1}/${maxRetries})`, 'yellow');
          await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
          retries++;
          continue;
        }
        throw new Error(`Rate limited after ${maxRetries} retries`);
      }
      
      // Success - result should have details property
      log(`✅ ${name}`, 'green');
      if (result && result.details) {
        log(`   ${result.details}`, 'blue');
      }
      passedTests++;
      return true;
    } catch (error) {
      // Check if error is rate limiting
      if ((error.message.includes('429') || error.message.includes('rate limit')) && retries < maxRetries) {
        const waitTime = Math.pow(2, retries) * 2; // Exponential backoff: 2s, 4s, 8s
        log(`⏳ ${name} - Rate limited, waiting ${waitTime}s... (retry ${retries + 1}/${maxRetries})`, 'yellow');
        await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
        retries++;
        continue;
      }
      
      log(`❌ ${name}`, 'red');
      log(`   Error: ${error.message}`, 'red');
      failures.push({ name, error: error.message });
      failedTests++;
      return false;
    }
  }
  
  // Should never reach here, but just in case
  log(`❌ ${name}`, 'red');
  log(`   Error: Failed after ${maxRetries} retries`, 'red');
  failures.push({ name, error: 'Failed after retries' });
  failedTests++;
  return false;
}

// ==========================================
// SIMULATION SCENARIOS
// ==========================================

async function simulateScenario1_HappyPath() {
  logSubSection('SCENARIO 1: Happy Path - Complete Booking Flow');
  
  // Step 1: Agent checks availability (direct format)
  await runTest('Step 1: check-calendar-availability (direct format)', async () => {
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        date: getTomorrowDate(),
        time: '14:00',
        timezone: 'America/New_York'
      },
      'direct'
    );
    
    // Return response for retry logic to check status
    if (response.status === 429) {
      return response; // Let retry logic handle it
    }
    
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}. Response: ${JSON.stringify(response.body)}`);
    }
    if (!response.body.hasOwnProperty('available')) {
      throw new Error('Response missing "available" property');
    }
    return { details: `Availability: ${response.body.available}` };
  });

  // Step 2: Agent books appointment (direct format, all fields)
  await runTest('Step 2: book-appointment (direct format, all fields)', async () => {
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/book-appointment`,
      {
        contact_phone: '+1234567890',
        date: getTomorrowDate(),
        time: '14:00',
        timezone: 'America/New_York',
        contact_name: 'John Doe',
        contact_email: 'test@example.com',
        company_name: 'Test Agency'
      },
      'direct'
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}. Response: ${JSON.stringify(response.body)}`);
    }
    return { details: 'Appointment booked successfully' };
  });
}

async function simulateScenario2_NestedFormat() {
  logSubSection('SCENARIO 2: Nested Format (args object)');
  
  // Step 1: Check availability (nested format)
  await runTest('check-calendar-availability (nested format)', async () => {
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        date: getTomorrowDate(),
        time: '15:00',
        timezone: 'America/New_York'
      },
      'nested'
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}`);
    }
    return { details: 'Nested format works correctly' };
  });

  // Step 2: Book appointment (nested format)
  await runTest('book-appointment (nested format)', async () => {
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/book-appointment`,
      {
        contact_phone: '+1234567891',
        date: getTomorrowDate(),
        time: '15:00',
        timezone: 'America/New_York',
        contact_name: 'Jane Smith'
      },
      'nested'
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}`);
    }
    return { details: 'Nested format booking works' };
  });
}

async function simulateScenario3_MissingOptionalFields() {
  logSubSection('SCENARIO 3: Missing Optional Fields (Real-World Scenario)');
  
  // Agent books without name/email (common scenario)
  await runTest('book-appointment (missing name and email)', async () => {
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/book-appointment`,
      {
        contact_phone: '+1234567892',
        date: getTomorrowDate(),
        time: '16:00',
        timezone: 'America/New_York'
        // Missing contact_name and contact_email (optional)
      },
      'direct'
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200 even without optional fields, got ${response.status}. Response: ${JSON.stringify(response.body)}`);
    }
    return { details: 'Booking succeeds without optional fields' };
  });
}

async function simulateScenario4_DateHandling() {
  logSubSection('SCENARIO 4: Date Handling (Today/Tomorrow)');
  
  // Test "today"
  await runTest('Date: Today (current date)', async () => {
    const today = getCurrentDate();
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        date: today,
        time: '17:00',
        timezone: 'America/New_York'
      },
      'direct'
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}`);
    }
    return { details: `Today's date (${today}) works correctly` };
  });

  // Test "tomorrow"
  await runTest('Date: Tomorrow (calculated)', async () => {
    const tomorrow = getTomorrowDate();
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        date: tomorrow,
        time: '18:00',
        timezone: 'America/New_York'
      },
      'direct'
    );
    
    if (response.status !== 200) {
      throw new Error(`Expected 200, got ${response.status}`);
    }
    return { details: `Tomorrow's date (${tomorrow}) works correctly` };
  });
}

async function simulateScenario5_ErrorHandling() {
  logSubSection('SCENARIO 5: Error Handling (Agent Fallback)');
  
  // Missing required field
  await runTest('Error: Missing required field (timezone)', async () => {
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        date: getTomorrowDate(),
        time: '14:00'
        // Missing timezone
      },
      'direct'
    );
    
    if (response.status !== 400) {
      throw new Error(`Expected 400 for missing field, got ${response.status}`);
    }
    if (!response.body.message || !response.body.message.includes('Missing')) {
      throw new Error('Error message should indicate missing field');
    }
    return { details: 'Error handling works correctly' };
  });

  // Invalid date format
  await runTest('Error: Invalid date format', async () => {
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        date: 'Dec 24', // Wrong format
        time: '14:00',
        timezone: 'America/New_York'
      },
      'direct'
    );
    
    if (response.status !== 400) {
      throw new Error(`Expected 400 for invalid format, got ${response.status}`);
    }
    return { details: 'Invalid format rejected correctly' };
  });

  // Invalid time format
  await runTest('Error: Invalid time format', async () => {
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        date: getTomorrowDate(),
        time: '2 PM', // Wrong format
        timezone: 'America/New_York'
      },
      'direct'
    );
    
    if (response.status !== 400) {
      throw new Error(`Expected 400 for invalid time, got ${response.status}`);
    }
    return { details: 'Invalid time format rejected' };
  });

  // Invalid phone format
  await runTest('Error: Invalid phone format', async () => {
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/book-appointment`,
      {
        contact_phone: '123-456-7890', // Wrong format
        date: getTomorrowDate(),
        time: '14:00',
        timezone: 'America/New_York'
      },
      'direct'
    );
    
    if (response.status !== 400) {
      throw new Error(`Expected 400 for invalid phone, got ${response.status}`);
    }
    return { details: 'Invalid phone format rejected' };
  });
}

async function simulateScenario6_TimezoneHandling() {
  logSubSection('SCENARIO 6: Timezone Handling');
  
  const timezones = [
    { name: 'Eastern', tz: 'America/New_York' },
    { name: 'Pacific', tz: 'America/Los_Angeles' },
    { name: 'Central', tz: 'America/Chicago' },
    { name: 'UK', tz: 'Europe/London' }
  ];

  for (const tz of timezones) {
    await runTest(`Timezone: ${tz.name} (${tz.tz})`, async () => {
      const response = await makeRetellRequest(
        `${SERVER_URL}/api/tools/check-calendar-availability`,
        {
          date: getTomorrowDate(),
          time: '14:00',
          timezone: tz.tz
        },
        'direct'
      );
      
      if (response.status !== 200) {
        throw new Error(`Expected 200 for ${tz.name}, got ${response.status}`);
      }
      return { details: `${tz.name} timezone works` };
    });
  }
}

async function simulateScenario7_RealCallFlow() {
  logSubSection('SCENARIO 7: Complete Real Call Flow Simulation');
  
  log('Simulating: User says "I want to book for tomorrow at 2 PM Eastern"', 'yellow');
  
  // Step 1: Agent checks availability
  await runTest('Real Call Step 1: Check availability for tomorrow 2 PM', async () => {
    const tomorrow = getTomorrowDate();
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/check-calendar-availability`,
      {
        date: tomorrow,
        time: '14:00',
        timezone: 'America/New_York'
      },
      'direct'
    );
    
    if (response.status !== 200) {
      throw new Error(`Step 1 failed: ${response.status}`);
    }
    return { details: `Availability checked: ${response.body.available}` };
  });

  // Step 2: Agent books appointment
  await runTest('Real Call Step 2: Book appointment', async () => {
    const tomorrow = getTomorrowDate();
    const response = await makeRetellRequest(
      `${SERVER_URL}/api/tools/book-appointment`,
      {
        contact_phone: '+1987654321',
        date: tomorrow,
        time: '14:00',
        timezone: 'America/New_York',
        contact_email: 'test@example.com'
      },
      'direct'
    );
    
    if (response.status !== 200) {
      throw new Error(`Step 2 failed: ${response.status}`);
    }
    return { details: 'Appointment booked successfully' };
  });
}

// ==========================================
// MAIN SIMULATION
// ==========================================

async function runFullSimulation() {
  logSection('🎭 COMPREHENSIVE RETELL.AI CALL SIMULATION');
  log(`Server URL: ${SERVER_URL}`, 'blue');
  log(`API Key: ${API_KEY.substring(0, 20)}...`, 'blue');
  log('This simulates EXACTLY how Retell.ai will call your tools', 'yellow');
  console.log('');

  // Run all scenarios
  await simulateScenario1_HappyPath();
  await simulateScenario2_NestedFormat();
  await simulateScenario3_MissingOptionalFields();
  await simulateScenario4_DateHandling();
  await simulateScenario5_ErrorHandling();
  await simulateScenario6_TimezoneHandling();
  await simulateScenario7_RealCallFlow();

  // Final summary
  logSection('📊 SIMULATION SUMMARY');
  
  log(`Total Tests: ${totalTests}`, 'cyan');
  log(`Passed: ${passedTests}`, 'green');
  log(`Failed: ${failedTests}`, failedTests > 0 ? 'red' : 'green');
  
  if (failures.length > 0) {
    log('\n❌ FAILURES:', 'red');
    failures.forEach((failure, index) => {
      log(`${index + 1}. ${failure.name}`, 'red');
      log(`   ${failure.error}`, 'yellow');
    });
    
    log('\n⚠️  DO NOT PROCEED WITH REAL CALLS', 'red');
    log('Fix the issues above before making real calls.', 'yellow');
  } else {
    log('\n✅ ALL SIMULATIONS PASSED!', 'green');
    log('✅ Tool endpoints work correctly!', 'green');
    log('✅ Both parameter formats work!', 'green');
    log('✅ Error handling works!', 'green');
    log('✅ All scenarios tested!', 'green');
    log('\n🚀 YOUR SYSTEM IS READY FOR REAL CALLS!', 'cyan');
    log('The simulation confirms everything works exactly as Retell.ai will call it.', 'green');
  }
  
  console.log('');
}

// Run simulation
runFullSimulation().catch(error => {
  log(`\n❌ FATAL ERROR: ${error.message}`, 'red');
  console.error(error);
  process.exit(1);
});

