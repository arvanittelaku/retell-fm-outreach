/**
 * Manual Webhook Test - Simulate call_ended Event
 * 
 * This script manually sends a webhook to test if the endpoint is working
 * and if Google Sheets integration is functioning.
 * 
 * Run: node server/test-webhook-manual.js
 */

require('dotenv').config();
const http = require('http');
const https = require('https');
const { URL } = require('url');

const BASE_URL = process.env.SERVER_URL || 'http://localhost:3000';
const WEBHOOK_URL = `${BASE_URL}/webhook`;

function makeRequest(url, data) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const httpModule = isHttps ? https : http;
    
    const postData = JSON.stringify(data);
    
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    
    const req = httpModule.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body), body });
        } catch (e) {
          resolve({ status: res.statusCode, data: body, body });
        }
      });
    });
    
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function testWebhook() {
  console.log('\n🧪 Testing Webhook Endpoint Manually\n');
  console.log('='.repeat(70));
  console.log(`📡 Webhook URL: ${WEBHOOK_URL}\n`);

  // Simulate a call_ended event with appointment booking
  const testPayload = {
    event: 'call_ended',
    call: {
      call_id: `test_manual_${Date.now()}`,
      direction: 'outbound',
      to_number: '+1234567890',
      from_number: '+12137725581',
      duration: 180,
      end_reason: 'user_hangup',
      transcript: 'Agent: Hi, this is Sarah from Finish Maker. User: Hi, what can I help you with? Agent: I help agencies deliver development work. User: That sounds interesting. Agent: Would you be open to a discovery call? User: Yes. Agent: I can try to book today at 5:30 PM UK time. Should I go ahead? User: Yes, please. Agent: Perfect, you\'re all set.',
      metadata: {
        first_name: 'Test',
        last_name: 'User',
        contact_name: 'Test User',
        email: 'test@example.com',
        contact_email: 'test@example.com',
        company_name: 'Test Marketing Agency'
      },
      tool_calls: [
        {
          tool_name: 'book-appointment',
          function_name: 'book-appointment',
          parameters: {
            date: '2025-12-30',
            time: '17:30',
            timezone: 'Europe/London'
          },
          args: {
            date: '2025-12-30',
            time: '17:30',
            timezone: 'Europe/London'
          }
        }
      ],
      analysis: {
        summary: 'Successfully booked discovery call. High interest expressed.'
      }
    }
  };

  try {
    console.log('📤 Sending test webhook payload...');
    console.log('   Call ID:', testPayload.call.call_id);
    console.log('   Has metadata:', !!testPayload.call.metadata);
    console.log('   Tool calls:', testPayload.call.tool_calls.length);
    console.log('   Appointment booked:', testPayload.call.tool_calls.length > 0);
    console.log('');

    const response = await makeRequest(WEBHOOK_URL, testPayload);

    console.log('✅ Webhook Response:');
    console.log('   Status:', response.status);
    console.log('   Data:', JSON.stringify(response.data, null, 2));
    console.log('');
    console.log('✅ Webhook endpoint is working!');
    console.log('');
    console.log('📋 Next steps:');
    console.log('   1. Check your server logs for:');
    console.log('      - "📞 Call ended:"');
    console.log('      - "💾 Starting to save call summary"');
    console.log('      - "✅ Call summary saved to Google Sheet"');
    console.log('   2. Check your Google Sheet - a new row should appear');
    console.log('   3. If you see errors, check:');
    console.log('      - GOOGLE_SHEETS_SPREADSHEET_ID is set in .env');
    console.log('      - google-sheets-credentials.json exists');
    console.log('      - Google Sheets API is enabled in GCP');

  } catch (error) {
    console.error('❌ Webhook Test Failed:');
    console.error('   Error:', error.message);
    console.error('');
    console.error('   Make sure your server is running on:', BASE_URL);
    console.error('   Check server logs for more details.');
  }
}

// Run test
testWebhook().catch(console.error);

