/**
 * Test to verify contacts and appointments are actually created in GHL
 * This will create a test contact/appointment and then try to verify it exists
 */

require('dotenv').config();

const GHLContacts = require('./ghl/contacts');
const GHLCalendar = require('./ghl/calendar');

async function verifyGHLIntegration() {
  console.log('\n🔍 Verifying GHL Integration\n');
  console.log('='.repeat(70));
  
  // Initialize clients
  const contacts = new GHLContacts(
    process.env.GHL_API_KEY,
    process.env.GHL_LOCATION_ID
  );
  
  const calendar = new GHLCalendar(
    process.env.GHL_API_KEY,
    process.env.GHL_LOCATION_ID,
    process.env.GHL_CALENDAR_ID
  );
  
  console.log('✅ Clients initialized');
  console.log('Location ID:', process.env.GHL_LOCATION_ID);
  console.log('Calendar ID:', process.env.GHL_CALENDAR_ID);
  console.log('API Key:', process.env.GHL_API_KEY ? 'Set (hidden)' : '❌ MISSING');
  
  // Generate unique test data
  const timestamp = Date.now();
  const testEmail = `verify-test-${timestamp}@example.com`;
  const testPhone = `+1213${Math.floor(Math.random() * 10000000).toString().padStart(7, '0')}`;
  const testName = `Verify Test ${timestamp}`;
  
  console.log('\n📝 Test Data:');
  console.log('  Name:', testName);
  console.log('  Email:', testEmail);
  console.log('  Phone:', testPhone);
  
  // Step 1: Create contact
  console.log('\n📞 Step 1: Creating contact in GHL...');
  try {
    const contact = await contacts.findOrCreateContact(
      testPhone,
      testEmail,
      testName,
      'Test Company'
    );
    
    console.log('✅ Contact created/found:', contact.id);
    console.log('   Contact data:', JSON.stringify(contact, null, 2));
    
    // Step 2: Try to find the contact we just created
    console.log('\n🔍 Step 2: Verifying contact exists...');
    try {
      const foundContact = await contacts.findContact(testPhone, testEmail);
      if (foundContact && foundContact.id) {
        console.log('✅ Contact verified! Found in GHL:', foundContact.id);
        console.log('   Contact details:', JSON.stringify(foundContact, null, 2));
      } else {
        console.log('⚠️  Contact created but not found when searching');
        console.log('   This might be normal if GHL needs time to index');
      }
    } catch (findError) {
      console.log('⚠️  Could not verify contact (search may have limitations):', findError.message);
    }
    
    // Step 3: Create appointment
    console.log('\n📅 Step 3: Creating appointment in GHL...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const testDate = tomorrow.toISOString().split('T')[0];
    const testTime = '14:00';
    
    try {
      const appointment = await calendar.createAppointment(
        contact.id,
        testDate,
        testTime,
        'America/New_York',
        'Verification Test Appointment',
        'This is a test appointment to verify GHL integration'
      );
      
      console.log('✅ Appointment created:', appointment.id || 'created');
      console.log('   Appointment data:', JSON.stringify(appointment, null, 2));
      
      console.log('\n🎯 VERIFICATION COMPLETE');
      console.log('='.repeat(70));
      console.log('\n📋 Next Steps:');
      console.log('1. Go to GHL Dashboard → Contacts');
      console.log(`2. Search for: ${testEmail} or ${testPhone}`);
      console.log(`3. Check if contact "${testName}" exists`);
      console.log(`4. Go to Calendar → Check for appointment on ${testDate} at ${testTime}`);
      console.log('\n✅ If you see the contact and appointment in GHL, integration is working!');
      console.log('❌ If not, check server console for GHL API errors');
      
    } catch (apptError) {
      console.error('❌ Failed to create appointment:', apptError.message);
      console.error('   Error details:', apptError.response || apptError);
      console.log('\n⚠️  Contact was created but appointment failed');
      console.log('   Check GHL API permissions and calendar settings');
    }
    
  } catch (contactError) {
    console.error('❌ Failed to create contact:', contactError.message);
    console.error('   Status:', contactError.status);
    console.error('   Error details:', contactError.response || contactError);
    console.log('\n⚠️  Check:');
    console.log('   1. GHL_API_KEY is correct');
    console.log('   2. GHL_LOCATION_ID is correct');
    console.log('   3. API key has permissions to create contacts');
    console.log('   4. Location allows contact creation');
  }
}

verifyGHLIntegration().catch(console.error);

