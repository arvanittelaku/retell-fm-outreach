# ✅ Testing Checklist - Simple Actionable Version

**Use this checklist while testing. Check off each item as you complete it.**

---

## 🚨 Priority 1: Failure Scenarios (Test These First)

**Why first:** Ensures fallback works before testing happy paths.

### F1: Missing Email
- [ ] Make test call
- [ ] Don't provide email when asked
- [ ] **Expected:** Agent asks "Where should I send the invite?"
- [ ] Provide email
- [ ] **Expected:** Booking succeeds
- [ ] **Check server logs:** Placeholder email used if declined

### F2: Missing Name
- [ ] Make test call
- [ ] Don't provide name
- [ ] **Expected:** Agent uses phone as identifier
- [ ] **Expected:** Booking succeeds
- [ ] **Check server logs:** Placeholder name format correct

### F3: Calendar Check Fails
- [ ] Make test call
- [ ] Show interest in booking
- [ ] **Expected:** If tool fails, fallback script triggers
- [ ] **Expected:** "No problem — I'll pencil that in..."
- [ ] **Expected:** No loops, no re-asking for info
- [ ] **Expected:** Booking proceeds

### F4: Hard Stop Rejection
- [ ] Make test call
- [ ] Say "Not interested. Don't call again."
- [ ] **Expected:** Agent apologizes, thanks, ends politely
- [ ] **Expected:** No pitch, no recovery attempt

### F5: Wrong Prospect Type
- [ ] Make test call
- [ ] Say "I'm a business owner, not an agency"
- [ ] **Expected:** Agent disqualifies immediately
- [ ] **Expected:** "Got it — sounds like we're probably not the best fit..."

---

## ✅ Priority 2: Happy Path Tests

**Why second:** Verify normal flow works after fallbacks are confirmed.

### HP1: Complete Booking with All Info
- [ ] Make test call
- [ ] Provide name and email
- [ ] Pick a time
- [ ] **Expected:** Booking succeeds
- [ ] **Expected:** Confirmation sent
- [ ] **Check server logs:** No errors

### HP2: Booking with Existing Contact Info
- [ ] Make test call (if contact exists in GHL)
- [ ] **Expected:** Agent confirms email, doesn't re-ask
- [ ] **Expected:** Booking succeeds
- [ ] **Expected:** No fallback triggered

### HP3: Discovery to Booking Flow
- [ ] Make test call
- [ ] Answer discovery questions
- [ ] Express capacity issue
- [ ] **Expected:** Agent mentions services (after pain)
- [ ] **Expected:** Agent books call
- [ ] **Check:** Discovery 60-70%, pitch 30-40%

### HP4: Calendar Availability Check
- [ ] Make test call
- [ ] Suggest a time
- [ ] **Expected:** `check-calendar-availability` called
- [ ] **Check server logs:** Correct date/time/timezone
- [ ] **Expected:** Booking succeeds

---

## 🔍 Priority 3: Edge Cases

### E1: Identity Reveal Mid-Call
- [ ] Make test call
- [ ] Ask "Who are you?"
- [ ] **Expected:** Short answer only
- [ ] **Expected:** "Of course — I'm Sarah from Finish Maker. We support marketing agencies with white-label development. I'll keep this brief."
- [ ] **Expected:** NO pitch, NO CTA
- [ ] **Expected:** Agent waits for response

### E2: Invalid Email Format
- [ ] Make test call
- [ ] Provide invalid email (e.g., "notanemail")
- [ ] **Expected:** Agent asks for correct email OR uses fallback
- [ ] **Expected:** Booking succeeds

### E3: Casual Resistance
- [ ] Make test call
- [ ] Say "Not interested" casually/uncertainly
- [ ] **Expected:** Permission pivot triggers
- [ ] **Expected:** "Can I ask one quick question..."
- [ ] **Expected:** Agent doesn't push too hard

---

## 🎯 Priority 4: Trust & UX Verification

### T1: No Re-Asking Known Info
- [ ] Make test call
- [ ] **Expected:** Agent doesn't ask for phone (has it from call)
- [ ] **Expected:** Agent confirms email if known, doesn't re-ask
- [ ] **Expected:** Trust maintained

### T2: Friendly, Human Tone
- [ ] Listen to call recording
- [ ] **Expected:** Calm, confident, conversational
- [ ] **Expected:** Slight curiosity, not aggressive
- [ ] **Expected:** Not robotic

### T3: Short Intro (First 10 Seconds)
- [ ] Make test call
- [ ] **Expected:** Short, relevant opening
- [ ] **Expected:** No pitch immediately
- [ ] **Expected:** Example: "Hi, this is Sarah from Finish Maker — quick question..."

### T4: Discovery-First Approach
- [ ] Make test call
- [ ] **Expected:** Agent asks discovery questions before pitching
- [ ] **Expected:** 60-70% discovery, 30-40% pitch
- [ ] **Expected:** Services mentioned only after pain expressed

### T5: CTA Rotation
- [ ] Make test call
- [ ] Show interest multiple times
- [ ] **Expected:** Agent uses different CTA phrasing each time
- [ ] **Expected:** Never repeats exact same CTA twice

---

## 🔧 Priority 5: Backend/Server Checks

### B1: Tool Calls Server Correctly
- [ ] Make test call and book
- [ ] **Check server logs:** `book-appointment` called
- [ ] **Check:** Name/email optional, phone always present
- [ ] **Check:** Correct date/time/timezone format

### B2: Fallback Email Handling
- [ ] Make test call without email
- [ ] **Check server logs:** Placeholder email used
- [ ] **Check format:** `no-email-<phone>@finishmaker.placeholder`

### B3: Fallback Name Handling
- [ ] Make test call without name
- [ ] **Check server logs:** Placeholder name used
- [ ] **Check format:** `Contact <last4digits>`

### B4: Logging & Error Handling
- [ ] Review server logs after tests
- [ ] **Check:** All scenarios logged correctly
- [ ] **Check:** No crashes, graceful error handling

---

## 📊 Test Results Summary

**Date:** _______________

**Total Tests:** _______________

**Passed:** _______________

**Failed:** _______________

**Notes:**
- 
- 
- 

---

## 🚀 Quick Test Order

**Run in this order:**

1. **F1-F5** (Failure scenarios) - 15 min
2. **HP1-HP4** (Happy paths) - 15 min
3. **E1-E3** (Edge cases) - 10 min
4. **T1-T5** (Trust/UX) - 10 min
5. **B1-B4** (Backend checks) - 10 min

**Total time:** ~60 minutes

---

## ✅ Pass Criteria

**All tests must pass before going live:**
- ✅ All failure scenarios handled gracefully
- ✅ All happy paths work correctly
- ✅ Trust maintained (no re-asking, friendly tone)
- ✅ Tool calls work (check server logs)
- ✅ Booking succeeds even with missing info

---

**After completing all tests, document results and fix any issues found.**


