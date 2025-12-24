/**
 * Test to understand why contacts created via API aren't visible in dashboard
 * This will try different approaches to make contacts visible
 */

require('dotenv').config();

const GHLClient = require('./ghl/client');

async function testContactVisibility() {
  console.log('\n🔍 Testing Contact Visibility Issue\n');
  console.log('='.repeat(70));
  
  const client = new GHLClient(
    process.env.GHL_API_KEY,
    process.env.GHL_LOCATION_ID
  );
  
  // Get the contact we created
  const contactId = 'ZnEdvhfCvQoS3x5gWmAv';
  
  console.log('Contact ID:', contactId);
  console.log('Location ID:', process.env.GHL_LOCATION_ID);
  
  // Step 1: Get full contact details
  console.log('\n📋 Step 1: Getting full contact details...');
  try {
    const contact = await client.makeRequest('GET', `/contacts/${contactId}`);
    console.log('✅ Contact retrieved via API');
    console.log('Full contact data:', JSON.stringify(contact, null, 2));
    
    // Check for visibility-related fields
    console.log('\n🔍 Checking visibility-related fields:');
    console.log('  assignedTo:', contact.contact?.assignedTo || 'NOT SET');
    console.log('  source:', contact.contact?.createdBy?.source || 'NOT SET');
    console.log('  type:', contact.contact?.type || 'NOT SET');
    console.log('  status:', contact.contact?.status || 'NOT SET');
    console.log('  visibility:', contact.contact?.visibility || 'NOT SET');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  // Step 2: Try to update contact with assignedTo (if we can find a user ID)
  console.log('\n📋 Step 2: Checking if we need to assign the contact...');
  console.log('⚠️  Note: We would need a user ID to assign the contact');
  console.log('   This might require getting the location owner or admin user ID');
  
  // Step 3: Check location settings
  console.log('\n📋 Step 3: Checking location details...');
  try {
    const location = await client.makeRequest('GET', `/locations/${process.env.GHL_LOCATION_ID}`);
    console.log('✅ Location retrieved');
    console.log('Location name:', location.location?.name || location.name);
    console.log('Location ID:', location.location?.id || location.id);
  } catch (error) {
    console.log('⚠️  Could not retrieve location details:', error.message);
  }
  
  console.log('\n' + '='.repeat(70));
  console.log('\n💡 Possible Solutions:');
  console.log('1. Wait a few minutes - GHL may need time to sync');
  console.log('2. Refresh the GHL dashboard page');
  console.log('3. Check if contacts are in a different location/sub-account');
  console.log('4. Check API key permissions - ensure it has "View Contacts" permission');
  console.log('5. Try creating a contact manually in GHL and compare the fields');
  console.log('6. Contact GHL support - this might be a known API visibility issue');
}

testContactVisibility().catch(console.error);

