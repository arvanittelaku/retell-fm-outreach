# 🧪 How to Test - Step by Step Guide

## 🎯 Quick Overview

**Testing means:** Making real calls through Retell.ai and verifying the agent behaves correctly.

---

## 📋 Pre-Testing Setup

### **1. Verify Server is Running**

**Open terminal and check:**

```bash
# Navigate to server directory
cd server

# Start server (if not running)
npm start
```

**You should see:**
```
✅ GHL clients initialized successfully
✅ Server running on http://localhost:3000
```

**Keep this terminal open** - you'll see server logs here.

---

### **2. Verify ngrok is Running** (if needed)

**If Retell.ai needs a public URL:**

```bash
# In a new terminal window
ngrok http 3000
```

**Copy the HTTPS URL** (e.g., `https://abc123.ngrok.io`)

**Verify this URL is set in Retell.ai → Tools → URLs**

---

### **3. Open Testing Checklist**

**Open:** `TESTING_CHECKLIST_SIMPLE.md`

**This is your guide - check off items as you test.**

---

## 🚀 How to Make Test Calls

### **Method 1: Retell.ai Test Call Feature**

1. **Go to Retell.ai Dashboard**
2. **Find your Voice Agent**
3. **Look for "Test Call" or "Make Test Call" button**
4. **Click it**
5. **Enter your phone number** (the number you want to receive the call)
6. **Click "Start Test Call"**
7. **Answer the call** when it rings

---

### **Method 2: Call Your Retell.ai Phone Number**

1. **Go to Retell.ai Dashboard**
2. **Find your Voice Agent's phone number**
3. **Call that number from your phone**
4. **The agent will answer**

---

## 📝 Your First Test (Start Here)

### **Test F1: Missing Email** (5 minutes)

**This tests if the agent handles missing email gracefully.**

**Steps:**

1. **Make a test call** (use Method 1 or 2 above)

2. **Answer the call** when it rings

3. **Go through the conversation:**
   - Agent: "Hi, this is Sarah from Finish Maker..."
   - You: "Yes, I'm a marketing agency"
   - Agent: [Asks discovery questions]
   - You: "We're struggling with capacity"
   - Agent: [Mentions services, asks to book]
   - You: "Yes, I'd like to schedule"

4. **When agent asks for email:**
   - **Say:** "I don't have an email" or "Can you just call me?"
   - **Expected:** Agent asks "Where should I send the invite?" or uses fallback

5. **Provide an email** (or let it use fallback)

6. **Complete the booking**

7. **Check results:**
   - ✅ **Server logs:** Look for booking success
   - ✅ **GHL dashboard:** Check if appointment was created
   - ✅ **Agent behavior:** Did it handle missing email gracefully?

**Check off F1 in `TESTING_CHECKLIST_SIMPLE.md` when done.**

---

## 👀 What to Watch For

### **During the Call:**

**Good signs:**
- ✅ Agent confirms email instead of asking for everything
- ✅ Agent gives short answer when asked "Who are you?"
- ✅ Agent doesn't ask for phone number (has it from call)
- ✅ Agent uses fallback script if tools fail
- ✅ Agent sounds calm and human

**Bad signs:**
- ❌ Agent asks for phone number
- ❌ Agent asks for all info again
- ❌ Agent gives long pitch when asked "Who are you?"
- ❌ Agent loops or re-asks same questions
- ❌ Agent sounds robotic

---

## 📊 How to Check Server Logs

### **While Call is Happening:**

**Look at your server terminal** (where you ran `npm start`)

**You should see:**
```
[request-id] POST /api/tools/check-calendar-availability
[request-id] POST /api/tools/book-appointment
```

**Good signs:**
- ✅ Tool calls show correct parameters (date, time, timezone)
- ✅ No "Missing required parameters" errors
- ✅ Booking succeeds even with missing name/email

**Bad signs:**
- ❌ "Missing required parameters" errors
- ❌ Tool calls show `undefined` values
- ❌ Booking fails

---

## 🎯 Testing Checklist Order

**Test in this order (from `TESTING_CHECKLIST_SIMPLE.md`):**

1. **F1-F5** (Failure scenarios) - 15 min
   - Start with F1: Missing Email
   - Then F2: Missing Name
   - Then F3: Calendar Check Fails
   - etc.

2. **HP1-HP4** (Happy paths) - 15 min
   - Test normal booking flow
   - Test with all info provided

3. **E1-E3** (Edge cases) - 10 min
   - Test identity reveal
   - Test invalid email
   - etc.

4. **T1-T5** (Trust & UX) - 10 min
   - Verify no re-asking
   - Verify friendly tone
   - etc.

5. **B1-B4** (Backend checks) - 10 min
   - Check server logs
   - Verify fallback handling
   - etc.

---

## 📝 Document Results

**After each test, note:**

**In `TESTING_CHECKLIST_SIMPLE.md`:**
- ✅ Check off completed items
- Note any issues found
- Note what worked well

**Example:**
```
F1: Missing Email
✅ Pass
- Agent asked "Where should I send the invite?"
- Booking succeeded
- Server logs show placeholder email used
```

---

## 🚨 If Something Goes Wrong

### **Agent asks for phone number:**
- **Issue:** System prompt not updated correctly
- **Fix:** Re-check Retell.ai system prompt

### **Tool calls fail with "Missing parameters":**
- **Issue:** Tool schema not updated correctly
- **Fix:** Re-check Retell.ai tool schema

### **Booking fails:**
- **Issue:** Server code or GHL connection
- **Fix:** Check server logs for error details

### **Agent sounds robotic:**
- **Issue:** System prompt might be too long
- **Fix:** Check if prompt was copied correctly

---

## ✅ Quick Start Checklist

**Before first test:**
- [ ] Server running (`npm start` in server directory)
- [ ] ngrok running (if needed)
- [ ] Testing checklist open (`TESTING_CHECKLIST_SIMPLE.md`)
- [ ] Retell.ai dashboard open
- [ ] GHL dashboard open (to verify bookings)

**During test:**
- [ ] Make test call
- [ ] Go through conversation
- [ ] Watch server logs
- [ ] Check GHL dashboard
- [ ] Document results

**After test:**
- [ ] Check off items in checklist
- [ ] Note any issues
- [ ] Move to next test

---

## 🎯 Your First Test Right Now

**Do this now:**

1. **Open terminal:**
   ```bash
   cd server
   npm start
   ```

2. **Open Retell.ai dashboard** → Make test call

3. **Answer the call** and go through conversation

4. **When agent asks for email:** Say "I don't have an email"

5. **Watch what happens:**
   - Does agent handle it gracefully?
   - Does booking succeed?
   - Check server logs

6. **Check off F1** in `TESTING_CHECKLIST_SIMPLE.md`

---

## 💡 Pro Tips

1. **Test one scenario at a time** - Don't rush
2. **Document everything** - Notes help later
3. **Watch server logs** - They show what's happening
4. **Check GHL dashboard** - Verify bookings are created
5. **Listen to recordings** - Check tone and behavior

---

## 🚀 Ready?

**Start with F1: Missing Email test right now!**

**Open `TESTING_CHECKLIST_SIMPLE.md` and begin testing.**

**You've got this!** 🎯


