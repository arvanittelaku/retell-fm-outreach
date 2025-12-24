# 🚀 Implementation Steps - Next Actions

## ✅ What We Have Now

1. ✅ **Fixed System Prompt** (`AGENT_SYSTEM_PROMPT_FIXED.md`)
   - All 4 ChatGPT sections integrated
   - Booking language rules
   - Identity reveal safety rule
   - Calendar failure fallback
   - Contact context awareness

---

## 📋 Next Steps (In Order)

### **Step 1: Update Retell.ai System Prompt** ⚡ DO THIS FIRST

1. **Go to Retell.ai Dashboard**
2. **Open your Voice Agent settings**
3. **Find "System Prompt" section**
4. **Copy entire content from `AGENT_SYSTEM_PROMPT_FIXED.md`**
5. **Paste into Retell.ai System Prompt field**
6. **Save**

**Time:** 2 minutes

---

### **Step 2: Check Retell.ai Contact Variables** 🔍 IMPORTANT

**Retell.ai might support contact variables like `{{contact_email}}` in the system prompt.**

**Check:**
1. **Retell.ai Dashboard → Your Agent → Settings**
2. **Look for:**
   - "Contact Variables"
   - "Dynamic Variables"
   - "Context Variables"
   - Or check Retell.ai documentation

**If Retell.ai supports contact variables:**
- Use `{{contact_email}}`, `{{contact_phone}}`, `{{contact_name}}` in system prompt
- Update the booking language sections to use these variables

**If Retell.ai does NOT support contact variables:**
- The prompt still works (agent will assume it has contact info)
- We'll need to pass contact info via webhook or another method later

**Time:** 5-10 minutes (research)

---

### **Step 3: Check Retell.ai Tool Configuration** 🔧 CRITICAL

**The tool parameter passing issue needs to be fixed.**

**In Retell.ai Dashboard → Tools:**

1. **Check `check-calendar-availability` tool:**
   - **Parameters section** - Verify these are defined:
     - `date` (type: string, required: yes)
     - `time` (type: string, required: yes)
     - `timezone` (type: string, required: yes)
   - **Parameter descriptions:**
     - `date`: "Date in YYYY-MM-DD format"
     - `time`: "Time in HH:MM format (24-hour)"
     - `timezone`: "Timezone (e.g., America/New_York, Europe/London)"

2. **Check `book-appointment` tool:**
   - **Parameters section** - Verify these are defined:
     - `contact_name` (type: string, required: yes)
     - `contact_email` (type: string, required: yes)
     - `contact_phone` (type: string, required: yes)
     - `date` (type: string, required: yes)
     - `time` (type: string, required: yes)
     - `timezone` (type: string, required: yes)
     - `company_name` (type: string, required: no)

3. **Verify tool URLs:**
   - `check-calendar-availability`: `https://your-ngrok-url.ngrok.io/api/tools/check-calendar-availability`
   - `book-appointment`: `https://your-ngrok-url.ngrok.io/api/tools/book-appointment`

4. **Verify API Key header:**
   - Header name: `X-API-Key`
   - Value: Your `RETELL_API_KEY` from `.env`

**Time:** 10-15 minutes

---

### **Step 4: Test with Real Call** 🧪 TEST

**After updating system prompt and checking tool config:**

1. **Make a test call through Retell.ai**
2. **Test these scenarios:**
   - ✅ Agent gives short answer when asked "Who are you?"
   - ✅ Agent confirms email instead of asking for all info
   - ✅ Agent uses fallback script when tool fails
   - ✅ Agent doesn't ask for phone number
   - ✅ Tool calls work with correct parameters

3. **Check server logs:**
   - Tool calls should show `date`, `time`, `timezone` (not undefined)
   - No "Missing required parameters" errors

**Time:** 15-20 minutes

---

### **Step 5: Verify Improvements** ✅ VERIFY

**Compare new call transcript to old one:**

**Old Issues (Should be fixed):**
- ❌ Agent asked for phone/email/name again → ✅ Should confirm instead
- ❌ Agent gave long pitch when asked "Who are you?" → ✅ Should give short answer
- ❌ Tool failures caused loops → ✅ Should use fallback script
- ❌ Tool parameters undefined → ✅ Should have correct parameters

**New Expected Behavior:**
- ✅ "I have your email as X — should I send the invite there?"
- ✅ "Of course — I'm Sarah from Finish Maker. We support marketing agencies with white-label development. I'll keep this brief."
- ✅ "No problem — I'll pencil that in and send a confirmation. If that time doesn't work, we'll email an alternative."

---

## 🎯 Priority Order

1. **Step 1** - Update system prompt (2 min) ⚡ DO NOW
2. **Step 3** - Check tool configuration (10-15 min) ⚡ DO NOW
3. **Step 2** - Check contact variables (5-10 min) 🔍 DO NEXT
4. **Step 4** - Test call (15-20 min) 🧪 DO AFTER FIXES
5. **Step 5** - Verify improvements ✅ DO AFTER TEST

---

## ⚠️ Important Notes

### **Contact Variables**

**If Retell.ai supports contact variables:**
- Update system prompt to use `{{contact_email}}`, `{{contact_phone}}`, etc.
- This will make booking even smoother

**If Retell.ai does NOT support contact variables:**
- The prompt still works (agent assumes it has contact info)
- We can pass contact info via webhook later if needed

### **Tool Parameters**

**If tool parameters are still undefined after checking config:**
- This might be a Retell.ai bug or limitation
- The fallback script will handle failures gracefully
- We can work around it by having agent collect info if tools fail

---

## 📊 Success Criteria

**After implementation, you should see:**

1. ✅ Agent confirms email instead of asking for all info
2. ✅ Agent gives short answer when asked "Who are you?"
3. ✅ Tool failures use fallback script (no loops)
4. ✅ Tool parameters are passed correctly (check server logs)
5. ✅ Booking flow is smoother and more trustworthy

---

## 🚀 Ready to Implement?

**Start with Step 1 and Step 3 (they're the most critical).**

**Then test and iterate based on results.**

