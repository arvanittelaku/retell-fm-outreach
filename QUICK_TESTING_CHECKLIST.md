# ✅ Quick Testing Checklist

## 🎯 What We Need to Test

Before deploying, verify these key behaviors work:

---

## ✅ Phase 1: Server Tests (5 minutes)

### Test 1: Health Check ✅
```bash
curl http://localhost:3000/health
```
**Expected:** `{"status":"ok", "ghl":{"connected":true}}`

**Status:** ✅ Already verified - Server is running and healthy

---

### Test 2: Tool Endpoints (Need API Key)

**Set API Key First:**
```bash
# In server/.env file, make sure you have:
RETELL_API_KEY=your-actual-retell-api-key
```

**Then test:**
```bash
# Test check-calendar-availability
curl -X POST http://localhost:3000/api/tools/check-calendar-availability \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-retell-api-key" \
  -d '{"date": "2025-12-25", "time": "14:00", "timezone": "America/New_York"}'

# Test book-appointment
curl -X POST http://localhost:3000/api/tools/book-appointment \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-retell-api-key" \
  -d '{
    "contact_name": "Test User",
    "contact_email": "test@example.com",
    "contact_phone": "+1234567890",
    "date": "2025-12-25",
    "time": "14:00",
    "timezone": "America/New_York"
  }'
```

**Expected:** Both should return success responses

---

## ✅ Phase 2: Agent Behavior Tests (15-20 minutes)

### Test 3: Basic Call Flow
1. Make test call through Retell.ai
2. **Verify:**
   - ✅ Agent introduces as "Sarah from Finish Maker"
   - ✅ Agent asks if you're an agency
   - ✅ Agent does discovery (doesn't pitch immediately)
   - ✅ Agent mentions services only after you mention pain
   - ✅ Agent uses tools when you show interest

---

### Test 4: Qualification Test
1. Make test call
2. Say: "I'm a business owner, not an agency"
3. **Verify:** Agent disqualifies and exits politely

---

### Test 5: Objection Handling
1. Make test call
2. Say: "We're not interested" (casually)
3. **Verify:** Agent uses permission pivot
4. Say: "Not interested. Don't call again." (firmly)
5. **Verify:** Agent follows hard stop rule (apologizes, thanks, ends)

---

### Test 6: ROI Number Rule
1. Make test call
2. Confirm you're an agency
3. **Verify:** Agent does NOT mention "$200K-$500K" in first half
4. Say: "We're struggling with capacity"
5. **Verify:** Agent can NOW mention ROI numbers (ONE at a time)

---

### Test 7: CTA Variation
1. Make test call
2. Show interest multiple times
3. **Verify:** Agent uses DIFFERENT CTA phrasing each time

---

### Test 8: Tool Usage
1. Make test call
2. Show interest in scheduling
3. **Verify:** Agent uses `check-calendar-availability` tool
4. **Verify:** Agent uses `book-appointment` tool
5. **Check GHL dashboard:** Appointment should appear

---

## 📊 Quick Status Check

**Server:**
- [x] Running on port 3000
- [x] Health check works
- [ ] Tools work (need API key set)

**Agent:**
- [ ] System prompt updated
- [ ] Base knowledge uploaded
- [ ] Tools configured
- [ ] Test calls completed

---

## 🚀 Next Steps

1. **Set API Key** in `server/.env`:
   ```
   RETELL_API_KEY=your-actual-retell-api-key
   ```

2. **Test tools** with the curl commands above

3. **Make test calls** through Retell.ai

4. **Verify behaviors** match expectations

5. **Deploy** only after all tests pass

---

**Priority:** Test agent behavior with real calls - that's the most important test! 🎯

