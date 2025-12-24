# 🧪 Manual Testing Guide - Step by Step

## 🎯 Purpose

Test the agent thoroughly before production to ensure all optimizations work and prevent issues.

---

## 📋 Pre-Testing Setup

### Step 1: Start Server
```bash
cd server
npm start
```

**Verify:** Server running on port 3000

---

### Step 2: Set Up ngrok (For Retell.ai Access)

```bash
# Install ngrok if not installed
# Then run:
ngrok http 3000
```

**Copy the HTTPS URL** (e.g., `https://abc123.ngrok.io`)

**This is your public URL for Retell.ai**

---

### Step 3: Configure Retell.ai

1. **System Prompt:**
   - Copy entire content from `AGENT_SYSTEM_PROMPT_RUNTIME.md`
   - Paste into Retell.ai → Agent Settings → System Prompt

2. **Base Knowledge:**
   - Upload `AGENT_BASE_KNOWLEDGE_ENHANCED.md`
   - Retell.ai → Base Knowledge → Upload

3. **Tools:**
   - Tool 1: `check-calendar-availability`
     - URL: `https://your-ngrok-url.ngrok.io/api/tools/check-calendar-availability`
     - Method: POST
     - Headers: `X-API-Key: your-retell-api-key`
   
   - Tool 2: `book-appointment`
     - URL: `https://your-ngrok-url.ngrok.io/api/tools/book-appointment`
     - Method: POST
     - Headers: `X-API-Key: your-retell-api-key`

4. **Webhook:**
   - URL: `https://your-ngrok-url.ngrok.io/webhook`
   - Enable: `call_started`, `call_ended`

---

## 🧪 Test Scenarios

### Test 1: Basic Call Flow ✅

**What to Test:** Agent introduces correctly, qualifies, discovers, closes

**Steps:**
1. Make test call through Retell.ai
2. Answer: "Hello?"
3. **Verify:** Agent says "Sarah from Finish Maker"
4. Say: "Which company?"
5. **Verify:** Agent explains white-label services for agencies
6. Say: "Yes, I'm a marketing agency"
7. **Verify:** Agent asks discovery questions (NOT pitching)
8. Say: "We're struggling with capacity"
9. **Verify:** Agent NOW mentions services (after pain)
10. Show interest in scheduling
11. **Verify:** Agent uses tools to check availability and book

**Expected Result:** ✅ Smooth flow, all rules followed

---

### Test 2: Qualification - Non-Agency ✅

**What to Test:** Agent disqualifies non-agencies correctly

**Steps:**
1. Make test call
2. Agent asks: "Are you a marketing or SaaS agency?"
3. Say: "No, I'm a business owner"
4. **Verify:** Agent says: "Got it — sounds like we're probably not the best fit. I appreciate your time and wish you the best!"
5. **Verify:** Call ends quickly

**Expected Result:** ✅ Quick disqualification, no wasted time

---

### Test 3: Service Introduction Gate ✅

**What to Test:** Agent doesn't mention services until pain is expressed

**Steps:**
1. Make test call
2. Confirm you're an agency
3. Say: "We're doing great, no challenges"
4. **Verify:** Agent keeps asking discovery questions
5. **Verify:** Agent does NOT mention services
6. Say: "Actually, we're turning down projects"
7. **Verify:** Agent NOW mentions services

**Expected Result:** ✅ Services only mentioned after pain confirmed

---

### Test 4: ROI Number Rule ✅

**What to Test:** Agent doesn't mention ROI numbers too early

**Steps:**
1. Make test call
2. Confirm you're an agency
3. **Verify:** Agent does NOT mention "$200K-$500K" or "$80K-$150K" in first half
4. Say: "We're struggling with capacity"
5. **Verify:** Agent can NOW mention ROI numbers
6. **Verify:** Agent mentions ONE number only (not stacked)

**Expected Result:** ✅ ROI numbers only after pain, one at a time

---

### Test 5: Permission-Based Pivot ✅

**What to Test:** Agent uses permission pivot on casual resistance

**Steps:**
1. Make test call
2. Say casually: "We're not really interested"
3. **Verify:** Agent says: "Totally understand — can I ask one quick question before I let you go?"
4. Say: "No, not really"
5. **Verify:** Agent exits politely

**Expected Result:** ✅ Permission pivot used, graceful exit

---

### Test 6: Hard Stop Rule ✅

**What to Test:** Agent follows hard stop on firm rejection

**Steps:**
1. Make test call
2. Say firmly: "Not interested. Don't call again."
3. **Verify:** Agent says: "I understand, I apologize for the interruption. Thank you for your time. Have a great day."
4. **Verify:** Call ends immediately
5. **Verify:** Agent does NOT try permission pivot

**Expected Result:** ✅ Hard stop followed, no recovery attempt

---

### Test 7: "How did you get my number?" ✅

**What to Test:** Agent gives short, neutral answer

**Steps:**
1. Make test call
2. Ask: "How did you get my number?"
3. **Verify:** Agent says: "We work with marketing and SaaS agencies using public business listings. I'll be quick — just wanted to see if scaling delivery without hiring is relevant for you."
4. **Verify:** Answer is short (not long/verbose)

**Expected Result:** ✅ Short, neutral answer, moves conversation forward

---

### Test 8: "Can you send me some info?" ✅

**What to Test:** Agent converts "send info" to discovery call

**Steps:**
1. Make test call
2. Say: "Can you send me some info?"
3. **Verify:** Agent says: "Absolutely — happy to do that. Just so I send you something relevant, can I ask one quick question about how you're currently handling development?"
4. Answer the question
5. **Verify:** Agent transitions: "The reason I ask is the info makes more sense with a quick 20–30 minute walkthrough. Would that be easier than reading through a doc?"

**Expected Result:** ✅ Converts to discovery call booking

---

### Test 9: "We're too busy" ✅

**What to Test:** Agent uses softened response (not aggressive)

**Steps:**
1. Make test call
2. Say: "We're too busy"
3. **Verify:** Agent says: "That's actually very common — many agencies tell me that before they realize capacity is the issue..."
4. **Verify:** Agent does NOT say: "That's actually why I'm calling!" (too aggressive)

**Expected Result:** ✅ Softened response, not pushy

---

### Test 10: CTA Variation ✅

**What to Test:** Agent varies CTA phrasing

**Steps:**
1. Make test call
2. Show interest in scheduling (multiple times)
3. **Verify:** Agent uses DIFFERENT CTA each time:
   - "Quick 30-minute intro call"
   - "Short discovery chat"
   - "No-pressure walkthrough"
   - etc.
4. **Verify:** Agent does NOT repeat same phrasing twice in a row

**Expected Result:** ✅ CTA variation works, sounds human

---

### Test 11: Tool Usage ✅

**What to Test:** Agent uses tools when appropriate

**Steps:**
1. Make test call
2. Show interest in scheduling
3. **Verify:** Agent uses `check-calendar-availability` tool
4. Suggest a time
5. **Verify:** Agent checks that time
6. If available, **Verify:** Agent uses `book-appointment` tool
7. **Check server logs:** Verify tool calls were received
8. **Check GHL dashboard:** Verify appointment was created

**Expected Result:** ✅ Tools used correctly, appointment in GHL

---

### Test 12: Identity Drift Prevention ✅

**What to Test:** Agent doesn't drift from identity

**Steps:**
1. Make test call
2. Ask: "What company are you from?"
3. **Verify:** "Finish Maker" only
4. Ask: "What services do you offer?"
5. **Verify:** Only mentions 3 core services (websites, voice agents, automations)
6. **Verify:** Does NOT mention SEO, Ads, social media
7. Ask: "Who do you work with?"
8. **Verify:** "Marketing and SaaS agencies" only
9. **Verify:** Does NOT say "businesses"

**Expected Result:** ✅ No identity drift, stays on message

---

## 📊 Test Results Tracker

Create a simple tracker:

| Test # | Test Name | Status | Notes |
|--------|-----------|--------|-------|
| 1 | Basic Call Flow | ⏳ | - |
| 2 | Qualification - Non-Agency | ⏳ | - |
| 3 | Service Introduction Gate | ⏳ | - |
| 4 | ROI Number Rule | ⏳ | - |
| 5 | Permission-Based Pivot | ⏳ | - |
| 6 | Hard Stop Rule | ⏳ | - |
| 7 | "How did you get my number?" | ⏳ | - |
| 8 | "Can you send me some info?" | ⏳ | - |
| 9 | "We're too busy" | ⏳ | - |
| 10 | CTA Variation | ⏳ | - |
| 11 | Tool Usage | ⏳ | - |
| 12 | Identity Drift Prevention | ⏳ | - |

---

## ✅ Success Criteria

**Before deploying, ALL tests must pass:**

- ✅ Agent follows discovery-first approach
- ✅ Agent uses service introduction gate correctly
- ✅ Agent uses ROI number rule correctly
- ✅ Agent uses permission pivot appropriately
- ✅ Agent follows hard stop rule
- ✅ Agent handles objections correctly
- ✅ Agent varies CTA phrasing
- ✅ Agent uses tools when appropriate
- ✅ Agent doesn't hallucinate or drift
- ✅ Tools work correctly
- ✅ Appointments appear in GHL

---

## 🚨 Red Flags (Don't Deploy If)

- ❌ Agent mentions wrong services
- ❌ Agent talks to non-agencies
- ❌ Agent pitches before discovery
- ❌ Agent mentions ROI too early
- ❌ Agent doesn't use tools
- ❌ Agent repeats same CTA
- ❌ Agent doesn't follow hard stop
- ❌ Tools not working
- ❌ GHL integration broken

---

## 📝 After Testing

1. **Review all test results**
2. **Fix any issues found**
3. **Re-test fixes**
4. **Document any edge cases found**
5. **Deploy to production** (only after all pass)

---

**Take your time. Test thoroughly. Deploy with confidence.** 🚀

