# 🚀 How to Start the Server Correctly

## **The Problem:**

You're running `npm start` from the **root directory**, but:
- ❌ The server code is in `server/` directory
- ❌ `package.json` is in `server/` directory  
- ❌ `.env` file is in `server/` directory
- ⚠️ Running from root finds wrong package.json or can't find it

---

## ✅ **Solution: Run from Server Directory**

### **Step 1: Stop Current Server**
Press `Ctrl+C` to stop the current server

### **Step 2: Navigate to Server Directory**
```bash
cd server
```

### **Step 3: Start Server**
```bash
npm start
```

**OR directly:**
```bash
node server.js
```

---

## ✅ **Expected Output:**

```
[dotenv@17.0.1] injecting env (10) from .env
Server listening on port 3000
```

**Note:** Should show `(10)` or more variables, not `(0)`!

---

## 🔍 **Why This Matters:**

1. **Environment Variables:**
   - Running from root → finds empty `.env` → `injecting env (0)`
   - Running from `server/` → finds `server/.env` → `injecting env (10+)`

2. **Server File:**
   - `server.js` is in `server/` directory
   - Needs to be run from same directory

3. **Dependencies:**
   - `node_modules` is in `server/` directory
   - `package.json` is in `server/` directory

---

## 🎯 **Quick Command:**

```bash
cd server && npm start
```

This will:
- ✅ Change to server directory
- ✅ Start the server
- ✅ Load all environment variables
- ✅ Run the correct project (finish-maker-ghl-server, not clinic-appointment)

---

## ✅ **After Starting:**

You should see:
- ✅ `injecting env (10+)` (not 0)
- ✅ `Server listening on port 3000`
- ✅ No errors about missing environment variables

**Then you're ready to test the agent!** 🚀

