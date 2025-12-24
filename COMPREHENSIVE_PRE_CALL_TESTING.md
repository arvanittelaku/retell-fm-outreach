# 🧪 Comprehensive Pre-Call Testing Plan

## 🎯 Goal: Verify Everything Works Before Real Calls

**Test these areas:**
1. ✅ **Tool Endpoints** - All endpoints work correctly
2. ✅ **Data Parsing** - Handles both parameter formats
3. ✅ **Error Handling** - Graceful failures
4. ✅ **GHL Integration** - Creates appointments correctly
5. ✅ **Optional Fields** - Works with missing name/email
6. ✅ **System Prompt** - Aligned with tool schemas

---

## 📋 Testing Checklist

### **Phase 1: Server Endpoints (30 minutes)**

#### **Test 1.1: Health Check**
```bash
curl http://localhost:3000/health
```
**Expected:** `{"status":"ok"}`

**Status:** [ ] Passed

---

#### **Test 1.2: Check Calendar Availability (Direct Format)**
```bash
curl -X POST http://localhost:3000/api/tools/check-calendar-availability \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-retell-api-key" \
  -d '{
    "date": "2025-12-25",
    "time": "14:00",
    "timezone": "America/New_York"
  }'
```
**Expected:** `{"available": true/false, "message": "..."}`

**Status:** [ ] Passed

---

#### **Test 1.3: Check Calendar Availability (Nested Format)**
```bash
curl -X POST http://localhost:3000/api/tools/check-calendar-availability \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-retell-api-key" \
  -d '{
    "args": {
      "date": "2025-12-25",
      "time": "14:00",
      "timezone": "America/New_York"
    }
  }'
```
**Expected:** Same response as Test 1.2

**Status:** [ ] Passed

---

#### **Test 1.4: Book Appointment (All Fields)**
```bash
curl -X POST http://localhost:3000/api/tools/book-appointment \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-retell-api-key" \
  -d '{
    "contact_phone": "+1234567890",
    "contact_name": "Test User",
    "contact_email": "test@example.com",
    "date": "2025-12-25",
    "time": "14:00",
    "timezone": "America/New_York",
    "company_name": "Test Company"
  }'
```
**Expected:** `{"success": true, "appointment_id": "...", "message": "Appointment booked successfully"}`

**Status:** [ ] Passed
**GHL Verification:** [ ] Appointment appears in GHL calendar

---

#### **Test 1.5: Book Appointment (Missing Name)**
```bash
curl -X POST http://localhost:3000/api/tools/book-appointment \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-retell-api-key" \
  -d '{
    "contact_phone": "+1234567891",
    "contact_email": "test2@example.com",
    "date": "2025-12-25",
    "time": "15:00",
    "timezone": "America/New_York"
  }'
```
**Expected:** `{"success": true, ...}` (uses placeholder name)

**Status:** [ ] Passed
**GHL Verification:** [ ] Appointment created with placeholder name

---

#### **Test 1.6: Book Appointment (Missing Email)**
```bash
curl -X POST http://localhost:3000/api/tools/book-appointment \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-retell-api-key" \
  -d '{
    "contact_phone": "+1234567892",
    "contact_name": "Test User 3",
    "date": "2025-12-25",
    "time": "16:00",
    "timezone": "America/New_York"
  }'
```
**Expected:** `{"success": true, ...}` (uses placeholder email)

**Status:** [ ] Passed
**GHL Verification:** [ ] Appointment created with placeholder email

---

#### **Test 1.7: Book Appointment (Missing Name AND Email)**
```bash
curl -X POST http://localhost:3000/api/tools/book-appointment \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-retell-api-key" \
  -d '{
    "contact_phone": "+1234567893",
    "date": "2025-12-25",
    "time": "17:00",
    "timezone": "America/New_York"
  }'
```
**Expected:** `{"success": true, ...}` (uses both placeholders)

**Status:** [ ] Passed
**GHL Verification:** [ ] Appointment created with both placeholders

---

#### **Test 1.8: Book Appointment (Nested Format)**
```bash
curl -X POST http://localhost:3000/api/tools/book-appointment \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-retell-api-key" \
  -d '{
    "args": {
      "contact_phone": "+1234567894",
      "date": "2025-12-25",
      "time": "18:00",
      "timezone": "America/New_York"
    }
  }'
```
**Expected:** `{"success": true, ...}`

**Status:** [ ] Passed

---

#### **Test 1.9: Error Handling - Missing Required Fields**
```bash
curl -X POST http://localhost:3000/api/tools/check-calendar-availability \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-retell-api-key" \
  -d '{"date": "2025-12-25"}'
```
**Expected:** `400 Bad Request` with error message

**Status:** [ ] Passed

---

#### **Test 1.10: Error Handling - Invalid Date Format**
```bash
curl -X POST http://localhost:3000/api/tools/book-appointment \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-retell-api-key" \
  -d '{
    "contact_phone": "+1234567895",
    "date": "12-25-2025",
    "time": "14:00",
    "timezone": "America/New_York"
  }'
```
**Expected:** `400 Bad Request` with format error

**Status:** [ ] Passed

---

### **Phase 2: Data Parsing Verification (15 minutes)**

#### **Test 2.1: Verify Parameter Extraction (Direct)**
**Check server logs when calling with direct format:**
```json
{"date": "2025-12-25", "time": "14:00", "timezone": "America/New_York"}
```
**Expected in logs:** `Extracted params: { date: "2025-12-25", time: "14:00", timezone: "America/New_York" }`

**Status:** [ ] Passed

---

#### **Test 2.2: Verify Parameter Extraction (Nested)**
**Check server logs when calling with nested format:**
```json
{"args": {"date": "2025-12-25", "time": "14:00", "timezone": "America/New_York"}}
```
**Expected in logs:** `Extracted params: { date: "2025-12-25", time: "14:00", timezone: "America/New_York" }`

**Status:** [ ] Passed

---

### **Phase 3: GHL Integration (20 minutes)**

#### **Test 3.1: Verify Appointment Created in GHL**
1. Book an appointment via API
2. Check GHL calendar dashboard
3. **Expected:** Appointment appears with correct date/time

**Status:** [ ] Passed

---

#### **Test 3.2: Verify Contact Created/Updated in GHL**
1. Book an appointment with new phone number
2. Check GHL contacts
3. **Expected:** Contact created with correct phone/email/name

**Status:** [ ] Passed

---

#### **Test 3.3: Verify Custom Field Updated**
1. Book an appointment
2. Check contact custom field (if configured)
3. **Expected:** Custom field set to "Appointment Booked"

**Status:** [ ] Passed

---

### **Phase 4: System Prompt Alignment (10 minutes)**

#### **Test 4.1: Run Verification Script**
```bash
node verify-agent-server-alignment.js
```
**Expected:** All checks pass ✅

**Status:** [ ] Passed

---

#### **Test 4.2: Verify Tool Descriptions Match**
**Check system prompt has:**
- ✅ `check-calendar-availability` with correct parameters
- ✅ `book-appointment` with correct required/optional fields
- ✅ Note that name/email are optional

**Status:** [ ] Passed

---

### **Phase 5: End-to-End Simulation (30 minutes)**

#### **Test 5.1: Full Call Flow Simulation**
Run: `node test-retell-simulation.js`

**Expected:** All tests pass

**Status:** [ ] Passed

---

#### **Test 5.2: Test All Scenarios**
- [ ] Booking with all fields
- [ ] Booking with missing name
- [ ] Booking with missing email
- [ ] Booking with missing both
- [ ] Calendar availability check
- [ ] Error handling

**Status:** [ ] All Passed

---

## 📊 Test Results Summary

**Date:** _______________

**Total Tests:** 20+

**Passed:** _______

**Failed:** _______

**Notes:**
- 
- 
- 

---

## ✅ Pre-Call Readiness Checklist

Before making real calls, verify:

- [ ] All server endpoints respond correctly
- [ ] Both parameter formats (direct/nested) work
- [ ] Optional fields handled gracefully
- [ ] Appointments appear in GHL calendar
- [ ] Contacts created/updated in GHL
- [ ] Error handling works correctly
- [ ] System prompt aligned with tool schemas
- [ ] Verification script passes
- [ ] End-to-end simulation passes
- [ ] Server logs show correct data parsing

---

## 🚀 Ready for Real Calls?

**If all tests pass:** ✅ **READY TO GO!**

**If any tests fail:** Fix issues, re-test, then proceed.

---

**Let's make sure everything is perfect before you use your credits!** 🎯

