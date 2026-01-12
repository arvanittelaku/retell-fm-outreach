# 🤖 Quick Questions for ChatGPT

## **Option 1: Quick Review (Copy This)**

```
I have a voice AI sales agent system prompt that keeps making the same mistakes despite explicit rules:

1. Value prop spacing: Says "tough.200+" instead of "tough. 200+" (missing space)
2. Incomplete sentences: Says "booked for Monday, and " (cuts off mid-sentence)
3. False availability: Says "Yes, we have availability on Saturday" BEFORE checking, then backtracks
4. Context: Doesn't understand "tomorrow" = "Saturday" when user says both

I have explicit "FORBIDDEN" phrases and "MANDATORY" rules, but the agent still makes these mistakes.

Questions:
1. Why aren't the rules being followed?
2. How can I make the rules stronger?
3. Are these LLM limitations I should accept?
4. What's the best way to enforce formatting rules in voice AI prompts?
5. Should I shorten the prompt? (Currently ~600 lines)

Goal: Make the agent sound professional and convincing, not broken.

Can you help me fix this?
```

---

## **Option 2: Detailed Analysis (Copy This)**

```
I'm building a voice AI sales agent using Retell.ai. The agent makes cold calls to book discovery appointments.

CRITICAL ISSUES:
1. Value prop spacing broken: "tough.200+" instead of "tough. 200+"
2. Incomplete sentences: "booked for Monday, and " (cuts off)
3. False availability confirmations: Says "Yes, we have availability" before checking
4. Poor context understanding: Doesn't connect "tomorrow" = "Saturday"

I have explicit rules with "FORBIDDEN" phrases, but the agent still makes these mistakes.

I need help:
1. Analyzing why rules aren't being followed
2. Making the rules stronger/more effective
3. Understanding if these are LLM limitations
4. Finding the best way to enforce formatting in voice AI
5. Optimizing prompt structure for voice AI

Can you review my prompt and provide specific fixes?
```

---

## **Option 3: Focused Question (Copy This)**

```
My voice AI agent keeps making formatting mistakes despite explicit rules:

- Says "tough.200+" instead of "tough. 200+" (missing space after period)
- Says "booked for Monday, and " (incomplete sentence)
- Says "Yes, we have availability" before checking calendar

I have "FORBIDDEN" phrases and "MANDATORY" rules, but they're not working.

What's the best way to enforce formatting rules in voice AI system prompts? Should I:
- Use different enforcement language?
- Structure the prompt differently?
- Accept these as LLM limitations?
- Use a different approach entirely?

Help!
```

---

## **What to Include When Asking:**

1. **The prompt** - Copy the entire `PROFESSIONAL_PROMPT_V10_FOR_RETELL.txt` content
2. **The issues** - List the 4 critical issues
3. **What you've tried** - Mention the "FORBIDDEN" phrases and "MANDATORY" rules
4. **Your goal** - Professionalism is everything, need to sound convincing

---

## **Tips for Getting Good Answers:**

1. **Be specific** - Show exact examples of what's wrong
2. **Ask focused questions** - Don't ask "fix everything", ask "how do I enforce spacing?"
3. **Provide context** - Mention it's for Retell.ai voice AI
4. **Show what you've tried** - Mention the rules you've already added
5. **Be clear about goals** - Professionalism > functionality

---

## **What to Do After Getting ChatGPT's Response:**

1. **Review the suggestions** - See if they make sense
2. **Test the changes** - Update the prompt and test
3. **Iterate** - If it doesn't work, ask ChatGPT follow-up questions
4. **Combine approaches** - Use ChatGPT's suggestions + our existing fixes

---

**Good luck! ChatGPT can provide fresh perspective and might catch things we've missed.**

