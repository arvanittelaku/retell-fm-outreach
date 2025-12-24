# Troubleshooting Guide - How I'll Fix Issues

## 🔍 My Troubleshooting Process

### Step 1: **Gather Information**
I'll ask for:
- Call transcript (what AI said)
- Server logs (what happened on backend)
- Tool invocations (what parameters AI sent)
- Error messages (if any)
- GHL status (was appointment created?)

### Step 2: **Identify Root Cause**
I'll analyze:
- What went wrong?
- Why did it happen?
- Is it a prompt issue, server issue, or Retell.ai issue?

### Step 3: **Fix the Issue**
I'll:
- Update prompt if AI behavior issue
- Fix server code if backend issue
- Adjust configurations if setup issue
- Test the fix to verify it works

---

## 🚨 Common Issues & How I'll Fix Them

### Issue 1: AI Uses Wrong Date Format

**Symptom:** AI sends `"date": "Dec 24"` instead of `"date": "2025-12-24"`

**How I'll Fix:**
1. Check prompt - add more explicit date format examples
2. Add validation reminder in prompt
3. Strengthen date format rules
4. Test fix

**Example Fix:**
```
## DATE FORMAT (CRITICAL)
ALWAYS use YYYY-MM-DD format. NEVER use "Dec 24" or "12/24/2025".
Examples: "2025-12-24" ✅ | "Dec 24" ❌
```

---

### Issue 2: AI Uses Wrong Time Format

**Symptom:** AI sends `"time": "2 PM"` instead of `"time": "14:00"`

**How I'll Fix:**
1. Strengthen time format rules in prompt
2. Add conversion examples
3. Add validation reminder

**Example Fix:**
```
## TIME FORMAT (CRITICAL)
ALWAYS use 24-hour format (HH:MM). Convert:
- "2 PM" → "14:00"
- "6 PM" → "18:00"
- "9 AM" → "09:00"
```

---

### Issue 3: AI Asks for Phone Number

**Symptom:** AI says "What's your phone number?" during booking

**How I'll Fix:**
1. Strengthen contact context rules
2. Add explicit reminder: "You ALWAYS have phone from call"
3. Add forbidden language examples

**Example Fix:**
```
## CONTACT PHONE (CRITICAL)
You are calling the prospect. Their phone number is ALWAYS available.
NEVER ask "What's your phone number?" - you have it from the call.
FORBIDDEN: "Can I get your number?" | "What's the best number?"
```

---

### Issue 4: AI Doesn't Use Tools

**Symptom:** AI doesn't call tools when user shows interest

**How I'll Fix:**
1. Add more explicit tool usage triggers
2. Add examples of when to use tools
3. Strengthen tool usage instructions

**Example Fix:**
```
## TOOL USAGE (CRITICAL)
When user says ANY of these, IMMEDIATELY use check-calendar-availability:
- "I want to book"
- "When are you available?"
- "How about [time]?"
- "Can we do [time]?"
Don't wait for explicit "yes" - use tool when time is suggested.
```

---

### Issue 5: AI Hallucinates Company Info

**Symptom:** AI makes up company details, pricing, or case studies

**How I'll Fix:**
1. Strengthen hallucination prevention rules
2. Add explicit forbidden list
3. Add redirect script for unknown info

**Example Fix:**
```
## HALLUCINATION PREVENTION (CRITICAL)
NEVER make up:
- Company history, team size, locations
- Specific prices or pricing tiers
- Case studies or client names
- Any details not in this prompt

If asked about unknown info: "That's a great question. We'd cover that in our discovery call. Would you like to schedule that?"
```

---

### Issue 6: Server Errors

**Symptom:** Tool calls return 500 errors or fail

**How I'll Fix:**
1. Check server logs for error details
2. Identify the failing code
3. Fix the bug
4. Test the fix
5. Verify it works

**Example:** If GHL API fails, I'll:
- Check API credentials
- Verify endpoint URLs
- Fix error handling
- Add retry logic if needed

---

### Issue 7: Wrong Timezone Format

**Symptom:** AI sends `"timezone": "EST"` instead of `"timezone": "America/New_York"`

**How I'll Fix:**
1. Strengthen timezone conversion rules
2. Add explicit conversion table
3. Add validation reminder

**Example Fix:**
```
## TIMEZONE FORMAT (CRITICAL)
ALWAYS use IANA format. Convert:
- "Eastern"/"EST"/"ET" → "America/New_York"
- "Pacific"/"PST"/"PT" → "America/Los_Angeles"
NEVER use abbreviations like "EST" or "PST"
```

---

### Issue 8: Missing Required Parameters

**Symptom:** Tool call fails with "Missing required parameters"

**How I'll Fix:**
1. Check what parameters AI sent
2. Identify which are missing
3. Strengthen prompt to ensure AI always includes them
4. Add validation reminders

**Example Fix:**
```
## BEFORE CALLING TOOLS (CHECKLIST)
Before calling book-appointment, verify you have:
- ✅ contact_phone (from call)
- ✅ date (YYYY-MM-DD format)
- ✅ time (HH:MM format)
- ✅ timezone (IANA format)
```

---

## 🛠️ My Fixing Process

### 1. **Quick Fixes** (Prompt Updates)
- Update system prompt
- Add explicit rules
- Add examples
- Test immediately

### 2. **Code Fixes** (Server Issues)
- Read server code
- Identify bug
- Fix the issue
- Test thoroughly
- Verify it works

### 3. **Configuration Fixes** (Setup Issues)
- Check configurations
- Verify endpoints
- Update settings
- Test connections

---

## 📊 How I Diagnose Issues

### I'll Ask For:
1. **Call Transcript** - What AI said
2. **Server Logs** - What happened on backend
3. **Tool Invocations** - What parameters were sent
4. **Error Messages** - Exact error text
5. **Expected vs Actual** - What should have happened vs what did

### I'll Analyze:
- Is it a prompt issue? (AI behavior)
- Is it a server issue? (Backend code)
- Is it a configuration issue? (Setup)
- Is it a Retell.ai issue? (Platform)

### I'll Fix:
- Prompt: Update system prompt
- Server: Fix code, add error handling
- Config: Update settings, verify connections
- Test: Verify fix works

---

## ✅ What I Can Fix

### ✅ I Can Fix:
- AI behavior issues (prompt updates)
- Server code bugs
- Configuration problems
- Format validation issues
- Error handling improvements
- Tool usage problems

### ⚠️ I May Need Help With:
- Retell.ai platform bugs (would need to contact Retell.ai support)
- GHL API changes (would need to check GHL docs)
- Network/infrastructure issues (would need to check ngrok/server)

---

## 🎯 My Approach

1. **Fast Diagnosis** - Quickly identify the issue
2. **Targeted Fix** - Fix the specific problem
3. **Test Thoroughly** - Verify the fix works
4. **Prevent Recurrence** - Add safeguards to prevent it again

---

## 💡 Example: Real Issue Scenario

**You:** "AI used wrong date format - sent 'Dec 24' instead of '2025-12-24'"

**Me:**
1. Check current prompt date handling section
2. Identify it's not explicit enough
3. Update prompt with stronger date format rules
4. Add validation checklist
5. Test the fix
6. Verify it works

**Result:** Prompt updated, issue fixed, tested ✅

---

## 🚀 Bottom Line

**Yes, I can fix issues!**

I'll:
- ✅ Diagnose the problem quickly
- ✅ Fix it properly
- ✅ Test the fix
- ✅ Verify it works
- ✅ Prevent it from happening again

**Just share:**
- What went wrong
- Call transcript or logs
- What you expected vs what happened

**I'll handle the rest!** 🛠️


