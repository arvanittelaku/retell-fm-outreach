/**
 * Script to import Twilio phone number into Retell.ai via SIP trunking
 * 
 * Usage:
 *   node import-phone-number.js
 * 
 * Make sure to set environment variables:
 *   RETELL_API_KEY=your_retell_api_key
 *   TWILIO_PHONE_NUMBER=+1234567890
 *   TWILIO_SIP_URI=sip:us-east.sip.twilio.com
 *   TWILIO_SIP_USERNAME=optional_username
 *   TWILIO_SIP_PASSWORD=optional_password
 */

require('dotenv').config();
// Using Node.js built-in fetch (available in Node 18+)
// If using Node < 18, install node-fetch: npm install node-fetch@2

const RETELL_API_KEY = process.env.RETELL_API_KEY;
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;
const TWILIO_SIP_URI = process.env.TWILIO_SIP_URI;
const TWILIO_SIP_USERNAME = process.env.TWILIO_SIP_USERNAME;
const TWILIO_SIP_PASSWORD = process.env.TWILIO_SIP_PASSWORD;

async function importPhoneNumber() {
  // Validate required environment variables
  if (!RETELL_API_KEY) {
    console.error('Error: RETELL_API_KEY is not set in environment variables');
    process.exit(1);
  }

  if (!TWILIO_PHONE_NUMBER) {
    console.error('Error: TWILIO_PHONE_NUMBER is not set in environment variables');
    process.exit(1);
  }

  if (!TWILIO_SIP_URI) {
    console.error('Error: TWILIO_SIP_URI is not set in environment variables');
    process.exit(1);
  }

  // Prepare request payload
  const payload = {
    phone_number: TWILIO_PHONE_NUMBER,
    sip_uri: TWILIO_SIP_URI
  };

  // Add credentials if provided (optional - only if using username/password auth)
  if (TWILIO_SIP_USERNAME && TWILIO_SIP_PASSWORD) {
    payload.sip_username = TWILIO_SIP_USERNAME;
    payload.sip_password = TWILIO_SIP_PASSWORD;
  }

  console.log('Importing phone number to Retell.ai...');
  console.log('Phone Number:', TWILIO_PHONE_NUMBER);
  console.log('SIP URI:', TWILIO_SIP_URI);
  console.log('Using authentication:', TWILIO_SIP_USERNAME ? 'Username/Password' : 'IP Whitelisting');

  try {
    const response = await fetch('https://api.retellai.com/import-phone-number', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RETELL_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Error importing phone number:');
      console.error('Status:', response.status);
      console.error('Response:', JSON.stringify(result, null, 2));
      process.exit(1);
    }

    console.log('\n✅ Phone number imported successfully!');
    console.log('Phone Number ID:', result.phone_number_id);
    console.log('Phone Number:', result.phone_number);
    console.log('Status:', result.status);
    console.log('\nNext steps:');
    console.log('1. Go to Retell.ai dashboard');
    console.log('2. Assign this phone number to your agent');
    console.log('3. Test inbound and outbound calls');

  } catch (error) {
    console.error('Error making API request:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// Run the import
importPhoneNumber();

