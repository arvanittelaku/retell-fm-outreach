/**
 * Test script for all server endpoints
 * Run with: node server/test-endpoints.js
 */

require('dotenv').config();

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';
const API_BASE = `${BASE_URL}/api/tools`;

// Helper function to get tomorrow's date in YYYY-MM-DD format
function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

// Helper function to get a unique time for each test run (to avoid "slot already booked" errors)
function getUniqueTime() {
  // Generate a random time between 9:00 AM and 5:00 PM
  const hour = 9 + Math.floor(Math.random() * 8); // 9-16 (9 AM to 4 PM)
  const minute = Math.floor(Math.random() * 4) * 15; // 0, 15, 30, or 45
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

// Test data - using tomorrow's date to ensure it's always in the future
const tomorrowDate = getTomorrowDate();
const uniqueTime = getUniqueTime(); // Unique time for each test run
const testData = {
  checkAvailability: {
    date: tomorrowDate,
    time: uniqueTime,
    timezone: 'America/New_York'
  },
  bookAppointment: {
    contact_name: 'Test User',
    contact_email: `test-${Date.now()}@example.com`, // Unique email to avoid duplicate contact issues
    contact_phone: `+1234567${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`, // Unique phone
    company_name: 'Test Company',
    date: tomorrowDate,
    time: uniqueTime,
    timezone: 'America/New_York',
    notes: 'Test appointment from script'
  }
};

// Colors for console output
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

async function testEndpoint(name, method, url, data = null) {
  // Add API key to headers if configured
  const headers = { 'Content-Type': 'application/json' };
  if (process.env.RETELL_API_KEY) {
    headers['X-API-Key'] = process.env.RETELL_API_KEY;
  }
  
  log(`\n${'='.repeat(60)}`, 'blue');
  log(`Testing: ${name}`, 'blue');
  log(`${'='.repeat(60)}`, 'blue');
  
  try {
    const options = {
      method,
      headers: headers
    };
    
    if (data) {
      options.body = JSON.stringify(data);
    }
    
    log(`URL: ${url}`, 'yellow');
    if (data) {
      log(`Request Body: ${JSON.stringify(data, null, 2)}`, 'yellow');
    }
    
    const response = await fetch(url, options);
    const result = await response.json();
    
    log(`Status: ${response.status}`, response.ok ? 'green' : 'red');
    log(`Response:`, 'yellow');
    console.log(JSON.stringify(result, null, 2));
    
    return { success: response.ok, status: response.status, data: result };
  } catch (error) {
    log(`Error: ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function testWebhook(name, event, callData) {
  log(`\n${'='.repeat(60)}`, 'blue');
  log(`Testing Webhook: ${name}`, 'blue');
  log(`${'='.repeat(60)}`, 'blue');
  
  try {
    const url = `${BASE_URL}/webhook`;
    const payload = {
      event,
      call: callData
    };
    
    log(`URL: ${url}`, 'yellow');
    log(`Event: ${event}`, 'yellow');
    log(`Payload: ${JSON.stringify(payload, null, 2)}`, 'yellow');
    
    // Add API key to headers if configured
    const webhookHeaders = { 'Content-Type': 'application/json' };
    if (process.env.RETELL_API_KEY) {
      webhookHeaders['X-API-Key'] = process.env.RETELL_API_KEY;
    }
    
    const response = await fetch(url, {
      method: 'POST',
      headers: webhookHeaders,
      body: JSON.stringify(payload)
    });
    
    const result = await response.json();
    
    log(`Status: ${response.status}`, response.ok ? 'green' : 'red');
    log(`Response:`, 'yellow');
    console.log(JSON.stringify(result, null, 2));
    
    return { success: response.ok, status: response.status, data: result };
  } catch (error) {
    log(`Error: ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function runAllTests() {
  log('\n🚀 Starting Server Endpoint Tests', 'blue');
  log(`Base URL: ${BASE_URL}\n`, 'yellow');
  
  const results = {
    passed: 0,
    failed: 0,
    tests: []
  };
  
  // Test 1: Health Check
  const healthCheck = await testEndpoint(
    'Health Check',
    'GET',
    `${BASE_URL}/health`
  );
  results.tests.push({ name: 'Health Check', ...healthCheck });
  if (healthCheck.success) results.passed++; else results.failed++;
  
  // Test 2: Check Calendar Availability
  const availability = await testEndpoint(
    'Check Calendar Availability',
    'POST',
    `${API_BASE}/check-calendar-availability`,
    testData.checkAvailability
  );
  results.tests.push({ name: 'Check Availability', ...availability });
  if (availability.success) results.passed++; else results.failed++;
  
  // Test 3: Book Appointment
  const booking = await testEndpoint(
    'Book Appointment',
    'POST',
    `${API_BASE}/book-appointment`,
    testData.bookAppointment
  );
  results.tests.push({ name: 'Book Appointment', ...booking });
  if (booking.success) results.passed++; else results.failed++;
  
  // Test 4: Webhook - Call Started
  const webhookStarted = await testWebhook(
    'Webhook - Call Started',
    'call_started',
    {
      call_id: 'test_call_123',
      from_number: '+12137725581',
      to_number: '+12136064730',
      direction: 'outbound',
      metadata: {
        contact_name: 'Test User',
        contact_email: 'test@example.com',
        company_name: 'Test Company'
      }
    }
  );
  results.tests.push({ name: 'Webhook - Call Started', ...webhookStarted });
  if (webhookStarted.success) results.passed++; else results.failed++;
  
  // Test 5: Webhook - Call Ended
  const webhookEnded = await testWebhook(
    'Webhook - Call Ended',
    'call_ended',
    {
      call_id: 'test_call_123',
      from_number: '+12137725581',
      to_number: '+12136064730',
      direction: 'outbound',
      duration: 120,
      end_reason: 'user_hangup',
      transcript: 'Test conversation transcript',
      metadata: {
        contact_name: 'Test User',
        contact_email: 'test@example.com',
        company_name: 'Test Company'
      }
    }
  );
  results.tests.push({ name: 'Webhook - Call Ended', ...webhookEnded });
  if (webhookEnded.success) results.passed++; else results.failed++;
  
  // Summary
  log(`\n${'='.repeat(60)}`, 'blue');
  log('📊 Test Summary', 'blue');
  log(`${'='.repeat(60)}`, 'blue');
  log(`✅ Passed: ${results.passed}`, 'green');
  log(`❌ Failed: ${results.failed}`, 'red');
  log(`📝 Total: ${results.tests.length}`, 'yellow');
  
  log('\n📋 Detailed Results:', 'blue');
  results.tests.forEach((test, index) => {
    const status = test.success ? '✅' : '❌';
    log(`${index + 1}. ${status} ${test.name}`, test.success ? 'green' : 'red');
    if (test.error) {
      log(`   Error: ${test.error}`, 'red');
    }
  });
  
  return results;
}

// Run tests
if (require.main === module) {
  runAllTests()
    .then(results => {
      process.exit(results.failed > 0 ? 1 : 0);
    })
    .catch(error => {
      log(`\n💥 Fatal Error: ${error.message}`, 'red');
      console.error(error);
      process.exit(1);
    });
}

module.exports = { runAllTests, testEndpoint, testWebhook };

