# 🔍 Agent-Server Alignment Verification

## 🎯 Goal: Ensure Voice Agent Matches Server Implementation

**Problem:** Agent might hallucinate parameters, use wrong formats, or call tools incorrectly if configurations don't match.

**Solution:** Systematic verification checklist to ensure alignment.

---

## 📋 Verification Checklist

### **1. Tool Schema Alignment** ✅

**Check: Retell.ai Tool Schema vs Server Code**

#### **Tool: `check-calendar-availability`**

**Retell.ai Schema (What you showed me):**
```json
{
  "type": "object",
  "properties": {
    "date": { "type": "string", "description": "YYYY-MM-DD format" },
    "time": { "type": "string", "description": "HH:MM format" },
    "timezone": { "type": "string", "description": "e.g., America/New_York" }
  },
  "required": ["date", "time", "timezone"]
}
```

**Server Code (What it expects):**
```javascript
// From server/routes/tools.js
const { date, time, timezone } = params;
if (!date || !time || !timezone) {
  return res.status(400).json({
    message: "Missing required parameters: date, time, timezone"
  });
}
```

**Verification:**
- ✅ Required fields match: `date`, `time`, `timezone`
- ✅ Server accepts these exact field names
- ✅ **ALIGNED** ✅

---

#### **Tool: `book-appointment`**

**Retell.ai Schema (What you showed me):**
```json
{
  "type": "object",
  "properties": {
    "contact_phone": { "type": "string", "description": "Phone from call context (required)" },
    "date": { "type": "string", "description": "YYYY-MM-DD format" },
    "time": { "type": "string", "description": "HH:MM format (24-hour)" },
    "timezone": { "type": "string", "description": "e.g., America/New_York" },
    "contact_name": { "type": "string", "description": "Optional" },
    "contact_email": { "type": "string", "description": "Optional" },
    "company_name": { "type": "string", "description": "Optional" },
    "notes": { "type": "string", "description": "Optional" }
  },
  "required": ["contact_phone", "date", "time", "timezone"]
}
```

**Server Code (What it expects):**
```javascript
// From server/routes/tools.js
const { contact_phone, date, time, timezone, contact_name, contact_email, company_name, notes } = params;
if (!contact_phone || !date || !time || !timezone) {
  return res.status(400).json({
    message: "Missing required fields: contact_phone, date, time, timezone"
  });
}
```

**Verification:**
- ✅ Required fields match: `contact_phone`, `date`, `time`, `timezone`
- ✅ Optional fields match: `contact_name`, `contact_email`, `company_name`, `notes`
- ✅ **ALIGNED** ✅

---

### **2. System Prompt Tool Instructions** ⚠️ NEEDS VERIFICATION

**Check: What the agent knows about tools**

**From `AGENT_SYSTEM_PROMPT_FIXED.md`:**

```
## TOOLS AVAILABLE

1. **check-calendar-availability**
   - Requires: date (YYYY-MM-DD), time (HH:MM), timezone
   - Returns: Whether the time slot is available

2. **book-appointment**
   - Requires: contact_name, contact_email, contact_phone, date, time, timezone
   - Returns: Confirmation of booking
```

**Problem:** System prompt says `contact_name` and `contact_email` are required, but:
- ✅ Tool schema says they're optional
- ✅ Server code says they're optional
- ❌ **System prompt is OUTDATED!**

**Fix Required:** Update system prompt to match tool schema.

---

### **3. Parameter Format Alignment** ✅

**Check: Format specifications match**

| Parameter | Retell.ai Schema | Server Validation | Status |
|-----------|------------------|-------------------|--------|
| `date` | YYYY-MM-DD | `^\d{4}-\d{2}-\d{2}$` | ✅ Match |
| `time` | HH:MM (24-hour) | `^([0-1][0-9]|2[0-3]):[0-5][0-9]$` | ✅ Match |
| `timezone` | e.g., America/New_York | No validation (accepts any) | ✅ Match |
| `contact_phone` | E.164 format | `^\+[1-9]\d{1,14}$` | ✅ Match |
| `contact_email` | Email format | `^[^\s@]+@[^\s@]+\.[^\s@]+$` | ✅ Match |

**Verification:** ✅ All formats aligned

---

### **4. Error Response Alignment** ✅

**Check: What errors the agent expects vs what server returns**

**Server Returns:**
```json
// Missing parameters
{ "available": false, "message": "Missing required parameters: date, time, timezone" }

// Booking success
{ "success": true, "appointment_id": "...", "message": "Appointment booked successfully" }

// Booking failure
{ "success": false, "message": "I'm sorry, that time slot is no longer available..." }
```

**System Prompt Instructions:**
- ✅ Mentions fallback script for failures
- ✅ Instructs agent to handle errors gracefully
- ✅ **ALIGNED** ✅

---

## 🚨 Potential Hallucination Risks

### **Risk 1: Agent Thinks Fields Are Required When They're Optional**

**Current State:**
- ❌ System prompt says `contact_name` and `contact_email` are required
- ✅ Tool schema says they're optional
- ✅ Server code says they're optional

**Risk:** Agent might refuse to book if name/email missing, even though it should work.

**Fix:** Update system prompt to match tool schema.

---

### **Risk 2: Agent Uses Wrong Date Format**

**Current State:**
- ✅ Tool schema specifies: "YYYY-MM-DD format (e.g., 2025-12-23)"
- ✅ System prompt mentions: "Use current date when user says 'today'"
- ⚠️ But agent used wrong dates in transcript (2024 instead of 2025)

**Risk:** Agent might use wrong date format or hardcoded dates.

**Fix:** Strengthen date handling in system prompt.

---

### **Risk 3: Agent Doesn't Know It Has Phone Number**

**Current State:**
- ✅ System prompt says: "You have access to caller's phone number from Retell.ai"
- ❌ But agent asked for phone in transcript

**Risk:** Agent might ask for info it already has.

**Fix:** Strengthen contact context awareness in system prompt.

---

### **Risk 4: Agent Uses Wrong Parameter Names**

**Current State:**
- ✅ Tool schema uses: `contact_phone`, `date`, `time`, `timezone`
- ✅ Server expects: `contact_phone`, `date`, `time`, `timezone`
- ✅ **ALIGNED** ✅

**Risk:** Low - parameter names match.

---

## 🔧 How to Prevent Hallucination

### **Method 1: Explicit Tool Descriptions in System Prompt**

**Add to system prompt:**

```
## TOOLS AVAILABLE - EXACT SPECIFICATIONS

**Tool 1: check-calendar-availability**

**Parameters (ALL REQUIRED):**
- `date`: String in YYYY-MM-DD format (e.g., "2025-12-24")
- `time`: String in HH:MM format, 24-hour (e.g., "14:30")
- `timezone`: String, IANA timezone (e.g., "America/New_York", "Europe/London")

**Returns:**
- `available`: Boolean (true/false)
- `message`: String (user-friendly message)

**Example call:**
{
  "date": "2025-12-25",
  "time": "14:00",
  "timezone": "America/New_York"
}

**Tool 2: book-appointment**

**Parameters (REQUIRED):**
- `contact_phone`: String, E.164 format (e.g., "+1234567890") - ALWAYS available from call
- `date`: String in YYYY-MM-DD format
- `time`: String in HH:MM format, 24-hour
- `timezone`: String, IANA timezone

**Parameters (OPTIONAL - can be missing):**
- `contact_name`: String (e.g., "John Doe") - Will use phone if missing
- `contact_email`: String (e.g., "john@example.com") - Will use placeholder if missing
- `company_name`: String (e.g., "Acme Agency")
- `notes`: String (e.g., "Discovery call")

**Returns:**
- `success`: Boolean (true/false)
- `appointment_id`: String (if successful)
- `message`: String (user-friendly message)

**Example call (with all fields):**
{
  "contact_phone": "+1234567890",
  "date": "2025-12-25",
  "time": "14:00",
  "timezone": "America/New_York",
  "contact_name": "John Doe",
  "contact_email": "john@example.com",
  "company_name": "Acme Agency"
}

**Example call (with missing optional fields):**
{
  "contact_phone": "+1234567890",
  "date": "2025-12-25",
  "time": "14:00",
  "timezone": "America/New_York"
}
// This will work! contact_name and contact_email are optional.
```

---

### **Method 2: Validation in System Prompt**

**Add validation rules:**

```
## TOOL USAGE RULES - CRITICAL

**When calling check-calendar-availability:**
1. ALWAYS use actual current date when user says "today"
2. ALWAYS format date as YYYY-MM-DD (4-digit year, 2-digit month, 2-digit day)
3. ALWAYS format time as HH:MM (24-hour, no AM/PM)
4. ALWAYS use IANA timezone format (e.g., "America/New_York", NOT "EST" or "EDT")

**When calling book-appointment:**
1. ALWAYS include contact_phone (from call context - you have it)
2. ALWAYS include date, time, timezone (required)
3. contact_name is OPTIONAL - only include if you have it
4. contact_email is OPTIONAL - only include if you have it
5. If name/email missing, tool will still work (server handles it)

**NEVER:**
- ❌ Use dates from previous years
- ❌ Use 12-hour time format (AM/PM)
- ❌ Use timezone abbreviations (EST, PST, etc.)
- ❌ Ask for contact_phone (you have it from call)
- ❌ Refuse to book if name/email missing (they're optional)
```

---

### **Method 3: Create Verification Script**

**Script to verify alignment:**

```javascript
// verify-agent-server-alignment.js
// Compares Retell.ai tool schemas with server code
```

---

## 📊 Current Alignment Status

| Component | Retell.ai | Server Code | System Prompt | Status |
|-----------|-----------|-------------|---------------|--------|
| Tool: check-calendar-availability | ✅ | ✅ | ✅ | ✅ Aligned |
| Tool: book-appointment (required) | ✅ | ✅ | ⚠️ Outdated | ⚠️ Needs fix |
| Tool: book-appointment (optional) | ✅ | ✅ | ⚠️ Outdated | ⚠️ Needs fix |
| Parameter formats | ✅ | ✅ | ✅ | ✅ Aligned |
| Error handling | ✅ | ✅ | ✅ | ✅ Aligned |

---

## 🚨 Critical Fix Needed

### **System Prompt is Outdated**

**Current System Prompt Says:**
```
2. **book-appointment**
   - Requires: contact_name, contact_email, contact_phone, date, time, timezone
```

**Should Say:**
```
2. **book-appointment**
   - Requires: contact_phone, date, time, timezone (contact_phone always available from call)
   - Optional: contact_name, contact_email, company_name, notes
   - If name/email missing, tool will still work (server handles gracefully)
```

---

## 🔧 How to Verify Alignment

### **Step 1: Check Tool Schemas in Retell.ai**

1. Go to Retell.ai Dashboard → Tools
2. For each tool, verify:
   - Parameter names match server code
   - Required vs optional matches server code
   - Format descriptions match server validation

### **Step 2: Check System Prompt**

1. Read `AGENT_SYSTEM_PROMPT_FIXED.md`
2. Verify tool descriptions match tool schemas
3. Verify parameter requirements match server code

### **Step 3: Run Verification Script**

I'll create a script that:
- Reads server code
- Extracts expected parameters
- Compares with tool schemas
- Reports misalignments

---

## 💡 Best Practices to Prevent Hallucination

1. **Explicit Examples:** Give agent exact examples of tool calls
2. **Format Specifications:** Be very specific about formats (YYYY-MM-DD, not "Dec 24")
3. **Required vs Optional:** Clearly mark what's required vs optional
4. **Error Handling:** Tell agent what errors to expect and how to handle them
5. **Validation Rules:** Add validation rules in system prompt
6. **Current Date Context:** Tell agent how to get current date
7. **Contact Context:** Explicitly state what contact info is available

---

## 🎯 Next Steps

1. **Update System Prompt** - Fix outdated tool descriptions
2. **Add Explicit Examples** - Show agent exact tool call formats
3. **Create Verification Script** - Automatically check alignment
4. **Test with Real Call** - Verify agent uses correct parameters

---

**The main risk is the system prompt being outdated. Once we fix that, alignment should be perfect!**

