# 🔧 Critical Fixes - Priority & Implementation Plan

## 📊 ChatGPT's Analysis Summary

**Grade:**
- Sales logic: 7.5/10 ✅
- Conversation trust: 5.5/10 ⚠️
- Booking UX: 3/10 ❌
- System integration: 4/10 ❌

**Key Issues:**
1. ✅ Discovery worked well
2. ❌ Identity reveal came too late (trust break)
3. ❌ Agent doesn't know what contact info it has
4. ❌ Tool failures causing confusion
5. ❌ Booking language asks for info it already has

---

## 🎯 Priority Fixes (In Order)

### **PRIORITY 1: Expose Contact Context to Agent** 🔴 CRITICAL

**Problem:** Agent doesn't know what contact info Retell.ai/GHL already has.

**Solution:** Inject contact context into system prompt or use Retell.ai's contact variables.

**Implementation:**
- Check if Retell.ai supports contact variables in system prompt
- If yes: Use `{{contact_name}}`, `{{contact_email}}`, `{{contact_phone}}`
- If no: We need to pass this via webhook and inject into context

**Status:** Need to check Retell.ai capabilities first

---

### **PRIORITY 2: Fix Booking Language** 🔴 CRITICAL

**Problem:** Agent asks for info it already has.

**Solution:** Update system prompt with booking rules.

**Implementation:** Add to system prompt:
- "If contact info exists, CONFIRM it, don't ask again"
- "Only ask for missing information"
- "Use caller's phone number from Retell.ai context"

**Status:** Can implement immediately

---

### **PRIORITY 3: Fix Identity Reveal Timing** 🟡 HIGH

**Problem:** When user asks "Who are you?", agent gives long pitch instead of short answer.

**Solution:** Add identity reveal safety rule.

**Implementation:** Add to system prompt:
- "If prospect asks 'Who are you?' → Short identity only. No pitch. No CTA."

**Status:** Can implement immediately

---

### **PRIORITY 4: Calendar Failure Fallback** 🟡 HIGH

**Problem:** Tool failures cause repeated availability checks.

**Solution:** Add fallback language for when availability check fails.

**Implementation:** Add to system prompt:
- "If availability check fails, say: 'I can pencil that in and you'll get a confirmation email. If it's unavailable, we'll send an alternative.'"

**Status:** Can implement immediately

---

### **PRIORITY 5: Fix Tool Parameter Passing** 🟡 MEDIUM

**Problem:** Tool calls show `date: undefined, time: undefined, timezone: undefined`

**Solution:** Check Retell.ai tool configuration.

**Implementation:** 
- Verify tool schema in Retell.ai dashboard
- Ensure parameters are defined correctly
- Test tool calls manually

**Status:** Requires Retell.ai dashboard check

---

## 🚀 Implementation Plan

### **Step 1: Create Updated System Prompt** (Do Now)

Create new system prompt with:
1. ✅ Booking language rules (Priority 2)
2. ✅ Identity reveal safety rule (Priority 3)
3. ✅ Calendar failure fallback (Priority 4)
4. ✅ Contact context awareness (Priority 1 - if possible)

### **Step 2: Check Retell.ai Contact Variables** (Do Next)

Research if Retell.ai supports:
- Contact variables in system prompt
- Contact context injection
- Webhook contact data

### **Step 3: Fix Tool Configuration** (Do Next)

Check Retell.ai dashboard:
- Tool parameter definitions
- Tool schema validation
- Test tool calls

### **Step 4: Test & Iterate** (After Fixes)

Test with real call:
- Verify contact context works
- Verify booking language improved
- Verify tool calls work

---

## 💡 Next Step Decision

**Option A: Implement Prompt Fixes First** (Recommended)
- Fix Priority 2, 3, 4 immediately (all prompt-based)
- Test improvements
- Then tackle Priority 1 (contact context) and Priority 5 (tool config)

**Option B: Research Retell.ai Capabilities First**
- Check if Retell.ai supports contact variables
- Then implement all fixes together

**Option C: Ask ChatGPT for Specific Implementation**
- Ask: "Create exact system prompt section for booking with contact awareness"
- Get specific code/prompt text
- Then implement

---

## 🎯 My Recommendation

**Do Option A + Option C:**

1. **Ask ChatGPT:** "Create exact system prompt sections for:
   - Booking language with contact awareness
   - Identity reveal safety rule
   - Calendar failure fallback
   - Contact context usage rules"

2. **Implement those sections** in new system prompt

3. **Test** with real call

4. **Then** check Retell.ai contact variables and tool config

**Why this order:**
- Prompt fixes are quick and testable
- Contact context might require Retell.ai feature research
- We can improve booking UX immediately while researching system-level fixes

---

## 📝 What to Ask ChatGPT Next

**Specific Request:**

"Create exact system prompt sections (ready to copy-paste) for:

1. **Booking Language Rule** - How to confirm existing contact info vs asking for it again
2. **Identity Reveal Safety Rule** - Short answer when user asks 'Who are you?'
3. **Calendar Failure Fallback** - What to say when availability check fails
4. **Contact Context Awareness** - How to use Retell.ai contact variables (if available)

Make it specific, actionable, and ready to add to our existing prompt."

---

**This approach:**
- ✅ Gets us working fixes immediately
- ✅ Leverages ChatGPT's prompt engineering expertise
- ✅ Allows us to test improvements quickly
- ✅ Doesn't block on system-level research

