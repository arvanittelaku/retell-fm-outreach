# 📧 Retell.ai Support Email - Draft

## 📝 Email to Send

**To:** [email protected]

**Subject:** Tool Integration Technical Questions - Need Help

---

**Body:**

Hi Retell.ai Support Team,

I'm building a voice agent with tool integration and encountering persistent issues despite multiple attempts. I'd appreciate your help understanding how Retell.ai's tool integration actually works.

**My Setup:**
- Voice agent with 2 tools: `check-calendar-availability` and `book-appointment`
- Node.js/Express server handling tool endpoints
- Tools configured in Retell.ai dashboard with JSON schemas

**Issues I'm Experiencing:**

1. **Tool Parameters Not Reaching Server:**
   - Agent calls tools, but server receives `undefined` for parameters
   - Server logs show: `date: undefined, time: undefined, timezone: undefined`
   - Tool calls fail with "Missing required parameters"
   - I've updated server to handle both `req.body` and `req.body.args` formats, but still having issues

2. **Agent Not Following System Prompt:**
   - Agent asks for information it should have (phone number from call)
   - Agent uses wrong dates (2024 instead of 2025)
   - Agent doesn't use tools when it should
   - Despite multiple system prompt changes, same issues persist

**Questions I Need Answered:**

1. **Tool Parameter Format:**
   - What exact format does Retell.ai use when calling tool endpoints?
   - Does it send: `{ date: "...", time: "..." }` or `{ args: { date: "...", time: "..." } }`?
   - How does the "Payload: args only" toggle in tool configuration affect this?
   - What headers are sent with tool calls?
   - Can you share an example of what Retell.ai actually sends to tool endpoints?

2. **System Prompt Best Practices:**
   - What's the recommended way to instruct agents to use tools?
   - Are there prompt length limitations I should be aware of?
   - How should I structure tool usage instructions for best results?
   - Do you have examples of working system prompts with tool integration?

3. **Context Availability:**
   - Does the agent have access to caller's phone number from the call?
   - Does the agent have access to current date/time?
   - How do I access these in the system prompt?
   - Are there variables like `{{contact_phone}}` or similar I can use?

4. **Troubleshooting:**
   - Why might an agent not call tools when instructed?
   - Why might tool parameters be undefined?
   - How can I debug tool integration issues?
   - Are there common configuration mistakes to avoid?

**What I've Tried:**
- Multiple system prompt variations (500+ lines, simplified versions, etc.)
- Updated server code to handle multiple parameter formats
- Verified tool schemas match server expectations
- Tested endpoints manually (they work correctly)
- Added extensive logging to debug issues

**What I Need:**
- Understanding of how Retell.ai actually works (not assumptions)
- Best practices for tool integration
- Troubleshooting guidance
- Examples of working tool integrations

I've spent significant time trying to fix these issues, but I think I'm missing something fundamental about how Retell.ai's tool integration works. Any documentation links, examples, or guidance would be greatly appreciated!

Thank you for your help!

Best regards,
[Your Name]

---

## 📋 Alternative: Shorter Version

**Subject:** Tool Integration Help - Parameters Undefined

Hi Retell.ai Support,

I'm having issues with tool integration. When my agent calls tools, the parameters are `undefined` on my server.

**Questions:**
1. What format does Retell.ai use for tool parameters? (req.body vs req.body.args?)
2. How should I structure system prompts for reliable tool usage?
3. What context is available to the agent (phone, date)?
4. Why might tools not be called or parameters be undefined?

I've tried multiple approaches but keep having issues. Any help or documentation links would be appreciated!

Thank you!

---

## 🎯 How to Use

**Option 1: Send Full Version**
- More detailed
- Shows you've tried hard
- Gets comprehensive help

**Option 2: Send Shorter Version**
- Quick and direct
- Gets to the point
- Easier for support to respond

**I recommend the shorter version first** - if they need more details, they'll ask.

---

**Want me to customize this email for your specific situation?** 📧

