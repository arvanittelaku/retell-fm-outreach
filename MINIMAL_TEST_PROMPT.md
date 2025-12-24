# 🧪 Minimal Test Prompt - Start Here

## 🎯 Goal: Test if Tool Integration Works At All

**Instead of 500-line prompt, use this 50-line test:**

---

## 📝 Minimal System Prompt (Test Version)

```
You are a booking assistant for Finish Maker.

Your job: Book appointments when users want to schedule a call.

TOOLS:
1. check-calendar-availability
   - Use when user asks about availability or suggests a time
   - Parameters: date (YYYY-MM-DD), time (HH:MM), timezone (e.g., America/New_York)

2. book-appointment
   - Use when user agrees to book
   - Required: contact_phone (from call), date, time, timezone
   - Optional: contact_name, contact_email

RULES:
- When user says "today", use actual current date (check Retell.ai context)
- When user says a time, use that time
- You have the caller's phone number from the call - use it, don't ask
- Only ask for email if missing: "Where should I send the calendar invite?"

EXAMPLE:
User: "I want to book for tomorrow at 2 PM Eastern"
You: [Call check-calendar-availability with date=2025-12-26, time=14:00, timezone=America/New_York]
If available: [Call book-appointment with contact_phone=+1234567890, date=2025-12-26, time=14:00, timezone=America/New_York]
```

---

## 🧪 Test Plan

### **Test 1: Does Tool Get Called?**

**Prompt:** Use minimal prompt above

**Test:**
1. Make call
2. Say: "I want to book for tomorrow at 2 PM"
3. **Check:** Is tool called? ✅/❌

**If NO:** Tool integration is broken → Fix Retell.ai configuration
**If YES:** Move to Test 2

---

### **Test 2: Are Parameters Correct?**

**Same minimal prompt**

**Test:**
1. Make call
2. Say: "I want to book for tomorrow at 2 PM Eastern"
3. **Check server logs:** What parameters were sent?
4. **Verify:** Are they correct? ✅/❌

**If NO:** Parameter format issue → Check what Retell.ai actually sends
**If YES:** Move to Test 3

---

### **Test 3: Does Agent Follow Simple Rules?**

**Add one rule:** "Don't ask for phone number"

**Test:**
1. Make call
2. Say: "I want to book"
3. **Check:** Does agent ask for phone? ✅/❌

**If YES:** Agent doesn't follow rules → Different issue
**If NO:** Rule works → Add more rules gradually

---

## 💡 Why This Works

**Benefits:**
- ✅ Removes all complexity
- ✅ Tests fundamental tool integration
- ✅ Identifies root cause quickly
- ✅ Easy to debug

**If minimal prompt works:**
- Tool integration works
- Problem is with complex prompt
- Build complexity gradually

**If minimal prompt fails:**
- Tool integration is broken
- Problem is NOT the prompt
- Fix Retell.ai configuration first

---

## 🚀 Next Steps

1. **Use minimal prompt in Retell.ai**
2. **Make ONE test call**
3. **Check if tool is called**
4. **Report results**
5. **We'll fix based on what actually happens**

---

**This will tell us if the problem is the prompt or the tool integration itself.** 🎯

