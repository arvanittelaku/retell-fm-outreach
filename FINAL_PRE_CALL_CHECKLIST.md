# Final Pre-Call Checklist

## ✅ What You've Already Done

- ✅ System prompt updated (streamlined version)
- ✅ Server endpoints tested (17/17 tests passing)
- ✅ Rate limiting fixed (Retell.ai calls bypass limits)
- ✅ Tool schemas configured
- ✅ Email format fixed in tests

---

## 🔍 Final Verification Steps (Before Real Calls)

### 1. **Verify System Prompt in Retell.ai** ✅
- [x] Updated to streamlined version
- [ ] Double-check it saved correctly
- [ ] Verify no formatting issues

**How to verify:**
1. Go to Retell.ai Dashboard → Agent Settings
2. Check System Prompt section
3. Verify it matches `AGENT_SYSTEM_PROMPT_STREAMLINED.md`
4. Check for any character limits or truncation

---

### 2. **Verify Tool Configurations in Retell.ai**

#### Tool 1: check-calendar-availability
- [ ] **Endpoint URL:** `https://robbyn-expressible-cognately.ngrok-free.dev/api/tools/check-calendar-availability`
- [ ] **Method:** POST
- [ ] **Headers:** `X-API-Key: 8bf34957b5997aba80508c834f8128b7d7ba7214f1d47734fefc3dea3f0da804`
- [ ] **Schema matches:**
  ```json
  {
    "type": "object",
    "properties": {
      "date": {
        "type": "string",
        "description": "The date in YYYY-MM-DD format (e.g., 2024-01-15)"
      },
      "timezone": {
        "type": "string",
        "description": "The timezone (e.g., America/New_York, America/Los_Angeles)"
      },
      "time": {
        "type": "string",
        "description": "The time in HH:MM format (e.g., 14:30)"
      }
    },
    "required": ["date", "time", "timezone"]
  }
  ```

#### Tool 2: book-appointment
- [ ] **Endpoint URL:** `https://robbyn-expressible-cognately.ngrok-free.dev/api/tools/book-appointment`
- [ ] **Method:** POST
- [ ] **Headers:** `X-API-Key: 8bf34957b5997aba80508c834f8128b7d7ba7214f1d47734fefc3dea3f0da804`
- [ ] **Schema matches:**
  ```json
  {
    "type": "object",
    "properties": {
      "date": {
        "type": "string",
        "description": "The date in YYYY-MM-DD format (e.g., 2025-12-23). Use current date when user says 'today'."
      },
      "contact_name": {
        "type": "string",
        "description": "Full name of the contact (optional - will use phone number if missing, e.g., John Doe)"
      },
      "notes": {
        "type": "string",
        "description": "Optional notes about the appointment"
      },
      "contact_phone": {
        "type": "string",
        "description": "Phone number of the contact from call context (required, always available, e.g., +1234567890)"
      },
      "timezone": {
        "type": "string",
        "description": "The timezone (e.g., America/New_York, America/Los_Angeles, Europe/London)"
      },
      "company_name": {
        "type": "string",
        "description": "Company name of the contact (optional)"
      },
      "time": {
        "type": "string",
        "description": "The time in HH:MM format (24-hour, e.g., 14:30)"
      },
      "contact_email": {
        "type": "string",
        "description": "Email address of the contact (optional - will ask user if missing)"
      }
    },
    "required": ["contact_phone", "date", "time", "timezone"]
  }
  ```

---

### 3. **Verify Webhook Configuration**

- [ ] **Webhook URL:** `https://robbyn-expressible-cognately.ngrok-free.dev/webhook`
- [ ] **Events enabled:**
  - [ ] `call_started`
  - [ ] `call_ended`
  - [ ] `call_analyzed`
- [ ] **Webhook secret:** (if configured, verify it matches)

**How to verify:**
1. Go to Retell.ai Dashboard → Webhooks
2. Check webhook URL is correct
3. Verify events are enabled
4. Test webhook (if test button available)

---

### 4. **Verify Server is Running**

- [ ] Server is running on port 3000
- [ ] Ngrok tunnel is active
- [ ] Ngrok URL matches tool endpoints
- [ ] Server logs show no errors

**How to verify:**
```bash
# Check server is running
curl http://localhost:3000/health

# Check ngrok is active
# Visit ngrok dashboard or check terminal
```

---

### 5. **Verify Environment Variables**

- [ ] `GHL_API_KEY` is set
- [ ] `GHL_LOCATION_ID` is set
- [ ] `GHL_CALENDAR_ID` is set
- [ ] `GHL_CALL_STATUS_FIELD_ID` is set
- [ ] `RETELL_API_KEY` matches tool header
- [ ] `PORT` is 3000

---

### 6. **Run Final Simulation Test**

- [ ] Run `node simulate-full-retell-call.js`
- [ ] All 17 tests pass
- [ ] No rate limiting issues
- [ ] No format errors

---

## 📊 Monitoring Plan (For Real Calls)

### What to Monitor During First Calls

1. **Call Transcripts**
   - Check if AI follows streamlined prompt
   - Verify date/time formats are correct
   - Check if AI uses tools correctly
   - Look for any hallucinations

2. **Server Logs**
   - Monitor tool invocations
   - Check for errors
   - Verify parameter formats
   - Check GHL API responses

3. **Tool Invocations**
   - Verify parameters are correct format
   - Check if date/time/timezone are correct
   - Verify contact_phone is included
   - Check for missing required fields

4. **GHL Integration**
   - Verify appointments are created
   - Check contact creation/updates
   - Verify custom fields are updated
   - Check for any GHL API errors

---

## 🚨 Red Flags to Watch For

### If You See These, Adjust Prompt:

1. **Wrong Date Format**
   - AI uses "Dec 24" instead of "2025-12-24"
   - **Fix:** Add more explicit date format examples

2. **Wrong Time Format**
   - AI uses "2 PM" instead of "14:00"
   - **Fix:** Add more explicit time format examples

3. **Asking for Phone Number**
   - AI asks "What's your phone number?"
   - **Fix:** Strengthen contact context rules

4. **Hallucinating Company Info**
   - AI makes up company details
   - **Fix:** Strengthen hallucination prevention rules

5. **Not Using Tools**
   - AI doesn't call tools when it should
   - **Fix:** Add more explicit tool usage triggers

---

## 📝 Quick Reference

### Current Configurations

**Ngrok URL:** `https://robbyn-expressible-cognately.ngrok-free.dev`

**API Key:** `8bf34957b5997aba80508c834f8128b7d7ba7214f1d47734fefc3dea3f0da804`

**Tool Endpoints:**
- Check Availability: `/api/tools/check-calendar-availability`
- Book Appointment: `/api/tools/book-appointment`

**Webhook:** `/webhook`

---

## ✅ Ready to Test Checklist

Before making your first real call:

- [ ] All verification steps above completed
- [ ] System prompt is streamlined version
- [ ] Tool schemas match server
- [ ] Server is running
- [ ] Ngrok is active
- [ ] All tests pass
- [ ] Monitoring plan ready

---

## 🎯 Next Steps After Verification

1. **Make 2-3 Test Calls**
   - Use your own number or test number
   - Monitor everything closely
   - Take notes on any issues

2. **Review First Call Transcripts**
   - Check AI behavior
   - Verify tool usage
   - Look for issues

3. **Adjust Prompt if Needed**
   - Based on real call results
   - Add clarifications if AI misses something
   - Keep it concise

4. **Iterate Until Perfect**
   - Make adjustments
   - Test again
   - Repeat until satisfied

---

**You're almost ready! Complete the verification steps above, then you can start testing with real calls.** 🚀


