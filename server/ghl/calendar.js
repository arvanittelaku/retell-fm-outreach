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
      let successfullyFetched = false; // Track if we actually fetched data
      
      // Try multiple endpoint formats since GHL API structure may vary
      // We know POST works with: /calendars/events/appointments for creating
      // So let's try POST for querying as well (some APIs use POST for queries)
      let fetchError = null;
      
      // Based on GHL API documentation: Use free-slots endpoint to check availability
      // GET /calendars/{calendarId}/free-slots - Returns available time slots
      console.log('🌐 Attempting to check availability from GHL...');
      
      // Format start and end dates as Unix timestamps in MILLISECONDS (not seconds!)
      // GHL free-slots endpoint expects: startDate and endDate as Unix timestamps in MILLISECONDS
      // Also requires timezone parameter
      // Query within business hours (9 AM - 6:30 PM) to match calendar availability
      const startDateTimestamp = new Date(`${date}T09:00:00`).getTime(); // Milliseconds!
      const endDateTimestamp = new Date(`${date}T18:30:00`).getTime(); // Milliseconds!
      
      try {
        // Try multiple approaches since GHL has different endpoints
        // Approach 1: GET /calendars/{calendarId}/availability (with ISO datetime)
        // Approach 2: GET /calendars/{calendarId}/free-slots (with Unix timestamps)
        // Approach 3: Query appointments and calculate availability
        
        let response;
        let usedEndpoint = '';
        
        // Format as ISO 8601 for availability endpoint
        const startDateTimeISO = `${date}T09:00:00`;
        const endDateTimeISO = `${date}T18:30:00`;
        
        // Try 1: /availability endpoint with ISO datetime
        try {
          console.log(`📡 Trying: GET /calendars/${this.calendarId}/availability`);
          response = await this.client.makeRequest(
            'GET',
            `/calendars/${this.calendarId}/availability?startDateTime=${encodeURIComponent(startDateTimeISO)}&endDateTime=${encodeURIComponent(endDateTimeISO)}`
          );
          usedEndpoint = '/availability';
          console.log(`✅ Got response from /availability endpoint`);
        } catch (err1) {
          console.log(`❌ /availability failed: ${err1.message} (status: ${err1.status})`);
          
          // Try 2: /free-slots endpoint with Unix timestamps (MILLISECONDS) and timezone
          try {
            console.log(`📡 Trying: GET /calendars/${this.calendarId}/free-slots`);
            // GHL free-slots requires: startDate, endDate (Unix timestamps in MILLISECONDS), and timezone
            response = await this.client.makeRequest(
              'GET',
              `/calendars/${this.calendarId}/free-slots?startDate=${startDateTimestamp}&endDate=${endDateTimestamp}&timezone=${encodeURIComponent(timezone)}`
            );
            usedEndpoint = '/free-slots';
            console.log(`✅ Got response from /free-slots endpoint`);
          } catch (err2) {
            console.log(`❌ /free-slots failed: ${err2.message} (status: ${err2.status})`);
            
            // Try 3: Query appointments directly and calculate availability
            // This is a fallback - get all appointments for the date and check conflicts
            console.log(`📡 Trying: Query appointments directly to calculate availability`);
            try {
              // Try to get appointments for the date
              const appointmentsResponse = await this.client.makeRequest(
                'GET',
                `/calendars/events/appointments?calendarId=${this.calendarId}&startDate=${date}&endDate=${date}`
              );
              
              // If we can get appointments, we can calculate availability
              let appointments = [];
              if (Array.isArray(appointmentsResponse)) {
                appointments = appointmentsResponse;
              } else if (Array.isArray(appointmentsResponse.appointments)) {
                appointments = appointmentsResponse.appointments;
              } else if (Array.isArray(appointmentsResponse.data)) {
                appointments = appointmentsResponse.data;
              }
              
              // Calculate availability based on business hours and existing appointments
              // This is a workaround when free-slots doesn't work
              const businessStart = new Date(`${date}T09:00:00`);
              const businessEnd = new Date(`${date}T18:30:00`);
              const requestedStart = new Date(this.formatDateTime(date, time, timezone));
              const requestedEnd = new Date(this.formatEndTime(date, time, timezone));
              
              // Check if requested time is within business hours
              if (requestedStart < businessStart || requestedEnd > businessEnd) {
                return {
                  available: false,
                  message: "That time is outside business hours (9 AM - 6:30 PM). Would you like to try another time?"
                };
              }
              
              // Check for conflicts with existing appointments
              const hasConflict = appointments.some(apt => {
                const aptStart = new Date(apt.startTime || apt.start_time);
                const aptEnd = new Date(apt.endTime || apt.end_time);
                return requestedStart < aptEnd && requestedEnd > aptStart;
              });
              
              if (hasConflict) {
                return {
                  available: false,
                  message: "That time slot is not available. Would you like to try another time?"
                };
              }
              
              // If no conflict and within business hours, it's available
              return {
                available: true,
                message: "That time slot is available"
              };
              
            } catch (err3) {
              console.log(`❌ Query appointments also failed: ${err3.message} (status: ${err3.status})`);
              throw err3;
            }
          }
        }
        
        // Log the full response to understand its structure
        console.log('📋 GHL availability response (FULL):', JSON.stringify(response, null, 2));
        console.log('📋 Response type:', typeof response);
        console.log('📋 Response keys:', Object.keys(response || {}));
        console.log('📋 Is array?', Array.isArray(response));
        console.log('📋 Response stringified length:', JSON.stringify(response).length);
        
        // Check if response indicates an error or empty result
        if (response.error || response.message) {
          console.warn('⚠️  GHL API returned error or message:', response.error || response.message);
        }
        
        // Check if response has any meaningful data beyond traceId
        const responseKeys = Object.keys(response || {});
        if (responseKeys.length === 1 && responseKeys[0] === 'traceId') {
          console.warn('⚠️  GHL returned only traceId - free-slots endpoint not returning slots');
          console.warn('⚠️  Falling back to querying appointments directly to calculate availability');
          
          // Fallback: Query appointments directly and calculate availability
          try {
            console.log(`📡 Fallback: Querying appointments directly`);
            const appointmentsResponse = await this.client.makeRequest(
              'GET',
              `/calendars/events/appointments?calendarId=${this.calendarId}&startDate=${date}&endDate=${date}`
            );
            
            // Parse appointments from response
            let appointments = [];
            if (Array.isArray(appointmentsResponse)) {
              appointments = appointmentsResponse;
            } else if (Array.isArray(appointmentsResponse.appointments)) {
              appointments = appointmentsResponse.appointments;
            } else if (Array.isArray(appointmentsResponse.data)) {
              appointments = appointmentsResponse.data;
            }
            
            console.log(`✅ Found ${appointments.length} appointments for ${date}`);
            
            // Calculate availability based on business hours and existing appointments
            const businessStart = new Date(`${date}T09:00:00`);
            const businessEnd = new Date(`${date}T18:30:00`);
            const requestedStart = new Date(this.formatDateTime(date, time, timezone));
            const requestedEnd = new Date(this.formatEndTime(date, time, timezone));
            
            // Check if requested time is within business hours
            if (requestedStart < businessStart || requestedEnd > businessEnd) {
              return {
                available: false,
                message: "That time is outside business hours (9 AM - 6:30 PM). Would you like to try another time?"
              };
            }
            
            // Check for conflicts with existing appointments
            const hasConflict = appointments.some(apt => {
              const aptStart = new Date(apt.startTime || apt.start_time);
              const aptEnd = new Date(apt.endTime || apt.end_time);
              return requestedStart < aptEnd && requestedEnd > aptStart;
            });
            
            if (hasConflict) {
              return {
                available: false,
                message: "That time slot is not available. Would you like to try another time?"
              };
            }
            
            // If no conflict and within business hours, it's available
            return {
              available: true,
              message: "That time slot is available"
            };
            
          } catch (apptErr) {
            console.warn(`⚠️  Appointments query fallback also failed: ${apptErr.message}`);
            // If appointments query also fails, return null
            return {
              available: null,
              message: "I can't verify availability right now. Please ask the user to choose another time or day."
            };
          }
        }
        
        // free-slots response format: { "2025-12-03": { slots: ["2025-12-03T09:00:00-05:00", ...] } }
        // Response is keyed by date string, then has a "slots" array
        let freeSlots = [];
        
        // Check if response is keyed by date (e.g., { "2025-12-31": { slots: [...] } })
        if (response && typeof response === 'object' && !Array.isArray(response)) {
          // Look for date key that matches our requested date
          const dateKey = Object.keys(response).find(key => key === date || key.startsWith(date));
          if (dateKey && response[dateKey]) {
            const dateData = response[dateKey];
            if (Array.isArray(dateData.slots)) {
              freeSlots = dateData.slots;
              console.log(`✅ Found slots in response["${dateKey}"].slots (${freeSlots.length} slots)`);
            } else if (Array.isArray(dateData)) {
              freeSlots = dateData;
              console.log(`✅ Found slots array in response["${dateKey}"]`);
            }
          }
          
          // If not found by date key, try other structures
          if (freeSlots.length === 0) {
            if (Array.isArray(response.slots)) {
              freeSlots = response.slots;
              console.log('✅ Found slots in response.slots');
            } else if (Array.isArray(response.freeSlots)) {
              freeSlots = response.freeSlots;
              console.log('✅ Found slots in response.freeSlots');
            } else if (Array.isArray(response.data)) {
              freeSlots = response.data;
              console.log('✅ Found slots in response.data');
            } else if (Array.isArray(response)) {
              freeSlots = response;
              console.log('✅ Response is directly an array');
            } else {
              // Try to find any array in the response
              for (const key in response) {
                if (key !== 'traceId' && Array.isArray(response[key])) {
                  freeSlots = response[key];
                  console.log(`✅ Found slots array in field: ${key}`);
                  break;
                }
              }
            }
          }
        } else if (Array.isArray(response)) {
          freeSlots = response;
          console.log('✅ Response is directly an array');
        }
        
        // Check if requested time slot is in the free slots
        const requestedStartTime = this.formatDateTime(date, time, timezone);
        const requestedEndTime = this.formatEndTime(date, time, timezone);
        
        // free-slots returns ISO datetime strings like "2025-12-03T09:00:00Z" (in UTC)
        // Check if requested time matches any free slot
        const requestedStart = new Date(requestedStartTime);
        const requestedEnd = new Date(requestedEndTime);
        
        // Log for debugging
        console.log('🔍 Checking availability:', {
          requestedTime: time,
          requestedTimezone: timezone,
          requestedStartTimeISO: requestedStartTime,
          requestedStartUTC: requestedStart.toISOString(),
          freeSlotsCount: freeSlots.length,
          freeSlots: freeSlots.slice(0, 5) // Show first 5 slots
        });
        
        const isAvailable = freeSlots.some(slot => {
          // Slot can be a string (ISO datetime) or an object with startTime/endTime
          let slotStart, slotEnd;
          
          if (typeof slot === 'string') {
            // Slot is ISO datetime string - it represents the start of a 30-minute slot
            slotStart = new Date(slot);
            slotEnd = new Date(slotStart.getTime() + 30 * 60 * 1000); // Add 30 minutes
          } else {
            // Slot is an object
            slotStart = new Date(slot.startTime || slot.start || slot.start_time);
            slotEnd = new Date(slot.endTime || slot.end || slot.end_time);
          }
          
          if (!slotStart || isNaN(slotStart.getTime())) return false;
          
          // Check if requested time falls within this slot window
          // A slot is available if the requested time is >= slotStart and < slotEnd
          // OR if it's within 1 minute of the slot start (exact match)
          const isWithinSlot = requestedStart >= slotStart && requestedStart < slotEnd;
          const isExactMatch = Math.abs(requestedStart.getTime() - slotStart.getTime()) < 60000; // Within 1 minute
          const matches = isWithinSlot || isExactMatch;
          
          if (matches) {
            console.log(`✅ Found matching slot: ${slot} (requested: ${requestedStart.toISOString()}, slot: ${slotStart.toISOString()}-${slotEnd.toISOString()})`);
          }
          
          return matches;
        });
        
        successfullyFetched = true;
        console.log(`✅ Checked availability using GET /calendars/{id}/free-slots - Found ${freeSlots.length} free slots`);
        console.log(`🔍 Availability check result: ${isAvailable ? 'AVAILABLE' : 'NOT AVAILABLE'}`);
        
        // If we found free slots but requested time is not available, it means it's taken
        if (freeSlots.length > 0 && !isAvailable) {
          console.log(`❌ Requested time ${time} (${timezone}) not found in free slots`);
          console.log(`   Available slots: ${freeSlots.map(s => typeof s === 'string' ? s : s.startTime).join(', ')}`);
          return {
            available: false,
            message: "That time slot is not available. Would you like to try another time?"
          };
        }
        
        // If requested time is in free slots, it's available
        if (isAvailable) {
          return {
            available: true,
            message: "That time slot is available"
          };
        }
        
        // If no free slots returned, we can't determine availability
        return {
          available: null,
          message: "I can't verify availability right now. Please ask the user to choose another time or day."
        };
        
      } catch (error1) {
        console.log('❌ GET /calendars/{id}/free-slots failed:', error1.message);
        console.log('   Error status:', error1.status);
        console.log('   Error details:', error1.response || error1.message);
        
        // Fallback: Try to get appointments and check for conflicts
        // Since we can't list appointments directly, we'll use optimistic booking
        console.warn('⚠️  Cannot verify calendar availability - GHL free-slots endpoint not responding');
        console.warn('⚠️  GHL will reject bookings if slot is taken, so this acts as a safety net');
        return {
          available: null, // null = unable to verify (not true/false)
          message: "I can't verify availability right now. Please ask the user to choose another time or day."
        };
      }
      
      // If we couldn't fetch appointments (all endpoints failed), return null
      if (!successfullyFetched) {
        console.warn('⚠️  Could not fetch appointments from GHL - all endpoints failed');
        console.warn('⚠️  Returning null availability - agent MUST NOT book when available is null');
        return {
          available: null,
          message: "I can't verify availability right now. Please ask the user to choose another time or day."
        };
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

  async cancelAppointment(appointmentId) {
    // Cancel appointment in GHL calendar
    // DELETE /calendars/events/appointments/{appointmentId}
    
    console.log('Cancelling appointment:', appointmentId);
    
    try {
      // Try DELETE endpoint
      const result = await this.client.makeRequest(
        'DELETE',
        `/calendars/events/appointments/${appointmentId}`
      );
      
      console.log('Appointment cancelled successfully:', result);
      return result;
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      // If DELETE doesn't work, try updating status to cancelled
      try {
        const result = await this.client.makeRequest(
          'PUT',
          `/calendars/events/appointments/${appointmentId}`,
          { status: 'cancelled' }
        );
        console.log('Appointment status updated to cancelled:', result);
        return result;
      } catch (error2) {
        console.error('Error updating appointment status:', error2);
        throw error2;
      }
    }
  }
}

module.exports = GHLCalendar;

