# 🔍 System Prompt Analysis - Predicted Issues

## 🎯 Goal: Predict Problems Before Real Calls

**Analyzing your current system prompt to identify what might go wrong.**

---

## 🚨 Critical Issues I Predict

### **Issue 1: Date Handling is Too Vague** 🔴 HIGH RISK

**Location:** Lines 370-383 (DATE HANDLING section)

**What it says:**
```
- Use the current date (check Retell.ai context for current date)
- Format: YYYY-MM-DD (e.g., 2025-12-23)
```

**Problem:**
- ❌ Says "check Retell.ai context" but doesn't specify HOW
- ❌ Agent doesn't know how to access current date
- ❌ No fallback if date context isn't available
- ❌ "Calculate tomorrow's date" - but from what? Agent doesn't know current date

**What will likely happen:**
- Agent uses wrong date (2024 instead of 2025) - **This happened before!**
- Agent uses hardcoded dates
- Agent doesn't know how to get current date
- Agent can't calculate "tomorrow"

**Why this is risky:**
- Previous failures show agent used wrong dates
- Prompt doesn't provide actual method to get date
- Agent will guess or use wrong date

---

### **Issue 2: Contact Context Access is Unclear** 🔴 HIGH RISK

**Location:** Lines 245-254, 283-342 (CONTACT CONTEXT sections)

**What it says:**
```
- The agent must assume it has access to contact context
- contact_phone (always available from call)
- Even if not explicitly shown, the agent must behave as if contact context exists
```

**Problem:**
- ❌ Says agent "has access" but doesn't specify HOW to access it
- ❌ Says "assume" but agent might not know what to assume
- ❌ Unclear if Retell.ai actually provides this context
- ❌ Agent might ask for info it should have because it doesn't know how to access it

**What will likely happen:**
- Agent asks for phone number (even though it should have it)
- Agent doesn't know if email is available
- Agent asks for info it should confirm
- Agent behaves as if it doesn't have context

**Why this is risky:**
- Previous failures show agent asked for info it should have
- Prompt assumes context exists but doesn't tell agent how to use it
- Agent might not know how to access Retell.ai context variables

---

### **Issue 3: Tool Usage Triggers Are Subjective** 🟡 MEDIUM RISK

**Location:** Lines 425-430 (TOOLS AVAILABLE section)

**What it says:**
```
ALWAYS USE THESE TOOLS when:
- Prospect shows interest in scheduling
- Prospect asks about availability
- Prospect suggests a time
- Prospect agrees to book a call
```

**Problem:**
- ❌ "Shows interest" is subjective - agent might not recognize it
- ❌ "Suggests a time" - what counts as suggesting?
- ❌ "Agrees to book" - what counts as agreement?
- ❌ No explicit examples of when to call tools

**What will likely happen:**
- Agent doesn't use tools when it should
- Agent waits for explicit "yes" instead of recognizing interest
- Agent asks user for info instead of using tools
- Agent doesn't recognize subtle agreement

**Why this is risky:**
- Previous failures show agent didn't use tools when it should
- Subjective triggers are hard for AI to interpret
- Agent might be too cautious

---

### **Issue 4: Tool Parameter Format Not Explicit Enough** 🔴 HIGH RISK

**Location:** Lines 408-423 (TOOLS AVAILABLE section)

**What it says:**
```
- Requires: date (YYYY-MM-DD), time (HH:MM), timezone (e.g., America/New_York)
```

**Problem:**
- ❌ Describes format but doesn't show exact examples
- ❌ Agent might use wrong format (e.g., "Dec 24" instead of "2025-12-24")
- ❌ No explicit examples of tool calls
- ❌ Agent might infer wrong format

**What will likely happen:**
- Agent uses wrong date format ("Dec 24" instead of "2025-12-24")
- Agent uses wrong time format ("2 PM" instead of "14:00")
- Agent uses wrong timezone format ("EST" instead of "America/New_York")
- Tool calls fail due to format issues

**Why this is risky:**
- Previous failures show wrong date formats
- Format descriptions aren't enough - need examples
- Agent might not follow format correctly

---

### **Issue 5: Identity Reveal Rule Might Not Be Strong Enough** 🟡 MEDIUM RISK

**Location:** Lines 123-143 (IDENTITY REVEAL SAFETY RULE)

**What it says:**
```
- The agent must give a short identity-only answer
- APPROVED RESPONSE (ONLY THIS STRUCTURE)
- STRICTLY FORBIDDEN AFTER IDENTITY QUESTION
```

**Problem:**
- ❌ Rule exists but agent violated it before
- ❌ Rule might not be prominent enough
- ❌ Agent might prioritize other instructions
- ❌ Rule might conflict with "be helpful" instruction

**What will likely happen:**
- Agent gives long pitch when asked "Who are you?"
- Agent violates rule despite it being there
- Agent prioritizes being helpful over being brief

**Why this is risky:**
- Previous failure shows agent didn't follow this rule
- Rule exists but wasn't effective
- Might need to be more prominent or enforced differently

---

### **Issue 6: Too Many Rules - Agent Might Get Confused** 🟡 MEDIUM RISK

**Problem:**
- 500+ line prompt with many rules
- Multiple "CRITICAL" rules
- Some rules might conflict
- Agent might not process all rules

**What will likely happen:**
- Agent follows some rules but ignores others
- Agent gets confused by conflicting instructions
- Agent makes inconsistent decisions
- Agent prioritizes wrong rules

**Why this is risky:**
- Complex prompts can overwhelm AI
- Too many rules can cause confusion
- Agent might not process everything

---

## 📊 Risk Assessment

| Issue | Severity | Likelihood | Impact | Priority |
|-------|----------|------------|--------|----------|
| Date handling vague | 🔴 High | High | Booking failures | 🔴 Fix First |
| Contact context unclear | 🔴 High | High | Trust issues | 🔴 Fix First |
| Tool format not explicit | 🔴 High | Medium | Tool failures | 🔴 Fix First |
| Tool triggers subjective | 🟡 Medium | Medium | Tools not used | 🟡 Fix Second |
| Identity reveal | 🟡 Medium | Low | Trust issues | 🟡 Fix Second |
| Too many rules | 🟡 Medium | Low | Confusion | 🟡 Monitor |

---

## 💡 Specific Fixes Needed

### **Fix 1: Make Date Handling Explicit** 🔴 CRITICAL

**Current (Vague):**
```
- Use the current date (check Retell.ai context for current date)
```

**Should be (Explicit):**
```
## DATE HANDLING - EXACT INSTRUCTIONS

**Getting Current Date:**
- Retell.ai provides current date in call context
- Access it using: [exact method - need to verify with Retell.ai]
- If not available, use: [fallback method]

**When user says "today":**
- Step 1: Get current date from Retell.ai context
- Step 2: Format as YYYY-MM-DD
- Step 3: Use that date in tool call
- Example: If today is December 24, 2025, use "2025-12-24"

**When user says "tomorrow":**
- Step 1: Get current date from Retell.ai context
- Step 2: Add 1 day
- Step 3: Format as YYYY-MM-DD
- Example: If today is 2025-12-24, tomorrow is "2025-12-25"

**NEVER:**
- Use dates from previous years (like 2024)
- Use formats like "Dec 24" or "12/24/2025"
- Use hardcoded dates
```

---

### **Fix 2: Clarify Contact Context Access** 🔴 CRITICAL

**Current (Vague):**
```
- The agent must assume it has access to contact context
```

**Should be (Explicit):**
```
## CONTACT CONTEXT - WHAT YOU HAVE AND HOW TO ACCESS

**Available from Retell.ai Call:**
- ✅ contact_phone: ALWAYS available (from the call itself)
  - How to access: [need to verify Retell.ai variable syntax]
  - Example: Use this phone number in book-appointment tool

**May Be Available from GHL/CRM:**
- ❓ contact_email: MAY be available
  - How to check: [need to verify]
  - If available: Confirm it ("I have your email as X, should I send invite there?")
  - If not available: Ask ("Where should I send the calendar invite?")

- ❓ contact_name: MAY be available
  - How to check: [need to verify]
  - If available: Use it
  - If not available: Ask for first name only

**How to Access:**
- If Retell.ai provides variables: Use {{contact_phone}} or similar
- If not available: Assume you have phone from call, ask for missing info
```

---

### **Fix 3: Add Explicit Tool Call Examples** 🔴 CRITICAL

**Current (Descriptive):**
```
- Requires: date (YYYY-MM-DD), time (HH:MM), timezone (e.g., America/New_York)
```

**Should be (With Examples):**
```
## TOOL USAGE - EXACT EXAMPLES

**Example 1: User says "I want to book for tomorrow at 2 PM Eastern"**

Correct tool call:
```
check-calendar-availability({
  "date": "2025-12-25",        // Tomorrow's date in YYYY-MM-DD format
  "time": "14:00",              // 2 PM in 24-hour format (HH:MM)
  "timezone": "America/New_York" // Eastern timezone (IANA format)
})
```

**Example 2: User says "Book me for today at 6 PM"**

Correct tool call:
```
book-appointment({
  "contact_phone": "+1234567890",  // From call context (you have this)
  "date": "2025-12-24",            // Today's date in YYYY-MM-DD
  "time": "18:00",                 // 6 PM in 24-hour format
  "timezone": "America/New_York"   // User's timezone
})
```

**WRONG formats (DO NOT USE):**
- date: "Dec 24" ❌ (use "2025-12-24")
- date: "12/24/2025" ❌ (use "2025-12-24")
- time: "6 PM" ❌ (use "18:00")
- time: "6:00 PM" ❌ (use "18:00")
- timezone: "EST" ❌ (use "America/New_York")
```

---

### **Fix 4: Make Tool Triggers More Explicit** 🟡 MEDIUM

**Current (Subjective):**
```
- Prospect shows interest in scheduling
```

**Should be (Explicit):**
```
## WHEN TO USE TOOLS - EXPLICIT TRIGGERS

**Use check-calendar-availability when user says:**
- "Is [time] available?"
- "Can we do [time]?"
- "What times work?"
- "I'm free at [time]"
- Any mention of a specific time

**Use book-appointment when user says:**
- "Yes, let's book it"
- "That works for me"
- "Sounds good"
- "Let's schedule that"
- Any clear agreement to book

**DO NOT wait for explicit "yes" - recognize interest and use tools immediately.**
```

---

## 🎯 What Will Likely Fail in Real Calls

### **Prediction 1: Date Issues** 🔴 HIGH PROBABILITY

**What will happen:**
- User says "today"
- Agent doesn't know how to get current date
- Agent uses wrong date (2024 or hardcoded)
- Tool call fails or books wrong date

**Why:**
- Prompt says "check Retell.ai context" but doesn't specify how
- Agent has no way to actually get current date
- Agent will guess or use wrong date

---

### **Prediction 2: Contact Info Issues** 🔴 HIGH PROBABILITY

**What will happen:**
- Agent doesn't know how to access phone number
- Agent asks "What's your phone number?"
- User gets frustrated
- Trust breaks

**Why:**
- Prompt says agent "has access" but doesn't specify how
- Agent doesn't know how to use Retell.ai context
- Agent will ask for info it should have

---

### **Prediction 3: Tool Format Issues** 🟡 MEDIUM PROBABILITY

**What will happen:**
- Agent uses "Dec 24" instead of "2025-12-24"
- Agent uses "2 PM" instead of "14:00"
- Tool calls fail due to format
- Booking fails

**Why:**
- Prompt describes format but doesn't show examples
- Agent might infer wrong format
- No explicit examples to follow

---

### **Prediction 4: Tool Not Used** 🟡 MEDIUM PROBABILITY

**What will happen:**
- User shows interest
- Agent doesn't recognize it as "shows interest"
- Agent asks user for info instead of using tools
- Booking doesn't happen

**Why:**
- "Shows interest" is subjective
- Agent might be too cautious
- Agent might not recognize subtle agreement

---

## ✅ What's Working Well

- ✅ Tool descriptions are clear
- ✅ Required vs optional fields specified
- ✅ Fallback scripts provided
- ✅ Error handling instructions exist
- ✅ Booking language rules comprehensive

---

## 🚨 Critical Fixes Needed

### **Priority 1: Date Handling** 🔴

**Fix:** Make it explicit how to get current date
- Either specify Retell.ai variable syntax
- Or provide fallback method
- Add examples of correct date usage

---

### **Priority 2: Contact Context** 🔴

**Fix:** Clarify how to access contact info
- Specify Retell.ai variable syntax (if available)
- Or provide fallback behavior
- Make it explicit what agent has vs doesn't have

---

### **Priority 3: Tool Examples** 🔴

**Fix:** Add explicit tool call examples
- Show exact parameter format
- Show correct vs wrong formats
- Provide multiple examples

---

## 💡 Recommendation

**Before real calls, update the prompt with:**

1. ✅ Explicit date handling instructions
2. ✅ Explicit contact context access
3. ✅ Tool call examples
4. ✅ More explicit tool triggers

**I can create an updated prompt with these fixes. Should I?** 🔧

---

**These are the issues I predict based on analyzing your prompt. Want me to create fixes?** 🎯

