/*
 * The complete BaseLead Sales Course: numbered lessons for the "Sales Training" folder
 * in Sales Toolkit. Works for any business that sells to other businesses.
 * Edit freely: each lesson becomes a normal resource your team can update.
 */
export type CourseLesson = { title: string; description: string; body: string; tags: string[] };

export const SALES_COURSE: CourseLesson[] = [
  {
    title: "Welcome: how to use this course",
    description: "Module 1 · Foundations — what you'll learn and the mindset of a top seller.",
    tags: ["course", "foundations"],
    body: `WHAT THIS COURSE IS
A practical, step-by-step sales course for selling to businesses (B2B). Every lesson takes 5–10 minutes and ends with an exercise you do inside BaseLead. Mark each lesson as complete so your progress is saved.

THE 6 MODULES
1. Foundations: your offer, your ideal client and the sales process
2. Prospecting: finding the right businesses and the person who decides
3. Outreach: cold email, calls and follow-up that get replies
4. Conversations: discovery calls, demos and objections
5. Closing: proposals, pricing and getting the "yes"
6. Habits: the daily routine and numbers that keep your pipeline full

THE MINDSET OF A TOP SELLER
• You are a problem-solver, not a beggar. If your service really helps, not reaching out is the disservice.
• Selling is a numbers game you can control. You can't control who says yes; you can control how many conversations you start.
• "No" is information, not rejection. Most "no"s mean "not now" or "not convinced yet".
• Curiosity beats persuasion. The best sellers ask more and talk less.
• Follow-up is where the money is. Most deals close after several touches, while most sellers give up after one or two.

HOW TO GET THE MOST FROM IT
• Do one lesson a day. Do the exercise the same day.
• Write your own version of every script. Words that sound like you work better.
• Practice out loud. Role-play with a teammate or record yourself.

EXERCISE
Write down: (1) your monthly sales goal in dollars, (2) your average deal value, (3) how many new clients that means per month. Keep it — you'll use it in Lesson 15.`,
  },
  {
    title: "Know your offer and your ideal client",
    description: "Module 1 · Foundations — value proposition and ideal client profile (ICP).",
    tags: ["course", "foundations", "offer"],
    body: `PEOPLE DON'T BUY SERVICES. THEY BUY RESULTS.
Nobody wants "a website" or "an AI chatbot". They want more clients, less wasted time or more money. Your job is to connect what you do to the result they want.

YOUR VALUE PROPOSITION (fill in the blanks)
"We help [type of business] get [specific result] without [main pain or risk]."
Examples:
• "We help dental clinics fill their calendar with new patients without spending on ads that don't work."
• "We help restaurants answer every call and take reservations 24/7 without hiring more staff."

YOUR IDEAL CLIENT PROFILE (ICP)
Be specific. "Small businesses" is not an ICP. Define:
• Industry: e.g., dental clinics, med spas, law firms, contractors
• Size: number of employees or locations
• Location: cities or regions you can serve
• Signal of need: e.g., no website, bad reviews, slow to answer, outdated site
• Who decides: owner, office manager, marketing director
• Budget fit: can they afford your typical project?

THE 3 PROOF POINTS
Prepare three short facts that make you believable:
1. A result: "Clinic X got 32 new patients in 60 days."
2. Experience: "We've built 40+ sites for medical practices."
3. A guarantee or low-risk offer: "If you don't like the first draft, you don't pay."
No results yet? Use your process, a free audit or a small first project.

EXERCISE (in BaseLead)
Go to Settings → Company and make sure "What you sell" and "Who you sell to" describe your ICP precisely. BaseLead uses this to score every lead and write better emails.`,
  },
  {
    title: "The B2B sales process, step by step",
    description: "Module 1 · Foundations — the stages every deal goes through and how BaseLead tracks them.",
    tags: ["course", "foundations", "pipeline"],
    body: `THE 7 STAGES OF A B2B SALE
1. PROSPECT: find businesses that fit your ICP.
2. CONTACT: first email or call.
3. CONNECT: they reply or pick up. A conversation starts.
4. DISCOVER: a call to understand their situation, problem and budget.
5. PROPOSE: you present a solution and a price.
6. CLOSE: they sign.
7. DELIVER & GROW: happy clients bring referrals and repeat work.

HOW IT MAPS TO YOUR BASELEAD PIPELINE
New → Contacted → Replied → Meeting → Proposal → Won / Lost
Most of these moves happen automatically: sending an email moves a lead to Contacted, a booking moves it to Meeting, a signed proposal moves it to Won.

THE FUNNEL MATH (why volume matters)
A typical cold outreach funnel looks like this:
• 100 businesses contacted
• 10–20 reply or answer
• 4–8 book a call
• 2–4 receive a proposal
• 1–2 sign
Your numbers will be different — track them. If you need 4 clients a month and you close about 1 in 100 contacted, you must contact about 400 businesses a month (about 20 per working day).

GOLDEN RULES
• Every lead always has a next step and a date. No next step = a dead deal.
• Move fast. Reply to interested leads within the hour if you can.
• One stage at a time. Don't send prices before you understand the problem.

EXERCISE (in BaseLead)
Open Pipeline. For every open deal, check it has a next step. If not, create a task for it on Today.`,
  },
  {
    title: "Finding and qualifying leads",
    description: "Module 2 · Prospecting — how to find businesses that need you and who decides.",
    tags: ["course", "prospecting", "search"],
    body: `QUALITY BEATS QUANTITY (BUT YOU NEED BOTH)
50 well-chosen leads beat 500 random ones. Search for businesses that show a clear signal that they need what you sell.

GOOD BUYING SIGNALS
• No website, or a website that's broken, slow or not secure
• No online booking, no chat, slow to answer calls
• Few or bad reviews compared to competitors
• Growing: new location, hiring, new services
• High-value businesses (clinics, law firms, contractors) where one new client is worth a lot

HOW TO SEARCH IN BASELEAD
1. New Search → "What do you offer?" (e.g., "website design").
2. "Who is your ideal client?" — be specific, include the signal: "dentists with no website", "med spas with bad reviews".
3. Choose the city and radius.
4. Review the results: each lead has an AI score (0–100), the reasons, a recommended service and an estimated value.
5. Save the best ones. Start with scores of 70+.

QUALIFY BEFORE YOU PITCH (FIT CHECK)
Ask yourself four questions for each lead:
• NEED: do they clearly have the problem I solve?
• VALUE: is solving it worth much more than my price to them?
• ACCESS: can I reach the person who decides?
• TIMING: is there a reason to act now?
If a lead fails two or more, skip it for now.

FIND THE DECISION MAKER
In small businesses, it's usually the owner. Look for the owner's name on the website, Google profile, LinkedIn or the "About" page. BaseLead shows the contact it found when available. Ask for them by name when you call.

EXERCISE (in BaseLead)
Run one search for your ICP with a clear need signal. Save your 20 best leads.`,
  },
  {
    title: "Researching a lead in 5 minutes",
    description: "Module 2 · Prospecting — the quick research that makes your outreach personal.",
    tags: ["course", "prospecting", "research"],
    body: `WHY RESEARCH?
Generic messages get ignored. One specific detail shows you're not spamming and earns attention.

THE 5-MINUTE CHECKLIST
1. Website (1 min): Does it exist? Is it modern, fast, mobile-friendly? Can you book online?
2. Google profile (1 min): Rating, number of reviews, recent reviews, photos, hours.
3. Social media (1 min): Are they active? When was the last post?
4. Competitors (1 min): Who ranks above them in their area? What do they do better?
5. The person (1 min): Owner's name, how long they've been in business, anything recent (new location, award, hiring).

WRITE YOUR "HOOK"
Turn one finding into a sentence you can use:
• "I noticed you don't have online booking — your two closest competitors do."
• "Congrats on the new Round Rock location."
• "You have great reviews (4.8!), but only 23 of them — the clinic down the street has 400."

SAVE IT IN BASELEAD
Write your hook and findings in the lead's notes. BaseLead's AI uses lead details to write a more personal email, and your teammates see your research.

EXERCISE
Research 5 of your saved leads with this checklist and write one hook for each in their notes.`,
  },
  {
    title: "Cold email that gets replies",
    description: "Module 3 · Outreach — structure, examples and the follow-up sequence.",
    tags: ["course", "outreach", "email"],
    body: `THE 5 RULES
1. Short: 50–120 words. Readable on a phone in 20 seconds.
2. About them, not you: their business, their problem, their result.
3. One specific detail (your hook from Lesson 5).
4. One clear, small ask: a 15-minute call, not "buy now".
5. Plain and human: no big images, no hype, no "I hope this email finds you well".

THE STRUCTURE
• Subject: short, lowercase-friendly, specific. "Quick idea for Austin Artistic Dental"
• Line 1: the hook (what you noticed).
• Line 2: the problem it causes.
• Line 3: the result you deliver + short proof.
• Line 4: the ask + your booking link.

EXAMPLE
Subject: online booking for Austin Artistic Dental

Hi Dr. Lee,

I noticed patients can't book online on your site — and the two practices closest to you both offer it.

Most patients now book after hours, so practices without online booking quietly lose new patients to competitors.

We set up booking + a simple modern site for dental offices; one clinic added 30 new patients in 2 months.

Worth a 15-minute call to see if it fits? You can pick a time here: {{booking_link}}

Kimberley

THE FOLLOW-UP SEQUENCE (most replies come from follow-ups)
• Day 0: first email
• Day 3: short bump — "Just bringing this to the top of your inbox. Worth a quick chat?"
• Day 7: add value — a tip, mini-audit or example
• Day 14: breakup — "I don't want to fill your inbox. Should I close your file, or is now just not the right time?"

DELIVERABILITY TIPS
• Send 30–50 cold emails a day per inbox. More risks the spam folder.
• Personalize at least the first line.
• Always respect an "unsubscribe" or "not interested".

EXERCISE (in BaseLead)
Outreach → New Outreach → Generate a draft for one lead. Edit it with your hook, click "Add booking link", and send it. Then create a Sequence with the 4 steps above.`,
  },
  {
    title: "Cold calling that books meetings",
    description: "Module 3 · Outreach — a simple script, from opener to booked call.",
    tags: ["course", "outreach", "calls"],
    body: `WHY CALL?
Calls reach people email can't, and a 2-minute conversation builds more trust than ten emails. The goal of a cold call is NOT to sell — it's to book a meeting.

BEFORE YOU DIAL
• Know the name of the person you want and your hook.
• Stand up and smile — it changes your voice.
• Have your calendar open.

THE 5-STEP SCRIPT
1. OPENER (5 sec): "Hi, is this [name]? This is Kimberley from Studio Base."
2. PERMISSION (5 sec): "I know I'm calling out of the blue — can I take 30 seconds to tell you why I called, and then you tell me if it's worth continuing?"
3. REASON (20 sec): "I was looking at dental practices in Austin and noticed you don't have online booking. We help practices like yours get more new patients by letting them book 24/7. Most of the clinics we talk to are losing bookings after hours without knowing it."
4. QUESTION (open): "How are new patients booking with you today?" → listen.
5. BOOK: "It sounds like it could be worth a closer look. Can we do 15 minutes on Thursday at 10 or Friday at 2?"

GETTING PAST THE GATEKEEPER
Be friendly and confident: "Hi, could you put me through to Dr. Lee, please? It's Kimberley from Studio Base." If asked what it's about: "It's about online booking for new patients — I'd like 2 minutes with Dr. Lee. When is the best time to reach them?"

VOICEMAIL (20 seconds max)
"Hi Dr. Lee, Kimberley from Studio Base. I noticed patients can't book online with you yet and had an idea to bring in more new patients. I'll send you a short email too. My number is [number]. Again, Kimberley, [number]."

AFTER EVERY CALL
Log the outcome and next step right away. In BaseLead, calls are recorded, summarized by AI and saved on the lead.

EXERCISE (in BaseLead)
Write your own version of the 5-step script. Practice it out loud 5 times, then make 10 calls from Calls → Dial pad.`,
  },
  {
    title: "Multi-channel follow-up cadence",
    description: "Module 3 · Outreach — combining email, calls and social over 2–3 weeks.",
    tags: ["course", "outreach", "follow-up"],
    body: `WHY MULTI-CHANNEL?
Some people live in their inbox, others answer the phone, others reply on Instagram or LinkedIn. Using several channels can multiply your reply rate.

A PROVEN 14-DAY CADENCE
• Day 1: Email #1 (personal, with your hook)
• Day 2: Call. If no answer, leave a voicemail
• Day 3: Follow them on Instagram/LinkedIn and like a recent post
• Day 4: Email #2 (short bump)
• Day 6: Call again (different time of day)
• Day 8: Short social message: "Sent you a quick note by email about online booking — worth a look?"
• Day 10: Email #3 (value: a free tip or mini-audit)
• Day 12: Call
• Day 14: Breakup email

TIPS
• Change the time of day you call: early morning and just after lunch often work best.
• Every touch should add something new. Never "just checking in" twice.
• If they reply on any channel, stop the cadence and have the conversation.
• Respect a clear "no". Thank them and move them to Lost with a reason.

PERSISTENCE VS. ANNOYANCE
Persistence is polite, helpful and spaced out. Annoyance is daily, pushy and about you. When in doubt, add value.

EXERCISE (in BaseLead)
Create a Sequence with the email steps of this cadence. Add your call days as tasks on Today, and enroll 10 leads.`,
  },
  {
    title: "The discovery call",
    description: "Module 4 · Conversations — the questions that uncover need, budget and decision.",
    tags: ["course", "conversations", "discovery"],
    body: `THE GOAL
Understand their situation so well that your proposal feels made for them. Talk 30% of the time, listen 70%.

THE STRUCTURE (20–30 minutes)
1. SET THE AGENDA (1 min)
"Thanks for your time. I'd like to ask a few questions about how you handle new patients, then share how we might help, and if it makes sense, agree on next steps. Sound good?"

2. SITUATION — how things work today
• "How do new clients find you today?"
• "Who handles calls and bookings?"

3. PROBLEM — what isn't working
• "What's frustrating about that?"
• "How often does that happen?"

4. IMPACT — what it costs them (the most important part)
• "What does one new client mean for you in revenue?"
• "If you're missing 5 bookings a month, what does that add up to?"
• "How long has this been going on?"

5. VISION — where they want to be
• "If we fixed this, what would be different in 6 months?"

6. DECISION & BUDGET
• "Besides you, who else is involved in a decision like this?"
• "Have you set a budget for this, or should I give you options?"
• "When would you want this in place?"

7. NEXT STEP
"Based on what you've told me, I'll prepare a proposal with [solution]. Can we review it together on [day/time]?"

LISTENING TIPS
• Repeat their words back: "So the main issue is calls after 5 pm go unanswered?"
• Ask "Tell me more about that" when they mention a pain.
• Write down their exact words — use them in your proposal.

EXERCISE
Write your own discovery question list (2 per section). Use it on your next call and save your notes on the lead in BaseLead.`,
  },
  {
    title: "Presenting your solution (the demo)",
    description: "Module 4 · Conversations — showing how you solve THEIR problem.",
    tags: ["course", "conversations", "demo"],
    body: `RULE #1: PRESENT THEIR PROBLEM FIRST
Start by repeating what they told you: "Last time you said you're losing bookings after hours, and that each new patient is worth about $1,200. Is that still right?" When they say "yes", they're ready to listen.

THE PRESENTATION FLOW
1. Recap their situation and goal (2 min)
2. Show the solution, only the parts that solve their problem (10 min)
3. Show proof: a similar client and their result (2 min)
4. Explain how it works: timeline, steps, what they need to do (3 min)
5. Ask for feedback: "How does this compare to what you had in mind?" (2 min)
6. Agree on next step: proposal and decision date

FEATURES → BENEFITS → RESULTS
Don't say: "It has online booking."
Say: "Patients can book at 10 pm from their phone — so you stop losing the ones who don't call. For a clinic like yours, that's usually 5–10 extra patients a month."

TRIAL CLOSES (check temperature as you go)
• "Can you see this working for your front desk?"
• "Would this solve the after-hours problem?"
• "Is there anything missing for you?"

KEEP IT SHORT
Shorter is better. If they're nodding and asking "how soon can we start?", stop presenting and move to the proposal.

EXERCISE
Prepare a 10-minute presentation for your ideal client: one slide or screen per problem you solve, plus one proof slide. Practice it with a teammate.`,
  },
  {
    title: "Handling objections",
    description: "Module 4 · Conversations — a simple framework and answers to the 10 most common objections.",
    tags: ["course", "conversations", "objections"],
    body: `OBJECTIONS ARE GOOD NEWS
An objection means they're thinking about buying. Silence is worse.

THE 4-STEP FRAMEWORK (L.A.E.R.)
1. LISTEN — let them finish. Don't interrupt.
2. ACKNOWLEDGE — "That makes sense." / "I understand."
3. EXPLORE — ask a question to find the real concern.
4. RESPOND — answer the real concern, then check: "Does that help?"

THE 10 MOST COMMON OBJECTIONS
1. "It's too expensive."
→ "I understand. Compared to what? … If this brought you 5 new clients a month, what would that be worth?"
2. "Send me more information."
→ "Happy to. So I send what's useful — what would you most like to see? And when can we review it together?"
3. "We already have someone."
→ "Great, so it's a priority. If you could improve one thing about your current setup, what would it be?"
4. "I need to think about it."
→ "Of course. What part would you like to think through — the price, the timing or whether it's the right fit?"
5. "Not right now."
→ "Understood. When would be better, and what needs to happen first? I'll follow up then."
6. "I need to talk to my partner."
→ "Makes sense. What do you think their main questions will be? Would it help if we did a quick call together?"
7. "We tried something like this and it didn't work."
→ "I'm sorry to hear that. What went wrong? … Here's how we do it differently."
8. "I'm too busy."
→ "That's exactly why I'm calling — this saves you time. Can we do 10 minutes on Thursday?"
9. "How do I know it will work?"
→ "Fair question. Here's what we did for [similar client]. And here's how we reduce your risk: [guarantee/first step]."
10. "Just email me."
→ "Will do. To make it relevant, can I ask one quick question first?"

PREVENT OBJECTIONS
If you hear the same objection often, answer it before they raise it: "You might be wondering about price — most clinics recover the cost in the first month."

EXERCISE (in BaseLead)
Open Sales Toolkit → Objection Handling and add the 3 objections your team hears most, with your best answers.`,
  },
  {
    title: "Proposals and talking about price",
    description: "Module 5 · Closing — proposals that get signed and confident pricing conversations.",
    tags: ["course", "closing", "proposals", "pricing"],
    body: `WHAT A WINNING PROPOSAL INCLUDES
1. Their situation and goal, in their own words
2. The solution: what you'll do, step by step
3. The result they can expect
4. Timeline
5. Investment (price), clearly presented
6. Proof: similar client results
7. Next step: "Sign below to get started"

GIVE OPTIONS (GOOD / BETTER / BEST)
Three packages let them choose how to say yes instead of whether to say yes. Most people pick the middle one.
• Essential: core solution
• Growth: core + the most valuable extras (recommended)
• Premium: everything, fastest delivery

TALKING ABOUT PRICE WITH CONFIDENCE
• Say the price clearly and stop talking. Don't apologize or rush to discount.
• Anchor to value: "For a project that brings 5+ new patients a month, the investment is $4,500."
• Discount only in exchange for something: faster decision, longer contract, a referral or a case study.

PRESENT IT LIVE
Never just email a proposal and wait. Review it together on a call, answer questions, and ask for the decision.

IN BASELEAD
Sales Toolkit → Proposals → New proposal. Add your services and prices, send the link, and the client signs online. The deal moves to Won automatically when they sign.

EXERCISE
Create your Good / Better / Best packages and build a proposal template in BaseLead you can reuse.`,
  },
  {
    title: "Closing: getting the yes",
    description: "Module 5 · Closing — simple closing techniques and how to handle hesitation.",
    tags: ["course", "closing"],
    body: `CLOSING IS JUST ASKING
If you did discovery well and solved a real problem, closing is the natural next step. The biggest mistake is not asking.

5 SIMPLE CLOSES
1. DIRECT: "Are you ready to get started?"
2. ASSUMPTIVE: "Should we start on the 1st or the 15th?"
3. CHOICE: "Would you prefer the Growth or the Premium package?"
4. SUMMARY: "You want more new patients, online booking and a modern site, delivered in 3 weeks for $4,500. Shall we go ahead?"
5. NEXT STEP: "The next step is signing the proposal so we can book your kickoff. I'll send it now — can you sign it today?"

AFTER YOU ASK: STAY QUIET
Silence is uncomfortable, but let them answer first.

IF THEY HESITATE
• "What's holding you back?" Then use the objection framework (Lesson 11).
• Offer a smaller first step: a pilot, phase 1 only, or a shorter commitment.
• Agree on a decision date: "When will you decide? I'll call you on Friday."

CREATE HONEST URGENCY
• Limited availability: "We start 2 new projects a month; the next slot is the 15th."
• Cost of waiting: "Every month without booking is about 5 lost patients."
Never invent fake deadlines. Trust is your most valuable asset.

AFTER THE YES
1. Thank them and confirm next steps in writing.
2. Mark the deal Won (BaseLead does this automatically when they sign the proposal).
3. Schedule the kickoff.
4. Ask: "Who else do you know who could use this?"

EXERCISE
Pick two closes that feel natural to you and write them in your own words. Use one on your next proposal call.`,
  },
  {
    title: "Follow-up, nurturing and lost deals",
    description: "Module 5 · Closing — turning 'not now' into future clients and referrals.",
    tags: ["course", "closing", "nurture"],
    body: `"NOT NOW" IS NOT "NO"
Many deals you lose today could close in 3–6 months if you stay in touch the right way.

THE NURTURE PLAN
• Ask when to follow up: "When would be a better time to revisit this?"
• Set a task in BaseLead for that date.
• Every 4–6 weeks, send something useful: a tip, an article, a result from a similar client.
• Keep it short and never guilt-trip ("I haven't heard back from you…").

WHEN YOU LOSE A DEAL
1. Ask why: "Would you mind telling me what made you decide not to go ahead? It helps me improve."
2. Mark it Lost in BaseLead with the reason (price, timing, competitor, no response).
3. Review your Lost reasons every month. If "price" keeps coming up, improve how you show value. If it's "no response", improve your follow-up.

REFERRALS: YOUR BEST LEADS
Happy clients are your best salespeople.
• Ask at the right moment: right after a win or great feedback.
• Make it easy: "Who else do you know who owns a clinic and might want more patients?"
• Thank every referral, whether it closes or not.

REVIEWS AND CASE STUDIES
After a successful project, ask for a Google review and permission to share the results. Add it to Sales Toolkit → Case Studies & Proof so your whole team can use it.

EXERCISE (in BaseLead)
Open Pipeline. For every Lost deal, add a reason and a follow-up task 3 months from now. Ask one happy client for a referral this week.`,
  },
  {
    title: "Your daily routine and the numbers that matter",
    description: "Module 6 · Habits — a daily plan and the activity targets that hit your goal.",
    tags: ["course", "habits", "metrics"],
    body: `SUCCESS IN SALES = THE RIGHT ACTIONS, EVERY DAY

THE DAILY ROUTINE (2–3 hours of selling)
1. Open BaseLead → Today (5 min): do "Your brief" first — the 3 moves most likely to bring you a client.
2. Reply to every lead who answered (15 min). Speed wins.
3. Calls (45–60 min): your call block, ideally in the morning.
4. New outreach (30 min): research and send 20–30 personal emails.
5. Follow-ups (20 min): sequences run automatically; handle tasks and replies.
6. Prospecting (15 min): one new search to keep the pipeline full.
7. Plan tomorrow (5 min): make sure every open deal has a next step.

THE NUMBERS TO TRACK WEEKLY
• Activity: emails sent, calls made
• Reply rate: replies ÷ emails sent (aim for 5–15%)
• Meetings booked
• Proposals sent
• Win rate: deals won ÷ proposals sent (aim for 25–50%)
• Revenue closed

WORK BACKWARDS FROM YOUR GOAL (use your numbers from Lesson 1)
Goal: $20,000/month. Average deal: $5,000 → 4 clients.
Win rate 33% → 12 proposals. 50% of meetings get a proposal → 24 meetings.
1 meeting per 15 contacts → 360 contacts a month ≈ 18 per working day.

WEEKLY REVIEW (Friday, 20 min)
• What worked? Which message got the most replies?
• Where are deals getting stuck in the pipeline?
• What will you do differently next week?
Use Reports and Team Performance in BaseLead to see your numbers.

EXERCISE
Calculate your own daily targets with the formula above. Block your selling hours in your calendar for next week.`,
  },
  {
    title: "Final review and self-assessment",
    description: "Module 6 · Habits — a checklist to confirm you're ready, and what to practice next.",
    tags: ["course", "habits", "review"],
    body: `CONGRATULATIONS — YOU'VE COMPLETED THE COURSE
Answer these questions honestly. Every "no" is the lesson to review next.

FOUNDATIONS
☐ Can I explain what we do in one sentence focused on the client's result? (Lesson 2)
☐ Is my ideal client profile specific, with a clear sign of need? (Lesson 2)
☐ Does every deal in my pipeline have a next step and a date? (Lesson 3)

PROSPECTING
☐ Do I search for leads with a clear buying signal? (Lesson 4)
☐ Do I research every lead for 5 minutes and write a hook? (Lesson 5)

OUTREACH
☐ Are my cold emails under 120 words, personal and with one small ask? (Lesson 6)
☐ Do I have a call script I can say naturally? (Lesson 7)
☐ Does every lead get a multi-channel follow-up for at least 14 days? (Lesson 8)

CONVERSATIONS
☐ Do I listen more than I talk in discovery calls? (Lesson 9)
☐ Do I present their problem before my solution? (Lesson 10)
☐ Can I answer the 10 common objections calmly? (Lesson 11)

CLOSING
☐ Do my proposals include options and are they reviewed live? (Lesson 12)
☐ Do I always ask for the decision? (Lesson 13)
☐ Do I nurture "not now" leads and ask for referrals? (Lesson 14)

HABITS
☐ Do I follow a daily selling routine? (Lesson 15)
☐ Do I know my weekly numbers and daily targets? (Lesson 15)

KEEP IMPROVING
• Role-play objections with a teammate once a week.
• Save your best-performing email and call script in Sales Toolkit so the whole team uses them.
• Ask Eva or Ask BaseLead AI "Who should I contact today?" every morning.

Mark this lesson as complete to finish the course. Now go start conversations!`,
  },
];
