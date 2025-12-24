# 🐛 Debugging Real Calls - What to Look For

## 🎯 Goal: Catch Issues Immediately

**When you make your first real call, watch for these:**

---

## 📋 During the Call: Watch Server Logs

### **What to Look For:**

#### **1. Request Format**

**Look for:**
```
📋 FULL REQUEST BODY: { ... }
```

**Check:**
- Is it `{ args: { ... } }` or `{ ... }` directly?
- Are parameters nested or flat?
- What does Retell.ai actually send?

**If parameters are missing:**
- Check if format is different than expected
- Update parameter extraction logic

---

#### **2. Parameter Extraction**

**Look for:**
```
🔍 EXTRACTED PARAMS: { date: "...", time: "...", timezone: "..." }
```

**Check:**
- Are parameters `undefined`?
- Are they in the wrong format?
- Are they nested differently?

**If parameters are undefined:**
- Check "FULL REQUEST BODY" to see actual format
- Update extraction logic to match

---

#### **3. Tool Invocations**

**Look for:**
```
📅 BOOK APPOINTMENT REQUEST
```

**Check:**
- How many times is tool called?
- When is it called (timing)?
- What parameters are sent?

**If tool not called:**
- Agent might not be using tools
- Check system prompt tool usage rules

---

#### **4. Errors**

**Look for:**
```
❌ ERROR: ...
```

**Check:**
- What error occurred?
- When did it occur?
- What caused it?

**If errors occur:**
- Note the exact error message
- Check what data caused it
- Fix the issue

---

## 📊 After the Call: Review Everything

### **Step 1: Check Server Logs**

**Look for:**
1. All tool invocations
2. All parameter values
3. All errors
4. Request formats

**Document:**
- What Retell.ai actually sent
- What we expected
- What was different

---

### **Step 2: Check Call Transcript**

**Look for:**
1. Agent behavior
2. Tool usage
3. Parameter values mentioned
4. Errors or issues

**Compare to:**
- Expected behavior
- System prompt rules
- Tool schemas

---

### **Step 3: Check GHL**

**Look for:**
1. Appointments created
2. Contacts created/updated
3. Custom fields updated

**Verify:**
- Data is correct
- Appointments are in calendar
- Contacts have correct info

---

## 🔍 Common Issues to Watch For

### **Issue 1: Parameters Undefined**

**Symptoms:**
- Server logs show `date: undefined`
- Tool calls fail with "Missing required parameters"

**Debug:**
1. Check "FULL REQUEST BODY" in logs
2. See what Retell.ai actually sent
3. Update parameter extraction if format is different

**Fix:**
- Add new format to extraction logic
- Test with new format

---

### **Issue 2: Agent Doesn't Use Tools**

**Symptoms:**
- No tool invocations in server logs
- Agent asks user for info instead

**Debug:**
1. Check call transcript
2. See if agent should have used tools
3. Check system prompt tool usage rules

**Fix:**
- Strengthen tool usage rules
- Add more explicit examples
- Make tool usage mandatory

---

### **Issue 3: Wrong Date Format**

**Symptoms:**
- Agent uses wrong date (2024 instead of 2025)
- Date format is wrong

**Debug:**
1. Check server logs for date values
2. Check call transcript for dates mentioned
3. Compare to expected format

**Fix:**
- Add date calculation instructions
- Add format examples
- Emphasize current date usage

---

### **Issue 4: Agent Asks for Info It Should Have**

**Symptoms:**
- Agent asks for phone number
- Agent asks for email it should have

**Debug:**
1. Check if contact context is available
2. Check system prompt contact awareness rules
3. Check Retell.ai contact variables

**Fix:**
- Research Retell.ai contact variables
- Update system prompt
- Add fallback behavior

---

## 📝 Debugging Checklist

**During Call:**
- [ ] Server logs visible
- [ ] Watching for tool invocations
- [ ] Watching for errors
- [ ] Capturing request data

**After Call:**
- [ ] Reviewed server logs
- [ ] Reviewed call transcript
- [ ] Checked GHL for appointments
- [ ] Documented issues
- [ ] Compared expected vs actual

**If Issues Found:**
- [ ] Identified root cause
- [ ] Created fix plan
- [ ] Implemented fix
- [ ] Tested fix
- [ ] Ready for next call

---

## 🛡️ Preparation

**Before first call:**
1. ✅ Extensive logging added
2. ✅ Server running
3. ✅ Logs visible
4. ✅ Ready to capture data

**During first call:**
1. ✅ Watch logs in real-time
2. ✅ Note any issues
3. ✅ Capture request data
4. ✅ Don't assume anything

**After first call:**
1. ✅ Review everything
2. ✅ Document issues
3. ✅ Fix problems
4. ✅ Test again

---

**Let's be prepared to catch and fix issues quickly!** 🐛

