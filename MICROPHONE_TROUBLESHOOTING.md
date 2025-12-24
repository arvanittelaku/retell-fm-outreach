# 🎤 Microphone Troubleshooting Guide for Retell.ai

**Issue:** Your voice is not being heard by the Retell.ai assistant during test calls.

---

## 🔍 Quick Fixes (Try These First)

### 1. **Browser Microphone Permissions**

**Chrome/Edge:**
1. Click the **lock icon** (🔒) in the address bar
2. Find **"Microphone"** in the permissions list
3. Set it to **"Allow"**
4. Refresh the page

**Firefox:**
1. Click the **lock icon** in the address bar
2. Click **"Permissions"**
3. Find **"Microphone"** and set to **"Allow"**
4. Refresh the page

**Safari:**
1. Go to **Safari** → **Settings** → **Websites**
2. Find **"Microphone"**
3. Set Retell.ai to **"Allow"**

---

### 2. **System Microphone Settings (Windows)**

1. **Open Settings:**
   - Press `Win + I`
   - Go to **System** → **Sound**

2. **Check Input Device:**
   - Under **"Input"**, verify your microphone is selected
   - Test by speaking - you should see the volume bar move

3. **Microphone Privacy:**
   - Go to **Privacy & Security** → **Microphone**
   - Enable **"Microphone access"**
   - Enable **"Let apps access your microphone"**

4. **Test Microphone:**
   - In **Settings** → **Sound** → **Input**
   - Click **"Test your microphone"**
   - Speak and verify the volume bar moves

---

### 3. **Retell.ai Audio Settings**

1. **In Retell.ai Dashboard:**
   - Go to your **Voice Agent** settings
   - Check **"Audio Settings"** or **"Voice Settings"**
   - Verify microphone is selected

2. **In Test Call Interface:**
   - Look for a **microphone icon** or **audio settings** button
   - Click it and select your microphone from the dropdown
   - Ensure microphone is **not muted**

3. **Check Audio Levels:**
   - Look for a **volume meter** or **audio level indicator**
   - Speak and verify the meter moves
   - If it doesn't move, the microphone isn't being detected

---

### 4. **Browser-Specific Issues**

**Chrome:**
- Try **incognito mode** (sometimes extensions block microphone)
- Disable extensions temporarily
- Clear browser cache and cookies

**Edge:**
- Check **Settings** → **Privacy, search, and services** → **Microphone**
- Ensure **"Ask before accessing"** is enabled

**Firefox:**
- Go to **about:preferences#privacy**
- Scroll to **"Permissions"**
- Click **"Settings"** next to **"Microphone"**
- Ensure Retell.ai is allowed

---

## 🔧 Advanced Troubleshooting

### 5. **Check Default Microphone in Windows**

1. **Right-click** the **speaker icon** in the taskbar
2. Select **"Open Sound settings"**
3. Under **"Input"**, click **"Device properties"**
4. Verify the microphone is working
5. Click **"Additional device properties"**
6. Go to **"Levels"** tab
7. Ensure microphone volume is **not at 0%**
8. Ensure microphone is **not muted**

---

### 6. **Test Microphone in Other Apps**

**Test in:**
- **Windows Voice Recorder** (built-in app)
- **Zoom/Teams** (if you have it)
- **Discord** (if you have it)
- **Online microphone test** (search "test microphone online")

**If microphone doesn't work in other apps:**
- It's a **hardware/system issue**, not Retell.ai
- Check microphone connections
- Update audio drivers

**If microphone works in other apps but not Retell.ai:**
- It's a **Retell.ai/browser permission issue**
- Follow steps 1-4 above

---

### 7. **Retell.ai Denoising Settings**

Sometimes denoising can interfere with microphone detection:

1. In **Retell.ai Dashboard** → **Agent Settings**
2. Find **"Audio Settings"** or **"Denoising"**
3. Try **disabling denoising** temporarily
4. Or set **"Interruption Sensitivity"** to a lower value (e.g., 0.3-0.5)

---

### 8. **Browser Console Errors**

1. **Open Browser Console:**
   - Press `F12` or `Ctrl + Shift + I`
   - Go to **"Console"** tab

2. **Look for errors:**
   - `Microphone access denied`
   - `getUserMedia failed`
   - `AudioContext error`
   - `Permission denied`

3. **If you see errors:**
   - Follow steps 1-2 (browser permissions)
   - Try a different browser
   - Check if another app is using the microphone

---

### 9. **Multiple Microphones**

If you have multiple microphones (headset, webcam, built-in):

1. **Disconnect other microphones** temporarily
2. **Set the correct microphone as default** in Windows
3. **In Retell.ai**, explicitly select the microphone you want to use

---

### 10. **Audio Driver Issues**

1. **Update Audio Drivers:**
   - Press `Win + X` → **Device Manager**
   - Expand **"Audio inputs and outputs"**
   - Right-click your microphone → **"Update driver"**

2. **Restart Audio Service:**
   - Press `Win + R`
   - Type `services.msc` and press Enter
   - Find **"Windows Audio"**
   - Right-click → **"Restart"**

---

## 🚨 Common Issues & Solutions

### Issue: "Microphone not detected"
**Solution:**
- Check Windows microphone settings (Step 2)
- Test microphone in other apps (Step 6)
- Update audio drivers (Step 10)

### Issue: "Permission denied"
**Solution:**
- Check browser permissions (Step 1)
- Check Windows privacy settings (Step 2)
- Try a different browser

### Issue: "Microphone works in other apps but not Retell.ai"
**Solution:**
- Check Retell.ai audio settings (Step 3)
- Check browser console for errors (Step 8)
- Try disabling browser extensions

### Issue: "No audio level indicator moving"
**Solution:**
- Check microphone is selected in Retell.ai (Step 3)
- Check microphone volume is not at 0% (Step 5)
- Test microphone in Windows (Step 2)

---

## 📞 Still Not Working?

### Contact Retell.ai Support:

1. **Email:** support@retellai.com
2. **Discord:** Join Retell.ai Discord support channel
3. **Documentation:** https://docs.retellai.com

**When contacting support, provide:**
- Browser and version
- Operating system
- Microphone model/type
- Screenshot of browser console errors (if any)
- Steps you've already tried

---

## ✅ Quick Checklist

Before contacting support, verify:

- [ ] Microphone works in other apps (Windows Voice Recorder, Zoom, etc.)
- [ ] Browser has microphone permission (lock icon → Allow)
- [ ] Windows has microphone privacy enabled
- [ ] Microphone is selected in Retell.ai audio settings
- [ ] Microphone volume is not at 0% or muted
- [ ] No other app is using the microphone
- [ ] Tried a different browser
- [ ] Cleared browser cache and cookies
- [ ] Checked browser console for errors

---

## 💡 Pro Tips

1. **Use a headset microphone** for better quality and fewer issues
2. **Close other apps** that might use the microphone (Zoom, Teams, Discord)
3. **Use Chrome or Edge** (best compatibility with Retell.ai)
4. **Test in incognito mode** to rule out extension issues
5. **Restart your browser** after changing permissions

---

**Most common fix:** Browser microphone permissions (Step 1) + Windows privacy settings (Step 2)

