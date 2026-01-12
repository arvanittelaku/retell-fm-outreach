const fs = require('fs').promises;
const path = require('path');
const { appendRowToSheet } = require('./googleSheets');

// CSV file path (fallback if Google Sheets fails)
const CSV_FILE_PATH = path.join(__dirname, '../../call_summaries.csv');

// CSV Headers
const CSV_HEADERS = [
  'Call ID',
  'Date',
  'Time',
  'First Name',
  'Last Name',
  'Contact Name (Full)',
  'Company Name',
  'Phone Number',
  'Email',
  'Call Duration (seconds)',
  'Call Outcome',
  'Appointment Booked',
  'Appointment Date',
  'Appointment Time',
  'Interest Level',
  'Objections',
  'Next Steps',
  'Summary',
  'Transcript (first 500 chars)'
];

/**
 * Generate a concise call summary from transcript and analysis
 */
function generateCallSummary(call) {
  const transcript = call.transcript || '';
  const analysis = call.analysis || {};
  const toolCalls = call.tool_calls || [];
  const transcriptWithToolCalls = call.transcript_with_tool_calls || [];
  
  // Extract key information
  // Extract appointment data from tool calls
  // Retell sends tool calls in different formats, so we need to check multiple fields
  // CRITICAL: In webhooks, tool_calls only has metadata (tool_call_id, name, type, etc.)
  // The actual arguments are in transcript_with_tool_calls as tool_call_invocation objects
  const appointmentToolCalls = toolCalls.filter(tc => {
    const toolName = tc.tool_name || tc.function_name || tc.name || '';
    return toolName === 'book-appointment' || toolName === 'book_appointment';
  });
  
  // Also check transcript_with_tool_calls for tool_call_invocation objects
  // CRITICAL DEBUG: Log what we actually receive
  console.log('🔍 DEBUG: transcript_with_tool_calls length:', transcriptWithToolCalls.length);
  if (transcriptWithToolCalls.length > 0) {
    console.log('🔍 DEBUG: First 3 items in transcript_with_tool_calls:', 
      transcriptWithToolCalls.slice(0, 3).map(item => ({
        role: item.role,
        name: item.name,
        has_arguments: !!item.arguments,
        arguments_type: typeof item.arguments,
        arguments_preview: typeof item.arguments === 'string' ? item.arguments.substring(0, 100) : item.arguments
      }))
    );
  }
  
  const appointmentInvocations = transcriptWithToolCalls.filter(item => {
    const isInvocation = item.role === 'tool_call_invocation';
    const isBookAppointment = item.name === 'book-appointment' || item.name === 'book_appointment';
    if (isInvocation && isBookAppointment) {
      console.log('✅ Found appointment invocation:', {
        role: item.role,
        name: item.name,
        has_arguments: !!item.arguments,
        arguments_type: typeof item.arguments
      });
    }
    return isInvocation && isBookAppointment;
  });
  
  console.log('🔍 DEBUG: Found', appointmentInvocations.length, 'appointment invocations');
  
  const appointmentBooked = appointmentToolCalls.length > 0 || appointmentInvocations.length > 0;
  let appointmentDate = '';
  let appointmentTime = '';
  
  if (appointmentBooked) {
    // Try to extract from transcript_with_tool_calls first (most reliable for webhooks)
    let params = {};
    
    if (appointmentInvocations.length > 0) {
      // Extract from transcript_with_tool_calls (webhook format)
      const invocation = appointmentInvocations[0];
      console.log('🔍 DEBUG: Extracting from invocation:', {
        has_arguments: !!invocation.arguments,
        arguments_type: typeof invocation.arguments,
        arguments_value: typeof invocation.arguments === 'string' 
          ? invocation.arguments.substring(0, 200) 
          : invocation.arguments
      });
      
      if (invocation.arguments) {
        if (typeof invocation.arguments === 'string') {
          try {
            params = JSON.parse(invocation.arguments);
            console.log('✅ Successfully parsed arguments:', { date: params.date, time: params.time });
          } catch (e) {
            console.error('❌ Failed to parse arguments JSON:', e.message);
            console.error('❌ Raw arguments:', invocation.arguments);
          }
        } else {
          params = invocation.arguments;
          console.log('✅ Using arguments as object:', { date: params.date, time: params.time });
        }
      } else {
        console.warn('⚠️  Invocation found but no arguments field');
      }
    } else {
      console.warn('⚠️  No appointment invocations found in transcript_with_tool_calls');
    }
    
    // Fallback to tool_calls if transcript_with_tool_calls didn't have it
    if (!params.date && appointmentToolCalls.length > 0) {
      // Try multiple possible parameter locations in tool_calls
      params = appointmentToolCalls[0].parameters || 
               appointmentToolCalls[0].args || 
               {};
      
      // Handle arguments as string (JSON) or object
      if (appointmentToolCalls[0].arguments) {
        if (typeof appointmentToolCalls[0].arguments === 'string') {
          try {
            params = JSON.parse(appointmentToolCalls[0].arguments);
          } catch (e) {
            console.warn('⚠️  Failed to parse arguments JSON from tool_calls:', e.message);
          }
        } else {
          params = appointmentToolCalls[0].arguments;
        }
      }
    }
    
    appointmentDate = params.date || '';
    appointmentTime = params.time || '';
    
    // Log for debugging
    console.log('📅 Appointment data extracted:', {
      appointmentBooked,
      appointmentDate,
      appointmentTime,
      source: appointmentInvocations.length > 0 ? 'transcript_with_tool_calls' : 'tool_calls',
      toolCallFormat: {
        has_transcript_invocations: appointmentInvocations.length > 0,
        has_tool_calls: appointmentToolCalls.length > 0,
        has_parameters: !!appointmentToolCalls[0]?.parameters,
        has_args: !!appointmentToolCalls[0]?.args,
        has_arguments: !!appointmentToolCalls[0]?.arguments || !!appointmentInvocations[0]?.arguments,
        arguments_type: typeof (appointmentInvocations[0]?.arguments || appointmentToolCalls[0]?.arguments),
        arguments_preview: typeof (appointmentInvocations[0]?.arguments || appointmentToolCalls[0]?.arguments) === 'string' 
          ? (appointmentInvocations[0]?.arguments || appointmentToolCalls[0]?.arguments || '').substring(0, 100) 
          : (appointmentInvocations[0]?.arguments || appointmentToolCalls[0]?.arguments)
      }
    });
  }
  
  // Determine call outcome
  let callOutcome = 'Call Completed';
  if (appointmentBooked) {
    callOutcome = 'Appointment Booked';
  } else if (call.end_reason === 'user_hangup') {
    callOutcome = 'User Hung Up';
  } else if (call.end_reason === 'agent_hangup') {
    callOutcome = 'Agent Ended';
  } else if (call.end_reason === 'dial_no_answer') {
    callOutcome = 'No Answer';
  }
  
  // Determine interest level
  const transcriptLower = transcript.toLowerCase();
  let interestLevel = 'Unknown';
  if (appointmentBooked) {
    interestLevel = 'High';
  } else if (transcriptLower.includes('interested') || transcriptLower.includes('yes') || transcriptLower.includes('sounds good')) {
    interestLevel = 'High';
  } else if (transcriptLower.includes('maybe') || transcriptLower.includes('think about it')) {
    interestLevel = 'Medium';
  } else if (transcriptLower.includes('not interested') || transcriptLower.includes('no thanks')) {
    interestLevel = 'Low';
  }
  
  // Extract objections
  const objectionKeywords = ['not interested', 'not ready', 'too expensive', 'busy', 'call back later', 'not now'];
  const objections = objectionKeywords.filter(keyword => transcriptLower.includes(keyword)).join('; ');
  
  // Extract next steps
  const nextSteps = [];
  if (transcriptLower.includes('call back') || transcriptLower.includes('follow up')) {
    nextSteps.push('Follow-up call needed');
  }
  if (transcriptLower.includes('send information') || transcriptLower.includes('email')) {
    nextSteps.push('Send information via email');
  }
  if (appointmentBooked) {
    nextSteps.push('Discovery call scheduled');
  }
  
  // Generate summary
  let summary = analysis.summary || '';
  if (!summary) {
    // Generate basic summary if not provided
    if (appointmentBooked) {
      summary = `Successfully booked discovery call for ${appointmentDate} at ${appointmentTime}.`;
    } else if (interestLevel === 'High') {
      summary = 'High interest expressed. Discovery call discussion completed.';
    } else if (interestLevel === 'Low') {
      summary = 'Low interest. Prospect declined or not interested.';
    } else {
      summary = 'Call completed. Outcome to be determined.';
    }
  }
  
  return {
    callOutcome,
    appointmentBooked,
    appointmentDate,
    appointmentTime,
    interestLevel,
    objections: objections || 'None',
    nextSteps: nextSteps.join('; ') || 'None',
    summary
  };
}

/**
 * Escape CSV cell value
 */
function escapeCSVCell(value) {
  const cellStr = String(value || '');
  if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
    return `"${cellStr.replace(/"/g, '""')}"`;
  }
  return cellStr;
}

/**
 * Save call summary to CSV file
 */
async function saveCallSummaryToCSV(call) {
  try {
    console.log(`\n${'='.repeat(80)}`);
    console.log(`💾 [${call.call_id || 'unknown'}] STARTING CALL SUMMARY SAVE`);
    console.log(`${'='.repeat(80)}`);
    console.log(`💾 [${call.call_id || 'unknown'}] Call ID: ${call.call_id || 'MISSING'}`);
    console.log(`💾 [${call.call_id || 'unknown'}] Has metadata: ${!!call.metadata}`);
    console.log(`💾 [${call.call_id || 'unknown'}] Has transcript: ${!!call.transcript}`);
    console.log(`💾 [${call.call_id || 'unknown'}] Has tool_calls: ${!!call.tool_calls}`);
    console.log(`💾 [${call.call_id || 'unknown'}] Tool calls count: ${call.tool_calls?.length || 0}`);
    console.log(`${'='.repeat(80)}\n`);
    console.log('💾 Starting to save call summary for call_id:', call.call_id);
    
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const time = now.toTimeString().split(' ')[0];
    
    // Extract contact information
    // Retell sends contact data in retell_llm_dynamic_variables (from CSV/API), not metadata
    const phoneNumber = call.direction === 'outbound' ? call.to_number : call.from_number;
    
    // Try retell_llm_dynamic_variables first (from CSV/API), then fall back to metadata
    const dynamicVars = call.retell_llm_dynamic_variables || {};
    const metadata = call.metadata || {};
    
    // Extract first_name and last_name from dynamic variables or metadata
    let firstName = dynamicVars.first_name || metadata.first_name || '';
    let lastName = dynamicVars.last_name || metadata.last_name || '';
    let contactName = dynamicVars.contact_name || metadata.contact_name || '';
    
    // If first_name/last_name not available, try to split contact_name
    if (!firstName && !lastName && contactName) {
      const nameParts = contactName.trim().split(/\s+/);
      if (nameParts.length >= 2) {
        firstName = nameParts[0];
        lastName = nameParts.slice(1).join(' ');
      } else if (nameParts.length === 1) {
        firstName = nameParts[0];
        lastName = '';
      }
    }
    
    // Build full contact name if we have first/last but no contact_name
    if (!contactName && (firstName || lastName)) {
      contactName = `${firstName} ${lastName}`.trim() || 'Unknown';
    }
    
    // Fallback: if still no first name, use "Unknown"
    if (!firstName && !contactName) {
      firstName = 'Unknown';
      contactName = 'Unknown';
    }
    
    // Extract email (try multiple possible field names)
    const contactEmail = dynamicVars.email || dynamicVars.contact_email || 
                         metadata.email || metadata.contact_email || '';
    
    // Extract company name
    const companyName = dynamicVars.company_name || metadata.company_name || '';
    
    // Generate summary
    const summaryData = generateCallSummary(call);
    
    // Prepare CSV row
    const transcript = call.transcript || '';
    const transcriptPreview = transcript.substring(0, 500).replace(/\n/g, ' ').replace(/,/g, ';');
    
    const row = [
      call.call_id || '',
      date,
      time,
      firstName,
      lastName,
      contactName || `${firstName} ${lastName}`.trim() || 'Unknown',
      companyName,
      phoneNumber,
      contactEmail,
      call.duration || 0,
      summaryData.callOutcome,
      summaryData.appointmentBooked ? 'Yes' : 'No',
      summaryData.appointmentDate,
      summaryData.appointmentTime,
      summaryData.interestLevel,
      summaryData.objections,
      summaryData.nextSteps,
      summaryData.summary.replace(/,/g, ';'), // Replace commas to avoid CSV issues
      transcriptPreview
    ];
    
    // Check if CSV file exists
    let fileExists = false;
    try {
      await fs.access(CSV_FILE_PATH);
      fileExists = true;
    } catch (error) {
      // File doesn't exist, will create it
    }
    
    // Write headers if file doesn't exist
    if (!fileExists) {
      await fs.writeFile(CSV_FILE_PATH, CSV_HEADERS.join(',') + '\n', 'utf8');
    }
    
    // Try to save to Google Sheets first (if configured)
    if (process.env.GOOGLE_SHEETS_SPREADSHEET_ID) {
      try {
        console.log(`📊 [${call.call_id || 'unknown'}] Attempting to save to Google Sheets...`);
        console.log(`📊 [${call.call_id || 'unknown'}] Row data:`, JSON.stringify(row, null, 2));
        const success = await appendRowToSheet(row);
        if (success) {
          console.log(`✅ [${call.call_id || 'unknown'}] Call summary saved to Google Sheet successfully`);
          return true;
        }
        // If Google Sheets fails, fall back to CSV
        console.warn(`⚠️  [${call.call_id || 'unknown'}] Google Sheets save failed, falling back to CSV`);
      } catch (error) {
        console.error(`❌ [${call.call_id || 'unknown'}] Google Sheets error:`, error);
        console.error(`❌ [${call.call_id || 'unknown'}] Google Sheets error stack:`, error.stack);
        console.warn(`⚠️  [${call.call_id || 'unknown'}] Google Sheets error, falling back to CSV:`, error.message);
      }
    } else {
      console.warn(`⚠️  [${call.call_id || 'unknown'}] GOOGLE_SHEETS_SPREADSHEET_ID not set, skipping Google Sheets save`);
    }
    
    // Fallback: Save to local CSV file
    // Re-check if CSV file exists (in case it was created between checks)
    let csvFileExists = false;
    try {
      await fs.access(CSV_FILE_PATH);
      csvFileExists = true;
    } catch (error) {
      // File doesn't exist, will create it
    }
    
    // Write headers if file doesn't exist
    if (!csvFileExists) {
      await fs.writeFile(CSV_FILE_PATH, CSV_HEADERS.join(',') + '\n', 'utf8');
    }
    
    // Append row to CSV
    const csvRow = row.map(escapeCSVCell).join(',') + '\n';
    
    await fs.appendFile(CSV_FILE_PATH, csvRow, 'utf8');
    
    console.log(`✅ Call summary saved to CSV: ${call.call_id}`);
    return true;
  } catch (error) {
    console.error('❌ Error saving call summary:', error);
    return false;
  }
}

module.exports = {
  saveCallSummaryToCSV,
  generateCallSummary
};

