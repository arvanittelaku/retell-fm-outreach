# 📚 How to Find Retell.ai Technical Documentation

## 🔍 What I Found (and Didn't Find)

**From web search:**
- ✅ General platform information
- ✅ High-level features
- ✅ Support channels (Discord, email)
- ❌ **NO specific tool integration details**
- ❌ **NO API parameter format documentation**
- ❌ **NO system prompt best practices**
- ❌ **NO technical troubleshooting guides**

**Why:**
- Technical API docs aren't well-indexed by search engines
- Detailed docs are on docs.retellai.com (need to access directly)
- We need to check their actual documentation site

---

## 📋 What We Need to Find

### **Critical Documentation Sections:**

1. **Tool Integration Guide**
   - How Retell.ai calls tool endpoints
   - Parameter format (req.body vs req.body.args)
   - Headers sent
   - "Payload: args only" toggle explanation

2. **System Prompt Best Practices**
   - How to structure prompts for tool usage
   - Prompt length limitations
   - How Retell.ai processes prompts

3. **Context Variables**
   - Available context (contact info, date, etc.)
   - How to access in prompts
   - Variable syntax ({{contact_phone}}?)

4. **API Reference**
   - Tool endpoint format
   - Request/response structure
   - Authentication details

5. **Troubleshooting**
   - Common tool integration issues
   - Why tools might not be called
   - Debugging steps

---

## 🎯 Where to Look

### **Option 1: Retell.ai Documentation Site**

**Go to:** https://docs.retellai.com

**Look for:**
- "Tools" or "Function Calling" section
- "API Reference" section
- "System Prompt" or "Agent Configuration"
- "Examples" or "Tutorials"
- "Troubleshooting" or "Debugging"

**Navigation:**
- Check sidebar menu
- Use search function
- Look for "Build" → "Tools" or similar

---

### **Option 2: Retell.ai Dashboard**

**In your dashboard:**
1. Look for "Documentation" or "Help" links
2. Check tool configuration page for hints/tips
3. Look for "Example Tools" or templates
4. Check if there are tool call logs/debugging views
5. Look for "?" or help icons near tool configuration

---

### **Option 3: Retell.ai GitHub**

**Check:** https://github.com/RetellAI

**Look for:**
- Example projects
- SDK documentation
- Code samples
- README files with tool examples

---

### **Option 4: Retell.ai Support**

**Contact:**
- **Email:** [email protected]
- **Discord:** Their support channel

**Ask specific questions:**
- Tool parameter format
- System prompt best practices
- Context availability
- Troubleshooting help

---

## 📝 Questions to Ask Retell.ai Support

**If documentation doesn't help, email them:**

```
Subject: Tool Integration Technical Questions

Hi Retell.ai Support,

I'm building a voice agent with tool integration and need help understanding:

1. TOOL PARAMETER FORMAT:
   - When Retell.ai calls my tool endpoint, what format does it use?
   - Does it send: { date: "...", time: "..." } or { args: { date: "...", time: "..." } }?
   - How does the "Payload: args only" toggle affect this?
   - What headers are sent with tool calls?

2. SYSTEM PROMPT FOR TOOL USAGE:
   - What's the best way to instruct the agent to use tools?
   - Are there prompt length limitations?
   - How should I structure tool usage instructions?
   - Do you have examples of working prompts?

3. CONTEXT AVAILABILITY:
   - Does the agent have access to caller's phone number?
   - Does the agent have access to current date?
   - How do I access these in the system prompt?
   - Are there variables like {{contact_phone}} or similar?

4. TROUBLESHOOTING:
   - Why might my agent not be calling tools?
   - Why might tool parameters be undefined?
   - How can I debug tool integration issues?
   - Are there common mistakes to avoid?

I've tried multiple system prompt variations but keep having issues.
Any guidance or documentation links would be greatly appreciated!

Thank you!
```

---

## 💡 What I Can Do

**Once you find documentation, I can:**
1. **Analyze it** - Review what you find
2. **Compare to your setup** - See what's different
3. **Apply best practices** - Update your configuration
4. **Fix issues** - Based on official guidance

**Or I can:**
1. **Draft support email** - Get expert help
2. **Create test plan** - Based on what we learn
3. **Review your config** - Compare to examples

---

## 🚀 Action Plan

### **Step 1: Check Documentation (Do First)**

**You:**
1. Go to https://docs.retellai.com
2. Look for "Tools" or "Function Calling" section
3. Read relevant documentation
4. Share what you find (copy/paste or links)

**I'll:**
- Analyze what you find
- Compare to your setup
- Identify what needs to change

---

### **Step 2: Check Dashboard (Do Second)**

**You:**
1. Log into Retell.ai dashboard
2. Check tool configuration page
3. Look for help/documentation links
4. Check for example tools

**Share:**
- What you see in tool configuration
- Any hints or tips shown
- Example tools if available

---

### **Step 3: Contact Support (If Needed)**

**If documentation doesn't help:**
- I can draft the support email (see above)
- Ask specific technical questions
- Share your failures
- Get expert guidance

---

## 📊 Summary

**What I found:**
- General platform info ✅
- Support channels ✅
- **NOT technical tool integration details** ❌

**What we need:**
- Access to docs.retellai.com directly
- Or contact Retell.ai support
- Or check dashboard for help

**Next step:**
- **You check docs.retellai.com** and share what you find
- **OR I draft support email** to get expert help
- **OR we check your dashboard** for documentation links

---

**Can you check docs.retellai.com and share what you find? Or would you prefer I draft a support email?** 🤔

