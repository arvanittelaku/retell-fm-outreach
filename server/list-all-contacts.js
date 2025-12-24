/**
 * List all contacts in GHL to verify they exist
 */

require('dotenv').config();

const GHLClient = require('./ghl/client');

async function listContacts() {
  console.log('\n📋 Listing All Contacts in GHL\n');
  console.log('='.repeat(70));
  
  const client = new GHLClient(
    process.env.GHL_API_KEY,
    process.env.GHL_LOCATION_ID
  );
  
  console.log('Location ID:', process.env.GHL_LOCATION_ID);
  console.log('\nFetching contacts...\n');
  
  try {
    const result = await client.makeRequest(
      'GET',
      `/contacts/?locationId=${process.env.GHL_LOCATION_ID}`
    );
    
    const contacts = result.contacts || result.data || [];
    
    console.log(`✅ Found ${contacts.length} contacts in this location\n`);
    console.log('='.repeat(70));
    
    // Show first 10 contacts
    contacts.slice(0, 10).forEach((contact, index) => {
      console.log(`\n${index + 1}. ${contact.firstName || ''} ${contact.lastName || ''}`.trim() || '(No name)');
      console.log(`   ID: ${contact.id}`);
      console.log(`   Email: ${contact.email || '(no email)'}`);
      console.log(`   Phone: ${contact.phone || '(no phone)'}`);
      console.log(`   Type: ${contact.type || 'unknown'}`);
      console.log(`   Tags: ${contact.tags ? contact.tags.join(', ') : 'none'}`);
      console.log(`   Created: ${contact.dateAdded || contact.createdAt || 'unknown'}`);
      console.log(`   Location: ${contact.locationId}`);
    });
    
    if (contacts.length > 10) {
      console.log(`\n... and ${contacts.length - 10} more contacts`);
    }
    
    // Check for test contacts
    console.log('\n' + '='.repeat(70));
    console.log('\n🔍 Searching for test contacts...\n');
    
    const testContacts = contacts.filter(c => 
      c.email && c.email.includes('test') ||
      c.email && c.email.includes('verify') ||
      c.tags && (c.tags.includes('cold call') || c.tags.includes('finish maker'))
    );
    
    if (testContacts.length > 0) {
      console.log(`✅ Found ${testContacts.length} test contacts:\n`);
      testContacts.forEach((contact, index) => {
        console.log(`${index + 1}. ${contact.firstName || ''} ${contact.lastName || ''}`.trim());
        console.log(`   Email: ${contact.email}`);
        console.log(`   Phone: ${contact.phone}`);
        console.log(`   ID: ${contact.id}`);
        console.log(`   Created: ${contact.dateAdded || contact.createdAt}`);
        console.log('');
      });
    } else {
      console.log('⚠️  No test contacts found in the list');
      console.log('   (They might be in a different location or filtered out)');
    }
    
    console.log('\n' + '='.repeat(70));
    console.log('\n💡 To find these in GHL Dashboard:');
    console.log('1. Make sure you\'re in Location:', process.env.GHL_LOCATION_ID);
    console.log('2. Go to Contacts tab (not Smart Lists)');
    console.log('3. Remove all filters');
    console.log('4. Search for the email or phone numbers shown above');
    console.log('5. Sort by "Created" date (newest first)');
    
  } catch (error) {
    console.error('❌ Error listing contacts:', error.message);
    console.error('   Status:', error.status);
    if (error.response) {
      console.error('   Response:', JSON.stringify(error.response, null, 2));
    }
  }
}

listContacts().catch(console.error);

