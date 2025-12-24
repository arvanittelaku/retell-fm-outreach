/**
 * Test to find and verify contacts in GHL
 * This will try to retrieve the contact we just created
 */

require('dotenv').config();

const GHLContacts = require('./ghl/contacts');
const GHLClient = require('./ghl/client');

async function findContact() {
  console.log('\n🔍 Finding Contacts in GHL\n');
  console.log('='.repeat(70));
  
  const client = new GHLClient(
    process.env.GHL_API_KEY,
    process.env.GHL_LOCATION_ID
  );
  
  console.log('Location ID:', process.env.GHL_LOCATION_ID);
  console.log('API Key:', process.env.GHL_API_KEY ? 'Set' : '❌ MISSING');
  
  // Try to get the contact we just created
  const testContactId = 'ZnEdvhfCvQoS3x5gWmAv';
  const testEmail = 'verify-test-1766479201174@example.com';
  const testPhone = '+12138872283';
  
  console.log('\n📞 Step 1: Trying to GET the contact we created...');
  console.log('Contact ID:', testContactId);
  
  try {
    // Try GET /contacts/{contactId}
    const contact = await client.makeRequest(
      'GET',
      `/contacts/${testContactId}`
    );
    
    console.log('✅ Contact found via GET:');
    console.log(JSON.stringify(contact, null, 2));
    
    if (contact.contact) {
      console.log('\n📋 Contact Details:');
      console.log('  Name:', contact.contact.firstName, contact.contact.lastName);
      console.log('  Email:', contact.contact.email);
      console.log('  Phone:', contact.contact.phone);
      console.log('  Location ID:', contact.contact.locationId);
      console.log('  Tags:', contact.contact.tags);
    }
    
  } catch (error) {
    console.error('❌ Could not retrieve contact:', error.message);
    console.error('   Status:', error.status);
    if (error.response) {
      console.error('   Response:', JSON.stringify(error.response, null, 2));
    }
  }
  
  // Try to list contacts
  console.log('\n📋 Step 2: Trying to list contacts in this location...');
  
  try {
    // Try different endpoint formats
    const endpoints = [
      `/contacts/?locationId=${process.env.GHL_LOCATION_ID}`,
      `/contacts/`,
      `/locations/${process.env.GHL_LOCATION_ID}/contacts/`,
    ];
    
    for (const endpoint of endpoints) {
      try {
        console.log(`\n   Trying: GET ${endpoint}`);
        const result = await client.makeRequest('GET', endpoint);
        
        console.log('   ✅ Success!');
        if (result.contacts && Array.isArray(result.contacts)) {
          console.log(`   Found ${result.contacts.length} contacts`);
          if (result.contacts.length > 0) {
            console.log('   First contact:', {
              id: result.contacts[0].id,
              name: result.contacts[0].firstName + ' ' + result.contacts[0].lastName,
              email: result.contacts[0].email,
              phone: result.contacts[0].phone,
              locationId: result.contacts[0].locationId
            });
          }
        } else if (result.data && Array.isArray(result.data)) {
          console.log(`   Found ${result.data.length} contacts`);
        } else {
          console.log('   Response structure:', Object.keys(result));
          console.log('   Full response:', JSON.stringify(result, null, 2).substring(0, 500));
        }
        break; // If one works, stop trying others
      } catch (err) {
        console.log(`   ❌ Failed: ${err.status || err.message}`);
      }
    }
  } catch (error) {
    console.error('❌ Could not list contacts:', error.message);
  }
  
  // Try searching by email
  console.log('\n🔍 Step 3: Trying to search for contact by email...');
  const contacts = new GHLContacts(
    process.env.GHL_API_KEY,
    process.env.GHL_LOCATION_ID
  );
  
  try {
    const found = await contacts.findContact(testPhone, testEmail);
    if (found && found.id) {
      console.log('✅ Contact found via search:');
      console.log(JSON.stringify(found, null, 2));
    } else {
      console.log('⚠️  Search returned:', found);
    }
  } catch (error) {
    console.error('❌ Search failed:', error.message);
  }
  
  console.log('\n' + '='.repeat(70));
  console.log('\n💡 Troubleshooting:');
  console.log('1. Check if Location ID matches:', process.env.GHL_LOCATION_ID);
  console.log('2. Check if you\'re viewing the same location in GHL dashboard');
  console.log('3. Check if contacts are in a different view (All Contacts vs Smart Lists)');
  console.log('4. Check if there are filters applied in GHL');
  console.log('5. Try refreshing the GHL page');
}

findContact().catch(console.error);

