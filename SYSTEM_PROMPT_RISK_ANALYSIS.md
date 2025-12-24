# 🔍 System Prompt Risk Analysis - Potential Issues

## 🎯 Goal: Identify Issues Before Real Calls

**Analyzing the current system prompt to predict what might go wrong.**

---

## ⚠️ Potential Issues Found

### **Issue 1: Conflicting Instructions About Contact Info** 🟡 MEDIUM RISK

**Location:** Multiple sections mention contact info differently

**Problem:**
- System prompt says agent "has access to contact context"
- But also says "confirm email, ask for name only if missing"
- Agent might be confused about what it actually has

**Risk:**
- Agent might ask for phone number (even though it should have it)
- Agent might not know if email is available
- Agent might ask for info it should confirm

**Evidence in prompt:**
- "CONTACT CONTEXT AWARENESS RULE" says agent has phone
- But "BOOKING LANGUAGE RULE" says "confirm email if available"
- Unclear: How does agent know if email is "available"?

---

### **Issue 2: Date Handling Ambiguity** 🔴 HIGH RISK

**Location:** DATE HANDLING section

**Problem:**
- Prompt says: "Use the current date (check Retell.ai context for current date)"
- But: Does Retell.ai actually provide current date in context?
- Agent might not know how to get current date

**Risk:**
- Agent uses wrong date (like 2024 instead of 2025) - **This happened before!**
- Agent doesn't know how to calculate "tomorrow"
- Agent uses hardcoded dates

**Evidence:**
- Previous failures: Agent used 2024 dates
- Prompt says "check Retell.ai context" but doesn't specify HOW
- No fallback if date context isn't available

---

### **Issue 3: Tool Usage Instructions Might Be Too Vague** 🟡 MEDIUM RISK

**Location:** TOOLS AVAILABLE section

**Problem:**
- Says "ALWAYS USE THESE TOOLS when: Prospect shows interest"
- But "shows interest" is subjective
- Agent might not recognize when to use tools

**Risk:**
- Agent doesn't use tools when it should
- Agent uses tools at wrong times
- Agent asks user for info instead of using tools

**Evidence:**
- Previous failures: Agent asked for info instead of using tools
- "Shows interest" is not clearly defined
- No explicit examples of when to call tools

---

### **Issue 4: Identity Reveal Rule Might Not Be Strong Enough** 🟡 MEDIUM RISK

**Location:** IDENTITY REVEAL SAFETY RULE

**Problem:**
- Rule exists but agent didn't follow it before
- Rule might not be prominent enough
- Agent might prioritize other instructions over this

**Risk:**
- Agent gives long pitch when asked "Who are you?"
- Agent violates the rule despite it being there

**Evidence:**
- Previous failure: Agent gave long pitch despite rule
- Rule exists but wasn't followed
- Might need to be more prominent or enforced differently

---

### **Issue 5: Too Many Rules - Agent Might Get Confused** 🟡 MEDIUM RISK

**Problem:**
- 500+ line prompt with many rules
- Some rules might conflict
- Agent might prioritize wrong rules

**Risk:**
- Agent gets confused by too many instructions
- Agent follows some rules but ignores others
- Agent makes inconsistent decisions

**Evidence:**
- Complex prompt with many sections
- Multiple "CRITICAL" rules
- Agent might not process all rules correctly

---

### **Issue 6: Tool Parameter Format Not Explicit** 🔴 HIGH RISK

**Location:** TOOLS AVAILABLE section

**Problem:**
- Prompt describes tools but doesn't show exact parameter format
- Agent might use wrong format
- Agent might not know exact parameter names

**Risk:**
- Agent uses wrong parameter names
- Agent uses wrong format (e.g., "Dec 24" instead of "2025-12-24")
- Tool calls fail due to format issues

**Evidence:**
- Previous failures: Wrong date formats
- Prompt doesn't show exact examples of tool calls
- Agent might infer wrong format

---

### **Issue 7: Fallback Script Might Not Be Clear Enough** 🟡 LOW RISK

**Location:** CALENDAR FAILURE FALLBACK RULE

**Problem:**
- Fallback script is provided
- But agent might not recognize when to use it
- Agent might retry instead of using fallback

**Risk:**
- Agent retries failed tools
- Agent asks user for info again
- Agent doesn't use fallback script

---

## 🚨 Critical Risks (High Priority)

### **Risk 1: Date Handling** 🔴 HIGH

**Why it's risky:**
- Agent doesn't know how to get current date
- Prompt says "check Retell.ai context" but doesn't specify how
- Previous failures show agent used wrong dates

**What might happen:**
- Agent uses 2024 instead of 2025
- Agent uses hardcoded dates
- Agent doesn't calculate "tomorrow" correctly

**Fix needed:**
- Make date handling more explicit
- Provide fallback if date context isn't available
- Add examples of correct date usage

---

### **Risk 2: Tool Parameter Format** 🔴 HIGH

**Why it's risky:**
- Agent might use wrong date format
- Agent might use wrong time format
- Agent might use wrong timezone format

**What might happen:**
- Tool calls fail due to format issues
- Server rejects parameters
- Booking fails

**Fix needed:**
- Add explicit format examples
- Show exact parameter format
- Emphasize format requirements

---

### **Risk 3: Contact Context Confusion** 🟡 MEDIUM

**Why it's risky:**
- Agent might not know what info it has
- Agent might ask for info it should have
- Agent might not know how to access context

**What might happen:**
- Agent asks for phone number
- Agent asks for email it should confirm
- Agent doesn't use available context

**Fix needed:**
- Clarify what context is available
- Make it explicit how to access it
- Add fallback if context isn't available

---

## 💡 Recommendations

### **Fix 1: Make Date Handling Explicit**

**Add to prompt:**
```
## DATE HANDLING - CRITICAL - EXACT INSTRUCTIONS

**Getting Current Date:**
- Retell.ai provides current date in call context
- Access it as: [check Retell.ai's date context variable]
- If not available, use: [provide fallback method]

**When user says "today":**
- Use: [exact method to get current date]
- Format: YYYY-MM-DD (e.g., 2025-12-24)
- Example: If today is December 24, 2025, use "2025-12-24"

**When user says "tomorrow":**
- Calculate: Current date + 1 day
- Format: YYYY-MM-DD
- Example: If today is 2025-12-24, tomorrow is "2025-12-25"

**NEVER:**
- Use dates from previous years
- Use hardcoded dates
- Use formats like "Dec 24" or "12/24/2025"
```

---

### **Fix 2: Add Explicit Tool Call Examples**

**Add to prompt:**
```
## TOOL USAGE - EXACT EXAMPLES

**Example 1: User says "I want to book for tomorrow at 2 PM Eastern"**

Correct tool call:
```
check-calendar-availability({
  "date": "2025-12-25",  // Tomorrow's date in YYYY-MM-DD
  "time": "14:00",        // 2 PM in 24-hour format
  "timezone": "America/New_York"  // Eastern timezone
})
```

**Example 2: User says "Book me for today at 6 PM"**

Correct tool call:
```
book-appointment({
  "contact_phone": "+1234567890",  // From call context
  "date": "2025-12-24",            // Today's date
  "time": "18:00",                 // 6 PM in 24-hour
  "timezone": "America/New_York"    // User's timezone
})
```

**WRONG formats (DO NOT USE):**
- date: "Dec 24" ❌
- date: "12/24/2025" ❌
- time: "6 PM" ❌
- time: "6:00 PM" ❌
- timezone: "EST" ❌
```

---

### **Fix 3: Clarify Contact Context**

**Add to prompt:**
```
## CONTACT CONTEXT - WHAT YOU HAVE

**Available from Retell.ai:**
- ✅ contact_phone: ALWAYS available (from the call)
- ❓ contact_email: MAY be available (check Retell.ai context)
- ❓ contact_name: MAY be available (check Retell.ai context)

**How to check:**
- If Retell.ai provides contact variables, use them
- If not available, you'll need to ask user

**When booking:**
1. Use contact_phone from call (NEVER ask for it)
2. If email available in context: Confirm it ("I have your email as X, should I send invite there?")
3. If email NOT available: Ask ("Where should I send the calendar invite?")
4. If name available: Use it
5. If name NOT available: Ask for first name only
```

---

### **Fix 4: Strengthen Tool Usage Triggers**

**Add to prompt:**
```
## WHEN TO USE TOOLS - EXPLICIT TRIGGERS

**Use check-calendar-availability when:**
- User says: "Is [time] available?"
- User says: "Can we do [time]?"
- User suggests a specific time
- User asks about availability

**Use book-appointment when:**
- User says: "Yes, let's book it"
- User says: "That works for me"
- User agrees to schedule
- User confirms a time

**DO NOT:**
- Ask user for date/time if they already provided it
- Ask user for phone number (you have it)
- Wait for user to explicitly say "use the tool"
```

---

## 📊 Risk Summary

| Risk | Severity | Likelihood | Impact |
|------|----------|-----------|--------|
| Date handling ambiguity | 🔴 High | High | Booking failures |
| Tool parameter format | 🔴 High | Medium | Tool call failures |
| Contact context confusion | 🟡 Medium | Medium | Trust issues |
| Too many rules | 🟡 Medium | Low | Inconsistent behavior |
| Identity reveal | 🟡 Medium | Low | Trust issues |
| Tool usage triggers | 🟡 Medium | Medium | Tools not used |

---

## 🎯 Recommended Fixes (Priority Order)

### **Priority 1: Fix Date Handling** 🔴

**Add explicit date instructions with examples**

---

### **Priority 2: Add Tool Call Examples** 🔴

**Show exact format agent should use**

---

### **Priority 3: Clarify Contact Context** 🟡

**Make it explicit what's available and how to access it**

---

### **Priority 4: Strengthen Tool Triggers** 🟡

**Make it clearer when to use tools**

---

## ✅ What's Working Well

- ✅ Tool descriptions are clear
- ✅ Required vs optional fields are specified
- ✅ Fallback scripts are provided
- ✅ Error handling instructions exist
- ✅ Booking language rules are comprehensive

---

## 🚨 What Needs Improvement

- ⚠️ Date handling needs to be more explicit
- ⚠️ Tool call examples needed
- ⚠️ Contact context access needs clarification
- ⚠️ Tool usage triggers need to be more specific

---

**Want me to create an updated system prompt with these fixes?** 🔧

