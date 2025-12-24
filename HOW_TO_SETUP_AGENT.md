# 🎯 How to Setup Finish Maker Voice Agent in Retell.ai

## ✅ Perfect Solution: Split System Prompt + Base Knowledge

You're absolutely right! Too much information in the system prompt can cause:
- ❌ Token limitations
- ❌ Hallucination risk
- ❌ Overwhelming the agent

**Solution:** Split into two parts:
1. **System Prompt** (Concise) - Core instructions and behavior
2. **Base Knowledge** (Detailed) - FAQs, process explanations, examples

---

## 📋 Files Created

### 1. `AGENT_SYSTEM_PROMPT_CONCISE.md`
**Purpose:** Core instructions, behavior, and key rules
**Size:** ~150 lines (concise)
**Use:** Paste into Retell.ai → Agent Settings → System Prompt

### 2. `AGENT_BASE_KNOWLEDGE.md`
**Purpose:** Detailed FAQs, process explanations, examples
**Size:** ~500+ lines (detailed reference)
**Use:** Upload to Retell.ai → Base Knowledge / Knowledge Base

---

## 🚀 Setup Steps in Retell.ai

### Step 1: Set System Prompt

1. Go to **Retell.ai Dashboard**
2. Open your **Voice Agent** settings
3. Find **"System Prompt"** or **"Agent Instructions"** section
4. **Copy entire content** from `AGENT_SYSTEM_PROMPT_CONCISE.md`
5. **Paste** into the System Prompt field
6. **Save**

**What this does:**
- Sets the agent's personality and behavior
- Defines core rules and approach
- Tells agent how to use base knowledge
- Keeps instructions concise to avoid token issues

---

### Step 2: Upload Base Knowledge

1. In **Retell.ai Dashboard** → Your Agent
2. Find **"Base Knowledge"** or **"Knowledge Base"** section
   - (This might be called "Documents", "Knowledge", or "RAG" in some versions)
3. **Upload** `AGENT_BASE_KNOWLEDGE.md` as a document
   - OR copy/paste the content if there's a text field
4. **Save**

**What this does:**
- Provides detailed information for answering questions
- Contains all FAQs and process explanations
- Agent references this when answering questions
- Reduces hallucination risk by having accurate information

---

## 🎯 How It Works Together

### System Prompt (Concise)
- **Tells agent:** "You are Sarah, call agencies, book discovery calls"
- **Sets rules:** "Always emphasize FREE, always mention white-label"
- **Defines behavior:** "Answer questions using base knowledge"

### Base Knowledge (Detailed)
- **Provides answers:** "How does white-labeling work? → [Detailed answer]"
- **Explains process:** "4-phase process → [Full explanation]"
- **Gives examples:** "Example conversations → [Complete examples]"

**Result:** Agent has concise instructions + detailed knowledge = Best of both worlds!

---

## ✅ Benefits of This Approach

### Before (All in System Prompt):
- ❌ Too long (500+ lines)
- ❌ Risk of token limits
- ❌ Higher hallucination risk
- ❌ Harder to update

### After (Split Approach):
- ✅ System prompt concise (~150 lines)
- ✅ Base knowledge detailed but separate
- ✅ Lower hallucination risk
- ✅ Easier to update knowledge
- ✅ Better performance

---

## 🔍 Verification Checklist

After setup, verify:

- [ ] System Prompt is concise (~150 lines)
- [ ] Base Knowledge is uploaded/added
- [ ] Agent mentions "white-label services for agencies"
- [ ] Agent explains 4-phase process when asked
- [ ] Agent answers FAQ questions correctly
- [ ] Agent emphasizes "FREE 30-minute discovery call"
- [ ] Agent sounds professional and convincing

---

## 📝 Quick Reference

| File | Purpose | Where to Use |
|------|---------|--------------|
| `AGENT_SYSTEM_PROMPT_CONCISE.md` | Core instructions | Retell.ai → System Prompt |
| `AGENT_BASE_KNOWLEDGE.md` | Detailed FAQs & info | Retell.ai → Base Knowledge |

---

## 🎯 Summary

**System Prompt = What to do (behavior)**
**Base Knowledge = What to know (information)**

This split approach:
- ✅ Reduces token usage
- ✅ Prevents hallucination
- ✅ Makes updates easier
- ✅ Improves agent performance

**Ready to test!** 🚀

