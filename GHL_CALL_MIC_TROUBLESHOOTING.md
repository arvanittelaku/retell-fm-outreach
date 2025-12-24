# 🎤 GoHighLevel Call Microphone Troubleshooting

**Issue:** Voice not being heard during GoHighLevel call, even though microphone is enabled for the website.

---

## 🔍 GoHighLevel-Specific Issues

### 1. **Check GoHighLevel Call Interface Settings**

**During the active call in GoHighLevel:**

1. **Look for audio/microphone controls in the call interface:**
   - There should be a **microphone icon** or **audio settings** button
   - It might be in the call toolbar/controls
   - Click it to open audio settings

2. **Select your microphone:**
   - In the audio settings dropdown, select **"Microphone Array"** (your default)
   - Ensure it's **not muted** (mic icon should not have a slash through it)

3. **Check for volume meter:**
   - Look for a **volume level indicator** in the call interface
   - Speak and see if it moves
   - If it doesn't move, the microphone isn't being detected

---

### 2. **Browser Audio Context Issue**

**GoHighLevel might need explicit microphone selection:**

1. **While the call is active:**
   - Right-click on the GoHighLevel tab
   - Select **"Inspect"** or press `F12`
   - Go to **"Console"** tab
   - Look for errors like:
     - `getUserMedia failed`
     - `Microphone access denied`
     - `AudioContext error`

2. **Check if microphone is actually being used:**
   - In Chrome, click the **lock icon** in the address bar
   - Look for **"Microphone"** - it should show **"In use"** during the call
   - If it says "Blocked" or doesn't show "In use", that's the issue

---

### 3. **GoHighLevel Call Settings**

**Before starting a call:**

1. **Check GoHighLevel settings:**
   - Go to GoHighLevel **Settings** → **Integrations** → **Retell.ai**
   - Verify the integration is properly configured
   - Check if there are any audio/microphone settings

2. **Check Retell.ai agent settings:**
   - In Retell.ai dashboard, verify the agent is configured correctly
   - Check if there are any audio input/output settings

---

### 4. **Multiple Audio Applications Conflict**

**Other apps might be using the microphone:**

1. **Close other apps that might use microphone:**
   - Zoom
   - Teams
   - Discord
   - Skype
   - Any other video/audio calling apps

2. **Check Windows which app is using microphone:**
   - Press `Win + I` → **Privacy & Security** → **Microphone**
   - Scroll down to see **"Which apps can access your microphone"**
   - See if another app is actively using it

---

### 5. **GoHighLevel Call Interface - Step by Step**

**When you accept a call in GoHighLevel:**

1. **Look for these elements in the call interface:**
   - Microphone icon (might be in toolbar)
   - Audio settings button
   - Volume indicator
   - Mute/unmute button

2. **Click the microphone icon/button:**
   - This should open audio device selection
   - Select **"Microphone Array"**
   - Ensure it's **unmuted**

3. **Test during call:**
   - Speak into your microphone
   - Watch for volume meter movement
   - Ask the agent "Can you hear me?" and see if it responds

---

### 6. **Browser-Specific Fixes**

**Chrome:**
1. **Clear site data for GoHighLevel:**
   - Click lock icon → **"Site settings"**
   - Click **"Clear data"**
   - Refresh the page

2. **Reset permissions:**
   - Set microphone to **"Block"**
   - Refresh page
   - Set microphone back to **"Allow"**
   - Refresh page

3. **Try incognito mode:**
   - Open GoHighLevel in incognito window
   - This rules out extension conflicts

---

### 7. **Retell.ai Integration Check**

**Verify Retell.ai is properly integrated:**

1. **In Retell.ai dashboard:**
   - Check if webhook URL is correct
   - Verify API keys are set
   - Check agent status (should be "Active")

2. **In GoHighLevel:**
   - Verify Retell.ai integration is connected
   - Check if there are any error messages
   - Verify the phone number/agent is assigned correctly

---

## 🚨 Most Common Issues:

### Issue 1: Microphone Not Selected in Call Interface
**Solution:** Click microphone icon in GoHighLevel call → Select "Microphone Array"

### Issue 2: Microphone Muted in Call Interface
**Solution:** Click mute/unmute button in GoHighLevel call interface

### Issue 3: Another App Using Microphone
**Solution:** Close other audio apps (Zoom, Teams, Discord)

### Issue 4: Browser Audio Context Not Initialized
**Solution:** Refresh page, restart call, or try different browser

---

## ✅ Quick Checklist:

- [ ] Microphone works in Windows (test in Settings → Sound)
- [ ] Browser microphone permission is "Allow" for GoHighLevel ✅ (you already have this)
- [ ] Microphone is selected in GoHighLevel call interface
- [ ] Microphone is NOT muted in GoHighLevel call interface
- [ ] No other apps are using the microphone
- [ ] Volume meter moves when you speak (in GoHighLevel call)
- [ ] Retell.ai integration is properly configured in GoHighLevel

---

## 🔧 Action Steps Right Now:

1. **During the GoHighLevel call:**
   - Look for microphone icon/button in the call interface
   - Click it and select "Microphone Array"
   - Ensure it's unmuted

2. **Check browser console:**
   - Press `F12` while on GoHighLevel
   - Go to "Console" tab
   - Look for microphone/audio errors

3. **Close other audio apps:**
   - Close Zoom, Teams, Discord, etc.
   - Try the call again

4. **Test microphone in Windows:**
   - Settings → Sound → Input → Click "Microphone Array" → "Test your microphone"
   - Verify it works

---

**Most likely issue:** The microphone isn't selected in the GoHighLevel call interface, or it's muted in the call interface.

**Next step:** During the next call, look for microphone controls in the GoHighLevel call interface and ensure "Microphone Array" is selected and unmuted.

