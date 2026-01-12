# 🚀 Deployment Checklist - V13 Prompt

## **Pre-Deployment Verification**

### ✅ **Critical Rules Check**
- [ ] Timezone memory rule is in prompt
- [ ] Natural variations are included
- [ ] Value prop templates are exact (no variations)
- [ ] False hope prevention rules are present
- [ ] Tool execution rules are present
- [ ] Booking flow is correct
- [ ] Email confirmation is mandatory

### ✅ **File Verification**
- [ ] `MORE_HUMAN_PROMPT_V13_FOR_RETELL.txt` is the latest version
- [ ] File is complete (327 lines)
- [ ] No syntax errors
- [ ] All critical rules are present

### ✅ **Backup**
- [ ] Backup current production prompt (if exists)
- [ ] Save V13 as backup
- [ ] Document what's changing from previous version

---

## **Deployment Steps**

### **Step 1: Copy Prompt to Retell**
1. Open Retell.ai dashboard
2. Navigate to your agent settings
3. Go to "System Prompt" section
4. Copy entire contents of `MORE_HUMAN_PROMPT_V13_FOR_RETELL.txt`
5. Paste into Retell system prompt field
6. **DO NOT SAVE YET** (verify first)

### **Step 2: Verify in Retell**
- [ ] Prompt pasted correctly
- [ ] No formatting issues
- [ ] All sections visible
- [ ] Character count is reasonable

### **Step 3: Save & Deploy**
- [ ] Save prompt in Retell
- [ ] Verify save was successful
- [ ] Note deployment timestamp
- [ ] Document version: "V13 - More Human Prompt"

---

## **Post-Deployment Testing**

### **Immediate Test (1-2 calls)**
- [ ] Test call 1: Full flow (opening → booking)
- [ ] Test call 2: Edge case (unavailable time → alternative)
- [ ] Verify timezone handling
- [ ] Verify natural variations are working
- [ ] Verify booking works

### **What to Check:**
- [ ] Agent uses natural variations (not same phrase every time)
- [ ] Timezone asked once (not twice)
- [ ] No false hope (doesn't confirm before checking)
- [ ] Booking flow works correctly
- [ ] Confirmation message is natural

---

## **Rollout Strategy**

### **Phase 1: Soft Launch (First 10-20 calls)**
- [ ] Start with small batch
- [ ] Monitor closely
- [ ] Review all call transcripts
- [ ] Check for any issues

### **Phase 2: Full Launch (After Phase 1 success)**
- [ ] If Phase 1 successful → Full rollout
- [ ] Continue monitoring
- [ ] Track metrics

---

## **Rollback Plan**

### **If Issues Found:**
1. **Immediate:** Revert to previous working prompt (V12)
2. **Document:** What went wrong
3. **Fix:** Address issues in prompt
4. **Retest:** Before redeploying

### **Rollback Steps:**
- [ ] Open Retell dashboard
- [ ] Navigate to system prompt
- [ ] Revert to previous version
- [ ] Save immediately
- [ ] Document issue for fixing

---

## **Success Criteria**

### **Deployment is successful if:**
- [ ] Prompt saves without errors
- [ ] Test calls work correctly
- [ ] No critical issues in first 10 calls
- [ ] Booking rate is maintained or improved
- [ ] Natural variations are working

---

## **Notes**

**Version:** V13 - More Human Prompt
**Date:** [Fill in deployment date]
**Deployed by:** [Your name]
**Previous version:** V12 (if applicable)

**Key Changes from Previous:**
- Added natural variations throughout
- Added timezone memory rule
- Kept all critical rules exact
- More human-sounding while maintaining functionality

---

## ✅ **Ready to Deploy?**

**Before deploying, verify:**
- [ ] All checklist items above are checked
- [ ] You have backup of current prompt
- [ ] You understand rollback procedure
- [ ] You're ready to monitor first calls

**If all checked → Deploy!**
