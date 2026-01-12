const { google } = require('googleapis');
const path = require('path');
const fs = require('fs').promises;

/**
 * Initialize Google Sheets API client
 */
async function getGoogleSheetsClient() {
  try {
    // Resolve credentials path - handle both relative and absolute paths
    let credentialsPath = process.env.GOOGLE_SHEETS_CREDENTIALS_PATH;
    
    if (!credentialsPath) {
      // Default to server folder
      credentialsPath = path.join(__dirname, '../google-sheets-credentials.json');
    } else if (!path.isAbsolute(credentialsPath)) {
      // If relative path, resolve from server folder
      credentialsPath = path.join(__dirname, '..', credentialsPath.replace(/^\.\//, ''));
    }
    
    // Check if credentials file exists
    try {
      await fs.access(credentialsPath);
    } catch (error) {
      throw new Error(`Google Sheets credentials file not found at: ${credentialsPath}. Please check GOOGLE_SHEETS_CREDENTIALS_PATH in .env`);
    }
    
    // Read credentials file
    const credentials = JSON.parse(await fs.readFile(credentialsPath, 'utf8'));
    
    // Create auth client
    const auth = new google.auth.GoogleAuth({
      credentials: credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    
    const authClient = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: authClient });
    
    return sheets;
  } catch (error) {
    console.error('❌ Error initializing Google Sheets client:', error.message);
    throw error;
  }
}

/**
 * Initialize Google Sheet (create headers if needed)
 */
async function initializeSheet(sheets, spreadsheetId, sheetName) {
  try {
    // Check if sheet exists and has our headers in column A
    const range = `${sheetName}!A1:S1`; // Check first 19 columns (our header count)
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });
    
    // Check if first row has our expected first header
    const hasOurHeaders = response.data.values && 
                         response.data.values.length > 0 && 
                         response.data.values[0] && 
                         response.data.values[0][0] === 'Call ID'; // Our first header
    
    // If no headers or wrong headers, create them
    if (!hasOurHeaders) {
      const headers = [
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
      
      // Use update instead of append to ensure it starts at A1
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${sheetName}!A1`,
        valueInputOption: 'RAW',
        resource: {
          values: [headers],
        },
      });
      
      console.log('✅ Google Sheet initialized with headers');
    }
  } catch (error) {
    // If sheet doesn't exist, try to create it
    if (error.code === 400) {
      console.warn('⚠️  Sheet might not exist. Please create it manually or check sheet name.');
    } else {
      console.error('❌ Error initializing sheet:', error.message);
      throw error;
    }
  }
}

/**
 * Append row to Google Sheet
 */
async function appendRowToSheet(rowData) {
  try {
    const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
    const sheetName = process.env.GOOGLE_SHEETS_SHEET_NAME || 'Sheet1';
    
    if (!spreadsheetId) {
      throw new Error('GOOGLE_SHEETS_SPREADSHEET_ID not set in environment variables');
    }
    
    // Get Google Sheets client
    const sheets = await getGoogleSheetsClient();
    
    // Initialize sheet (create headers if needed)
    await initializeSheet(sheets, spreadsheetId, sheetName);
    
    // DEDUPLICATION: Check for duplicates using multiple strategies
    // Strategy 1: Check by call_id (column A, index 0) - PRIMARY METHOD
    // Strategy 2: Check by email + appointment date + appointment time (columns I=8, M=12, N=13)
    // Strategy 3: Check by email + call date + call time (columns I=8, B=1, C=2) - for calls without appointment
    // This prevents duplicates from fallback save + webhook save
    const callId = rowData[0]; // Column A (index 0): Call ID
    const email = rowData[8]; // Column I (index 8): Email
    const callDate = rowData[1]; // Column B (index 1): Call Date
    const callTime = rowData[2]; // Column C (index 2): Call Time
    const appointmentDate = rowData[12]; // Column M (index 12): Appointment Date
    const appointmentTime = rowData[13]; // Column N (index 13): Appointment Time
    
    // Get all rows to check for duplicates (columns A through N)
    const checkRange = `${sheetName}!A:N`; // Check all columns from A to N
    const checkResponse = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: checkRange,
    });
    
    // Check for duplicates (skip header row)
    if (checkResponse.data.values && checkResponse.data.values.length > 1) {
      for (let i = 1; i < checkResponse.data.values.length; i++) {
        const row = checkResponse.data.values[i];
        if (!row || row.length === 0) continue;
        
        const existingCallId = row[0]; // Column A (index 0)
        const existingEmail = row[8]; // Column I (index 8)
        const existingCallDate = row[1]; // Column B (index 1)
        const existingCallTime = row[2]; // Column C (index 2)
        const existingApptDate = row[12]; // Column M (index 12)
        const existingApptTime = row[13]; // Column N (index 13)
        
        // Strategy 1: Exact call_id match (MOST RELIABLE)
        if (callId && existingCallId && existingCallId === callId) {
          console.log(`⚠️  Call ID ${callId} already exists in row ${i + 1}. Skipping duplicate save.`);
          return true;
        }
        
        // Strategy 2: Email + Appointment Date + Appointment Time match (for fallback vs webhook duplicates)
        // CRITICAL: This catches duplicates even when call_ids are different (fallback vs webhook)
        // Only check if we have appointment data (not empty)
        if (email && appointmentDate && appointmentTime && 
            existingEmail && existingApptDate && existingApptTime &&
            existingEmail === email && 
            existingApptDate === appointmentDate && 
            existingApptTime === appointmentTime) {
          console.log(`⚠️  Duplicate appointment detected: ${email} on ${appointmentDate} at ${appointmentTime} (row ${i + 1}). Skipping duplicate save.`);
          return true;
        }
        
        // Strategy 2B: Email + Appointment Date + Appointment Time (case-insensitive email match)
        // Handles email case variations
        if (email && appointmentDate && appointmentTime && 
            existingEmail && existingApptDate && existingApptTime &&
            email.toLowerCase() === existingEmail.toLowerCase() && 
            existingApptDate === appointmentDate && 
            existingApptTime === appointmentTime) {
          console.log(`⚠️  Duplicate appointment detected (case-insensitive): ${email} on ${appointmentDate} at ${appointmentTime} (row ${i + 1}). Skipping duplicate save.`);
          return true;
        }
        
        // Strategy 3: Email + Call Date + Call Time match (for calls without appointment data)
        // This catches duplicates when appointment extraction failed
        if (email && callDate && callTime && 
            existingEmail && existingCallDate && existingCallTime &&
            existingEmail === email && 
            existingCallDate === callDate && 
            existingCallTime === callTime &&
            // Only use this strategy if both rows have empty appointment data (to avoid false positives)
            (!appointmentDate && !existingApptDate)) {
          console.log(`⚠️  Duplicate call detected: ${email} on ${callDate} at ${callTime} (row ${i + 1}). Skipping duplicate save.`);
          return true;
        }
      }
    }
    
    // Find first empty row (skip header row 1)
    let nextRow = 2; // Start after header
    if (checkResponse.data.values) {
      // Find last row with data
      for (let i = checkResponse.data.values.length - 1; i >= 0; i--) {
        if (checkResponse.data.values[i] && checkResponse.data.values[i][0] && checkResponse.data.values[i][0].trim() !== '') {
          nextRow = i + 2; // +2 because array is 0-indexed and we want row after last data
          break;
        }
      }
    }
    
    // Append row starting from column A
    const range = `${sheetName}!A${nextRow}`;
    const response = await sheets.spreadsheets.values.update({
      spreadsheetId,
      range,
      valueInputOption: 'RAW',
      resource: {
        values: [rowData],
      },
    });
    
    // Log where data was written for debugging
    if (response.data.updatedRange) {
      console.log(`   📍 Data written to: ${response.data.updatedRange}`);
    }
    
    console.log('✅ Row appended to Google Sheet successfully');
    return true;
  } catch (error) {
    console.error('❌ Error appending row to Google Sheet:', error.message);
    return false;
  }
}

module.exports = {
  appendRowToSheet,
  getGoogleSheetsClient,
  initializeSheet
};

