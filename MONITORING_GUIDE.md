# Real Call Monitoring Guide

## What to Watch During Real Calls

### 1. **Call Transcripts** (Most Important)

**Where to find:** Retell.ai Dashboard → Calls → [Call ID] → Transcript

**What to check:**
- ✅ Does AI follow the streamlined prompt?
- ✅ Does AI use correct date/time formats?
- ✅ Does AI use tools at the right times?
- ✅ Does AI avoid asking for phone number?
- ✅ Does AI avoid hallucinating company info?
- ✅ Does AI handle objections correctly?

**Red flags:**
- ❌ AI uses wrong date format ("Dec 24" instead of "2025-12-24")
- ❌ AI uses wrong time format ("2 PM" instead of "14:00")
- ❌ AI asks for phone number
- ❌ AI makes up company details
- ❌ AI doesn't use tools when it should

---

### 2. **Server Logs** (Real-Time Monitoring)

**Where to find:** Terminal running your server

**What to watch for:**

#### Tool Invocations
```
[request-id] POST /api/tools/check-calendar-availability
[request-id] POST /api/tools/book-appointment
```

**Check:**
- ✅ Parameters are in correct format
- ✅ Date is YYYY-MM-DD
- ✅ Time is HH:MM (24-hour)
- ✅ Timezone is IANA format
- ✅ contact_phone is included

#### Errors
```
[request-id] Error: Invalid date format
[request-id] Error: Missing required parameters
```

**If you see errors:**
- Note what the error was
- Check what parameters AI sent
- Adjust prompt if needed

#### GHL API Responses
```
GHL API Response Status: 200 OK
GHL API Response Status: 400 Bad Request
```

**Check:**
- ✅ Appointments are created successfully
- ✅ Contacts are created/updated
- ✅ No GHL API errors

---

### 3. **Tool Invocation Details**

**Where to find:** Retell.ai Dashboard → Calls → [Call ID] → Tool Invocations

**What to check:**

#### check-calendar-availability
```json
{
  "date": "2025-12-25",  // ✅ Correct format
  "time": "14:00",        // ✅ Correct format
  "timezone": "America/New_York"  // ✅ Correct format
}
```

**Red flags:**
- ❌ `"date": "Dec 25"` (wrong format)
- ❌ `"time": "2 PM"` (wrong format)
- ❌ `"timezone": "EST"` (wrong format)

#### book-appointment
```json
{
  "contact_phone": "+1234567890",  // ✅ Included
  "date": "2025-12-25",            // ✅ Correct format
  "time": "14:00",                  // ✅ Correct format
  "timezone": "America/New_York"    // ✅ Correct format
}
```

**Red flags:**
- ❌ Missing `contact_phone`
- ❌ Wrong date/time/timezone formats
- ❌ Missing required fields

---

### 4. **GHL Verification**

**Where to find:** GoHighLevel Dashboard → Calendar → Appointments

**What to check:**
- ✅ Appointment was created
- ✅ Contact was created/updated
- ✅ Custom field was updated (if configured)
- ✅ Appointment details are correct

---

## Common Issues & Fixes

### Issue 1: Wrong Date Format

**Symptom:** AI uses "Dec 24" instead of "2025-12-24"

**Fix:** Add to prompt:
```
CRITICAL: Always use YYYY-MM-DD format for dates.
Example: "2025-12-24" not "Dec 24" or "12/24/2025"
```

---

### Issue 2: Wrong Time Format

**Symptom:** AI uses "2 PM" instead of "14:00"

**Fix:** Add to prompt:
```
CRITICAL: Always use 24-hour format (HH:MM) for time.
Example: "14:00" for 2 PM, "18:00" for 6 PM
```

---

### Issue 3: AI Asks for Phone Number

**Symptom:** AI asks "What's your phone number?" during booking

**Fix:** Strengthen in prompt:
```
CRITICAL: You ALWAYS have the phone number from the call.
NEVER ask for phone number - you are calling it.
```

---

### Issue 4: AI Doesn't Use Tools

**Symptom:** AI doesn't call tools when user shows interest

**Fix:** Add to prompt:
```
When user suggests a time or shows interest in booking:
1. Immediately use check-calendar-availability
2. Don't wait for explicit "yes"
```

---

### Issue 5: AI Hallucinates Company Info

**Symptom:** AI makes up company details

**Fix:** Strengthen in prompt:
```
CRITICAL: ONLY mention information from this prompt or base knowledge.
NEVER make up company details, history, or case studies.
```

---

## Quick Debugging Checklist

During a call, if something goes wrong:

1. **Check Server Logs**
   - Look for errors
   - Check parameter formats
   - Verify API responses

2. **Check Tool Invocations**
   - Verify parameters sent
   - Check for missing fields
   - Verify formats

3. **Check Call Transcript**
   - See what AI said
   - Check if AI followed prompt
   - Look for issues

4. **Check GHL**
   - Verify appointment created
   - Check contact updated
   - Verify custom fields

---

## Success Indicators

**You'll know it's working when:**

✅ AI uses correct date/time/timezone formats
✅ AI uses tools at the right times
✅ AI doesn't ask for phone number
✅ AI doesn't hallucinate
✅ Appointments are created in GHL
✅ Contacts are created/updated
✅ No server errors

---

**Monitor closely during first few calls, then adjust as needed!** 📊


