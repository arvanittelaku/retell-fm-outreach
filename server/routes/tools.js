const express = require('express');
const router = express.Router();
const GHLCalendar = require('../ghl/calendar');
const GHLContacts = require('../ghl/contacts');
const { formatInTimeZone } = require('date-fns-tz');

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

    // Validate timezone format (IANA: America/New_York, not EST/PST)
    // IANA format: Continent/City (e.g., America/New_York, Europe/London)
    const ianaTimezoneRegex = /^[A-Za-z_]+\/[A-Za-z_]+$/;
    const commonNonIANA = ['EST', 'PST', 'CST', 'MST', 'EDT', 'PDT', 'CDT', 'MDT', 'UTC', 'GMT'];
    if (commonNonIANA.includes(timezone.toUpperCase()) || !ianaTimezoneRegex.test(timezone)) {
      return res.status(400).json({
        available: false,
        message: "Invalid timezone format. Please use IANA format (e.g., America/New_York, not EST)."
      });
    }

    // Validate date is not in the past
    const now = new Date();
    const requestedDate = new Date(`${date}T${time}`);
    if (requestedDate < now) {
      return res.status(400).json({
        available: false,
        message: "Cannot check availability for past dates. Please select a future date."
      });
    }

    // Validate time buffer (flexible: 2 hours for most times, 1 hour for last appointment 6:30pm)
    // This prevents false hope - if time is too soon, mark as unavailable BEFORE checking calendar
    const timeDifferenceMs = requestedDate.getTime() - now.getTime();
    const timeDifferenceMinutes = Math.floor(timeDifferenceMs / (1000 * 60));
    const [timeHour, timeMinute] = time.split(':').map(Number);
    const isLastAppointment = timeHour === 18 && timeMinute === 30; // 6:30pm
    
    if (isLastAppointment) {
      // Last appointment (6:30pm) - require at least 1 hour notice
      if (timeDifferenceMinutes < 60) {
        return res.json({
          available: false,
          message: "I need at least 1 hour notice for appointments. The latest appointment time is 6:30 PM. Would you like to book for tomorrow or next week instead?"
        });
      }
    } else {
      // All other times - require 2 hours buffer
      if (timeDifferenceMinutes < 120) {
        return res.json({
          available: false,
          message: "I need at least 2 hours notice for appointments. Would you like to book for a later time today, or would tomorrow work better?"
        });
      }
    }

    // Check if calendar client is initialized
    if (!calendar) {
      return res.status(500).json({
        available: false,
        message: "Calendar service is not available. Please try again later."
      });
    }

    // Check availability in GHL (only if time buffer is satisfied)
    const result = await calendar.checkAvailability(date, time, timezone);
    
    // Handle null availability (unable to verify)
    if (result.available === null) {
      return res.json({
        available: null,
        message: result.message || "I can't verify availability right now. Please ask the user to choose another time or day."
      });
    }
    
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

    // Check if dynamic variables are unresolved (e.g., "{{email}}", "{{first_name}}")
    // Retell.ai should resolve these, but if they're not resolved, treat as missing
    const isUnresolvedVariable = (value) => {
      if (!value || typeof value !== 'string') return false;
      return value.trim().startsWith('{{') && value.trim().endsWith('}}');
    };

    // Handle unresolved dynamic variables - treat as missing
    const resolvedContactName = (contact_name && !isUnresolvedVariable(contact_name)) ? contact_name : null;
    const resolvedCompanyName = (company_name && !isUnresolvedVariable(company_name)) ? company_name : null;
    const resolvedContactEmail = (contact_email && !isUnresolvedVariable(contact_email)) ? contact_email : null;

    // Validate email format (only if email is provided and resolved)
    if (resolvedContactEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(resolvedContactEmail)) {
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

    // Validate and correct date if it's in the past or wrong year
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const currentYear = now.getFullYear();
    
    // Extract year from date
    const dateYear = parseInt(date.split('-')[0]);
    
    // If date is in the past or clearly wrong year (2024, 2023, etc.), correct it
    if (date < today || dateYear < currentYear) {
      console.warn(`[${req.id || 'no-id'}] ⚠️ Date ${date} is in the past or wrong year. Using today's date ${today} instead.`);
      date = today;
    }
    
    // If date year is way in the past (more than 1 year), definitely wrong
    if (dateYear < currentYear - 1) {
      console.warn(`[${req.id || 'no-id'}] ⚠️ Date ${date} appears to be wrong year (${dateYear}). Using today's date ${today} instead.`);
      date = today;
    }

    // Validate time format
    const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(time)) {
      return res.status(400).json({
        success: false,
        message: "Invalid time format. Please use HH:MM format (24-hour)."
      });
    }

    // Validate timezone format (IANA: America/New_York, not EST/PST)
    const ianaTimezoneRegex = /^[A-Za-z_]+\/[A-Za-z_]+$/;
    const commonNonIANA = ['EST', 'PST', 'CST', 'MST', 'EDT', 'PDT', 'CDT', 'MDT', 'UTC', 'GMT'];
    if (commonNonIANA.includes(timezone.toUpperCase()) || !ianaTimezoneRegex.test(timezone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid timezone format. Please use IANA format (e.g., America/New_York, not EST)."
      });
    }

    // Validate date is in the future
    const requestedDate = new Date(`${date}T${time}`);
    if (requestedDate < now) {
      return res.status(400).json({
        success: false,
        message: "Cannot book appointments in the past. Please select a future date."
      });
    }

    // Validate time buffer (flexible: 2 hours for most times, 1 hour for last appointment 6:30pm)
    const timeDifferenceMs = requestedDate.getTime() - now.getTime();
    const timeDifferenceMinutes = Math.floor(timeDifferenceMs / (1000 * 60));
    const [timeHour, timeMinute] = time.split(':').map(Number);
    const isLastAppointment = timeHour === 18 && timeMinute === 30; // 6:30pm
    
    if (isLastAppointment) {
      // Last appointment (6:30pm) - allow if at least 1 hour away
      if (timeDifferenceMinutes < 60) {
        return res.status(400).json({
          success: false,
          message: "I need at least 1 hour notice for appointments. The latest appointment time is 6:30 PM. Would you like to book for tomorrow or next week instead?"
        });
      }
    } else {
      // All other times - require 2 hours buffer
      if (timeDifferenceMinutes < 120) {
        return res.status(400).json({
          success: false,
          message: "I need at least 2 hours notice for appointments. Would you like to book for a later time today, or would tomorrow work better?"
        });
      }
    }

    // Validate date is not a weekend (Saturday = 6, Sunday = 0)
    const dateObj = new Date(date);
    const dayOfWeek = dateObj.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      // Find next weekday
      let nextWeekday = new Date(dateObj);
      let attempts = 0;
      while ((nextWeekday.getDay() === 0 || nextWeekday.getDay() === 6) && attempts < 7) {
        nextWeekday.setDate(nextWeekday.getDate() + 1);
        attempts++;
      }
      const nextWeekdayStr = `${nextWeekday.getFullYear()}-${String(nextWeekday.getMonth() + 1).padStart(2, '0')}-${String(nextWeekday.getDate()).padStart(2, '0')}`;
      const dayName = dayOfWeek === 0 ? 'Sunday' : 'Saturday';
      return res.status(400).json({
        success: false,
        message: `We don't work on weekends. The next available weekday is ${nextWeekdayStr}. Would you like to book for then?`,
        nextWeekday: nextWeekdayStr
      });
    }

    // Validate time is within business hours (9:00 AM - 18:30 PM UK time, Monday-Friday)
    // Note: timeHour and timeMinute are already declared above
    const timeInMinutes = timeHour * 60 + timeMinute;
    const businessStartMinutes = 9 * 60; // 9:00 AM = 540 minutes
    const businessEndMinutes = 18 * 60 + 30; // 18:30 PM = 1110 minutes
    
    if (timeInMinutes < businessStartMinutes || timeInMinutes > businessEndMinutes) {
      return res.status(400).json({
        success: false,
        message: `We work Monday to Friday, 9:00 AM to 6:30 PM UK time. The latest appointment time is 6:30 PM. Would you like to book for an earlier time today, or would tomorrow work better?`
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
    // - If name missing or unresolved: use phone number as identifier or "Guest"
    // - If email missing or unresolved: use placeholder or skip (GHL may require it)
    const finalName = resolvedContactName || `Contact ${contact_phone.slice(-4)}`;
    const finalEmail = resolvedContactEmail || `no-email-${contact_phone.replace(/[^0-9]/g, '')}@finishmaker.placeholder`;
    
    console.log(`[${req.id || 'no-id'}] 📝 FINAL CONTACT INFO:`, {
      finalName,
      finalEmail,
      'nameWasMissing': !resolvedContactName,
      'emailWasMissing': !resolvedContactEmail,
      'originalContactName': contact_name,
      'originalContactEmail': contact_email,
      'originalCompanyName': company_name
    });
    
    const contact = await contacts.findOrCreateContact(
      contact_phone,
      finalEmail, // Use placeholder if email missing or unresolved (GHL may require it)
      finalName,
      resolvedCompanyName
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

    // FALLBACK: Save call summary immediately after successful booking
    // NOTE: This is ONLY for simulations (which don't send webhooks)
    // For production calls, the webhook will save the summary, so we skip this to avoid duplicates
    //
    // CRITICAL: We MUST disable fallback save for production calls to prevent duplicates.
    // Retell production calls will ALWAYS send webhooks, so we should NEVER save here.
    // Only save for manual tests/simulations where webhooks won't arrive.
    //
    // Detection strategy:
    // - If we have ANY indication this is a real Retell call, skip fallback
    // - Only save if we're 100% sure it's a simulation (manual test)
    const hasRetellCallId = req.headers['x-retell-call-id'] || req.body.call_id;
    const hasRetellSignature = req.headers['x-retell-signature'];
    const hasRetellUserAgent = req.headers['user-agent']?.includes('retell');
    const hasRetellHeaders = hasRetellSignature || hasRetellUserAgent;
    
    // DEBUG: Log what we're detecting
    console.log(`[${req.id || 'no-id'}] 🔍 FALLBACK DETECTION:`, {
      hasRetellCallId: !!hasRetellCallId,
      hasRetellSignature: !!hasRetellSignature,
      hasRetellUserAgent: !!hasRetellUserAgent,
      allHeaders: Object.keys(req.headers),
      userAgent: req.headers['user-agent']
    });
    
    // ONLY save if we're CERTAIN it's a simulation (no Retell indicators at all)
    const isDefinitelySimulation = !hasRetellCallId && !hasRetellHeaders;
    
    console.log(`[${req.id || 'no-id'}] 🔍 Is simulation? ${isDefinitelySimulation} (will ${isDefinitelySimulation ? 'SAVE' : 'SKIP'} fallback)`);
    
    if (isDefinitelySimulation) {
      try {
        console.log(`[${req.id || 'no-id'}] 💾 FALLBACK: Saving call summary for simulation...`);
        
        // Construct a minimal call object from available data
        const callData = {
          call_id: `booking_${appointment.id || Date.now()}`,
        direction: 'outbound',
        to_number: contact_phone,
        from_number: process.env.RETELL_PHONE_NUMBER || '+12137725581',
        duration: 0, // Unknown for simulations
        end_reason: 'appointment_booked',
        transcript: '', // Not available in booking request
        metadata: {
          first_name: resolvedContactName ? resolvedContactName.split(' ')[0] : '',
          last_name: resolvedContactName ? resolvedContactName.split(' ').slice(1).join(' ') : '',
          contact_name: resolvedContactName || 'Unknown',
          contact_email: resolvedContactEmail || '',
          company_name: resolvedCompanyName || ''
        },
        tool_calls: [
          {
            tool_name: 'book-appointment',
            function_name: 'book-appointment',
            name: 'book-appointment',
            parameters: { date, time, timezone, contact_phone, contact_name: resolvedContactName, contact_email: resolvedContactEmail, company_name: resolvedCompanyName },
            args: { date, time, timezone, contact_phone, contact_name: resolvedContactName, contact_email: resolvedContactEmail, company_name: resolvedCompanyName },
            arguments: { date, time, timezone, contact_phone, contact_name: resolvedContactName, contact_email: resolvedContactEmail, company_name: resolvedCompanyName }
          }
        ],
        analysis: {
          summary: notes || `Discovery call booked for ${resolvedCompanyName || resolvedContactName || 'agency'} on ${date} at ${time} ${timezone}`
        }
      };
      
      // Save call summary (non-blocking - don't wait for it)
      const { saveCallSummaryToCSV } = require('../utils/callSummary');
      saveCallSummaryToCSV(callData).catch(err => {
        console.error(`[${req.id || 'no-id'}] ⚠️  Failed to save call summary (non-blocking):`, err.message);
      });
      
        console.log(`[${req.id || 'no-id'}] ✅ Call summary save initiated (async)`);
      } catch (summaryError) {
        // Don't fail the booking if summary save fails
        console.error(`[${req.id || 'no-id'}] ⚠️  Error saving call summary (non-blocking):`, summaryError.message);
      }
    } else {
      console.log(`[${req.id || 'no-id'}] ℹ️  Production call detected - skipping fallback save (webhook will handle it)`);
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
      const errorResponse = error.response?.data || error.response;
      
      // Check if error response is an array (sometimes GHL returns array format)
      let actualMessage = ghlMessage;
      if (Array.isArray(errorResponse) && errorResponse.length > 1) {
        actualMessage = errorResponse[1] || ghlMessage;
      }
      
      if (actualMessage.includes('2 hours notice') || actualMessage.includes('at least 2 hours')) {
        errorMessage = "I need at least 2 hours notice for appointments. Would you like to book for a later time today, or would tomorrow work better?";
      } else if (actualMessage.includes('1 hour notice') || actualMessage.includes('at least 1 hour')) {
        errorMessage = "I need at least 1 hour notice for appointments. The latest appointment time is 6:30 PM. Would you like to book for tomorrow or next week instead?";
      } else if (ghlMessage.includes('slot') && (ghlMessage.includes('no longer available') || ghlMessage.includes('not available'))) {
        errorMessage = "I'm sorry, that time slot is no longer available.";
      } else if (ghlMessage.includes('Contact with id') && ghlMessage.includes('not found')) {
        errorMessage = "I'm having trouble finding your contact information. Let me try again.";
      } else if (ghlMessage.includes('duplicated contacts')) {
        errorMessage = "I'm having trouble with the contact information. Let me try again.";
      } else if (actualMessage && actualMessage !== ghlMessage) {
        // Use the actual message from array if available
        errorMessage = actualMessage;
      }
    }
    
    res.json({
      success: false,
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Endpoint: Cancel Appointment
router.post('/cancel-appointment', async (req, res) => {
  try {
    const params = req.body.args || req.body;
    const { appointment_id } = params;
    
    console.log(`[${req.id || 'no-id'}] 🗑️ CANCEL APPOINTMENT REQUEST`);
    console.log(`[${req.id || 'no-id'}] 📋 Appointment ID:`, appointment_id);
    
    if (!appointment_id) {
      return res.status(400).json({
        success: false,
        message: "Missing required parameter: appointment_id"
      });
    }
    
    if (!calendar) {
      return res.status(500).json({
        success: false,
        message: "Calendar service is not available. Please try again later."
      });
    }
    
    try {
      await calendar.cancelAppointment(appointment_id);
      
      res.json({
        success: true,
        message: "Appointment cancelled successfully"
      });
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      res.json({
        success: false,
        message: "Unable to cancel appointment",
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  } catch (error) {
    console.error('Error in cancel-appointment endpoint:', error);
    res.status(500).json({
      success: false,
      message: "An error occurred while cancelling the appointment"
    });
  }
});

// Endpoint: Get Current Date (for dynamic date resolution)
router.post('/get-current-date', async (req, res) => {
  try {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
    
    // Get current time in UK timezone (Europe/London)
    const currentHourUK = parseInt(formatInTimeZone(now, 'Europe/London', 'HH'));
    const currentMinuteUK = parseInt(formatInTimeZone(now, 'Europe/London', 'mm'));
    const currentTimeUK = `${String(currentHourUK).padStart(2, '0')}:${String(currentMinuteUK).padStart(2, '0')}`;
    
    // Check if dates are weekends (Saturday = 6, Sunday = 0)
    const todayDate = new Date(today);
    const tomorrowDate = new Date(tomorrowStr);
    const todayDayOfWeek = todayDate.getDay(); // 0 = Sunday, 6 = Saturday
    const tomorrowDayOfWeek = tomorrowDate.getDay();
    const isTodayWeekend = todayDayOfWeek === 0 || todayDayOfWeek === 6;
    const isTomorrowWeekend = tomorrowDayOfWeek === 0 || tomorrowDayOfWeek === 6;
    
    // Find next weekday if today/tomorrow is weekend
    let nextWeekday = tomorrowDate;
    let nextWeekdayStr = tomorrowStr;
    let nextWeekdayDayOfWeek = tomorrowDayOfWeek;
    let attempts = 0;
    while ((nextWeekdayDayOfWeek === 0 || nextWeekdayDayOfWeek === 6) && attempts < 7) {
      nextWeekday.setDate(nextWeekday.getDate() + 1);
      nextWeekdayStr = `${nextWeekday.getFullYear()}-${String(nextWeekday.getMonth() + 1).padStart(2, '0')}-${String(nextWeekday.getDate()).padStart(2, '0')}`;
      nextWeekdayDayOfWeek = nextWeekday.getDay();
      attempts++;
    }
    
    console.log(`[${req.id || 'no-id'}] 📅 GET CURRENT DATE REQUEST`);
    console.log(`[${req.id || 'no-id'}] ✅ Returning: today=${today} (weekend: ${isTodayWeekend}), tomorrow=${tomorrowStr} (weekend: ${isTomorrowWeekend}), nextWeekday=${nextWeekdayStr}, currentHourUK=${currentHourUK}, currentTimeUK=${currentTimeUK}`);
    
    res.json({
      success: true,
      today: today,
      tomorrow: tomorrowStr,
      nextWeekday: nextWeekdayStr, // Next weekday (Monday-Friday) if tomorrow is weekend
      isTodayWeekend: isTodayWeekend,
      isTomorrowWeekend: isTomorrowWeekend,
      currentHourUK: currentHourUK, // Current hour in UK (0-23)
      currentTimeUK: currentTimeUK, // Current time in UK (HH:MM format)
      timezone: 'Europe/London',
      message: `Current date: ${today}, Tomorrow: ${tomorrowStr}, Next weekday: ${nextWeekdayStr}, Current UK time: ${currentTimeUK}`
    });
  } catch (error) {
    console.error('[get-current-date] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get current date',
      message: error.message
    });
  }
});

module.exports = router;

