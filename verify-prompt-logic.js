/**
 * Prompt Logic Verification
 * Verifies all key rules and behaviors are correctly defined
 */

const fs = require('fs');
const path = require('path');

const systemPrompt = fs.readFileSync(path.join(__dirname, 'AGENT_SYSTEM_PROMPT_RUNTIME.md'), 'utf8');
const baseKnowledge = fs.readFileSync(path.join(__dirname, 'AGENT_BASE_KNOWLEDGE_ENHANCED.md'), 'utf8');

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

function checkRule(name, patterns, description) {
  const found = patterns.some(pattern => {
    if (typeof pattern === 'string') {
      return systemPrompt.toLowerCase().includes(pattern.toLowerCase()) ||
             baseKnowledge.toLowerCase().includes(pattern.toLowerCase());
    } else {
      return pattern.test(systemPrompt) || pattern.test(baseKnowledge);
    }
  });

  return {
    name,
    found,
    description
  };
}

function verifyPromptLogic() {
  log('\n🔍 Prompt Logic Verification\n', 'blue');
  log('Checking if all key rules and behaviors are defined in the prompts...\n', 'cyan');

  const rules = [
    checkRule(
      'Identity: Sarah from Finish Maker',
      ['sarah', 'finish maker'],
      'Agent knows who they are'
    ),
    checkRule(
      'Target: Marketing/SaaS Agencies Only',
      ['marketing.*saas agencies', 'agencies only', 'not.*businesses'],
      'Agent knows who to call'
    ),
    checkRule(
      'Discovery-First Approach',
      ['60-70% discovery', 'discovery first', 'discovery.*pitching'],
      'Agent does discovery before pitching'
    ),
    checkRule(
      'Service Introduction Gate',
      ['service introduction gate', 'do not list services until', 'pain.*expressed'],
      'Agent waits for pain before mentioning services'
    ),
    checkRule(
      'ROI Number Rule',
      ['roi number rule', 'only mention.*after.*pain', 'do not lead with numbers'],
      'Agent doesn\'t mention ROI too early'
    ),
    checkRule(
      'ROI Delivery Rule',
      ['roi delivery rule', 'one benefit only', 'not.*stacked'],
      'Agent mentions one ROI number at a time'
    ),
    checkRule(
      'Permission-Based Pivot',
      ['permission-based pivot', 'permission pivot', 'can i ask one quick question'],
      'Agent uses permission pivot on resistance'
    ),
    checkRule(
      'Hard Stop Rule',
      ['hard stop rule', 'not interested.*apologize', 'don\'t call again'],
      'Agent exits on firm rejection'
    ),
    checkRule(
      'Disqualification Rule',
      ['disqualification rule', 'not.*agency.*exit', 'not the best fit'],
      'Agent disqualifies non-agencies'
    ),
    checkRule(
      'CTA Variation',
      ['cta variation', 'never repeat.*cta', 'rotate'],
      'Agent varies CTA phrasing'
    ),
    checkRule(
      'First 10 Seconds Rule',
      ['first 10 seconds', 'short.*relevant', 'no pitch immediately'],
      'Agent uses short opening'
    ),
    checkRule(
      'Tone & Delivery',
      ['calm.*confident', 'conversational', 'not aggressive'],
      'Agent knows how to sound'
    ),
    checkRule(
      'Tool Usage',
      ['check-calendar-availability', 'book-appointment', 'always use.*tools'],
      'Agent knows about tools'
    ),
    checkRule(
      'Objection: Send Info',
      ['can you send me some info', 'send info', 'qualifying question'],
      'Agent handles "send info" objection'
    ),
    checkRule(
      'Objection: Too Busy',
      ['too busy', 'very common', 'capacity.*issue'],
      'Agent handles "too busy" objection'
    ),
    checkRule(
      'Objection: Already Have Developers',
      ['already have developers', 'overflow capacity'],
      'Agent handles "have developers" objection'
    ),
    checkRule(
      'Forbidden: Help Businesses',
      ['do not.*help businesses', '❌.*help businesses'],
      'Agent knows NOT to say "help businesses"'
    ),
    checkRule(
      'Forbidden: SEO/Ads',
      ['do not.*seo', 'do not.*google ads', '❌.*seo'],
      'Agent knows NOT to mention SEO/Ads'
    ),
    checkRule(
      'White-Label Emphasis',
      ['white-label', 'no finish maker branding', 'behind the scenes'],
      'Agent emphasizes white-label'
    ),
    checkRule(
      'Three Core Services',
      ['website development', 'voice agents', 'automation', 'three core services'],
      'Agent knows the three services'
    )
  ];

  let passed = 0;
  let failed = 0;

  rules.forEach(rule => {
    if (rule.found) {
      log(`✅ ${rule.name}`, 'green');
      passed++;
    } else {
      log(`❌ ${rule.name}`, 'red');
      log(`   ${rule.description}`, 'yellow');
      failed++;
    }
  });

  log('\n📊 Verification Summary:', 'blue');
  log(`✅ Passed: ${passed}/${rules.length}`, passed === rules.length ? 'green' : 'yellow');
  log(`❌ Failed: ${failed}/${rules.length}`, failed > 0 ? 'red' : 'green');

  if (passed === rules.length) {
    log('\n🎉 All key rules are present in the prompts!', 'green');
    log('The prompt logic is correctly configured.', 'green');
    log('\n💡 Next: Test with Retell.ai to verify actual behavior.', 'cyan');
  } else {
    log('\n⚠️  Some rules may need clarification in the prompts.', 'yellow');
  }

  return { passed, failed, total: rules.length };
}

// Run verification
const result = verifyPromptLogic();

// Exit with appropriate code
process.exit(result.failed > 0 ? 1 : 0);

