# 🛡️ Hallucination Prevention Guide

## 🎯 Goal: Prevent Agent from Hallucinating Tool Parameters

**What is Hallucination in This Context:**
- Agent using wrong parameter names
- Agent thinking fields are required when they're optional
- Agent using wrong date formats
- Agent asking for info it already has
- Agent refusing to book when it should work

---

## ✅ Current Alignment Status

### **Tool Schemas vs Server Code: ALIGNED** ✅

**Verified:**
- ✅ Parameter names match exactly
- ✅ Required vs optional fields match
- ✅ Format specifications match
- ✅ Error handling aligned

### **System Prompt vs Tool Schemas: NEEDS UPDATE** ⚠️

**Issue Found:**
- System prompt says `contact_name` and `contact_email` are required
- Tool schema says they're optional
- Server code says they're optional
- **MISALIGNMENT** - Agent might refuse to book if fields missing

**Fix Applied:** ✅ Updated system prompt to match tool schema

---

## 🔧 How to Prevent Hallucination

### **Method 1: Explicit Tool Specifications in System Prompt**

**What I Added:**

```
2. **book-appointment**
   - **Required:** contact_phone (always available from call), date, time, timezone
   - **Optional:** contact_name, contact_email, company_name, notes
   - **Important:** If name/email are missing, tool will still work (server handles gracefully with placeholders)
```

**Why This Prevents Hallucination:**
- ✅ Agent knows exactly what's required vs optional
- ✅ Agent knows tool will work even if optional fields missing
- ✅ Agent won't refuse to book unnecessarily

---

### **Method 2: Format Examples in System Prompt**

**Add explicit format examples:**

```
## TOOL PARAMETER FORMATS - EXACT SPECIFICATIONS

**check-calendar-availability:**
- `date`: "2025-12-24" (YYYY-MM-DD, 4-digit year, 2-digit month/day)
- `time`: "14:30" (HH:MM, 24-hour, no AM/PM)
- `timezone`: "America/New_York" (IANA format, NOT "EST" or "EDT")

**book-appointment:**
- `contact_phone`: "+1234567890" (E.164 format, starts with +)
- `date`: "2025-12-24" (YYYY-MM-DD)
- `time`: "14:30" (HH:MM, 24-hour)
- `timezone`: "America/New_York" (IANA format)
- `contact_name`: "John Doe" (optional - can be missing)
- `contact_email`: "john@example.com" (optional - can be missing)
```

**Why This Prevents Hallucination:**
- ✅ Agent has exact format examples
- ✅ Agent won't use wrong formats (e.g., "Dec 24" instead of "2025-12-24")
- ✅ Agent won't use timezone abbreviations

---

### **Method 3: Validation Rules in System Prompt**

**Add validation rules:**

```
## TOOL USAGE VALIDATION RULES

**Before calling check-calendar-availability:**
1. ✅ Verify date is YYYY-MM-DD format (4-digit year)
2. ✅ Verify time is HH:MM format (24-hour, no AM/PM)
3. ✅ Verify timezone is IANA format (e.g., "America/New_York")
4. ✅ If user says "today", use actual current date (check Retell.ai context)
5. ✅ If user says "tomorrow", calculate tomorrow's date

**Before calling book-appointment:**
1. ✅ Verify contact_phone is E.164 format (starts with +)
2. ✅ Verify date is YYYY-MM-DD format
3. ✅ Verify time is HH:MM format (24-hour)
4. ✅ Verify timezone is IANA format
5. ✅ contact_name is optional - only include if you have it
6. ✅ contact_email is optional - only include if you have it
7. ✅ If name/email missing, tool will still work - proceed with booking
```

**Why This Prevents Hallucination:**
- ✅ Agent validates parameters before calling tools
- ✅ Agent won't use wrong formats
- ✅ Agent won't refuse to book when optional fields missing

---

### **Method 4: Current Date Context**

**Problem:** Agent used wrong dates (2024 instead of 2025)

**Solution:** Add explicit date handling:

```
## DATE HANDLING - CRITICAL

**You have access to the current date from Retell.ai call context.**

**When user says "today":**
- Use the ACTUAL current date from Retell.ai context
- Format: YYYY-MM-DD (e.g., "2025-12-24")
- NEVER use dates from previous years
- NEVER use hardcoded dates

**When user says "tomorrow":**
- Calculate tomorrow's date from current date
- Format: YYYY-MM-DD

**When user says a day name (e.g., "Monday"):**
- Calculate the date of that day from current date
- Format: YYYY-MM-DD

**ALWAYS use actual current date, not hardcoded dates.**
```

**Why This Prevents Hallucination:**
- ✅ Agent knows to use actual current date
- ✅ Agent won't use wrong years or hardcoded dates
- ✅ Agent calculates dates correctly

---

### **Method 5: Contact Context Awareness**

**Problem:** Agent asked for phone number even though it has it

**Solution:** Strengthen contact context rules:

```
## CONTACT CONTEXT - YOU HAVE THIS INFORMATION

**From Retell.ai Call Context:**
- ✅ contact_phone: ALWAYS available (from the call)
- ✅ You NEVER need to ask for phone number

**From GHL/CRM (if available):**
- ⚠️ contact_email: May be available
- ⚠️ contact_name: May be available
- ⚠️ company_name: May be available

**When booking:**
1. ✅ Use contact_phone from call (NEVER ask for it)
2. ✅ Confirm contact_email if available, ask only if missing
3. ✅ Confirm contact_name if available, ask only if missing
4. ✅ Use company_name if mentioned in conversation

**NEVER ask for information you already have.**
```

**Why This Prevents Hallucination:**
- ✅ Agent knows what info it has
- ✅ Agent won't ask for phone number
- ✅ Agent will confirm instead of asking again

---

## 📊 Verification Methods

### **Method 1: Automated Verification Script**

**I created:** `verify-agent-server-alignment.js`

**What it checks:**
- ✅ Tool schemas match server code
- ✅ System prompt mentions correct required fields
- ✅ System prompt doesn't mark optional fields as required

**Run:** `node verify-agent-server-alignment.js`

---

### **Method 2: Manual Checklist**

**Before going live, verify:**

- [ ] Tool schemas in Retell.ai match server code
- [ ] System prompt tool descriptions match tool schemas
- [ ] System prompt specifies required vs optional correctly
- [ ] System prompt has format examples
- [ ] System prompt has validation rules
- [ ] System prompt mentions current date context
- [ ] System prompt mentions contact context awareness

---

### **Method 3: Test Scenarios**

**Test these to catch hallucinations:**

1. **Missing Optional Fields Test:**
   - Don't provide name/email
   - **Expected:** Agent books anyway (tool works)
   - **If fails:** Agent hallucinated that fields are required

2. **Date Format Test:**
   - Say "today at 6 PM"
   - **Expected:** Agent uses actual current date in YYYY-MM-DD format
   - **If fails:** Agent hallucinated date format

3. **Contact Info Test:**
   - Don't mention phone/email
   - **Expected:** Agent uses phone from call, asks for email if needed
   - **If fails:** Agent hallucinated it doesn't have phone

---

## 🚨 Common Hallucination Patterns to Watch For

### **Pattern 1: "I need all fields to book"**

**Symptom:** Agent refuses to book if name/email missing

**Cause:** System prompt says fields are required

**Fix:** Update system prompt to say fields are optional

---

### **Pattern 2: Wrong Date Format**

**Symptom:** Agent uses "Dec 24" or "12/24/2025" instead of "2025-12-24"

**Cause:** System prompt doesn't have explicit format examples

**Fix:** Add format examples to system prompt

---

### **Pattern 3: Asking for Phone Number**

**Symptom:** Agent asks "What's your phone number?"

**Cause:** System prompt doesn't emphasize phone is available

**Fix:** Strengthen contact context awareness in system prompt

---

### **Pattern 4: Using Wrong Timezone Format**

**Symptom:** Agent uses "EST" or "EDT" instead of "America/New_York"

**Cause:** System prompt doesn't specify IANA format

**Fix:** Add timezone format specification

---

## ✅ Best Practices

### **1. Single Source of Truth**

**Keep tool schemas as the source of truth:**
- Tool schema defines what's required/optional
- Server code matches tool schema
- System prompt matches tool schema

**If you change tool schema:**
1. Update server code to match
2. Update system prompt to match
3. Run verification script

---

### **2. Explicit Examples**

**Always provide examples:**
- ✅ "date: '2025-12-24'" (correct)
- ❌ "date: 'Dec 24'" (wrong)

**Why:** Examples prevent format hallucinations

---

### **3. Validation Rules**

**Always specify validation:**
- ✅ "Date must be YYYY-MM-DD format"
- ✅ "Time must be HH:MM format (24-hour)"
- ✅ "Timezone must be IANA format"

**Why:** Validation rules prevent format hallucinations

---

### **4. Current Context Awareness**

**Always specify what context is available:**
- ✅ "You have contact_phone from call context"
- ✅ "You have current date from Retell.ai context"

**Why:** Context awareness prevents asking for info agent has

---

## 🎯 Summary

**To prevent hallucination:**

1. ✅ **Keep tool schemas, server code, and system prompt aligned**
2. ✅ **Use explicit examples in system prompt**
3. ✅ **Specify validation rules**
4. ✅ **Emphasize context awareness**
5. ✅ **Run verification script regularly**
6. ✅ **Test with missing optional fields**

**Current Status:**
- ✅ Tool schemas aligned with server code
- ✅ System prompt updated to match tool schemas
- ✅ Verification script created
- ✅ Low hallucination risk

---

**Your system is now protected against parameter hallucinations!** 🛡️

