# 📝 Next Step: Request for ChatGPT

## 🎯 What to Ask ChatGPT

**Copy this exact request:**

---

**Request:**

"Based on your analysis of our call transcript, I need you to create exact system prompt sections (ready to copy-paste) for the following fixes:

1. **Booking Language Rule** - How the agent should confirm existing contact info (name, email, phone) instead of asking for it again. Include examples of what to say when:

   - Agent has phone number from Retell.ai
   - Agent has email from contact
   - Agent needs to confirm vs collect

2. **Identity Reveal Safety Rule** - When user asks 'Who are you?', the agent should give a SHORT answer only (no pitch, no CTA). Create the exact rule and example response.

3. **Calendar Failure Fallback** - What to say when `check-calendar-availability` tool fails. The agent should gracefully handle failures without asking user for information again.

4. **Contact Context Awareness** - How to use Retell.ai contact variables (if available) or how to instruct the agent to assume it has contact info from the call context. Include rules for:
   - Using caller's phone number (don't ask for it)
   - Confirming email (don't ask for name/agency if you have phone)
   - Only asking for missing information

Make each section:

- Specific and actionable
- Include example responses
- Ready to add to our existing system prompt
- Focused on fixing the booking UX and trust issues you identified

Format as markdown sections I can directly copy into our system prompt."

---

## 📋 Why This Request

**This gets us:**

1. ✅ Specific, actionable prompt sections
2. ✅ Examples we can test immediately
3. ✅ Focused on the exact issues ChatGPT identified
4. ✅ Ready to implement without more back-and-forth

**After ChatGPT responds:**

1. Add sections to system prompt
2. Test with real call
3. Iterate based on results

---

## 🔄 Alternative: If ChatGPT Asks for More Context

**If ChatGPT needs more info, provide:**

1. **Current system prompt structure** - Discovery-first, service gate, ROI rules, etc.
2. **Tool names:**
   - `check-calendar-availability` (requires: date, time, timezone)
   - `book-appointment` (requires: contact_name, contact_email, contact_phone, date, time, timezone)
3. **Current issues:**
   - Agent asks for info it should have
   - Tool calls failing with undefined parameters
   - Identity reveal too verbose
   - No fallback for tool failures

---

**This approach maximizes ChatGPT's value while keeping us moving forward.**
