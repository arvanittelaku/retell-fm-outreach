# ✅ Pre-Flight Checklist - Ready for Real Calls?

## 🎯 Final Verification Before Testing

**Before making real calls, verify everything below is ready.**

---

## ✅ **1. System Prompt** ✅ DONE

**Status:** ✅ Complete and reviewed

**File:** `AGENT_SYSTEM_PROMPT_IMPROVED.md`

**What to do:**
1. ✅ Copy the entire content from `AGENT_SYSTEM_PROMPT_IMPROVED.md`
2. ✅ Paste into Retell.ai dashboard → Agent Settings → System Prompt
3. ✅ Save

**Verification:**
- ✅ Covers all responsibilities
- ✅ Prevents hallucination
- ✅ Has explicit instructions
- ✅ Ready for use

---

## ⚠️ **2. Tool Configurations in Retell.ai** ⚠️ NEEDS VERIFICATION

**Status:** ⚠️ Need to verify in Retell.ai dashboard

**What to check:**

### **Tool 1: check-calendar-availability**

**In Retell.ai dashboard:**
- ✅ Tool name: `check-calendar-availability`
- ✅ Endpoint URL: `https://your-server.com/api/tools/check-calendar-availability`
- ✅ Method: POST
- ✅ Authentication: API Key (X-API-Key header)
- ✅ API Key: Your `RETELL_API_KEY` from `.env`

**Schema (verify matches):**
```json
{
  "type": "object",
  "properties": {
    "date": {
      "type": "string",
      "description": "The date in YYYY-MM-DD format (e.g., 2025-12-24)"
    },
    "time": {
      "type": "string",
      "description": "The time in HH:MM format (24-hour, e.g., 14:30)"
    },
    "timezone": {
      "type": "string",
      "description": "The timezone in IANA format (e.g., America/New_York, America/Los_Angeles, Europe/London)"
    }
  },
  "required": ["date", "time", "timezone"]
}
```

**Payload format:**
- Check "Payload: args only" toggle setting
- Server handles both formats, but verify which one Retell.ai uses

---

### **Tool 2: book-appointment**

**In Retell.ai dashboard:**
- ✅ Tool name: `book-appointment`
- ✅ Endpoint URL: `https://your-server.com/api/tools/book-appointment`
- ✅ Method: POST
- ✅ Authentication: API Key (X-API-Key header)
- ✅ API Key: Your `RETELL_API_KEY` from `.env`

**Schema (verify matches):**
```json
{
  "type": "object",
  "properties": {
    "contact_phone": {
      "type": "string",
      "description": "Phone number of the contact from call context (required, always available, e.g., +1234567890)"
    },
    "date": {
      "type": "string",
      "description": "The date in YYYY-MM-DD format (e.g., 2025-12-24). Use current date when user says 'today'."
    },
    "time": {
      "type": "string",
      "description": "The time in HH:MM format (24-hour, e.g., 14:30)"
    },
    "timezone": {
      "type": "string",
      "description": "The timezone in IANA format (e.g., America/New_York, America/Los_Angeles, Europe/London)"
    },
    "contact_name": {
      "type": "string",
      "description": "Full name of the contact (optional - will use phone number if missing, e.g., John Doe)"
    },
    "contact_email": {
      "type": "string",
      "description": "Email address of the contact (optional - will ask user if missing)"
    },
    "company_name": {
      "type": "string",
      "description": "Company name of the contact (optional)"
    },
    "notes": {
      "type": "string",
      "description": "Optional notes about the appointment"
    }
  },
  "required": ["contact_phone", "date", "time", "timezone"]
}
```

**Payload format:**
- Check "Payload: args only" toggle setting
- Server handles both formats, but verify which one Retell.ai uses

---

## ⚠️ **3. Server Configuration** ⚠️ NEEDS VERIFICATION

**Status:** ⚠️ Need to verify server is running and configured

**What to check:**

### **Environment Variables**

**File:** `server/.env`

**Required variables:**
- ✅ `GHL_API_KEY` - Your GoHighLevel API key
- ✅ `GHL_LOCATION_ID` - Your GHL location ID
- ✅ `GHL_CALENDAR_ID` - Your GHL calendar ID
- ✅ `GHL_CALL_STATUS_FIELD_ID` - Your custom field ID (or commented out)
- ✅ `RETELL_API_KEY` - Your Retell.ai API key (for tool authentication)
- ✅ `PORT` - Server port (default: 3000)
- ✅ `NODE_ENV` - Environment (production/development)

**Verification:**
```bash
# Check if .env file exists and has all required variables
cd server
cat .env
```

---

### **Server Running**

**Status:** ⚠️ Need to verify server is running

**What to do:**
1. Start server: `npm start` or `npm run dev`
2. Check health endpoint: `curl http://localhost:3000/health`
3. Verify server logs show: "✅ GHL clients initialized successfully"

**Verification:**
- ✅ Server starts without errors
- ✅ Health endpoint returns 200 OK
- ✅ GHL clients initialized
- ✅ Server listening on correct port

---

### **Server Accessible**

**Status:** ⚠️ Need to verify Retell.ai can reach your server

**Options:**

**Option 1: Public URL (Production)**
- ✅ Server deployed to public URL (e.g., Heroku, Railway, AWS)
- ✅ URL accessible from internet
- ✅ HTTPS enabled (required for production)

**Option 2: ngrok (Development/Testing)**
- ✅ ngrok tunnel running: `ngrok http 3000`
- ✅ Copy ngrok URL (e.g., `https://abc123.ngrok-free.app`)
- ✅ Use ngrok URL in Retell.ai tool endpoints
- ⚠️ Note: ngrok URL changes on restart (free tier)

**Verification:**
- ✅ Server URL accessible from internet
- ✅ Tool endpoints work: `POST https://your-server.com/api/tools/check-calendar-availability`
- ✅ Authentication works (X-API-Key header)

---

## ⚠️ **4. Tool Endpoint Authentication** ⚠️ NEEDS VERIFICATION

**Status:** ⚠️ Need to verify authentication works

**What to check:**

**In Retell.ai dashboard:**
- ✅ Tool endpoints have authentication configured
- ✅ Authentication type: API Key
- ✅ Header name: `X-API-Key`
- ✅ API Key value: Your `RETELL_API_KEY` from `.env`

**Test manually:**
```bash
# Test with curl
curl -X POST https://your-server.com/api/tools/check-calendar-availability \
  -H "Content-Type: application/json" \
  -H "X-API-Key: YOUR_RETELL_API_KEY" \
  -d '{"date": "2025-12-24", "time": "14:00", "timezone": "America/New_York"}'
```

**Expected:**
- ✅ Returns 200 OK with availability result
- ❌ Returns 401 if authentication fails

---

## ⚠️ **5. GoHighLevel Integration** ⚠️ NEEDS VERIFICATION

**Status:** ⚠️ Need to verify GHL integration works

**What to check:**

**Test calendar availability:**
- ✅ GHL calendar is accessible
- ✅ Calendar has available slots
- ✅ API key has correct permissions

**Test contact creation:**
- ✅ Can create contacts in GHL
- ✅ Can update contacts in GHL
- ✅ Custom fields work (if using)

**Verification:**
- ✅ GHL API key is valid
- ✅ GHL location ID is correct
- ✅ GHL calendar ID is correct
- ✅ GHL API responses are successful

---

## ⚠️ **6. Webhook Configuration (Optional)** ⚠️ NEEDS VERIFICATION

**Status:** ⚠️ Optional but recommended

**What to check:**

**In Retell.ai dashboard:**
- ✅ Webhook URL configured (if using)
- ✅ Webhook events: `call_started`, `call_ended`, `call_analyzed`
- ✅ Webhook secret configured (if using signature verification)

**In server:**
- ✅ Webhook endpoint: `/webhook`
- ✅ Webhook signature verification (if enabled)
- ✅ Webhook handlers working

**Verification:**
- ✅ Webhook URL accessible
- ✅ Webhook receives events
- ✅ Webhook processes events correctly

---

## ✅ **7. Testing Scripts** ✅ READY

**Status:** ✅ Available for testing

**Files:**
- ✅ `test-comprehensive-pre-call.js` - Test tool endpoints
- ✅ `verify-agent-server-alignment.js` - Verify alignment
- ✅ `test-retell-simulation.js` - Simulate Retell.ai calls

**What to do:**
```bash
# Run comprehensive tests
node test-comprehensive-pre-call.js

# Verify alignment
node verify-agent-server-alignment.js
```

**Verification:**
- ✅ All tests pass
- ✅ Tool endpoints work
- ✅ Parameter formats correct

---

## 📋 **Final Checklist**

### **Before Real Calls:**

- [ ] ✅ System prompt updated in Retell.ai dashboard
- [ ] ⚠️ Tool configurations verified in Retell.ai
- [ ] ⚠️ Tool schemas match server expectations
- [ ] ⚠️ Server is running and accessible
- [ ] ⚠️ Server URL configured in Retell.ai tool endpoints
- [ ] ⚠️ Authentication configured correctly
- [ ] ⚠️ GHL integration verified
- [ ] ⚠️ Environment variables set correctly
- [ ] ⚠️ Testing scripts pass
- [ ] ⚠️ Webhook configured (if using)

---

## 🚀 **Ready to Test?**

**If all items above are checked:**

1. ✅ **System prompt** - Updated in Retell.ai
2. ✅ **Tool configurations** - Verified in Retell.ai
3. ✅ **Server** - Running and accessible
4. ✅ **Authentication** - Working
5. ✅ **GHL integration** - Verified
6. ✅ **Tests** - Passing

**Then:** ✅ **YES - Ready for real calls!**

---

## 🎯 **What to Monitor During Real Calls**

**Server logs:**
- Tool call requests
- Parameter extraction
- GHL API calls
- Errors or failures

**Retell.ai dashboard:**
- Call transcripts
- Tool invocations
- Tool results
- Agent behavior

**GHL dashboard:**
- Contact creation
- Appointment booking
- Custom field updates

---

## ⚠️ **If Issues Occur**

**Check:**
1. Server logs for errors
2. Retell.ai tool call logs
3. GHL API responses
4. Authentication headers
5. Parameter formats

**Common issues:**
- ❌ Authentication failures → Check API key
- ❌ Parameter format errors → Check tool schemas
- ❌ GHL API errors → Check GHL credentials
- ❌ Server not accessible → Check URL/ngrok

---

## ✅ **Summary**

**What's done:**
- ✅ System prompt complete and reviewed
- ✅ Server code ready
- ✅ Testing scripts available

**What needs verification:**
- ⚠️ Tool configurations in Retell.ai
- ⚠️ Server running and accessible
- ⚠️ Authentication working
- ⚠️ GHL integration verified

**Next step:**
1. Verify all items in checklist
2. Run test scripts
3. Make test call
4. Monitor logs
5. Iterate if needed

---

**Want me to help verify any of these items?** 🔧

