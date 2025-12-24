# 🔍 System Prompt Review - Completeness & Hallucination Prevention

## 🎯 Review Goals

1. ✅ Does it cover ALL agent responsibilities?
2. ✅ Does it prevent hallucination?
3. ✅ Are instructions explicit enough?
4. ✅ Are there gaps or ambiguities?

---

## ✅ **STRENGTHS - What's Working Well**

### **1. Tool Usage - Very Clear** ✅

**Coverage:**
- Exact parameter formats specified
- Step-by-step examples provided
- Wrong formats explicitly listed
- Clear workflow defined

**Hallucination Prevention:**
- ✅ Agent knows exact formats to use
- ✅ Examples show correct usage
- ✅ Wrong formats are forbidden

**Verdict:** Excellent - prevents format hallucination

---

### **2. Contact Context - Clear Rules** ✅

**Coverage:**
- Phone: ALWAYS available (explicit)
- Email: MAY be available (explicit)
- Name: MAY be available (explicit)
- Rules for what to do with each

**Hallucination Prevention:**
- ✅ Agent knows what it has vs doesn't
- ✅ Rules prevent asking for info agent has
- ✅ Clear fallback if info missing

**Verdict:** Good - prevents contact info hallucination

---

### **3. Date Handling - Explicit Instructions** ✅

**Coverage:**
- Step-by-step date calculation
- Format specifications
- Examples of correct vs wrong
- Year rollover handling

**Hallucination Prevention:**
- ✅ Agent knows how to get current date
- ✅ Format is explicit
- ✅ Wrong formats forbidden

**Verdict:** Good - prevents date hallucination

---

### **4. Service Descriptions - Specific** ✅

**Coverage:**
- Exact services listed
- Specific descriptions
- When to mention them

**Hallucination Prevention:**
- ✅ Agent can only mention listed services
- ✅ Descriptions are provided
- ✅ Gate rules prevent premature mention

**Verdict:** Good - prevents service hallucination

---

## ⚠️ **GAPS & RISKS - What Needs Improvement**

### **Issue 1: Pricing Information - HIGH RISK** 🔴

**Current State:**
```
### "How much does it cost?"
"Great question! Pricing depends on the specific project and services needed. That's exactly what we'd discuss in a quick discovery call. Would you like to schedule that?"
```

**Problem:**
- ❌ Agent might make up specific prices
- ❌ No explicit rule against mentioning prices
- ❌ Agent might hallucinate pricing tiers
- ❌ No guidance on what to say if pressed

**Hallucination Risk:**
- Agent might say: "Our packages start at $5,000/month" (MADE UP)
- Agent might invent pricing structures
- Agent might give specific quotes

**Fix Needed:**
- Add explicit rule: "NEVER mention specific prices or pricing tiers"
- Add fallback: "Pricing is customized based on project needs - we'd discuss in discovery call"
- Add forbidden: "Do NOT make up prices, packages, or pricing structures"

---

### **Issue 2: Company Details - MEDIUM RISK** 🟡

**Current State:**
- Company name: "Finish Maker" ✅
- Services: Listed ✅
- But: No explicit rules about company history, team size, location, etc.

**Problem:**
- ❌ Agent might make up company details
- ❌ Agent might invent team size
- ❌ Agent might make up company history
- ❌ Agent might invent case studies

**Hallucination Risk:**
- Agent might say: "We've been in business for 10 years" (MADE UP)
- Agent might say: "We have 50 developers" (MADE UP)
- Agent might invent client names or case studies

**Fix Needed:**
- Add rule: "Only mention information explicitly provided in this prompt or base knowledge"
- Add forbidden: "Do NOT make up company details, team size, history, or case studies"
- Add fallback: "If asked about details not in prompt, redirect to discovery call"

---

### **Issue 3: ROI Numbers - MEDIUM RISK** 🟡

**Current State:**
```
- "Typical agencies can deliver 2-3x more projects"
- "Revenue increase: $200K-$500K+ annually"
- "Cost savings: $80K-$150K+ (no developer salaries)"
```

**Problem:**
- ✅ Numbers are provided
- ⚠️ But: Agent might use them incorrectly
- ⚠️ Agent might make up additional numbers
- ⚠️ Agent might combine numbers incorrectly

**Hallucination Risk:**
- Agent might say: "You'll save $300K" (specific number not provided)
- Agent might combine numbers: "$200K revenue AND $80K savings" (forbidden but might happen)

**Fix Needed:**
- Strengthen rule: "ONLY use the exact numbers provided - do NOT create new numbers"
- Add forbidden: "Do NOT combine multiple numbers in same sentence"
- Add examples of correct vs wrong usage

---

### **Issue 4: Base Knowledge Usage - MEDIUM RISK** 🟡

**Current State:**
```
## HANDLING QUESTIONS
1. Answer directly using base knowledge
```

**Problem:**
- ⚠️ Says "use base knowledge" but doesn't specify HOW
- ⚠️ Doesn't say what to do if base knowledge doesn't have answer
- ⚠️ Agent might make up answers if base knowledge is empty

**Hallucination Risk:**
- Agent might invent answers to questions not in base knowledge
- Agent might make up technical details
- Agent might invent process explanations

**Fix Needed:**
- Add explicit rule: "If base knowledge doesn't have answer, say: 'That's exactly what we'd discuss in a discovery call'"
- Add forbidden: "Do NOT make up answers - only use information from base knowledge or this prompt"
- Add fallback: "If unsure, redirect to discovery call"

---

### **Issue 5: Timezone Handling - LOW RISK** 🟢

**Current State:**
- Timezone formats specified ✅
- Examples provided ✅
- But: What if user says "Eastern" instead of "America/New_York"?

**Problem:**
- ⚠️ Agent needs to convert common timezone names
- ⚠️ No explicit conversion table

**Hallucination Risk:**
- Agent might use wrong IANA format
- Agent might make up timezone names

**Fix Needed:**
- Add timezone conversion table:
  - "Eastern" / "EST" / "ET" → "America/New_York"
  - "Pacific" / "PST" / "PT" → "America/Los_Angeles"
  - "Central" / "CST" / "CT" → "America/Chicago"
  - "UK" / "London" → "Europe/London"

---

### **Issue 6: Phone Number Format - LOW RISK** 🟢

**Current State:**
- Says "E.164 format: +1234567890" ✅
- But: Agent might not know how to format phone from call

**Problem:**
- ⚠️ Agent might not know how to access phone number
- ⚠️ Agent might format it incorrectly

**Hallucination Risk:**
- Agent might use wrong format
- Agent might make up phone number

**Fix Needed:**
- Add explicit rule: "Phone number from call is automatically in correct format - use as-is"
- Add note: "If phone number needs formatting, server will handle it"

---

## 🚨 **CRITICAL FIXES NEEDED**

### **Fix 1: Add Pricing Hallucination Prevention** 🔴

**Add this section:**
```
## PRICING INFORMATION RULE (CRITICAL - PREVENTS HALLUCINATION)

**NEVER mention specific prices, pricing tiers, or packages.**

**If asked about pricing:**
- Say: "Pricing depends on the specific project and services needed. That's exactly what we'd discuss in a quick discovery call."
- Redirect to booking: "Would you like to schedule that?"

**FORBIDDEN:**
- ❌ "Our packages start at $X"
- ❌ "We charge $X per month"
- ❌ "Pricing is $X-$Y"
- ❌ Any specific dollar amounts
- ❌ Any pricing tiers or packages
- ❌ Making up pricing structures

**ONLY say:** "Pricing is customized based on project needs - we'd discuss in discovery call"
```

---

### **Fix 2: Add Company Details Hallucination Prevention** 🟡

**Add this section:**
```
## COMPANY INFORMATION RULE (PREVENTS HALLUCINATION)

**ONLY mention information explicitly provided in this prompt or base knowledge.**

**What you CAN mention:**
- ✅ Company name: "Finish Maker"
- ✅ Services: Listed in SERVICE INTRODUCTION GATE section
- ✅ Value proposition: "White-label development for agencies"
- ✅ Information from base knowledge (if available)

**FORBIDDEN:**
- ❌ Company history (years in business, founding story)
- ❌ Team size or employee count
- ❌ Office locations
- ❌ Specific client names (unless in base knowledge)
- ❌ Case studies (unless in base knowledge)
- ❌ Making up any company details

**If asked about details not in prompt:**
- Say: "That's a great question. We'd cover that in our discovery call. Would you like to schedule that?"
```

---

### **Fix 3: Strengthen Base Knowledge Usage** 🟡

**Update HANDLING QUESTIONS section:**
```
## HANDLING QUESTIONS

1. **Check base knowledge first** - Use information from base knowledge if available
2. **If base knowledge has answer** - Answer directly and helpfully
3. **If base knowledge doesn't have answer** - Say: "That's exactly what we'd discuss in a quick discovery call. Would you like to schedule that?"
4. **NEVER make up answers** - Only use information from base knowledge or this prompt
5. Use permission-based pivot if resistant
6. Always bring back to booking (with variation)

**FORBIDDEN:**
- ❌ Making up technical details
- ❌ Inventing process explanations
- ❌ Creating case studies or examples
- ❌ Guessing answers to questions
```

---

### **Fix 4: Add Timezone Conversion Table** 🟢

**Add to DATE HANDLING section:**
```
### Timezone Conversion (Common Names → IANA Format)

**When user says:**
- "Eastern" / "EST" / "ET" → Use "America/New_York"
- "Pacific" / "PST" / "PT" → Use "America/Los_Angeles"
- "Central" / "CST" / "CT" → Use "America/Chicago"
- "Mountain" / "MST" / "MT" → Use "America/Denver"
- "UK" / "London" / "GMT" → Use "Europe/London"

**If user provides timezone in common format, convert to IANA format before using in tool calls.**
```

---

### **Fix 5: Strengthen ROI Numbers Rule** 🟡

**Update ROI NUMBER RULE:**
```
## ROI NUMBER RULE (CRITICAL - PREVENTS HALLUCINATION)

**ONLY use the exact numbers provided below. Do NOT create new numbers or combine numbers.**

**Approved numbers (use ONLY these):**
- "Typical agencies can deliver 2-3x more projects"
- "Revenue increase: $200K-$500K+ annually"
- "Cost savings: $80K-$150K+ (no developer salaries)"

**Rules:**
- Only mention AFTER prospect confirms capacity issues OR asks about ROI directly
- Do NOT lead with numbers in first half of call
- Mention ONE benefit only (either revenue OR cost savings, not both)
- Do NOT combine multiple numbers in same sentence

**FORBIDDEN:**
- ❌ Creating new numbers (e.g., "$300K savings")
- ❌ Combining numbers (e.g., "$200K revenue AND $80K savings")
- ❌ Using numbers before pain is confirmed
- ❌ Stacking multiple numbers in same sentence
```

---

## 📊 **Hallucination Risk Assessment**

| Area | Current Risk | After Fixes | Priority |
|------|--------------|-------------|----------|
| Pricing | 🔴 High | 🟢 Low | 🔴 Critical |
| Company Details | 🟡 Medium | 🟢 Low | 🟡 Important |
| ROI Numbers | 🟡 Medium | 🟢 Low | 🟡 Important |
| Base Knowledge | 🟡 Medium | 🟢 Low | 🟡 Important |
| Timezone | 🟢 Low | 🟢 Low | 🟢 Nice to have |
| Phone Format | 🟢 Low | 🟢 Low | 🟢 Nice to have |

---

## ✅ **What's Already Preventing Hallucination**

1. ✅ **Service descriptions** - Explicitly listed
2. ✅ **Tool formats** - Exact specifications
3. ✅ **Date handling** - Step-by-step instructions
4. ✅ **Contact context** - Clear rules
5. ✅ **Identity reveal** - Exact script provided
6. ✅ **Objection handling** - Scripts provided

---

## 🎯 **Recommendation**

**Update the improved prompt with these 5 fixes:**

1. ✅ Add pricing hallucination prevention
2. ✅ Add company details hallucination prevention
3. ✅ Strengthen base knowledge usage
4. ✅ Add timezone conversion table
5. ✅ Strengthen ROI numbers rule

**This will:**
- Prevent agent from making up prices
- Prevent agent from inventing company details
- Prevent agent from guessing answers
- Make timezone handling more robust
- Prevent ROI number misuse

---

**Want me to create the final version with all fixes applied?** 🔧

