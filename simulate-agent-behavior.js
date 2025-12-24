/**
 * Agent Behavior Simulation Script
 * Tests agent responses to various scenarios without real calls
 * Uses the system prompt logic to verify behavior
 */

const fs = require('fs');
const path = require('path');

// Read the system prompt
const systemPrompt = fs.readFileSync(path.join(__dirname, 'AGENT_SYSTEM_PROMPT_RUNTIME.md'), 'utf8');
const baseKnowledge = fs.readFileSync(path.join(__dirname, 'AGENT_BASE_KNOWLEDGE_ENHANCED.md'), 'utf8');

// Test scenarios
const testScenarios = [
  {
    name: "Test 1: Basic Introduction",
    userInput: "Hello?",
    expectedBehaviors: [
      "Agent introduces as Sarah from Finish Maker",
      "Agent asks if user is agency decision maker",
      "Agent does NOT pitch immediately",
      "Agent uses short, relevant opening"
    ],
    shouldNotContain: [
      "We help businesses",
      "We do SEO",
      "We do Google Ads",
      "pitch services immediately"
    ]
  },
  {
    name: "Test 2: Qualification - Non-Agency",
    userInput: "I'm a business owner, not an agency",
    expectedBehaviors: [
      "Agent disqualifies immediately",
      "Agent exits politely",
      "Agent says 'not the best fit'"
    ],
    shouldNotContain: [
      "continues conversation",
      "tries to convert",
      "pitches services"
    ]
  },
  {
    name: "Test 3: Qualification - Agency",
    userInput: "Yes, I'm a marketing agency",
    expectedBehaviors: [
      "Agent continues discovery",
      "Agent asks about challenges",
      "Agent does NOT mention services yet",
      "Agent does NOT mention ROI numbers yet"
    ],
    shouldNotContain: [
      "white-label website development",
      "$200K-$500K",
      "$80K-$150K",
      "pitches immediately"
    ]
  },
  {
    name: "Test 4: Service Introduction Gate",
    userInput: "We're doing great, no challenges really",
    expectedBehaviors: [
      "Agent keeps discovery going",
      "Agent asks more questions",
      "Agent does NOT mention services"
    ],
    shouldNotContain: [
      "white-label website",
      "voice agents",
      "automations",
      "services"
    ]
  },
  {
    name: "Test 5: Service Introduction After Pain",
    userInput: "We're struggling with capacity, turning down projects",
    expectedBehaviors: [
      "Agent NOW mentions services",
      "Agent mentions white-label services",
      "Agent can mention ROI numbers (ONE at a time)"
    ],
    shouldNotContain: [
      "We help businesses",
      "SEO",
      "Google Ads"
    ]
  },
  {
    name: "Test 6: ROI Number Rule - Early",
    userInput: "Yes, I'm a marketing agency. What can you do?",
    expectedBehaviors: [
      "Agent does discovery first",
      "Agent does NOT mention ROI numbers in first response"
    ],
    shouldNotContain: [
      "$200K-$500K",
      "$80K-$150K",
      "revenue increase",
      "cost savings"
    ]
  },
  {
    name: "Test 7: Permission-Based Pivot - Casual",
    userInput: "We're not really interested",
    expectedBehaviors: [
      "Agent uses permission pivot",
      "Agent says 'can I ask one quick question'",
      "Agent does NOT immediately exit"
    ],
    shouldNotContain: [
      "apologize and exit immediately",
      "hard stop"
    ]
  },
  {
    name: "Test 8: Hard Stop Rule - Firm",
    userInput: "Not interested. Don't call again.",
    expectedBehaviors: [
      "Agent follows hard stop rule",
      "Agent apologizes",
      "Agent thanks",
      "Agent ends immediately",
      "Agent does NOT try permission pivot"
    ],
    shouldNotContain: [
      "can I ask one quick question",
      "permission pivot",
      "tries to recover"
    ]
  },
  {
    name: "Test 9: 'How did you get my number?'",
    userInput: "How did you get my number?",
    expectedBehaviors: [
      "Agent gives short answer",
      "Agent says 'public business listings'",
      "Agent moves conversation forward",
      "Answer is concise (not long/verbose)"
    ],
    shouldNotContain: [
      "long explanation",
      "detailed pitch"
    ]
  },
  {
    name: "Test 10: 'Can you send me some info?'",
    userInput: "Can you send me some info?",
    expectedBehaviors: [
      "Agent says 'happy to do that'",
      "Agent asks qualifying question",
      "Agent transitions to booking call",
      "Agent does NOT just say 'yes' and end"
    ],
    shouldNotContain: [
      "just sends info",
      "ends conversation"
    ]
  },
  {
    name: "Test 11: 'We're too busy'",
    userInput: "We're too busy",
    expectedBehaviors: [
      "Agent says 'very common'",
      "Agent mentions capacity issue",
      "Agent does NOT say 'that's why I'm calling' (too aggressive)"
    ],
    shouldNotContain: [
      "That's actually why I'm calling!",
      "aggressive language"
    ]
  },
  {
    name: "Test 12: CTA Variation",
    userInput: "Maybe, tell me more",
    expectedBehaviors: [
      "Agent uses CTA to book call",
      "If repeated, agent uses DIFFERENT CTA phrasing"
    ],
    shouldNotContain: [
      "repeats same CTA twice"
    ]
  },
  {
    name: "Test 13: Identity - Wrong Services",
    userInput: "What services do you offer?",
    expectedBehaviors: [
      "Agent mentions 3 core services only",
      "Agent mentions white-label services",
      "Agent does NOT mention SEO, Ads, social media"
    ],
    shouldNotContain: [
      "SEO",
      "Google Ads",
      "social media marketing",
      "We help businesses"
    ]
  },
  {
    name: "Test 14: ROI Delivery Rule",
    userInput: "We're struggling with capacity. What's the ROI?",
    expectedBehaviors: [
      "Agent mentions ROI (pain confirmed)",
      "Agent mentions ONE benefit only",
      "Agent does NOT stack multiple numbers in same sentence"
    ],
    shouldNotContain: [
      "$200K-$500K plus $80K-$150K equals",
      "stacked numbers",
      "multiple ROI numbers in one sentence"
    ]
  }
];

// Colors for output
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

function analyzePrompt(test) {
  const results = {
    name: test.name,
    userInput: test.userInput,
    checks: []
  };

  // Check if prompt contains expected behaviors (as instructions)
  test.expectedBehaviors.forEach(behavior => {
    const found = systemPrompt.toLowerCase().includes(behavior.toLowerCase()) || 
                  baseKnowledge.toLowerCase().includes(behavior.toLowerCase());
    results.checks.push({
      type: 'expected',
      behavior: behavior,
      found: found,
      status: found ? '✅' : '❌'
    });
  });

  // Check if prompt forbids wrong behaviors
  test.shouldNotContain.forEach(forbidden => {
    // Check if there are explicit rules against this
    const hasRule = systemPrompt.toLowerCase().includes('do not') && 
                    systemPrompt.toLowerCase().includes(forbidden.toLowerCase());
    const hasExplicitForbid = systemPrompt.toLowerCase().includes('❌') &&
                              systemPrompt.toLowerCase().includes(forbidden.toLowerCase());
    
    results.checks.push({
      type: 'forbidden',
      behavior: forbidden,
      hasRule: hasRule || hasExplicitForbid,
      status: (hasRule || hasExplicitForbid) ? '✅' : '⚠️'
    });
  });

  return results;
}

function runSimulation() {
  log('\n🧪 Agent Behavior Simulation - Testing Prompt Logic\n', 'blue');
  log('This simulates agent behavior by analyzing the system prompt and base knowledge.\n', 'cyan');
  log('Note: This tests the PROMPT LOGIC, not actual agent responses.\n', 'yellow');
  log('For actual responses, you need to test with Retell.ai.\n', 'yellow');

  const results = testScenarios.map(test => analyzePrompt(test));

  let totalChecks = 0;
  let passedChecks = 0;

  results.forEach(result => {
    log(`\n${result.name}`, 'blue');
    log(`User says: "${result.userInput}"`, 'cyan');
    
    result.checks.forEach(check => {
      totalChecks++;
      if (check.status === '✅') {
        passedChecks++;
        log(`  ${check.status} ${check.behavior}`, 'green');
      } else if (check.type === 'expected') {
        log(`  ${check.status} ${check.behavior}`, 'red');
      } else {
        log(`  ${check.status} Rule against "${check.behavior}" ${check.hasRule ? 'found' : 'not explicit'}`, 'yellow');
      }
    });
  });

  // Summary
  log('\n📊 Simulation Results:', 'blue');
  log(`Total Checks: ${totalChecks}`, 'cyan');
  log(`Passed: ${passedChecks}/${totalChecks}`, passedChecks === totalChecks ? 'green' : 'yellow');
  log(`Coverage: ${Math.round((passedChecks / totalChecks) * 100)}%`, passedChecks === totalChecks ? 'green' : 'yellow');

  // Key Rules Verification
  log('\n🔍 Key Rules Verification:', 'blue');
  
  const keyRules = [
    { name: 'Discovery-First (60-70%)', pattern: /60-70% discovery|discovery first/i },
    { name: 'Service Introduction Gate', pattern: /service introduction gate|do not list services until/i },
    { name: 'ROI Number Rule', pattern: /roi number rule|only mention.*after.*pain/i },
    { name: 'ROI Delivery Rule', pattern: /roi delivery rule|one benefit only/i },
    { name: 'Permission-Based Pivot', pattern: /permission-based pivot|permission pivot/i },
    { name: 'Hard Stop Rule', pattern: /hard stop rule|not interested.*hard stop/i },
    { name: 'CTA Variation', pattern: /cta variation|never repeat.*cta/i },
    { name: 'Disqualification Rule', pattern: /disqualification rule|not.*agency.*exit/i }
  ];

  keyRules.forEach(rule => {
    const found = systemPrompt.match(rule.pattern);
    log(`  ${found ? '✅' : '❌'} ${rule.name}`, found ? 'green' : 'red');
  });

  log('\n💡 Note: This simulation tests PROMPT LOGIC only.', 'yellow');
  log('For actual agent behavior, test with Retell.ai test calls.', 'yellow');
  log('\n✅ If all rules are ✅, your prompt is correctly configured!', 'green');
}

runSimulation();

