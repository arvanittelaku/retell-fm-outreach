# 🔧 Tool Contract Fix Plan

## 🚨 Critical Issue Identified by ChatGPT

**Problem:**
- `book-appointment` tool requires: `contact_name`, `contact_email`, `contact_phone` (all required)
- But prompt assumes: phone always exists, email/name may be missing
- **Result:** Tool fails if any field is missing → booking never happens

**Solution:**
- Make `contact_name` and `contact_email` optional in tool schema
- Keep `contact_phone` as required (always available from call)
- Update server-side validation to handle optional fields

---

## 📋 Fix Steps

### **STEP 1: Update Server-Side Validation** ⚡ CRITICAL

**File:** `server/routes/tools.js`

**Current validation (lines 123-128):**
```javascript
if (!contact_name || !contact_email || !contact_phone || !date || !time || !timezone) {
  return res.status(400).json({
    success: false,
    message: "Missing required fields: contact_name, contact_email, contact_phone, date, time, timezone"
  });
}
```

**New validation:**
```javascript
// Required fields: phone (from call), date, time, timezone
if (!contact_phone || !date || !time || !timezone) {
  return res.status(400).json({
    success: false,
    message: "Missing required fields: contact_phone, date, time, timezone"
  });
}

// Optional fields: name, email (will be collected if missing)
// If email is missing, we'll use a placeholder or ask user
// If name is missing, we'll use "Guest" or ask user
```

**Also update:**
- Email validation (only if email is provided)
- Phone validation (always required)
- Contact creation logic to handle missing name/email

---

### **STEP 2: Update Contact Creation Logic** 🔧

**File:** `server/ghl/contacts.js`

**Current:** Assumes all fields exist

**New:** Handle missing name/email gracefully:
- If name missing → Use "Guest" or phone number
- If email missing → Use placeholder or skip email field
- GHL might require email, so we may need a placeholder

**Check GHL API:** Does contact creation require email?

---

### **STEP 3: Update Retell.ai Tool Schema** 📝

**In Retell.ai Dashboard → Tools → book-appointment:**

**Current schema:**
- `contact_name`: required
- `contact_email`: required
- `contact_phone`: required
- `date`: required
- `time`: required
- `timezone`: required
- `company_name`: optional

**New schema:**
- `contact_phone`: required (always available from call)
- `date`: required
- `time`: required
- `timezone`: required
- `contact_name`: optional (may be missing)
- `contact_email`: optional (may be missing)
- `company_name`: optional

**Update parameter descriptions:**
- `contact_phone`: "Caller's phone number (from call context)"
- `contact_name`: "Contact name (optional, will use phone if missing)"
- `contact_email`: "Contact email (optional, will ask user if missing)"

---

### **STEP 4: Update System Prompt** ✏️

**Add to booking section:**

```
## BOOKING WITH MISSING INFORMATION

**If email is missing:**
- Ask user: "Where should I send the calendar invite?"
- Use that email for booking

**If name is missing:**
- Use phone number as identifier
- Or ask: "What's your first name?" (only if needed)

**Tool will handle missing fields gracefully.**
```

---

### **STEP 5: Test Failure Scenarios** 🧪

**Test these scenarios:**

1. **No email provided:**
   - Agent asks: "Where should I send the calendar invite?"
   - User provides email
   - Booking succeeds

2. **No name provided:**
   - Agent uses phone number
   - Booking succeeds with phone as identifier

3. **Both missing:**
   - Agent asks for email only
   - Uses phone for name
   - Booking succeeds

4. **Tool failure:**
   - Fallback script triggers
   - No loops, no re-asking

---

## 🎯 Implementation Order

1. **STEP 1** - Update server validation (make name/email optional)
2. **STEP 2** - Update contact creation logic (handle missing fields)
3. **STEP 3** - Update Retell.ai tool schema (mark fields as optional)
4. **STEP 4** - Update system prompt (add missing info handling)
5. **STEP 5** - Test failure scenarios

---

## ⚠️ Important Considerations

### **GHL Contact Requirements**

**Check:** Does GHL API require email for contact creation?

**If YES:**
- Use placeholder email: `no-email-{phone}@finishmaker.placeholder`
- Or use phone-based email: `{phone}@finishmaker.placeholder`
- Update contact later when email is provided

**If NO:**
- Create contact without email
- Update contact when email is provided

### **Name Handling**

**Options:**
1. Use phone number as name: `"Contact {last4digits}"`
2. Use "Guest" as placeholder
3. Ask user for first name only

**Recommendation:** Use phone number as identifier, ask for first name if needed.

---

## 📊 Success Criteria

**After fixes:**
- ✅ Booking works even if email is missing
- ✅ Booking works even if name is missing
- ✅ Tool doesn't fail on missing optional fields
- ✅ Agent handles missing info gracefully
- ✅ No booking failures due to missing fields

---

## 🚀 Ready to Implement?

**Let's start with STEP 1 - updating the server validation.**


