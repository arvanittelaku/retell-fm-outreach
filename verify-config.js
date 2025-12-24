/**
 * Quick Configuration Verification Script
 * Checks all .env variables and tests connections
 * 
 * Run: node verify-config.js
 */

require('dotenv').config({ path: './server/.env' });

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function check(condition, message) {
  if (condition) {
    log(`  ✅ ${message}`, 'green');
    return true;
  } else {
    log(`  ❌ ${message}`, 'red');
    return false;
  }
}

function warn(condition, message) {
  if (condition) {
    log(`  ⚠️  ${message}`, 'yellow');
    return true;
  }
  return false;
}

async function verifyConfiguration() {
  log('\n🔍 Configuration Verification\n', 'cyan');
  log('='.repeat(60), 'cyan');
  
  let allGood = true;
  let warnings = 0;
  
  // Check Required Variables
  log('\n📋 Required Environment Variables:', 'blue');
  
  const requiredVars = {
    'GHL_API_KEY': process.env.GHL_API_KEY,
    'GHL_LOCATION_ID': process.env.GHL_LOCATION_ID,
    'GHL_CALENDAR_ID': process.env.GHL_CALENDAR_ID,
    'RETELL_API_KEY': process.env.RETELL_API_KEY
  };
  
  for (const [name, value] of Object.entries(requiredVars)) {
    if (!value) {
      log(`  ❌ ${name}: MISSING`, 'red');
      allGood = false;
    } else {
      const displayValue = name.includes('KEY') || name.includes('SECRET') 
        ? `${value.substring(0, 10)}...` 
        : value;
      log(`  ✅ ${name}: ${displayValue}`, 'green');
    }
  }
  
  // Check Optional Variables
  log('\n📋 Optional Environment Variables:', 'blue');
  
  // GHL_CALL_STATUS_FIELD_ID
  if (process.env.GHL_CALL_STATUS_FIELD_ID) {
    if (process.env.GHL_CALL_STATUS_FIELD_ID === 'your_custom_field_id_here') {
      warn(true, 'GHL_CALL_STATUS_FIELD_ID: Still set to placeholder. Either set actual ID or comment out.');
      warnings++;
    } else {
      log(`  ✅ GHL_CALL_STATUS_FIELD_ID: ${process.env.GHL_CALL_STATUS_FIELD_ID}`, 'green');
    }
  } else {
    log(`  ⚠️  GHL_CALL_STATUS_FIELD_ID: Not set (OK - custom field tracking disabled)`, 'yellow');
  }
  
  // RETELL_WEBHOOK_SECRET
  if (process.env.RETELL_WEBHOOK_SECRET) {
    if (process.env.RETELL_WEBHOOK_SECRET.startsWith('http')) {
      log(`  ❌ RETELL_WEBHOOK_SECRET: Looks like a URL, should be a secret key!`, 'red');
      log(`     Current: ${process.env.RETELL_WEBHOOK_SECRET}`, 'yellow');
      log(`     Fix: Get webhook secret from Retell.ai Dashboard → Settings → Webhooks`, 'yellow');
      allGood = false;
    } else {
      log(`  ✅ RETELL_WEBHOOK_SECRET: Set (${process.env.RETELL_WEBHOOK_SECRET.substring(0, 10)}...)`, 'green');
    }
  } else {
    log(`  ⚠️  RETELL_WEBHOOK_SECRET: Not set (OK for development, required for production)`, 'yellow');
  }
  
  // PORT
  const port = process.env.PORT || '3000';
  log(`  ✅ PORT: ${port}`, 'green');
  
  // NODE_ENV
  const nodeEnv = process.env.NODE_ENV || 'development';
  log(`  ✅ NODE_ENV: ${nodeEnv}`, 'green');
  
  // Test GHL Connection
  log('\n🔌 Testing GoHighLevel Connection:', 'blue');
  
  try {
    const GHLClient = require('./server/ghl/client');
    const client = new GHLClient(
      process.env.GHL_API_KEY,
      process.env.GHL_LOCATION_ID
    );
    
    // Test connection with a lightweight request
    const testResult = await Promise.race([
      client.makeRequest('GET', `/contacts/?locationId=${process.env.GHL_LOCATION_ID}&limit=1`),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
    ]);
    
    check(true, 'GHL API Connection: Success');
    log(`     Location ID: ${process.env.GHL_LOCATION_ID}`, 'yellow');
    log(`     Calendar ID: ${process.env.GHL_CALENDAR_ID}`, 'yellow');
  } catch (error) {
    check(false, `GHL API Connection: Failed - ${error.message}`);
    allGood = false;
  }
  
  // Summary
  log('\n' + '='.repeat(60), 'cyan');
  log('📊 Verification Summary:', 'blue');
  
  if (allGood && warnings === 0) {
    log('\n🎉 All checks passed! Configuration looks good.', 'green');
    log('\n✅ Next Steps:', 'cyan');
    log('  1. Start server: cd server && npm start', 'yellow');
    log('  2. Test health check: curl http://localhost:3000/health', 'yellow');
    log('  3. Verify Retell.ai tool configuration', 'yellow');
  } else if (allGood && warnings > 0) {
    log('\n⚠️  Configuration OK, but has warnings (see above)', 'yellow');
    log('\n✅ Next Steps:', 'cyan');
    log('  1. Fix warnings (especially RETELL_WEBHOOK_SECRET)', 'yellow');
    log('  2. Start server: cd server && npm start', 'yellow');
    log('  3. Test health check: curl http://localhost:3000/health', 'yellow');
  } else {
    log('\n❌ Configuration has errors. Please fix them before proceeding.', 'red');
    log('\n🔧 Fix Required:', 'cyan');
    log('  1. Fix RETELL_WEBHOOK_SECRET (get from Retell.ai dashboard)', 'yellow');
    log('  2. Fix or remove GHL_CALL_STATUS_FIELD_ID placeholder', 'yellow');
    log('  3. Verify GHL API credentials', 'yellow');
  }
  
  log('\n' + '='.repeat(60) + '\n', 'cyan');
  
  return { allGood, warnings };
}

// Run verification
verifyConfiguration()
  .then(({ allGood }) => {
    process.exit(allGood ? 0 : 1);
  })
  .catch(error => {
    log(`\n💥 Error: ${error.message}`, 'red');
    console.error(error);
    process.exit(1);
  });

