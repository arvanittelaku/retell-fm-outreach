# 🤖 ChatGPT Review Request - Voice Agent System Prompt

## 📋 **Context:**

I'm building a voice AI sales agent using Retell.ai that makes cold calls to book discovery appointments. The agent is functional (can book appointments) but has critical professionalism issues that are preventing it from convincing potential clients.

---

## 🎯 **What I Need Help With:**

I need you to review my system prompt and help me make it bulletproof. The agent keeps making the same mistakes despite explicit rules, and I need it to sound professional and convincing.

---

## ❌ **Critical Issues from Latest Call:**

### **1. Value Prop Spacing Still Broken**
```
Agent said: "that's tough.200+ agencies we work with were in the same spot."
```
**Problem:** Missing space after period (".200+" instead of ". 200+")
**Impact:** Looks unprofessional, breaks trust

### **2. Incomplete Sentence at End**
```
Agent said: "You're all set — booked for Monday at 5:00 PM London time, and "
```
**Problem:** Sentence cut off mid-way
**Impact:** Sounds broken at the most critical moment (after booking)

### **3. False Availability Confirmation**
```
User: "Do you guys work tomorrow?"
User: "is Saturday."
Agent: "Yes, we do have availability on Saturday. What time tomorrow works best for you..."
[THEN checks availability]
Result: Not available
Agent: "I'm not able to confirm availability for 5:00 PM tomorrow."
```
**Problem:** Agent confirmed availability BEFORE checking, creating false hope then backtracking
**Impact:** Unprofessional, loses trust

### **4. Context Understanding**
**Problem:** Agent didn't understand that "tomorrow" = Saturday when user explicitly said both

---

## 📝 **Current System Prompt:**

[PASTE THE ENTIRE PROMPT FROM PROFESSIONAL_PROMPT_V10_FOR_RETELL.txt HERE]

---

## 🎯 **What I Want You To Do:**

1. **Review the prompt structure** - Is it clear? Is it too long? Too short? Is the organization logical?

2. **Analyze why rules aren't being followed** - I have explicit rules with "FORBIDDEN" phrases, but the agent still makes these mistakes. Why? How can I make the rules stronger?

3. **Suggest improvements** - What can I add/remove/change to make the agent:
   - Always use proper spacing in value prop
   - Always speak complete sentences
   - Never confirm availability before checking
   - Understand context better

4. **Voice AI best practices** - Are there voice AI-specific techniques I should use? (e.g., shorter prompts, different structure, specific formatting)

5. **LLM limitations** - Are some of these issues inherent to LLMs? Should I accept certain limitations or is there a way to enforce them?

6. **Specific fixes** - Can you provide specific, actionable fixes for each of the 4 critical issues?

---

## 💡 **Questions I Have:**

1. **Is the prompt too long?** - Current prompt is ~600 lines. Should I shorten it? Will a shorter prompt be more effective?

2. **Are the rules too complex?** - I have many rules with "FORBIDDEN" phrases. Is this the right approach, or should I simplify?

3. **Should I use examples differently?** - I provide correct vs wrong examples. Is this effective, or should I use a different approach?

4. **How do I enforce formatting?** - The spacing issue keeps happening. Is there a way to make LLMs follow formatting rules more strictly?

5. **Is the structure optimal?** - I have rules, then flow, then edge cases. Is this the best organization for a voice AI prompt?

6. **Should I use different language?** - I use "CRITICAL", "MANDATORY", "FORBIDDEN". Is this strong enough, or should I use different enforcement language?

---

## 🎯 **My Goal:**

Create a prompt that makes the agent:
- ✅ Sound professional and convincing (not broken)
- ✅ Always use proper formatting (spacing, complete sentences)
- ✅ Never create false hope (check availability before confirming)
- ✅ Understand context (day references, user intent)
- ✅ Book appointments successfully

**Professionalism is EVERYTHING. If the agent sounds broken, clients won't book.**

---

## 📊 **What's Working:**

- ✅ Booking functionality works (appointments are booked successfully)
- ✅ Email confirmation works
- ✅ Availability checking works (when done correctly)
- ✅ Overall flow is logical

**The issue is professionalism and consistency, not functionality.**

---

Please provide:
1. Detailed analysis of the prompt
2. Specific fixes for each critical issue
3. Recommendations for improvement
4. Any voice AI best practices I should know
5. Whether I should accept certain limitations or if there's a way to enforce them

Thank you!



