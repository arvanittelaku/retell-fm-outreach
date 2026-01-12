/**
 * Debug Google Sheets Integration
 * 
 * This script helps debug why data isn't appearing in Google Sheets
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { getGoogleSheetsClient, initializeSheet } = require('./utils/googleSheets');
const { google } = require('googleapis');

async function debugGoogleSheets() {
  console.log('\n🔍 Debugging Google Sheets Integration\n');
  console.log('='.repeat(70));
  
  // Check environment variables
  console.log('\n📋 Environment Variables:');
  console.log('   GOOGLE_SHEETS_SPREADSHEET_ID:', process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '❌ NOT SET');
  console.log('   GOOGLE_SHEETS_CREDENTIALS_PATH:', process.env.GOOGLE_SHEETS_CREDENTIALS_PATH || '❌ NOT SET');
  console.log('   GOOGLE_SHEETS_SHEET_NAME:', process.env.GOOGLE_SHEETS_SHEET_NAME || '❌ NOT SET');
  
  if (!process.env.GOOGLE_SHEETS_SPREADSHEET_ID) {
    console.error('\n❌ ERROR: GOOGLE_SHEETS_SPREADSHEET_ID not set!');
    return;
  }
  
  try {
    // Get Google Sheets client
    console.log('\n📡 Connecting to Google Sheets...');
    const sheets = await getGoogleSheetsClient();
    console.log('   ✅ Connected successfully');
    
    const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
    const sheetName = process.env.GOOGLE_SHEETS_SHEET_NAME || 'Sheet1';
    
    // Get spreadsheet metadata
    console.log('\n📊 Getting spreadsheet info...');
    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId,
    });
    
    console.log('   ✅ Spreadsheet found:');
    console.log('      Title:', spreadsheet.data.properties.title);
    console.log('      Sheets:', spreadsheet.data.sheets.map(s => s.properties.title).join(', '));
    
    // Check if our sheet exists
    const sheetExists = spreadsheet.data.sheets.some(s => s.properties.title === sheetName);
    if (!sheetExists) {
      console.error(`\n❌ ERROR: Sheet "${sheetName}" not found!`);
      console.error('   Available sheets:', spreadsheet.data.sheets.map(s => s.properties.title).join(', '));
      console.error(`   → Update GOOGLE_SHEETS_SHEET_NAME in .env to match one of these`);
      return;
    }
    
    console.log(`\n✅ Sheet "${sheetName}" exists`);
    
    // Read current data
    console.log(`\n📖 Reading data from "${sheetName}"...`);
    const range = `${sheetName}!A1:Z100`;
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });
    
    if (response.data.values && response.data.values.length > 0) {
      console.log(`   ✅ Found ${response.data.values.length} rows`);
      console.log('   First row (headers):', response.data.values[0]);
      if (response.data.values.length > 1) {
        console.log('   Second row (first data):', response.data.values[1]);
      }
    } else {
      console.log('   ⚠️  Sheet is empty (no data found)');
    }
    
    // Try to write a test row
    console.log(`\n✍️  Writing test row to "${sheetName}"...`);
    const testRow = [
      'DEBUG_TEST',
      new Date().toISOString().split('T')[0],
      new Date().toTimeString().split(' ')[0],
      'Test',
      'User',
      'Test User',
      'Test Company',
      '+1234567890',
      'test@example.com',
      '60',
      'Test Outcome',
      'No',
      '',
      '',
      'Unknown',
      'None',
      'None',
      'This is a debug test row',
      'Debug transcript'
    ];
    
    const appendResponse = await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `${sheetName}!A:Z`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      resource: {
        values: [testRow],
      },
    });
    
    console.log('   ✅ Test row written successfully');
    console.log('   Updated cells:', appendResponse.data.updates?.updatedCells || 'unknown');
    console.log('   Updated range:', appendResponse.data.updates?.updatedRange || 'unknown');
    
    // Read again to verify
    console.log(`\n📖 Reading data again to verify...`);
    const verifyResponse = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${sheetName}!A1:Z100`,
    });
    
    if (verifyResponse.data.values && verifyResponse.data.values.length > 0) {
      console.log(`   ✅ Now found ${verifyResponse.data.values.length} rows`);
      console.log('   Last row:', verifyResponse.data.values[verifyResponse.data.values.length - 1]);
    }
    
    console.log('\n' + '='.repeat(70));
    console.log('\n✅ Debug Complete!');
    console.log('\n📋 Check your Google Sheet now:');
    console.log(`   - Open: https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`);
    console.log(`   - Look for sheet tab: "${sheetName}"`);
    console.log('   - You should see the test row with "DEBUG_TEST" in column A');
    console.log('');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\n📋 Troubleshooting:');
    
    if (error.message.includes('Permission denied') || error.message.includes('permission')) {
      console.error('   → Sheet is not shared with service account');
      console.error('   → Service account email:', require('./utils/googleSheets').getServiceAccountEmail?.() || 'Check credentials file');
      console.error('   → Share sheet with service account and give Editor access');
    } else if (error.message.includes('not found') || error.message.includes('404')) {
      console.error('   → Spreadsheet ID might be wrong');
      console.error('   → Check GOOGLE_SHEETS_SPREADSHEET_ID in .env');
    } else if (error.message.includes('credentials')) {
      console.error('   → Credentials file not found or invalid');
      console.error('   → Check GOOGLE_SHEETS_CREDENTIALS_PATH in .env');
    } else {
      console.error('   → Full error:', error);
    }
  }
}

// Helper to get service account email from credentials
function getServiceAccountEmail() {
  try {
    const fs = require('fs');
    const path = require('path');
    const credentialsPath = process.env.GOOGLE_SHEETS_CREDENTIALS_PATH || 
                           path.join(__dirname, 'google-sheets-credentials.json');
    const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
    return credentials.client_email;
  } catch (error) {
    return 'Could not read credentials file';
  }
}

console.log('\n📧 Service Account Email:', getServiceAccountEmail());
console.log('   → Make sure this email has Editor access to your Google Sheet\n');

debugGoogleSheets().catch(console.error);

