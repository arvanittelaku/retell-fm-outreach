# 🔍 Environment Variables Verification Checklist

## ✅ Your Current .env Variables

```env
GHL_API_KEY=pit-88fd6429-f33e-4cec-8cb1-6413e84d5ee8 ✅
GHL_LOCATION_ID=AeU6awA6YK2VuAZ7dEtM ✅
GHL_CALENDAR_ID=zCz2DaxwH9YglKR1WOdL ✅
GHL_CALL_STATUS_FIELD_ID=your_custom_field_id_here ⚠️
PORT=3000 ✅
RETELL_API_KEY=8bf34957b5997aba80508c834f8128b7d7ba7214f1d47734fefc3dea3f0da804 ✅
RETELL_WEBHOOK_SECRET=https://robbyn-expressible-cognately.ngrok-free.dev ❌
```

---

## 🚨 Critical Issues Found

### **Issue 1: RETELL_WEBHOOK_SECRET is Wrong** ❌

**Current Value:** `https://robbyn-expressible-cognately.ngrok-free.dev`

**Problem:** This is an ngrok URL, not a webhook secret. The webhook secret should be a cryptographic key from Retell.ai.

**What to Do:**
1. Go to **Retell.ai Dashboard** → **Settings** → **Webhooks**
2. Find your **Webhook Secret** (it's usually a long random string)
3. Copy it and update your `.env`:
   ```env
   RETELL_WEBHOOK_SECRET=your_actual_secret_key_from_retell
   ```

**If you can't find it:**
- Webhook signature verification will be disabled in development mode
- This is OK for testing, but **required for production**
- You can leave it commented out for now: `# RETELL_WEBHOOK_SECRET=`

---

### **Issue 2: GHL_CALL_STATUS_FIELD_ID is Placeholder** ⚠️

**Current Value:** `your_custom_field_id_here`

**What This Does:**
- Updates a custom field in GHL when calls are completed
- Tracks call status (e.g., "Appointment Booked", "Call Completed", etc.)

**Options:**

**Option A: Remove it (if you don't need custom field tracking)**
```env
# GHL_CALL_STATUS_FIELD_ID=your_custom_field_id_here
```
The system will still work, but won't update custom fields.

**Option B: Set the actual field ID (if you want tracking)**
1. Go to **GoHighLevel Dashboard** → **Settings** → **Custom Fields**
2. Find or create a custom field for "Call Status" or "Appointment Status"
3. Copy the Field ID (it looks like: `YLvP62hGzQMhfl2YMxTj`)
4. Update your `.env`:
   ```env
   GHL_CALL_STATUS_FIELD_ID=YLvP62hGzQMhfl2YMxTj
   ```

**Note:** According to your memory, the current custom field ID is: `YLvP62hGzQMhfl2YMxTj`

---

## ✅ Required Variables (All Set)

- ✅ `GHL_API_KEY` - Your GoHighLevel API key
- ✅ `GHL_LOCATION_ID` - Your GHL location ID
- ✅ `GHL_CALENDAR_ID` - Your GHL calendar ID
- ✅ `RETELL_API_KEY` - Your Retell.ai API key
- ✅ `PORT` - Server port (3000)

---

## 📋 Optional Variables (Recommended)

### **NODE_ENV** (Recommended)
```env
NODE_ENV=development
```
- Set to `production` when deploying
- Affects CORS behavior and error messages

### **ALLOWED_ORIGINS** (If needed)
```env
ALLOWED_ORIGINS=https://yourdomain.com,https://app.yourdomain.com
```
- Only needed if you have specific domains to allow
- Defaults work for Retell.ai and localhost

### **GHL_ASSIGNED_USER_ID** (Optional)
```env
GHL_ASSIGNED_USER_ID=user_id_here
```
- Assigns appointments to a specific user in GHL
- Only set if you want appointments assigned to someone

---

## 🧪 Verification Steps

### **Step 1: Test Server Startup**

Run:
```bash
cd server
npm start
```

**Expected Output:**
```
✅ Server running on http://localhost:3000
✅ Health check: http://localhost:3000/health
✅ Environment: development
```

**If errors:**
- Check that all required variables are set
- Verify `.env` file is in `server/` directory
- Check for typos in variable names

---

### **Step 2: Test Health Check**

Open browser or run:
```bash
curl http://localhost:3000/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "message": "Server is running",
  "ghl": {
    "connected": true,
    "status": "ok"
  },
  "config": {
    "ghl_api_key": true,
    "ghl_location_id": true,
    "ghl_calendar_id": true,
    "retell_api_key": true,
    "webhook_secret": false
  }
}
```

**What to Check:**
- ✅ `ghl.connected` should be `true`
- ✅ All `config` values should be `true` (except `webhook_secret` if not set)

---

### **Step 3: Test GHL Connection**

Run:
```bash
cd server
node test-verify-ghl.js
```

**Expected Output:**
```
✅ GHL API Key: Valid
✅ Location ID: Valid
✅ Calendar ID: Valid
✅ Can fetch contacts: Success
✅ Can check calendar: Success
```

**If fails:**
- Verify GHL API key is correct
- Check Location ID matches your GHL account
- Verify Calendar ID exists in that location

---

### **Step 4: Test Tool Endpoints**

Run:
```bash
cd server
npm test
```

**Expected Output:**
```
✅ check-calendar-availability: PASS
✅ book-appointment: PASS
```

**If fails:**
- Check API key authentication
- Verify GHL credentials
- Check server logs for errors

---

### **Step 5: Verify Retell.ai Configuration**

**In Retell.ai Dashboard:**

1. **Go to Tools** → Check your tool endpoints:
   - `check-calendar-availability`: `https://robbyn-expressible-cognately.ngrok-free.dev/api/tools/check-calendar-availability`
   - `book-appointment`: `https://robbyn-expressible-cognately.ngrok-free.dev/api/tools/book-appointment`

2. **Verify API Key Header:**
   - Header name: `X-API-Key`
   - Value: `8bf34957b5997aba80508c834f8128b7d7ba7214f1d47734fefc3dea3f0da804`

3. **Check Tool Schema:**
   - `book-appointment`: `contact_name` and `contact_email` should be **optional**
   - `contact_phone`, `date`, `time`, `timezone` should be **required**

4. **Check Webhook URL:**
   - Webhook URL: `https://robbyn-expressible-cognately.ngrok-free.dev/webhook`
   - Events: `call_started`, `call_ended`, `call_analyzed`

---

### **Step 6: Verify ngrok Tunnel**

**If using ngrok:**

1. **Check ngrok is running:**
   ```bash
   # In another terminal
   ngrok http 3000
   ```

2. **Verify URL matches:**
   - Your `.env` references: `https://robbyn-expressible-cognately.ngrok-free.dev`
   - Make sure ngrok shows this URL (or update `.env` if different)

3. **Test ngrok URL:**
   ```bash
   curl https://robbyn-expressible-cognately.ngrok-free.dev/health
   ```

**Important:** ngrok URLs change when you restart ngrok. Update Retell.ai tool URLs if needed.

---

## 📝 Recommended .env File

Here's what your `.env` should look like (with fixes):

```env
# GoHighLevel Configuration
GHL_API_KEY=pit-88fd6429-f33e-4cec-8cb1-6413e84d5ee8
GHL_LOCATION_ID=AeU6awA6YK2VuAZ7dEtM
GHL_CALENDAR_ID=zCz2DaxwH9YglKR1WOdL

# Optional: Custom Field ID for call status tracking
# Get this from GHL Dashboard → Settings → Custom Fields
# GHL_CALL_STATUS_FIELD_ID=YLvP62hGzQMhfl2YMxTj

# Server Configuration
PORT=3000
NODE_ENV=development

# Retell.ai API Key (required for tool endpoints)
RETELL_API_KEY=8bf34957b5997aba80508c834f8128b7d7ba7214f1d47734fefc3dea3f0da804

# Webhook Secret (get from Retell.ai Dashboard → Settings → Webhooks)
# Leave commented if not using webhook signature verification
# RETELL_WEBHOOK_SECRET=your_webhook_secret_from_retell

# Optional: Additional CORS origins (comma-separated)
# ALLOWED_ORIGINS=https://yourdomain.com,https://app.yourdomain.com
```

---

## ✅ Quick Verification Checklist

- [ ] All required variables are set
- [ ] `RETELL_WEBHOOK_SECRET` is either set correctly OR commented out
- [ ] `GHL_CALL_STATUS_FIELD_ID` is either set correctly OR commented out
- [ ] Server starts without errors
- [ ] Health check returns `ghl.connected: true`
- [ ] GHL connection test passes
- [ ] Tool endpoints respond correctly
- [ ] Retell.ai tool URLs match ngrok URL
- [ ] Retell.ai API key is configured in tool headers
- [ ] Retell.ai tool schema has optional fields set correctly

---

## 🚀 Next Steps After Verification

1. **Fix RETELL_WEBHOOK_SECRET** (get from Retell.ai dashboard)
2. **Fix or remove GHL_CALL_STATUS_FIELD_ID** (use actual ID or comment out)
3. **Run all verification tests** (Steps 1-6 above)
4. **Update Retell.ai tool schema** (make name/email optional)
5. **Test with a real call** (use testing checklist)

---

## 💡 Pro Tips

1. **Keep ngrok running:** If using ngrok, keep it running in a separate terminal while testing
2. **Check server logs:** Watch server logs for any errors during testing
3. **Test incrementally:** Test each component separately before full integration
4. **Backup .env:** Keep a backup of your working `.env` file
5. **Use .env.example:** Keep `env.example` updated with all variables

---

**Ready to verify? Start with Step 1 (Test Server Startup)!** 🚀

