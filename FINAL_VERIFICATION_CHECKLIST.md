# ✅ FINAL VERIFICATION CHECKLIST - Before Real Calls

## 🎯 Critical Verification Steps

**You've done:**
- ✅ System prompt updated
- ✅ Tool schemas configured
- ✅ Headers configured (X-API-Key, Content-Type)
- ✅ ngrok URL configured

**Now verify everything works:**

---

## ✅ **1. Schema Verification** ✅ PASSED

**Your schemas match server expectations:**

### **check-calendar-availability:**
- ✅ Required: `date`, `time`, `timezone` ✓
- ✅ Format: YYYY-MM-DD, HH:MM, IANA timezone ✓
- ✅ Matches server code ✓

### **book-appointment:**
- ✅ Required: `contact_phone`, `date`, `time`, `timezone` ✓
- ✅ Optional: `contact_name`, `contact_email`, `company_name`, `notes` ✓
- ✅ Matches server code ✓

**Status:** ✅ **SCHEMAS ARE CORRECT**

---

## ⚠️ **2. Server & ngrok Verification** ⚠️ NEEDS TESTING

**Before running verification:**

1. **Start server:**
   ```bash
   cd server
   npm start
   ```

2. **Start ngrok (if using):**
   ```bash
   ngrok http 3000
   ```
   - Copy the ngrok URL (e.g., `https://abc123.ngrok-free.app`)
   - Verify this URL is in Retell.ai tool endpoints

3. **Verify server is accessible:**
   - Open browser: `http://localhost:3000/health`
   - Should return: `{"status":"ok"}`

---

## 🧪 **3. Run Comprehensive Verification**

**I've created a verification script that tests EVERYTHING:**

```bash
# Set your ngrok URL (if using ngrok)
export SERVER_URL=https://your-ngrok-url.ngrok-free.app

# Or use localhost if testing locally
export SERVER_URL=http://localhost:3000

# Run verification
node verify-before-real-calls.js
```

**This script tests:**
- ✅ Server health check
- ✅ Authentication (with and without API key)
- ✅ Tool schemas (direct and nested formats)
- ✅ Required vs optional fields
- ✅ Date format validation
- ✅ Time format validation
- ✅ Phone format validation
- ✅ Email format validation
- ✅ Error handling

**Expected output:**
- ✅ All tests should pass
- ❌ If any fail, fix issues before real calls

---

## 📋 **4. Manual Verification Steps**

### **A. Verify Headers in Retell.ai**

**Check in Retell.ai dashboard:**
- ✅ `X-API-Key`: `8bf34957b5997aba80508c834f8128b7d7ba7214f1d47734fefc3dea3f0da804`
- ✅ `Content-Type`: `application/json`

**Verify API key matches your `.env`:**
```bash
cd server
grep RETELL_API_KEY .env
```

**Should match:** `RETELL_API_KEY=8bf34957b5997aba80508c834f8128b7d7ba7214f1d47734fefc3dea3f0da804`

---

### **B. Verify Tool Endpoints in Retell.ai**

**Check in Retell.ai dashboard:**

**Tool 1: check-calendar-availability**
- ✅ Endpoint: `https://your-ngrok-url.ngrok-free.app/api/tools/check-calendar-availability`
- ✅ Method: POST
- ✅ Headers: X-API-Key, Content-Type

**Tool 2: book-appointment**
- ✅ Endpoint: `https://your-ngrok-url.ngrok-free.app/api/tools/book-appointment`
- ✅ Method: POST
- ✅ Headers: X-API-Key, Content-Type

**⚠️ IMPORTANT:** If ngrok URL changes, update it in Retell.ai!

---

### **C. Test Authentication Manually**

**Test with curl:**
```bash
# Replace with your ngrok URL
curl -X POST https://your-ngrok-url.ngrok-free.app/api/tools/check-calendar-availability \
  -H "Content-Type: application/json" \
  -H "X-API-Key: 8bf34957b5997aba80508c834f8128b7d7ba7214f1d47734fefc3dea3f0da804" \
  -d '{
    "date": "2025-12-24",
    "time": "14:00",
    "timezone": "America/New_York"
  }'
```

**Expected:** Should return `{"available": true/false, "message": "..."}`

**If 401/403:** Authentication issue - check API key
**If 404:** Endpoint not found - check URL
**If 200:** ✅ Authentication works!

---

## 🚨 **5. Critical Checks Before Real Calls**

### **Check 1: Date Format Issue** ⚠️

**Your schema example shows:**
```json
"date": {
  "description": "The date in YYYY-MM-DD format (e.g., 2024-01-15)"
}
```

**⚠️ WARNING:** Example shows `2024` but it's now `2025`!

**Fix in Retell.ai:**
- Update example to: `"e.g., 2025-12-24"` (current year)
- Or remove the example year

**This won't break functionality, but could confuse agent.**

---

### **Check 2: Payload Format** ⚠️

**In Retell.ai dashboard, check:**
- "Payload: args only" toggle setting
- Server handles both formats, but verify which one Retell.ai uses

**To test:**
- Run verification script - it tests both formats
- Check server logs to see which format Retell.ai actually uses

---

### **Check 3: ngrok URL Stability** ⚠️

**If using ngrok free tier:**
- ⚠️ URL changes on restart
- ⚠️ Must update Retell.ai if URL changes
- ✅ Consider paid ngrok or public server for production

**Before each call session:**
1. Start ngrok
2. Copy new URL
3. Update Retell.ai tool endpoints
4. Verify endpoints work

---

## ✅ **6. Final Pre-Call Checklist**

**Before making real calls, verify:**

- [ ] ✅ Server is running (`npm start` in server directory)
- [ ] ✅ ngrok is running (if using) and URL is current
- [ ] ✅ Tool endpoints in Retell.ai point to correct ngrok URL
- [ ] ✅ API key in Retell.ai headers matches `.env` file
- [ ] ✅ Verification script passes all tests
- [ ] ✅ Manual curl test works
- [ ] ✅ System prompt updated in Retell.ai
- [ ] ✅ Tool schemas match server expectations
- [ ] ✅ GHL credentials are correct

---

## 🧪 **7. Run Verification Script**

**Command:**
```bash
# Set your server URL
export SERVER_URL=https://your-ngrok-url.ngrok-free.app
# OR
export SERVER_URL=http://localhost:3000

# Run verification
node verify-before-real-calls.js
```

**Expected output:**
```
🚀 COMPREHENSIVE PRE-CALL VERIFICATION
================================================================================
Server URL: https://your-ngrok-url.ngrok-free.app
API Key: 8bf34957b5997aba8050...

================================================================================
1. SERVER HEALTH CHECK
================================================================================
✅ Server is accessible

================================================================================
2. AUTHENTICATION VERIFICATION
================================================================================
✅ Authentication works (with API key)
✅ Authentication fails without API key

... (more tests)

================================================================================
📊 VERIFICATION SUMMARY
================================================================================
Tests Passed: 15
Tests Failed: 0

✅ ALL TESTS PASSED!
✅ Server is ready for real calls!
✅ Tool configurations are correct!
✅ Authentication is working!
✅ All formats are validated!

🚀 You are ready to make real calls!
```

**If any tests fail:**
- ❌ Fix issues before real calls
- ❌ Don't proceed until all tests pass
- ❌ Check server logs for errors

---

## 🎯 **8. What to Monitor During Real Calls**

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

## ✅ **Summary**

**You're almost ready! Final steps:**

1. ✅ **Schemas verified** - Match server expectations
2. ⚠️ **Run verification script** - Test everything
3. ⚠️ **Verify server/ngrok** - Ensure accessible
4. ⚠️ **Test authentication** - Ensure API key works
5. ⚠️ **Fix date example** - Update to 2025 (optional but recommended)

**Once verification script passes:**
- ✅ **You're ready for real calls!**
- ✅ **All systems verified!**
- ✅ **No issues expected!**

---

**Run the verification script now to ensure everything works!** 🚀

