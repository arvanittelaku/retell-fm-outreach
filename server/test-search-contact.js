/**
 * Test searching for contact via API to see if it's searchable
 */

require('dotenv').config();

const GHLClient = require('./ghl/client');

async function testSearch() {
  console.log('\n🔍 Testing Contact Search via API\n');
  console.log('='.repeat(70));
  
  const client = new GHLClient(
    process.env.GHL_API_KEY,
    process.env.GHL_LOCATION_ID
  );
  
  const testEmail = 'verify-test-1766479201174@example.com';
  const testPhone = '+12138872283';
  
  console.log('Searching for:', testEmail);
  console.log('Location ID:', process.env.GHL_LOCATION_ID);
  
  // Try different search methods
  console.log('\n📋 Method 1: Search by email in query params...');
  try {
    const result = await client.makeRequest(
      'GET',
      `/contacts/?locationId=${process.env.GHL_LOCATION_ID}&email=${encodeURIComponent(testEmail)}`
    );
    console.log('✅ Search by email worked');
    console.log('Results:', result.contacts?.length || result.data?.length || 0, 'contacts');
    if (result.contacts && result.contacts.length > 0) {
      console.log('Found:', result.contacts[0].email);
    }
  } catch (error) {
    console.log('❌ Search by email failed:', error.message);
  }
  
  console.log('\n📋 Method 2: Search by phone in query params...');
  try {
    const result = await client.makeRequest(
      'GET',
      `/contacts/?locationId=${process.env.GHL_LOCATION_ID}&phone=${encodeURIComponent(testPhone)}`
    );
    console.log('✅ Search by phone worked');
    console.log('Results:', result.contacts?.length || result.data?.length || 0, 'contacts');
    if (result.contacts && result.contacts.length > 0) {
      console.log('Found:', result.contacts[0].phone);
    }
  } catch (error) {
    console.log('❌ Search by phone failed:', error.message);
  }
  
  console.log('\n📋 Method 3: List all contacts and filter...');
  try {
    const result = await client.makeRequest(
      'GET',
      `/contacts/?locationId=${process.env.GHL_LOCATION_ID}`
    );
    const contacts = result.contacts || result.data || [];
    console.log(`✅ Found ${contacts.length} total contacts`);
    
    const found = contacts.find(c => 
      c.email === testEmail || 
      c.email?.toLowerCase() === testEmail.toLowerCase() ||
      c.phone === testPhone
    );
    
    if (found) {
      console.log('✅ Contact found in list!');
      console.log('  ID:', found.id);
      console.log('  Email:', found.email);
      console.log('  Phone:', found.phone);
      console.log('  Name:', found.firstName, found.lastName);
      console.log('  Type:', found.type);
      console.log('  Assigned To:', found.assignedTo || 'NOT SET');
      console.log('  Status:', found.status || 'NOT SET');
    } else {
      console.log('❌ Contact NOT found in list');
      console.log('   This is strange - we can GET it by ID but not find it in list');
    }
  } catch (error) {
    console.log('❌ List contacts failed:', error.message);
  }
  
  // Try to update the contact to make it visible
  console.log('\n📋 Method 4: Try updating contact to trigger visibility...');
  try {
    const contactId = 'ZnEdvhfCvQoS3x5gWmAv';
    // Try updating with a status or other field
    const update = await client.makeRequest(
      'PUT',
      `/contacts/${contactId}`,
      {
        // Try adding status
        status: 'new',
        // Try adding source
        source: 'website'
      }
    );
    console.log('✅ Contact updated');
    console.log('Updated contact:', JSON.stringify(update, null, 2).substring(0, 500));
  } catch (error) {
    console.log('⚠️  Update failed (might be expected):', error.message);
    if (error.response) {
      console.log('   Response:', JSON.stringify(error.response, null, 2).substring(0, 300));
    }
  }
}

testSearch().catch(console.error);

