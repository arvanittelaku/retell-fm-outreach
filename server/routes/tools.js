const express = require('express');
const router = express.Router();
const GHLCalendar = require('../ghl/calendar');
const GHLContacts = require('../ghl/contacts');

// Initialize GHL clients
let calendar, contacts;

// Validate environment variables are set (should be validated in server.js, but double-check here)
if (!process.env.GHL_API_KEY || !process.env.GHL_LOCATION_ID || !process.env.GHL_CALENDAR_ID) {
  console.error('❌ ERROR: GHL environment variables not set. Server should not have started.');
  throw new Error('GHL configuration missing');
}

try {
  calendar = new GHLCalendar(
    process.env.GHL_API_KEY,
    process.env.GHL_LOCATION_ID,
    process.env.GHL_CALENDAR_ID
  );

  contacts = new GHLContacts(
    process.env.GHL_API_KEY,
    process.env.GHL_LOCATION_ID
  );
  
  console.log('✅ GHL clients initialized successfully');
} catch (error) {
  console.error('❌ ERROR: Failed to initialize GHL clients:', error);
  throw error; // Fail fast - don't start server with broken GHL clients
}

// Endpoint 1: Check Calendar Availability
router.post('/check-calendar-availability', async (req, res) => {
  try {
    // Handle both parameter formats:
    // 1. Direct: { date: "...", time: "...", timezone: "..." }
    // 2. Nested in args: { args: { date: "...", time: "...", timezone: "..." } }
    // Retell.ai may send parameters in either format depending on "Payload: args only" toggle
    const params = req.body.args || req.body;
    const { date, time, timezone } = params;
    
    // EXTENSIVE LOGGING FOR REAL CALL DEBUGGING
    console.log(`\n${'='.repeat(80)}`);
    console.log(`[${req.id || 'no-id'}] 🔍 CHECK CALENDAR AVAILABILITY REQUEST`);
    console.log(`${'='.repeat(80)}`);
    console.log(`[${req.id || 'no-id'}] 📋 FULL REQUEST BODY:`, JSON.stringify(req.body, null, 2));
    console.log(`[${req.id || 'no-id'}] 📋 REQUEST HEADERS:`, JSON.stringify(req.headers, null, 2));
    console.log(`[${req.id || 'no-id'}] 📋 REQUEST QUERY:`, JSON.stringify(req.query, null, 2));
    console.log(`[${req.id || 'no-id'}] 📋 REQUEST METHOD:`, req.method);
    console.log(`[${req.id || 'no-id'}] 📋 REQUEST URL:`, req.url);
    console.log(`[${req.id || 'no-id'}] 🔍 EXTRACTED PARAMS (from req.body.args || req.body):`, { date, time, timezone });
    console.log(`[${req.id || 'no-id'}] 🔍 PARAM EXTRACTION LOGIC:`, {
      'req.body.args exists': !!req.body.args,
      'req.body exists': !!req.body,
      'Using': req.body.args ? 'req.body.args' : 'req.body'
    });
    console.log(`${'='.repeat(80)}\n`);
    
    // Validate required parameters
    if (!date || !time || !timezone) {
      return res.status(400).json({
        available: false,
        message: "Missing required parameters: date, time, timezone"
      });
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({
        available: false,
        message: "Invalid date format. Please use YYYY-MM-DD format."
      });
    }

    // Validate time format (HH:MM)
    const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(time)) {
      return res.status(400).json({
        available: false,
        message: "Invalid time format. Please use HH:MM format (24-hour)."
      });
    }

    // Validate date is not in the past
    const requestedDate = new Date(`${date}T${time}`);
    if (requestedDate < new Date()) {
      return res.status(400).json({
        available: false,
        message: "Cannot check availability for past dates. Please select a future date."
      });
    }

    // Check if calendar client is initialized
    if (!calendar) {
      return res.status(500).json({
        available: false,
        message: "Calendar service is not available. Please try again later."
      });
    }

    // Check availability in GHL
    const result = await calendar.checkAvailability(date, time, timezone);
    
    res.json({
      available: result.available,
      message: result.message || (result.available 
        ? "That time slot is available" 
        : "That time slot is not available. Would you like to try another time?")
    });
  } catch (error) {
    console.error('Error checking availability:', error);
    res.json({
      available: false,
      message: "I'm having trouble checking availability. Could you suggest another time?"
    });
  }
});

// Endpoint 2: Book Appointment
router.post('/book-appointment', async (req, res) => {
  try {
    // Handle both parameter formats:
    // 1. Direct: { contact_phone: "...", date: "...", ... }
    // 2. Nested in args: { args: { contact_phone: "...", date: "...", ... } }
    // Retell.ai may send parameters in either format depending on "Payload: args only" toggle
    const params = req.body.args || req.body;
    
    const {
      contact_name,
      contact_email,
      contact_phone,
      company_name,
      date,
      time,
      timezone,
      notes
    } = params;

    // Log full request body for debugging
    console.log(`[${req.id || 'no-id'}] Full request body:`, JSON.stringify(req.body, null, 2));
    console.log(`[${req.id || 'no-id'}] Extracted params:`, { 
      contact_name, 
      contact_email, 
      contact_phone,
      date, 
      time,
      timezone
    });

    // Validate required fields (phone, date, time, timezone are required)
    // Name and email are optional - will be handled gracefully if missing
    if (!contact_phone || !date || !time || !timezone) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: contact_phone, date, time, timezone"
      });
    }

    // Validate email format (only if email is provided)
    if (contact_email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contact_email)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email format"
        });
      }
    }

    // Validate phone format (E.164: +1234567890)
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phoneRegex.test(contact_phone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone format. Please use E.164 format (e.g., +1234567890)"
      });
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format. Please use YYYY-MM-DD format."
      });
    }

    // Validate time format
    const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(time)) {
      return res.status(400).json({
        success: false,
        message: "Invalid time format. Please use HH:MM format (24-hour)."
      });
    }

    // Validate date is in the future
    const requestedDate = new Date(`${date}T${time}`);
    if (requestedDate < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Cannot book appointments in the past. Please select a future date."
      });
    }

    // Check if clients are initialized
    if (!contacts || !calendar) {
      return res.status(500).json({
        success: false,
        message: "Service is not available. Please try again later."
      });
    }

    // EXTENSIVE LOGGING FOR REAL CALL DEBUGGING
    console.log(`\n${'='.repeat(80)}`);
    console.log(`[${req.id || 'no-id'}] 📅 BOOK APPOINTMENT REQUEST`);
    console.log(`${'='.repeat(80)}`);
    console.log(`[${req.id || 'no-id'}] 📋 FULL REQUEST BODY:`, JSON.stringify(req.body, null, 2));
    console.log(`[${req.id || 'no-id'}] 📋 REQUEST HEADERS:`, JSON.stringify(req.headers, null, 2));
    console.log(`[${req.id || 'no-id'}] 📋 REQUEST QUERY:`, JSON.stringify(req.query, null, 2));
    console.log(`[${req.id || 'no-id'}] 📋 REQUEST METHOD:`, req.method);
    console.log(`[${req.id || 'no-id'}] 📋 REQUEST URL:`, req.url);
    console.log(`[${req.id || 'no-id'}] 🔍 EXTRACTED PARAMS (from req.body.args || req.body):`, {
      contact_phone,
      contact_name,
      contact_email,
      date,
      time,
      timezone,
      company_name,
      notes
    });
    console.log(`[${req.id || 'no-id'}] 🔍 PARAM EXTRACTION LOGIC:`, {
      'req.body.args exists': !!req.body.args,
      'req.body exists': !!req.body,
      'Using': req.body.args ? 'req.body.args' : 'req.body'
    });
    console.log(`${'='.repeat(80)}\n`);

    // Find or create contact in GHL
    // Handle missing name/email gracefully:
    // - If name missing: use phone number as identifier or "Guest"
    // - If email missing: use placeholder or skip (GHL may require it)
    const finalName = contact_name || `Contact ${contact_phone.slice(-4)}`;
    const finalEmail = contact_email || `no-email-${contact_phone.replace(/[^0-9]/g, '')}@finishmaker.placeholder`;
    
    console.log(`[${req.id || 'no-id'}] 📝 FINAL CONTACT INFO:`, {
      finalName,
      finalEmail,
      'nameWasMissing': !contact_name,
      'emailWasMissing': !contact_email
    });
    
    const contact = await contacts.findOrCreateContact(
      contact_phone,
      contact_email || finalEmail, // Use placeholder if email missing (GHL may require it)
      finalName,
      company_name
    );

    // Create appointment in GHL
    const appointment = await calendar.createAppointment(
      contact.id,
      date,
      time,
      timezone,
      'Finish Maker Discovery Call',
      notes || `Discovery call for ${company_name || contact_name}`
    );

    // Update contact custom fields (if field ID is configured)
    if (process.env.GHL_CALL_STATUS_FIELD_ID) {
      await contacts.updateContact(contact.id, {
        customFields: [
          {
            id: process.env.GHL_CALL_STATUS_FIELD_ID,
            value: 'Appointment Booked'
          }
        ],
        tags: ['Cold Call', 'Finish Maker', 'Appointment Booked']
      });
    }

    res.json({
      success: true,
      appointment_id: appointment.id || 'created',
      message: "Appointment booked successfully"
    });
  } catch (error) {
    console.error('Error booking appointment:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      response: error.response?.data || error.response
    });
    
    // Handle specific GHL errors with better messages
    let errorMessage = "I'm having trouble booking the appointment. Let me try again or we can schedule this manually.";
    
    if (error.status === 400) {
      const ghlMessage = error.response?.message || error.message || '';
      
      if (ghlMessage.includes('slot') && ghlMessage.includes('no longer available')) {
        errorMessage = "I'm sorry, that time slot is no longer available. Would you like to try a different time?";
      } else if (ghlMessage.includes('Contact with id') && ghlMessage.includes('not found')) {
        errorMessage = "I'm having trouble finding your contact information. Let me try again.";
      } else if (ghlMessage.includes('duplicated contacts')) {
        errorMessage = "I'm having trouble with the contact information. Let me try again.";
      }
    }
    
    res.json({
      success: false,
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;

