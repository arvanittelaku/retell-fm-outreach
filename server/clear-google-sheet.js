/**
 * Clear Google Sheet and Start Fresh
 * 
 * This script clears all data from your Google Sheet so you can start fresh
 * 
 * Run: node server/clear-google-sheet.js
 */

require('dotenv').config({ path: './server/.env' });
const { getGoogleSheetsClient } = require('./utils/googleSheets');

async function clearSheet() {
  console.log('\n🧹 Clearing Google Sheet...\n');
  console.log('='.repeat(70));
  
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const sheetName = process.env.GOOGLE_SHEETS_SHEET_NAME || 'Sheet1';
  
  if (!spreadsheetId) {
    console.error('❌ ERROR: GOOGLE_SHEETS_SPREADSHEET_ID not set in .env');
    return;
  }
  
  try {
    const sheets = await getGoogleSheetsClient();
    
    // Clear all data from the sheet
    console.log(`📋 Clearing all data from "${sheetName}"...`);
    await sheets.spreadsheets.values.clear({
      spreadsheetId,
      range: `${sheetName}!A:Z`,
    });
    
    console.log('✅ Sheet cleared successfully!');
    console.log('\n📋 Next Steps:');
    console.log('   1. Run the test again: node server/test-google-sheets-only.js');
    console.log('   2. Headers will be created automatically');
    console.log('   3. Test data will be added');
    console.log('   4. Check your Google Sheet - data should appear in columns A-S');
    console.log('');
    
  } catch (error) {
    console.error('❌ Error clearing sheet:', error.message);
    console.error('\n📋 Manual Option:');
    console.error('   1. Open your Google Sheet');
    console.error('   2. Select all cells (Ctrl+A)');
    console.error('   3. Right-click → Delete');
    console.error('   4. Then run the test again');
  }
}

clearSheet().catch(console.error);

