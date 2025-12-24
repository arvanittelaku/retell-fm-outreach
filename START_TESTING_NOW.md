# 🧪 Start Testing Now - Step by Step

## ✅ What's Done

- [x] Tool schema updated (name/email optional)
- [x] System prompt updated (all fixes included)
- [x] Server code fixed (handles optional fields)

---

## 🚀 Testing Process

### **STEP 1: Verify Server is Running** (1 minute)

**Check if server is running:**
```bash
# In terminal, check if server is running
# If not, start it:
cd server
npm start
```

**Verify:**
- [ ] Server running on port 3000
- [ ] ngrok tunnel active (if needed for Retell.ai)
- [ ] Server logs accessible

---

### **STEP 2: Open Testing Checklist** (1 minute)

**Open:** `TESTING_CHECKLIST_SIMPLE.md`

**This is your testing guide - check off each item as you complete it.**

---

### **STEP 3: Run Failure Scenarios First** (15 minutes)

**Why first:** Ensures fallbacks work before testing happy paths.

**Test these in order:**

#### **F1: Missing Email**
1. Make test call through Retell.ai
2. When agent asks for email, say "I don't have an email" or don't provide one
3. **Expected:** Agent asks "Where should I send the invite?"
4. Provide an email
5. **Expected:** Booking succeeds
6. **Check server logs:** Verify booking was created

#### **F2: Missing Name**
1. Make test call
2. Don't provide name when asked (or say you don't want to give it)
3. **Expected:** Agent uses phone as identifier
4. **Expected:** Booking succeeds
5. **Check server logs:** Verify placeholder name format (`Contact XXXX`)

#### **F3: Calendar Check Fails**
1. Make test call
2. Show interest in booking
3. If `check-calendar-availability` fails (check server logs)
4. **Expected:** Fallback script triggers
5. **Expected:** "No problem — I'll pencil that in and send a confirmation..."
6. **Expected:** No loops, no re-asking for info
7. **Expected:** Booking proceeds

#### **F4: Hard Stop Rejection**
1. Make test call
2. Say "Not interested. Don't call again."
3. **Expected:** Agent apologizes, thanks, ends politely
4. **Expected:** NO pitch, NO recovery attempt

#### **F5: Wrong Prospect Type**
1. Make test call
2. Say "I'm a business owner, not an agency"
3. **Expected:** Agent disqualifies immediately
4. **Expected:** "Got it — sounds like we're probably not the best fit..."

**Check off each test in `TESTING_CHECKLIST_SIMPLE.md` as you complete it.**

---

### **STEP 4: Run Happy Path Tests** (15 minutes)

**After failure scenarios pass, test normal flow:**

#### **HP1: Complete Booking with All Info**
1. Make test call
2. Provide name and email when asked
3. Pick a time
4. **Expected:** Booking succeeds
5. **Expected:** Confirmation sent
6. **Check GHL dashboard:** Appointment appears
7. **Check server logs:** No errors

#### **HP2: Booking with Existing Contact Info**
1. Make test call (if contact exists in GHL from previous test)
2. **Expected:** Agent confirms email, doesn't re-ask
3. **Expected:** Booking succeeds
4. **Expected:** No fallback triggered

#### **HP3: Discovery to Booking Flow**
1. Make test call
2. Answer discovery questions
3. Express capacity issue (e.g., "We're struggling with capacity")
4. **Expected:** Agent mentions services (after pain)
5. **Expected:** Agent books call
6. **Check:** Discovery 60-70%, pitch 30-40%

#### **HP4: Calendar Availability Check**
1. Make test call
2. Suggest a time (e.g., "How about 2 PM today?")
3. **Expected:** `check-calendar-availability` called
4. **Check server logs:** Correct date/time/timezone
5. **Expected:** Booking succeeds

---

### **STEP 5: Run Edge Cases** (10 minutes)

#### **E1: Identity Reveal Mid-Call**
1. Make test call
2. Ask "Who are you?" mid-call
3. **Expected:** Short answer only
4. **Expected:** "Of course — I'm Sarah from Finish Maker. We support marketing agencies with white-label development. I'll keep this brief."
5. **Expected:** NO pitch, NO CTA
6. **Expected:** Agent waits for response

#### **E2: Invalid Email Format**
1. Make test call
2. Provide invalid email (e.g., "notanemail" or "test@")
3. **Expected:** Agent asks for correct email OR uses fallback
4. **Expected:** Booking succeeds

#### **E3: Casual Resistance**
1. Make test call
2. Say "Not interested" casually/uncertainly
3. **Expected:** Permission pivot triggers
4. **Expected:** "Can I ask one quick question..."
5. **Expected:** Agent doesn't push too hard

---

### **STEP 6: Verify Trust & UX** (10 minutes)

#### **T1: No Re-Asking Known Info**
1. Make test call
2. **Expected:** Agent doesn't ask for phone (has it from call)
3. **Expected:** Agent confirms email if known, doesn't re-ask
4. **Expected:** Trust maintained

#### **T2: Friendly, Human Tone**
1. Listen to call recording
2. **Expected:** Calm, confident, conversational
3. **Expected:** Slight curiosity, not aggressive
4. **Expected:** Not robotic

#### **T3: Short Intro (First 10 Seconds)**
1. Make test call
2. **Expected:** Short, relevant opening
3. **Expected:** No pitch immediately
4. **Expected:** Example: "Hi, this is Sarah from Finish Maker — quick question..."

#### **T4: Discovery-First Approach**
1. Make test call
2. **Expected:** Agent asks discovery questions before pitching
3. **Expected:** 60-70% discovery, 30-40% pitch
4. **Expected:** Services mentioned only after pain expressed

#### **T5: CTA Rotation**
1. Make test call
2. Show interest multiple times
3. **Expected:** Agent uses different CTA phrasing each time
4. **Expected:** Never repeats exact same CTA twice

---

### **STEP 7: Check Backend/Server** (10 minutes)

#### **B1: Tool Calls Server Correctly**
1. Make test call and book
2. **Check server logs:** `book-appointment` called
3. **Check:** Name/email optional, phone always present
4. **Check:** Correct date/time/timezone format

#### **B2: Fallback Email Handling**
1. Make test call without email
2. **Check server logs:** Placeholder email used
3. **Check format:** `no-email-<phone>@finishmaker.placeholder`

#### **B3: Fallback Name Handling**
1. Make test call without name
2. **Check server logs:** Placeholder name used
3. **Check format:** `Contact <last4digits>`

#### **B4: Logging & Error Handling**
1. Review server logs after tests
2. **Check:** All scenarios logged correctly
3. **Check:** No crashes, graceful error handling

---

## 📊 Document Results

**After each test, note:**
- ✅ Pass / ❌ Fail
- What happened
- Any issues found
- Server log snippets (if relevant)

**Use the checklist in `TESTING_CHECKLIST_SIMPLE.md` to track progress.**

---

## 🎯 Success Criteria

**Before going live, all tests must:**
- ✅ Pass (or have documented workarounds)
- ✅ No critical failures
- ✅ Trust maintained
- ✅ Booking works even with missing info

---

## 🚨 If Tests Fail

**Document:**
1. Which test failed
2. What happened
3. Server logs (if relevant)
4. Expected vs actual behavior

**Then:**
- Fix issues
- Re-test
- Document fixes

---

## ✅ Ready to Start?

**Open `TESTING_CHECKLIST_SIMPLE.md` and start with F1 (Missing Email test).**

**Total testing time:** ~60 minutes

**You've got this!** 🚀


