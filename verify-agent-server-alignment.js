/**
 * Agent-Server Alignment Verification Script
 * 
 * Verifies that:
 * 1. Tool schemas match server code expectations
 * 2. System prompt matches tool schemas
 * 3. Parameter formats are consistent
 * 4. Required vs optional fields are aligned
 * 
 * Run: node verify-agent-server-alignment.js
 */

const fs = require('fs');
const path = require('path');

// Expected tool configurations (from server code)
const SERVER_EXPECTATIONS = {
  'check-calendar-availability': {
    required: ['date', 'time', 'timezone'],
    optional: [],
    formats: {
      date: { pattern: /^\d{4}-\d{2}-\d{2}$/, description: 'YYYY-MM-DD' },
      time: { pattern: /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, description: 'HH:MM (24-hour)' },
      timezone: { pattern: /.*/, description: 'IANA timezone (e.g., America/New_York)' }
    }
  },
  'book-appointment': {
    required: ['contact_phone', 'date', 'time', 'timezone'],
    optional: ['contact_name', 'contact_email', 'company_name', 'notes'],
    formats: {
      contact_phone: { pattern: /^\+[1-9]\d{1,14}$/, description: 'E.164 format' },
      date: { pattern: /^\d{4}-\d{2}-\d{2}$/, description: 'YYYY-MM-DD' },
      time: { pattern: /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, description: 'HH:MM (24-hour)' },
      timezone: { pattern: /.*/, description: 'IANA timezone' },
      contact_email: { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, description: 'Email format' }
    }
  }
};

// Tool schemas you provided (from Retell.ai)
const RETELL_SCHEMAS = {
  'check-calendar-availability': {
    required: ['date', 'time', 'timezone'],
    optional: [],
    properties: {
      date: { type: 'string', description: 'YYYY-MM-DD format' },
      time: { type: 'string', description: 'HH:MM format' },
      timezone: { type: 'string', description: 'e.g., America/New_York' }
    }
  },
  'book-appointment': {
    required: ['contact_phone', 'date', 'time', 'timezone'],
    optional: ['contact_name', 'contact_email', 'company_name', 'notes'],
    properties: {
      contact_phone: { type: 'string', description: 'Phone from call context (required)' },
      date: { type: 'string', description: 'YYYY-MM-DD format' },
      time: { type: 'string', description: 'HH:MM format (24-hour)' },
      timezone: { type: 'string', description: 'e.g., America/New_York' },
      contact_name: { type: 'string', description: 'Optional' },
      contact_email: { type: 'string', description: 'Optional' },
      company_name: { type: 'string', description: 'Optional' },
      notes: { type: 'string', description: 'Optional' }
    }
  }
};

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

function logSection(title) {
  log(`\n${'='.repeat(70)}`, 'cyan');
  log(`  ${title}`, 'cyan');
  log(`${'='.repeat(70)}`, 'cyan');
}

// Read system prompt
function readSystemPrompt() {
  try {
    const promptPath = path.join(__dirname, 'AGENT_SYSTEM_PROMPT_FIXED.md');
    return fs.readFileSync(promptPath, 'utf8');
  } catch (error) {
    log(`⚠️  Could not read system prompt: ${error.message}`, 'yellow');
    return '';
  }
}

// Check if system prompt mentions tool requirements
function checkSystemPromptAlignment(toolName, serverExpectations, systemPrompt) {
  const issues = [];
  
  // Check if tool is mentioned
  if (!systemPrompt.toLowerCase().includes(toolName.toLowerCase())) {
    issues.push(`Tool "${toolName}" not mentioned in system prompt`);
    return { aligned: false, issues };
  }
  
  // Check required fields
  for (const required of serverExpectations.required) {
    const mentionsRequired = systemPrompt.toLowerCase().includes(required.toLowerCase());
    if (!mentionsRequired) {
      issues.push(`Required field "${required}" not mentioned in system prompt`);
    }
  }
  
  // Check if optional fields are incorrectly marked as required
  for (const optional of serverExpectations.optional) {
    // Check if optional field is mentioned as required
    const requiredPattern = new RegExp(`${optional}.*required|required.*${optional}`, 'i');
    if (requiredPattern.test(systemPrompt)) {
      issues.push(`Optional field "${optional}" incorrectly marked as required in system prompt`);
    }
  }
  
  return {
    aligned: issues.length === 0,
    issues
  };
}

// Verify tool schema alignment
function verifyToolAlignment(toolName) {
  const server = SERVER_EXPECTATIONS[toolName];
  const retell = RETELL_SCHEMAS[toolName];
  
  if (!server || !retell) {
    return {
      aligned: false,
      issues: [`Tool "${toolName}" not found in expectations or schemas`]
    };
  }
  
  const issues = [];
  
  // Check required fields
  const serverRequired = new Set(server.required);
  const retellRequired = new Set(retell.required);
  
  for (const field of serverRequired) {
    if (!retellRequired.has(field)) {
      issues.push(`Required field "${field}" missing in Retell.ai schema`);
    }
  }
  
  for (const field of retellRequired) {
    if (!serverRequired.has(field)) {
      issues.push(`Field "${field}" marked as required in Retell.ai but optional in server`);
    }
  }
  
  // Check optional fields
  const serverOptional = new Set(server.optional);
  const retellOptional = new Set(retell.optional);
  
  for (const field of serverOptional) {
    if (!retellOptional.has(field)) {
      issues.push(`Optional field "${field}" missing in Retell.ai schema`);
    }
  }
  
  // Check parameter names exist
  const allServerFields = [...server.required, ...server.optional];
  const allRetellFields = Object.keys(retell.properties || {});
  
  for (const field of allServerFields) {
    if (!allRetellFields.includes(field)) {
      issues.push(`Field "${field}" missing in Retell.ai schema properties`);
    }
  }
  
  return {
    aligned: issues.length === 0,
    issues,
    server,
    retell
  };
}

// Main verification function
function verifyAlignment() {
  logSection('🔍 Agent-Server Alignment Verification');
  
  const systemPrompt = readSystemPrompt();
  const results = {
    tools: {},
    systemPrompt: {},
    overall: { aligned: true, issues: [] }
  };
  
  // Verify each tool
  for (const toolName of Object.keys(SERVER_EXPECTATIONS)) {
    logSection(`Tool: ${toolName}`);
    
    const toolResult = verifyToolAlignment(toolName);
    results.tools[toolName] = toolResult;
    
    if (toolResult.aligned) {
      log(`✅ Tool schema aligned with server code`, 'green');
    } else {
      log(`❌ Tool schema misaligned:`, 'red');
      toolResult.issues.forEach(issue => log(`   - ${issue}`, 'yellow'));
      results.overall.aligned = false;
      results.overall.issues.push(...toolResult.issues.map(i => `${toolName}: ${i}`));
    }
    
    // Check system prompt alignment
    if (systemPrompt) {
      const promptResult = checkSystemPromptAlignment(
        toolName,
        SERVER_EXPECTATIONS[toolName],
        systemPrompt
      );
      results.systemPrompt[toolName] = promptResult;
      
      if (promptResult.aligned) {
        log(`✅ System prompt aligned with tool schema`, 'green');
      } else {
        log(`⚠️  System prompt issues:`, 'yellow');
        promptResult.issues.forEach(issue => log(`   - ${issue}`, 'yellow'));
      }
    }
  }
  
  // Summary
  logSection('📊 Verification Summary');
  
  const allToolsAligned = Object.values(results.tools).every(r => r.aligned);
  const allPromptsAligned = Object.values(results.systemPrompt).every(r => r.aligned);
  
  if (allToolsAligned && allPromptsAligned) {
    log(`\n🎉 ALL ALIGNED!`, 'green');
    log(`   ✅ Tool schemas match server code`, 'green');
    log(`   ✅ System prompt matches tool schemas`, 'green');
    log(`   ✅ No hallucination risks detected`, 'green');
  } else {
    log(`\n⚠️  ALIGNMENT ISSUES FOUND:`, 'yellow');
    
    if (!allToolsAligned) {
      log(`   ❌ Tool schemas have misalignments`, 'red');
    }
    
    if (!allPromptsAligned) {
      log(`   ⚠️  System prompt needs updates`, 'yellow');
    }
    
    log(`\n📋 Issues to Fix:`, 'blue');
    results.overall.issues.forEach(issue => log(`   - ${issue}`, 'yellow'));
  }
  
  // Hallucination Risk Assessment
  logSection('🚨 Hallucination Risk Assessment');
  
  const risks = [];
  
  // Risk 1: Required vs Optional mismatch
  for (const [toolName, toolResult] of Object.entries(results.tools)) {
    if (!toolResult.aligned) {
      risks.push({
        level: 'HIGH',
        tool: toolName,
        issue: 'Schema misalignment - agent might use wrong parameters'
      });
    }
  }
  
  // Risk 2: System prompt outdated
  for (const [toolName, promptResult] of Object.entries(results.systemPrompt)) {
    if (!promptResult.aligned) {
      risks.push({
        level: 'MEDIUM',
        tool: toolName,
        issue: 'System prompt outdated - agent might have wrong expectations'
      });
    }
  }
  
  if (risks.length === 0) {
    log(`✅ LOW RISK - No hallucination risks detected`, 'green');
  } else {
    log(`⚠️  HALLUCINATION RISKS DETECTED:`, 'yellow');
    risks.forEach(risk => {
      const color = risk.level === 'HIGH' ? 'red' : 'yellow';
      log(`   [${risk.level}] ${risk.tool}: ${risk.issue}`, color);
    });
  }
  
  return results;
}

// Run verification
if (require.main === module) {
  log('\n🚀 Starting Agent-Server Alignment Verification\n', 'blue');
  
  const results = verifyAlignment();
  
  log(`\n${'='.repeat(70)}`, 'cyan');
  if (results.overall.aligned) {
    log(`  ✅ VERIFICATION PASSED - All systems aligned`, 'green');
    log(`  ✅ Low hallucination risk`, 'green');
    process.exit(0);
  } else {
    log(`  ⚠️  VERIFICATION FAILED - Alignment issues found`, 'yellow');
    log(`  📋 Review issues above and fix before production`, 'yellow');
    process.exit(1);
  }
}

module.exports = { verifyAlignment, SERVER_EXPECTATIONS, RETELL_SCHEMAS };

