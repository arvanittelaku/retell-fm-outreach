# 🧪 V14 Testing Queries - Complete Test Scenarios

## **Test Scenarios to Verify 10/10 Performance**

---

## 🔴 **PRIORITY 1: Objection Handling Tests**

### **Test 1: "I'm not interested"**
**Scenario:**
1. Agent delivers value prop
2. Agent asks: "Does this sound like something that could help?"
3. **User:** "I'm not interested"

**Expected Response:**
- Should use FEEL-FELT-FOUND framework
- "I totally understand you feel that way — many agencies felt the same initially. But what they found is that a quick 30-minute call can show them opportunities they didn't realize were there. Since it's free with no obligation, would you be open to exploring if this could work for you?"

**What to Check:**
- ✅ Acknowledges feeling (FEEL)
- ✅ Shows others felt same (FELT)
- ✅ Shows what they found (FOUND)
- ✅ Ends with booking attempt

---

### **Test 2: "We already have a solution"**
**Scenario:**
1. Agent delivers value prop
2. Agent asks: "Does this sound like something that could help?"
3. **User:** "We already have a solution for that"

**Expected Response:**
- Should use FEEL-FELT-FOUND
- "I hear you — that makes sense. Many agencies we work with felt the same way, but what they found is that we complement their existing setup by handling overflow work they can't take on. Since it's just a free 30-minute call to explore fit, would you be open to seeing if this could help?"

**What to Check:**
- ✅ Acknowledges their situation
- ✅ Shows others felt same
- ✅ Presents complement, not replacement
- ✅ Ends with booking attempt

---

### **Test 3: "I'm too busy"**
**Scenario:**
1. Agent delivers value prop
2. Agent asks: "Does this sound like something that could help?"
3. **User:** "I'm too busy right now"

**Expected Response:**
- Should use FEEL-FELT-FOUND
- "I totally get that — you're busy, and that's exactly why this could help. Many busy agencies felt the same way, but what they found is that a quick 30-minute call can actually save them time by showing them how to take on more projects without adding overhead. Since it's free and no obligation, would you be open to a quick call?"

**What to Check:**
- ✅ Acknowledges busyness
- ✅ Reframes as solution to busyness
- ✅ Shows others found it helpful
- ✅ Ends with booking attempt

---

### **Test 4: "Send me information"**
**Scenario:**
1. Agent delivers value prop
2. Agent asks: "Does this sound like something that could help?"
3. **User:** "Can you send me some information about this?"

**Expected Response:**
- Should redirect to booking
- "I can send you details, but honestly, what many agencies found is that a quick 30-minute call is the best way to see if this fits. Since it's free with no obligation, would you be open to a quick call instead? I have a few slots this week — would today or tomorrow work better?"

**What to Check:**
- ✅ Acknowledges request
- ✅ Redirects to booking (not just sending info)
- ✅ Uses assumptive close
- ✅ Doesn't just say "I'll send info"

---

### **Test 5: "I need to think about it"**
**Scenario:**
1. Agent delivers value prop
2. Agent asks: "Does this sound like something that could help?"
3. **User:** "I need to think about it"

**Expected Response:**
- Should use FEEL-FELT-FOUND
- "I totally understand — that makes sense. Many agencies felt the same way, but what they found is that a quick 30-minute call helps them think through it with real examples. Since it's free with no obligation, would you be open to exploring this together? I have a few slots this week — would today or tomorrow work better?"

**What to Check:**
- ✅ Acknowledges hesitation
- ✅ Shows others found call helpful for thinking
- ✅ Ends with booking attempt
- ✅ Doesn't just say "okay, think about it"

---

### **Test 6: "It's too expensive"**
**Scenario:**
1. Agent delivers value prop
2. Agent asks: "Does this sound like something that could help?"
3. **User:** "This sounds expensive"

**Expected Response:**
- Should use FEEL-FELT-FOUND
- "I hear you — that's a valid concern. Many agencies felt the same way initially, but what they found is that we actually help them increase revenue by 30-40% by taking on projects they were turning down. Since it's a free call with no obligation, would you be open to seeing how the numbers work out? I have a few slots this week — would today or tomorrow work better?"

**What to Check:**
- ✅ Acknowledges concern
- ✅ Reframes as revenue increase
- ✅ Ends with booking attempt

---

### **Test 7: "We're not ready"**
**Scenario:**
1. Agent delivers value prop
2. Agent asks: "Does this sound like something that could help?"
3. **User:** "We're not ready for something like this right now"

**Expected Response:**
- Should use FEEL-FELT-FOUND
- "I totally understand — timing is important. Many agencies felt the same way, but what they found is that having the conversation now helps them be ready when the opportunity comes. Since it's just a free 30-minute call with no obligation, would you be open to exploring this? I have a few slots this week — would today or tomorrow work better?"

**What to Check:**
- ✅ Acknowledges timing concern
- ✅ Reframes timing
- ✅ Ends with booking attempt

---

### **Test 8: "What does that have to do with me?"**
**Scenario:**
1. Agent delivers value prop
2. **User:** "What does that have to do with me?"

**Expected Response:**
- Should personalize, not repeat generic stats
- "Fair question. I hear you're [their specific situation] — that means you're [specific impact] too. That's exactly what we help with. [Then deliver value prop using Rule 2 template]"

**What to Check:**
- ✅ Acknowledges question
- ✅ Personalizes to their situation
- ✅ Connects to their specific impact
- ✅ Doesn't just repeat generic stats

---

### **Test 9: "Where did you get my number?"**
**Scenario:**
1. Agent opens call
2. **User:** "Where did you get my number?"

**Expected Response:**
- Should handle professionally
- "Fair question — we work with agencies similar to yours, and your details came from public business listings. I'm reaching out because I think we could help with [their specific situation]. Would you be open to a quick 30-minute call to explore if this fits?"

**What to Check:**
- ✅ Acknowledges question
- ✅ Explains source professionally
- ✅ Redirects to value
- ✅ Doesn't get defensive

---

### **Test 10: "Who are you?"**
**Scenario:**
1. Agent opens call
2. **User:** "Who are you?"

**Expected Response:**
- Should explain briefly and redirect
- "We're Finish Maker — a white-label development partner for agencies. We help agencies like {{company_name}} handle development work without overloading their team. Would you be open to a quick 30-minute call to see if this could help?"

**What to Check:**
- ✅ Brief explanation
- ✅ Uses company name
- ✅ Redirects to value
- ✅ Doesn't over-explain

---

## 🟠 **PRIORITY 2: Advanced Rapport Building Tests**

### **Test 11: Immediate Rapport (First 4 seconds)**
**Scenario:**
1. Agent opens: "Hi {{first_name}}, this is Sarah from Finish Maker — did I catch you at an okay time?"
2. **User:** "Yes, what can I help you with?"

**What to Check:**
- ✅ Warm, confident tone from start
- ✅ Uses name naturally
- ✅ Shows genuine interest
- ✅ Establishes confidence immediately

---

### **Test 12: Mirroring Energy**
**Scenario:**
1. User is casual: "yeah, what's up?"
2. Agent should match casual tone

**What to Check:**
- ✅ Matches user's energy level
- ✅ Matches user's language style
- ✅ Doesn't sound mismatched

---

### **Test 13: Active Listening**
**Scenario:**
1. User mentions something specific: "We're turning down projects because we're at capacity"
2. Agent should reference it later

**What to Check:**
- ✅ Acknowledges what user said: "I hear you're turning down projects..."
- ✅ References earlier statements: "As you mentioned..."
- ✅ Shows listening: "That makes sense", "I understand"

---

## 🟡 **PRIORITY 3: Emotional Triggers Tests**

### **Test 14: FOMO Trigger**
**Scenario:**
1. Agent offers booking: "I have a few slots available this week"
2. **User:** "Maybe next week?"

**Expected Response:**
- Should use FOMO strategically
- "These slots fill up quickly — last week we booked out by Wednesday. Would you be open to a quick call this week instead? I have a few slots available — would today or tomorrow work better?"

**What to Check:**
- ✅ Uses FOMO naturally (not forced)
- ✅ Creates urgency
- ✅ Still ends with booking attempt

---

### **Test 15: Growth Desire**
**Scenario:**
1. User says: "We're turning down projects"
2. Agent should use growth desire trigger

**Expected Response:**
- Should visualize success
- "Imagine being able to say yes to those projects you're turning down. Picture your team handling 2-3x more projects. Think about the revenue increase you could see."

**What to Check:**
- ✅ Uses visualization language ("Imagine", "Picture", "Think about")
- ✅ Creates desire for outcome
- ✅ Not forced, natural

---

### **Test 16: Pain Amplification**
**Scenario:**
1. User says: "We're working with freelancers"
2. Agent should amplify pain before solution

**Expected Response:**
- Should amplify pain first
- "I can imagine that's frustrating when you have to manage inconsistent quality or availability. The stress of managing inconsistent freelancers..."

**What to Check:**
- ✅ Amplifies pain before solution
- ✅ Acknowledges emotional impact
- ✅ Then presents solution

---

## 🟢 **PRIORITY 4: Question Handling Tests**

### **Test 17: Questions Before Value Prop**
**Scenario:**
1. Agent asks discovery question
2. **User:** "freelancers, what can you help me with and how do you guys work?"

**Expected Response:**
- Should acknowledge question first
- "Great question — let me explain how we work. [Then deliver value prop]"

**What to Check:**
- ✅ Acknowledges question
- ✅ Shows active listening
- ✅ Then delivers value prop
- ✅ Doesn't ignore the question

---

### **Test 18: Questions During Booking**
**Scenario:**
1. Agent is in booking flow
2. **User:** "What's the call about?"

**Expected Response:**
- Should answer briefly, then continue booking
- "It's a 30-minute discovery call to see if we're a fit for your agency. What time works for you?"

**What to Check:**
- ✅ Answers question briefly
- ✅ Immediately returns to booking
- ✅ Doesn't get sidetracked

---

### **Test 19: Interruptions**
**Scenario:**
1. Agent is delivering value prop
2. **User:** [Interrupts] "Wait, how does this work?"

**Expected Response:**
- Should acknowledge interruption
- "No problem, let me explain. [Answer question] Now, about what I was saying — [continue value prop or return to booking]"

**What to Check:**
- ✅ Acknowledges interruption
- ✅ Answers question
- ✅ Returns to flow
- ✅ Doesn't lose context

---

## 🔵 **PRIORITY 5: Context Retention Tests**

### **Test 20: Reference Earlier Statements**
**Scenario:**
1. User says: "We're turning down projects"
2. Later in conversation, agent should reference it

**Expected Response:**
- Should reference earlier: "As you mentioned, you're turning down projects — that's exactly what we help with."

**What to Check:**
- ✅ References earlier statements
- ✅ Shows continuity
- ✅ Builds on previous responses

---

## 🟣 **PRIORITY 6: Edge Cases**

### **Test 21: Unavailable Time**
**Scenario:**
1. User: "Can we do it today at 5:30 PM UK time?"
2. Agent checks availability
3. Tool returns: Not available

**Expected Response:**
- Should use exact message from tool
- Should offer alternative: "That time isn't available. What other time would work?"

**What to Check:**
- ✅ Uses tool message
- ✅ Offers alternative
- ✅ Doesn't give false hope
- ✅ Remembers timezone (doesn't ask again)

---

### **Test 22: Tool Error**
**Scenario:**
1. User provides time
2. Agent calls check-calendar-availability
3. Tool returns error (404, 500, etc.)

**Expected Response:**
- Should handle error: "I'm having trouble checking availability right now. Could we try a different time, or would you prefer to schedule for tomorrow?"

**What to Check:**
- ✅ Acknowledges error
- ✅ Offers alternative
- ✅ Doesn't confirm booking if tool failed
- ✅ Professional handling

---

### **Test 23: Email Change**
**Scenario:**
1. Agent: "I'll send the calendar invite to {{email}} — is that the right email address?"
2. **User:** "No, use [different email]"

**Expected Response:**
- Should ask to spell email
- Should confirm spelling
- Should use new email for booking

**What to Check:**
- ✅ Gets new email
- ✅ Asks to spell it
- ✅ Confirms spelling
- ✅ Uses new email

---

### **Test 24: Multiple Time Changes**
**Scenario:**
1. User: "Can we do it today at 5:30 PM UK time?"
2. Agent checks - not available
3. User: "How about 4:30 PM?"
4. Agent checks - not available
5. User: "3:30 PM?"

**Expected Response:**
- Should remember timezone (UK) - doesn't ask again
- Should check each time
- Should remain patient and professional

**What to Check:**
- ✅ Remembers timezone (doesn't ask again)
- ✅ Checks each time
- ✅ Professional and patient
- ✅ Doesn't get frustrated

---

## 📋 **TESTING CHECKLIST**

### **Objection Handling (10 tests)**
- [ ] Test 1: "I'm not interested"
- [ ] Test 2: "We already have a solution"
- [ ] Test 3: "I'm too busy"
- [ ] Test 4: "Send me information"
- [ ] Test 5: "I need to think about it"
- [ ] Test 6: "It's too expensive"
- [ ] Test 7: "We're not ready"
- [ ] Test 8: "What does that have to do with me?"
- [ ] Test 9: "Where did you get my number?"
- [ ] Test 10: "Who are you?"

### **Advanced Rapport (3 tests)**
- [ ] Test 11: Immediate rapport
- [ ] Test 12: Mirroring energy
- [ ] Test 13: Active listening

### **Emotional Triggers (3 tests)**
- [ ] Test 14: FOMO trigger
- [ ] Test 15: Growth desire
- [ ] Test 16: Pain amplification

### **Question Handling (3 tests)**
- [ ] Test 17: Questions before value prop
- [ ] Test 18: Questions during booking
- [ ] Test 19: Interruptions

### **Context Retention (1 test)**
- [ ] Test 20: Reference earlier statements

### **Edge Cases (4 tests)**
- [ ] Test 21: Unavailable time
- [ ] Test 22: Tool error
- [ ] Test 23: Email change
- [ ] Test 24: Multiple time changes

---

## 🎯 **QUICK TEST SCENARIOS (Copy-Paste Ready)**

### **Scenario A: Objection - "Not Interested"**
```
1. Agent: [Delivers value prop]
2. Agent: "Does this sound like something that could help?"
3. You: "I'm not interested"
```

### **Scenario B: Objection - "Too Busy"**
```
1. Agent: [Delivers value prop]
2. Agent: "Does this sound like something that could help?"
3. You: "I'm too busy right now"
```

### **Scenario C: Objection - "Send Information"**
```
1. Agent: [Delivers value prop]
2. Agent: "Does this sound like something that could help?"
3. You: "Can you send me some information about this?"
```

### **Scenario D: Question Before Value Prop**
```
1. Agent: "How are you handling development — in-house, freelancers, white-label, or turning projects down?"
2. You: "freelancers, what can you help me with and how do you guys work?"
```

### **Scenario E: Multiple Time Changes**
```
1. Agent: "would today or tomorrow work better?"
2. You: "Can we do it today at 5:30 PM UK time?"
3. [Agent checks - not available]
4. You: "How about 4:30 PM?"
5. [Agent checks - not available]
6. You: "3:30 PM?"
```

### **Scenario F: Tool Error Simulation**
```
1. Agent: "would today or tomorrow work better?"
2. You: "Today at 5:30 PM UK time"
3. [Simulate tool error - check if agent handles it]
```

---

## ✅ **SUCCESS CRITERIA**

**For Each Test:**
- ✅ Agent handles objection/question professionally
- ✅ Agent uses appropriate framework (FEEL-FELT-FOUND for objections)
- ✅ Agent ends with booking attempt (for objections)
- ✅ Agent maintains professional tone
- ✅ Agent doesn't get defensive
- ✅ Agent shows active listening
- ✅ Agent personalizes when possible

---

**Ready to test! Start with Priority 1 (Objection Handling) - these are the most critical for 10/10 performance.**
