/**
 * Quick Status Check Script
 * Run this to verify everything is configured correctly
 */

const fs = require('fs').promises;
const path = require('path');

// Load .env from server folder (where server.js loads it from)
// Try server/.env first, then fall back to root .env
const serverEnvPath = path.join(__dirname, 'server', '.env');
const rootEnvPath = path.join(__dirname, '.env');

// Load environment variables - prioritize server/.env
if (require('fs').existsSync(serverEnvPath)) {
  require('dotenv').config({ path: serverEnvPath });
  console.log('📋 Loading .env from: server/.env\n');
} else if (require('fs').existsSync(rootEnvPath)) {
  require('dotenv').config({ path: rootEnvPath });
  console.log('📋 Loading .env from: .env (root)\n');
} else {
  require('dotenv').config();
  console.log('⚠️  No .env file found, using default dotenv behavior\n');
}

async function checkStatus() {
  console.log('\n' + '='.repeat(80));
  console.log('🔍 PROJECT STATUS CHECK');
  console.log('='.repeat(80) + '\n');

  const checks = {
    env: [],
    files: [],
    config: []
  };

  // Check .env variables
  console.log('📋 Environment Variables:');
  const requiredEnvVars = [
    { name: 'RETELL_API_KEY', required: true },
    { name: 'RETELL_WEBHOOK_SECRET', required: false }, // Optional but recommended
    { name: 'GHL_API_KEY', required: true },
    { name: 'GHL_LOCATION_ID', required: true },
    { name: 'GOOGLE_SHEETS_SPREADSHEET_ID', required: true },
    { name: 'GOOGLE_SHEETS_SHEET_NAME', required: false }, // Has default
    { name: 'GOOGLE_SHEETS_CREDENTIALS_PATH', required: false } // Has default
  ];

  for (const varInfo of requiredEnvVars) {
    const exists = !!process.env[varInfo.name];
    const status = exists ? '✅' : (varInfo.required ? '❌' : '⚠️ ');
    const value = exists ? (varInfo.name.includes('KEY') || varInfo.name.includes('SECRET') ? '***' : process.env[varInfo.name]) : (varInfo.required ? 'MISSING (REQUIRED)' : 'MISSING (optional)');
    console.log(`  ${status} ${varInfo.name}: ${value}`);
    checks.env.push({ name: varInfo.name, exists, required: varInfo.required });
  }

  // Check critical files
  console.log('\n📁 Critical Files:');
  const criticalFiles = [
    'server/server.js',
    'server/utils/googleSheets.js',
    'server/utils/callSummary.js',
    'PRODUCTION_READY_PROMPT_V3_COMBINED.txt'
  ];

  for (const filePath of criticalFiles) {
    try {
      await fs.access(path.join(__dirname, filePath));
      console.log(`  ✅ ${filePath}`);
      checks.files.push({ path: filePath, exists: true });
    } catch (error) {
      console.log(`  ❌ ${filePath} - NOT FOUND`);
      checks.files.push({ path: filePath, exists: false });
    }
  }

  // Check Google Sheets credentials
  console.log('\n🔐 Google Sheets Credentials:');
  // Check multiple possible locations
  const possibleCredsPaths = [
    process.env.GOOGLE_SHEETS_CREDENTIALS_PATH,
    path.join(__dirname, 'server', 'google-sheets-credentials.json'),
    path.join(__dirname, 'google-sheets-credentials.json')
  ].filter(p => p); // Remove undefined values
  
  let credsFound = false;
  for (const credsPath of possibleCredsPaths) {
    try {
      await fs.access(credsPath);
      const creds = JSON.parse(await fs.readFile(credsPath, 'utf8'));
      console.log(`  ✅ Credentials file found: ${credsPath}`);
      console.log(`  ✅ Has client_email: ${!!creds.client_email}`);
      console.log(`  ✅ Has private_key: ${!!creds.private_key}`);
      checks.config.push({ name: 'google_creds', exists: true });
      credsFound = true;
      break;
    } catch (error) {
      // Try next path
    }
  }
  
  if (!credsFound) {
    console.log(`  ❌ Credentials file NOT found in any of these locations:`);
    possibleCredsPaths.forEach(p => console.log(`     - ${p}`));
    checks.config.push({ name: 'google_creds', exists: false });
  }

  // Summary
  console.log('\n' + '='.repeat(80));
  console.log('📊 SUMMARY');
  console.log('='.repeat(80));
  
  const requiredEnvOk = checks.env.filter(c => c.required).every(c => c.exists);
  const optionalEnvOk = checks.env.filter(c => !c.required).every(c => c.exists);
  const filesOk = checks.files.every(c => c.exists);
  const configOk = checks.config.every(c => c.exists);

  if (requiredEnvOk && filesOk && configOk) {
    console.log('✅ All REQUIRED checks passed! System is ready.');
    if (!optionalEnvOk) {
      console.log('⚠️  Some optional variables are missing (not critical):');
      checks.env.filter(c => !c.required && !c.exists).forEach(c => {
        console.log(`     - ${c.name} (optional but recommended)`);
      });
    }
    console.log('\n📝 Next steps:');
    console.log('  1. Make sure your server is running: cd server && npm start');
    console.log('  2. Make sure ngrok is running (if using): ngrok http 3000');
    console.log('  3. Verify webhook URL in Retell dashboard');
    console.log('  4. Make a test call and check server logs');
    console.log('\n🎉 You\'re ready to test!');
  } else {
    console.log('⚠️  Some REQUIRED checks failed. Please fix the issues above.');
    if (!requiredEnvOk) {
      console.log('  ❌ Missing REQUIRED environment variables:');
      checks.env.filter(c => c.required && !c.exists).forEach(c => {
        console.log(`     - ${c.name}`);
      });
    }
    if (!filesOk) {
      console.log('  ❌ Missing critical files');
      checks.files.filter(c => !c.exists).forEach(c => {
        console.log(`     - ${c.path}`);
      });
    }
    if (!configOk) {
      console.log('  ❌ Missing configuration files');
      checks.config.filter(c => !c.exists).forEach(c => {
        console.log(`     - ${c.name}`);
      });
    }
  }

  console.log('\n');
}

checkStatus().catch(console.error);

