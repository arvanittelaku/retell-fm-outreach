/**
 * Test booking with multiple different time slots
 * Tries various dates and times to find an available slot
 */

require('dotenv').config();

const GHLCalendar = require('./ghl/calendar');
const GHLContacts = require('./ghl/contacts');

const calendar = new GHLCalendar(
  process.env.GHL_API_KEY,
  process.env.GHL_LOCATION_ID,
  process.env.GHL_CALENDAR_ID
);

const contacts = new GHLContacts(
  process.env.GHL_API_KEY,
  process.env.GHL_LOCATION_ID
);

// Generate multiple test slots
function generateTestSlots() {
  const slots = [];
  const today = new Date();
  
  // Try slots over the next 7 days
  for (let dayOffset = 1; dayOffset <= 7; dayOffset++) {
    const testDate = new Date(today);
    testDate.setDate(today.getDate() + dayOffset);
    const dateStr = testDate.toISOString().split('T')[0];
    
    // Try different times throughout the day
    const times = [
      '09:00', '10:00', '11:00', '12:00', 
      '13:00', '14:00', '15:00', '16:00', '17:00'
    ];
    
    times.forEach(time => {
      slots.push({
        date: dateStr,
        time: time,
        timezone: 'America/New_York'
      });
    });
  }
  
  return slots;
}

async function testBookingSlots() {
  console.log('🔍 Testing Multiple Booking Slots\n');
  console.log('='.repeat(70));
  
  // Create a test contact first
  console.log('\n📞 Creating test contact...');
  let contact;
  try {
    contact = await contacts.findOrCreateContact(
      `+1234567${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      `test-${Date.now()}@example.com`,
      'Test Booking User',
      'Test Company'
    );
    console.log(`✅ Contact created: ${contact.id}`);
  } catch (error) {
    console.error('❌ Failed to create contact:', error.message);
    return;
  }
  
  const slots = generateTestSlots();
  console.log(`\n📅 Testing ${slots.length} different time slots...\n`);
  
  let successCount = 0;
  let failCount = 0;
  const successfulSlots = [];
  const failedSlots = [];
  
  // Test first 20 slots (to avoid too many API calls)
  const slotsToTest = slots.slice(0, 20);
  
  for (let i = 0; i < slotsToTest.length; i++) {
    const slot = slotsToTest[i];
    console.log(`\n[${i + 1}/${slotsToTest.length}] Testing: ${slot.date} at ${slot.time} ${slot.timezone}`);
    
    try {
      const appointment = await calendar.createAppointment(
        contact.id,
        slot.date,
        slot.time,
        slot.timezone,
        'Test Discovery Call',
        'Testing slot availability'
      );
      
      console.log(`✅ SUCCESS! Appointment created: ${appointment.id || 'created'}`);
      successfulSlots.push(slot);
      successCount++;
      
      // If we found one that works, we can stop
      console.log('\n🎉 Found an available slot! Stopping tests.');
      break;
      
    } catch (error) {
      const errorMsg = error.response?.message || error.message || 'Unknown error';
      
      if (errorMsg.includes('slot') && errorMsg.includes('no longer available')) {
        console.log(`❌ Slot unavailable: ${errorMsg}`);
        failedSlots.push({ ...slot, reason: 'Slot unavailable' });
      } else if (errorMsg.includes('Contact')) {
        console.log(`❌ Contact error: ${errorMsg}`);
        failedSlots.push({ ...slot, reason: 'Contact issue' });
      } else {
        console.log(`❌ Error: ${errorMsg}`);
        failedSlots.push({ ...slot, reason: errorMsg });
      }
      failCount++;
    }
    
    // Small delay between requests to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  // Summary
  console.log('\n' + '='.repeat(70));
  console.log('\n📊 TEST SUMMARY\n');
  console.log(`✅ Successful bookings: ${successCount}`);
  console.log(`❌ Failed bookings: ${failCount}`);
  
  if (successfulSlots.length > 0) {
    console.log('\n✅ AVAILABLE SLOTS FOUND:');
    successfulSlots.forEach(slot => {
      console.log(`   - ${slot.date} at ${slot.time} ${slot.timezone}`);
    });
  } else {
    console.log('\n❌ No available slots found in tested range.');
    console.log('\n💡 Possible reasons:');
    console.log('   1. Calendar has business hours restrictions');
    console.log('   2. Calendar has blocked time slots');
    console.log('   3. All tested slots are already booked');
    console.log('   4. Calendar configuration issue');
    console.log('\n🔧 Next steps:');
    console.log('   1. Check GHL calendar settings (business hours)');
    console.log('   2. Check if calendar has availability restrictions');
    console.log('   3. Try booking manually in GHL dashboard to verify calendar works');
    console.log('   4. Check calendar ID is correct');
  }
  
  if (failedSlots.length > 0 && failedSlots.length <= 5) {
    console.log('\n❌ Failed slots (first 5):');
    failedSlots.slice(0, 5).forEach(slot => {
      console.log(`   - ${slot.date} at ${slot.time}: ${slot.reason}`);
    });
  }
}

// Run the test
testBookingSlots().catch(error => {
  console.error('\n💥 Fatal error:', error);
  process.exit(1);
});

