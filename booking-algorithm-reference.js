/**
 * Booking Algorithm Reference - JavaScript Implementation
 * 
 * This is a reference implementation of ChatGPT's booking loop algorithm.
 * Use this as a guide for:
 * 1. Backend validation logic (if needed)
 * 2. Understanding the algorithm flow
 * 3. Testing edge cases
 * 
 * NOTE: The actual booking logic is primarily in the agent prompt,
 * but this can be used for backend validation.
 */

/**
 * Generate candidate times based on current time, buffer, and business rules
 * 
 * @param {Date} currentTime - Current time in UK timezone
 * @param {number} bufferHours - Buffer in hours (default: 2, 1 for 6:30 PM slot)
 * @param {number} intervalMinutes - Interval between candidates (default: 30)
 * @param {number} maxCandidates - Maximum number of candidates to generate (default: 12)
 * @returns {Array<Date>} Array of candidate times
 */
function generateCandidateTimes(currentTime, bufferHours = 2, intervalMinutes = 30, maxCandidates = 12) {
  // Calculate earliest valid time
  const earliestTime = new Date(currentTime);
  earliestTime.setHours(earliestTime.getHours() + bufferHours);
  
  // Round up to nearest 30-minute slot
  const minutes = earliestTime.getMinutes();
  const roundedMinutes = Math.ceil(minutes / 30) * 30;
  earliestTime.setMinutes(roundedMinutes);
  earliestTime.setSeconds(0);
  earliestTime.setMilliseconds(0);
  
  // If rounded minutes >= 60, increment hour
  if (roundedMinutes >= 60) {
    earliestTime.setHours(earliestTime.getHours() + 1);
    earliestTime.setMinutes(0);
  }
  
  const candidates = [];
  const businessStartHour = 9; // 9:00 AM
  const businessEndHour = 18; // 6:30 PM
  const businessEndMinute = 30;
  
  for (let i = 0; i < maxCandidates; i++) {
    const candidate = new Date(earliestTime);
    candidate.setMinutes(candidate.getMinutes() + (i * intervalMinutes));
    
    // Check if within business hours
    const candidateHour = candidate.getHours();
    const candidateMinute = candidate.getMinutes();
    
    if (candidateHour < businessStartHour) {
      continue; // Before 9:00 AM
    }
    
    if (candidateHour > businessEndHour || 
        (candidateHour === businessEndHour && candidateMinute > businessEndMinute)) {
      break; // After 6:30 PM
    }
    
    // Check if weekend (0 = Sunday, 6 = Saturday)
    const dayOfWeek = candidate.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      continue; // Skip weekends
    }
    
    candidates.push(candidate);
  }
  
  return candidates;
}

/**
 * Calculate buffer hours based on requested time
 * 
 * @param {string} requestedTime - Requested time in "HH:MM" format (e.g., "18:30")
 * @param {Date} currentTime - Current time
 * @returns {number} Buffer in hours (1 for 6:30 PM if before 5:00 PM, otherwise 2)
 */
function calculateBuffer(requestedTime, currentTime) {
  // Special case: 6:30 PM slot requires 1-hour buffer if before 5:00 PM
  if (requestedTime === "18:30") {
    const currentHour = currentTime.getHours();
    if (currentHour < 17) { // Before 5:00 PM
      return 1; // 1-hour buffer
    }
  }
  
  return 2; // Default 2-hour buffer
}

/**
 * Check if a time slot is within business hours
 * 
 * @param {Date} time - Time to check
 * @returns {boolean} True if within business hours
 */
function isWithinBusinessHours(time) {
  const hour = time.getHours();
  const minute = time.getMinutes();
  
  // Business hours: 9:00 AM - 6:30 PM
  if (hour < 9) return false;
  if (hour > 18) return false;
  if (hour === 18 && minute > 30) return false;
  
  // Check if weekend
  const dayOfWeek = time.getDay();
  if (dayOfWeek === 0 || dayOfWeek === 6) return false;
  
  return true;
}

/**
 * Book time slots (simulates the booking loop)
 * 
 * @param {Array<Date>} candidateTimes - Array of candidate times
 * @param {string} mode - "single" or "multiple"
 * @param {Function} checkAvailability - Function to check availability (returns boolean)
 * @param {Function} attemptBooking - Function to attempt booking (returns {success: boolean, appointment_id?: string})
 * @returns {Array<Object>} Array of successfully booked times with appointment IDs
 */
async function bookTimeSlots(candidateTimes, mode = "single", checkAvailability, attemptBooking) {
  const booked = [];
  
  for (const time of candidateTimes) {
    // Check availability first (saves credits)
    const available = await checkAvailability(time);
    
    if (available === true) {
      // Attempt booking
      const booking = await attemptBooking(time);
      
      if (booking.success) {
        booked.push({
          time: time,
          appointment_id: booking.appointment_id,
          formatted_time: formatTime(time)
        });
        
        // Stop if single mode and we have one booking
        if (mode === "single") {
          break;
        }
        
        // Stop if multiple mode and we have 3-4 bookings
        if (mode === "multiple" && booked.length >= 4) {
          break;
        }
      }
    } else {
      // Silently discard unavailable slots (don't mention to user)
      continue;
    }
  }
  
  return booked;
}

/**
 * Format time for display
 * 
 * @param {Date} time - Time to format
 * @returns {string} Formatted time string (e.g., "2:30 PM")
 */
function formatTime(time) {
  const hours = time.getHours();
  const minutes = time.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  const displayMinutes = minutes.toString().padStart(2, '0');
  
  return `${displayHours}:${displayMinutes} ${ampm}`;
}

/**
 * Example usage (for testing)
 */
async function exampleUsage() {
  const currentTime = new Date(); // Current time in UK timezone
  const requestedTime = "18:30"; // User requested 6:30 PM
  
  // Calculate buffer
  const bufferHours = calculateBuffer(requestedTime, currentTime);
  
  // Generate candidates
  const candidates = generateCandidateTimes(currentTime, bufferHours, 30, 12);
  
  console.log(`Generated ${candidates.length} candidate times`);
  candidates.forEach((candidate, index) => {
    console.log(`${index + 1}. ${formatTime(candidate)}`);
  });
  
  // Simulate booking (replace with actual API calls)
  const checkAvailability = async (time) => {
    // Simulate availability check
    return Math.random() > 0.5; // 50% chance available
  };
  
  const attemptBooking = async (time) => {
    // Simulate booking attempt
    if (Math.random() > 0.3) { // 70% success rate
      return {
        success: true,
        appointment_id: `appt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };
    }
    return { success: false };
  };
  
  // Book in single mode
  const booked = await bookTimeSlots(candidates, "single", checkAvailability, attemptBooking);
  
  console.log(`\nSuccessfully booked ${booked.length} time(s):`);
  booked.forEach((booking) => {
    console.log(`- ${booking.formatted_time} (ID: ${booking.appointment_id})`);
  });
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    generateCandidateTimes,
    calculateBuffer,
    isWithinBusinessHours,
    bookTimeSlots,
    formatTime
  };
}

