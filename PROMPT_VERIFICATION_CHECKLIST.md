# ✅ Prompt Verification Checklist

## **Critical Rules Comparison: V12 vs V13**

### **Rule 1: Never Confirm Availability Before Checking** ✅

**V12:**
- "ALWAYS say EXACTLY: 'What time on [day] works for you? I'll check availability for that time.'"
- "EXACT - NO VARIATIONS"

**V13:**
- Allows 4 variations, all redirect to time preference FIRST
- All variations are safe (none imply availability)

**Status:** ✅ SAFE - All variations are functionally equivalent

---

### **Rule 2: Value Proposition** ✅

**V12:**
- "EXACT TEMPLATE - NO VARIATIONS"
- Same templates

**V13:**
- "USE STRUCTURE, VARY PHRASING"
- Same templates, but says "vary phrasing slightly"

**Status:** ⚠️ RISK - Varying value prop could break spacing or format

**Recommendation:** Keep value prop EXACT (it's working)

---

### **Rule 3: Complete Sentences** ✅

**V12:** ✅
**V13:** ✅

**Status:** ✅ SAFE - Same rule

---

### **Rule 4: Tool Execution** ✅

**V12:** ✅
**V13:** ✅

**Status:** ✅ SAFE - Same rule

---

### **Rule 5: Booking Flow** ⚠️

**V12:**
- Exact phrases for each step

**V13:**
- Variations for each step

**Status:** ⚠️ RISK - Variations could confuse flow

**Recommendation:** Keep booking flow exact (it's working)

---

### **Rule 6: Interest Check** ✅

**V12:** ✅
**V13:** ✅

**Status:** ✅ SAFE - Same rule

---

### **Rule 7: Personalization** ✅

**V12:** ✅
**V13:** ✅

**Status:** ✅ SAFE - Same rule

---

## **POTENTIAL ISSUES IDENTIFIED:**

### **Issue 1: Value Prop Variation** 🔴

**Problem:**
- V13 says "vary phrasing slightly" for value prop
- This could break spacing or format
- Value prop is CRITICAL - must be exact

**Fix:** Keep value prop EXACT (no variations)

---

### **Issue 2: Booking Flow Variations** ⚠️

**Problem:**
- V13 has variations for booking flow steps
- Could confuse the LLM about which step to take
- Booking flow is CRITICAL - must be clear

**Fix:** Keep booking flow exact (or very limited safe variations)

---

### **Issue 3: Opening Variations** ✅

**Status:** ✅ SAFE - Opening variations are fine (not critical)

---

## **RECOMMENDATION:**

**Create V13.1 - Conservative Version:**
- Keep ALL critical rules EXACT (like V12)
- Add variations ONLY in safe places:
  - Opening (not critical)
  - Acknowledgments (not critical)
  - Non-critical confirmations
- Keep value prop EXACT
- Keep booking flow EXACT (or very limited safe variations)
- Keep availability check EXACT

**This way:**
- We get natural variation where it's safe
- We keep critical rules that are working
- We minimize risk of breaking anything
