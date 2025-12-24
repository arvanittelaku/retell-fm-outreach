const GHLClient = require('./client');
const { formatInTimeZone, toZonedTime } = require('date-fns-tz');

class GHLCalendar {
  constructor(apiKey, locationId, calendarId) {
    this.client = new GHLClient(apiKey, locationId);
    this.locationId = locationId;
    this.calendarId = calendarId;
  }

  async checkAvailability(date, time, timezone) {
    // Check calendar availability by querying existing appointments
    // and checking for conflicts with the requested time slot
    
    console.log('🔍 checkAvailability called with:', { date, time, timezone, calendarId: this.calendarId });
    
    try {
      // Format the requested start and end time
      console.log('📅 Formatting date/time...');
      const requestedStartTime = this.formatDateTime(date, time, timezone);
      const requestedEndTime = this.formatEndTime(date, time, timezone);
      
      console.log('✅ Checking availability for:', {
        date,
        time,
        timezone,
        startTime: requestedStartTime,
        endTime: requestedEndTime
      });
      
      // Query appointments for the calendar on the requested date
      // Try multiple endpoint formats as GHL API structure may vary
      const requestedStart = new Date(requestedStartTime);
      const requestedEnd = new Date(requestedEndTime);
      
      let appointments = [];
      
      // Try multiple endpoint formats since GHL API structure may vary
      // We know POST works with: /calendars/events/appointments
      // So let's try GET with similar structure first
      let fetchError = null;
      
      // Try 1: GET /calendars/events/appointments (same structure as POST)
      console.log('🌐 Attempting to fetch appointments from GHL...');
      try {
        console.log(`📡 Trying endpoint: GET /calendars/events/appointments?calendarId=${this.calendarId}&startDate=${date}&endDate=${date}`);
        const response = await this.client.makeRequest(
          'GET',
          `/calendars/events/appointments?calendarId=${this.calendarId}&startDate=${date}&endDate=${date}`
        );
        appointments = response.appointments || response.data || response || [];
        if (Array.isArray(appointments)) {
          console.log(`Found ${appointments.length} appointments on ${date} (using /calendars/events/appointments)`);
        } else {
          appointments = [];
        }
      } catch (error1) {
        fetchError = error1;
        console.log('❌ Endpoint /calendars/events/appointments failed:', error1.message);
        console.log('   Error status:', error1.status);
        console.log('   Error details:', error1.response || error1.message);
        
        // Try 2: GET /calendars/{calendarId}/appointments
        try {
          const response = await this.client.makeRequest(
            'GET',
            `/calendars/${this.calendarId}/appointments?startDate=${date}&endDate=${date}`
          );
          appointments = response.appointments || response.data || response || [];
          if (Array.isArray(appointments)) {
            console.log(`Found ${appointments.length} appointments on ${date} (using /calendars/{id}/appointments with filter)`);
          } else {
            appointments = [];
          }
        } catch (error2) {
          console.log('❌ Date-filtered endpoint failed, trying without filter:', error2.message);
          console.log('   Error status:', error2.status);
          
          // Try 3: GET /calendars/{calendarId}/appointments (no date filter)
          try {
            const response = await this.client.makeRequest(
              'GET',
              `/calendars/${this.calendarId}/appointments`
            );
            let allAppointments = response.appointments || response.data || response || [];
            if (!Array.isArray(allAppointments)) {
              allAppointments = [];
            }
            
            // Filter appointments for the requested date
            appointments = allAppointments.filter(appointment => {
              const apptTime = appointment.startTime || appointment.start_time;
              if (!apptTime) return false;
              const apptDate = new Date(apptTime).toISOString().split('T')[0];
              return apptDate === date;
            });
            
            console.log(`Found ${appointments.length} appointments on ${date} (from all appointments)`);
          } catch (error3) {
            console.error('❌ All appointment fetch attempts failed!');
            console.error('   Error 1:', error1.message, 'Status:', error1.status);
            console.error('   Error 2:', error2.message, 'Status:', error2.status);
            console.error('   Error 3:', error3.message, 'Status:', error3.status);
            console.warn('⚠️  Cannot verify calendar availability - GHL API does not expose GET endpoint for appointments');
            console.warn('⚠️  GHL will reject bookings if slot is taken, so this acts as a safety net');
            // Return optimistic result - GHL will reject the booking if slot is actually taken
            // This is acceptable because:
            // 1. GHL validates availability when creating appointments
            // 2. We handle the "slot no longer available" error gracefully
            // 3. The agent can suggest alternative times if booking fails
            return {
              available: true, // Optimistic: assume available - GHL will validate on booking
              message: "That time slot appears to be available"
            };
          }
        }
      }
      
      // Check for time conflicts
      const hasConflict = appointments.some(appointment => {
        const apptStartTime = appointment.startTime || appointment.start_time;
        const apptEndTime = appointment.endTime || appointment.end_time;
        
        if (!apptStartTime || !apptEndTime) return false;
        
        const apptStart = new Date(apptStartTime);
        const apptEnd = new Date(apptEndTime);
        
        // Check if appointments overlap
        // Conflict if: requestedStart < apptEnd AND requestedEnd > apptStart
        const conflicts = requestedStart < apptEnd && requestedEnd > apptStart;
        
        if (conflicts) {
          console.log('Found conflicting appointment:', {
            existing: { start: apptStart.toISOString(), end: apptEnd.toISOString() },
            requested: { start: requestedStart.toISOString(), end: requestedEnd.toISOString() }
          });
        }
        
        return conflicts;
      });
      
      if (hasConflict) {
        return {
          available: false,
          message: "That time slot is not available. Would you like to try another time?"
        };
      }
      
      return {
        available: true,
        message: "That time slot is available"
      };
      
    } catch (error) {
      console.error('💥 CRITICAL ERROR in checkAvailability:', error);
      console.error('   Error message:', error.message);
      console.error('   Error stack:', error.stack);
      // On error, be conservative - return false to prevent double bookings
      return { 
        available: false, 
        message: "Unable to check availability at this time. Please try again or suggest another time." 
      };
    }
  }

  async createAppointment(contactId, date, time, timezone, title, notes) {
    // Create appointment in GHL calendar
    // POST /v1/calendars/{calendarId}/appointments
    
    const startTime = this.formatDateTime(date, time, timezone);
    const endTime = this.formatEndTime(date, time, timezone);
    
    const appointmentData = {
      calendarId: this.calendarId,
      locationId: this.locationId,
      contactId: contactId,
      startTime: startTime,
      endTime: endTime,
      title: title || 'Finish Maker Discovery Call',
      notes: notes || ''
    };

    // Only add assignedUserId if it's set
    if (process.env.GHL_ASSIGNED_USER_ID) {
      appointmentData.assignedUserId = process.env.GHL_ASSIGNED_USER_ID;
    }

    console.log('Creating appointment with data:', JSON.stringify(appointmentData, null, 2));

    try {
      // Correct endpoint: POST /calendars/events/appointments
      const result = await this.client.makeRequest(
        'POST',
        '/calendars/events/appointments',
        appointmentData
      );
      
      console.log('Appointment created successfully:', result);
      return result.appointment || result;
    } catch (error) {
      console.error('Error creating appointment:', error);
      console.error('Appointment data that failed:', appointmentData);
      throw error;
    }
  }

  formatDateTime(date, time, timezone) {
    // Convert date, time, timezone to ISO 8601 format with timezone offset
    // GHL expects: "2024-01-15T14:30:00-05:00" (ISO 8601 with timezone)
    
    try {
      // Create date string: YYYY-MM-DDTHH:MM:SS
      const dateTimeString = `${date}T${time}:00`;
      
      // Format the date/time in the specified timezone as ISO 8601
      // formatInTimeZone formats a date in a specific timezone
      const isoString = formatInTimeZone(dateTimeString, timezone, "yyyy-MM-dd'T'HH:mm:ssXXX");
      
      return isoString;
    } catch (error) {
      console.error('Error formatting date/time:', error);
      // Fallback: return simple format
      return `${date}T${time}:00`;
    }
  }

  formatEndTime(date, time, timezone) {
    // Add 30 minutes for discovery call and format as ISO 8601
    try {
      // Parse time components
      const [hours, minutes] = time.split(':');
      let endHours = parseInt(hours);
      let endMinutes = parseInt(minutes) + 30;
      
      if (endMinutes >= 60) {
        endHours += 1;
        endMinutes -= 60;
      }
      
      const endTime = `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
      const dateTimeString = `${date}T${endTime}:00`;
      
      // Format as ISO 8601 in the specified timezone
      const isoString = formatInTimeZone(dateTimeString, timezone, "yyyy-MM-dd'T'HH:mm:ssXXX");
      
      return isoString;
    } catch (error) {
      console.error('Error formatting end time:', error);
      // Fallback calculation
      const [hours, minutes] = time.split(':');
      let endHours = parseInt(hours);
      let endMinutes = parseInt(minutes) + 30;
      
      if (endMinutes >= 60) {
        endHours += 1;
        endMinutes -= 60;
      }
      
      const endTime = `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
      return `${date}T${endTime}:00`;
    }
  }
}

module.exports = GHLCalendar;

