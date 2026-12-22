import { SALES_COURSE } from "@/components/resources/sales-course";

/* Model proposals and package sheets reps copy from (proposals are made in Proposals). */
export const PROPOSAL_EXAMPLES: {
  name: string;
  emoji: string;
  description: string;
  items: { title: string; description: string; body: string; tags: string[] }[];
} = {
  name: "Proposal examples",
  emoji: "📑",
  description: "Model proposals and package sheets your team can copy from. Managers: upload your best proposals here.",
  items: [
    {
      title: "Model proposal: what a winning proposal looks like",
      description: "A complete example to copy. Replace the brackets with your own client and offer.",
      tags: ["proposal", "example", "template"],
      body: `HOW TO USE THIS FOLDER
• Managers: upload your best real proposals (PDF), package sheets and pricing one-pagers here.
• Reps: open an example, copy the structure, then create the proposal from the deal (Pipeline → open the deal → Create proposal). The client and value are filled in for you.

THE STRUCTURE THAT WINS
1. Title: "[Result] for [Client company]", not "Proposal #123".
2. Their situation, in their words: what they told you on the call.
3. The goal: the result they want and by when.
4. The plan: what you'll do, step by step.
5. Investment: line items with clear names, and the total.
6. Why us: one or two lines of proof.
7. Next step and valid-until date.

EXAMPLE
Title: Cleaner offices and happier staff for [Parkside Medical Group]

Your situation
You told us your current cleaning company misses areas, your patients have mentioned it in reviews, and your office manager spends hours each week checking the work.

The goal
A spotless office every morning, with no time spent checking, starting [date].

The plan
1. Walk-through and custom checklist for each room (week 1)
2. Nightly cleaning, Monday to Friday, by the same trained team
3. Photo report every morning and a monthly quality visit

Investment
• Nightly office cleaning (Mon–Fri) .......... $[2,400] / month
• Deep clean of floors (quarterly) ............ $[450] / quarter
• Setup and walk-through ...................... included

Why us
[Number] medical offices trust us; average rating [4.9] stars. 30-day satisfaction guarantee.

Next step
Sign online below and we start on [date]. This proposal is valid until [date].

CHECKLIST BEFORE YOU SEND
☐ Uses the client's own words about their problem
☐ One clear total, no surprises
☐ A start date and a valid-until date
☐ Reviewed with the client on a call, not just emailed`,
    },
  ],
};

/* Ready-to-edit starting content for a new Sales Toolkit. Brackets are placeholders. */
export const STARTER_KIT: {
  name: string;
  emoji: string;
  description: string;
  is_course?: boolean;
  items: { title: string; description: string; body: string; tags: string[] }[];
}[] = [
  {
    name: "Sales Pitch",
    emoji: "🎤",
    description: "How we introduce ourselves and our offer.",
    items: [
      {
        title: "30-second elevator pitch (template)",
        description: "Edit with your own offer and results.",
        tags: ["pitch", "template"],
        body: `We help [type of business] in [city/industry] [main result] without [main pain].

Most [ideal clients] we talk to struggle with [problem 1] and [problem 2]. We fix that with [your product/service], so they [measurable outcome] in [timeframe].

For example, [client] went from [before] to [after].

Would it make sense to look at whether we could do the same for you?`,
      },
      {
        title: "Discovery call script (template)",
        description: "Questions to qualify a lead in 15–20 minutes.",
        tags: ["call", "script", "template"],
        body: `1. OPENING (1 min)
"Thanks for your time, [name]. The goal today is to understand how you handle [area] and see if we can help. Sound good?"

2. SITUATION
- How are you handling [area] today?
- Who is involved in that?

3. PROBLEM
- What's not working as well as you'd like?
- What does that cost you each month (time, money, clients)?

4. IMPACT & PRIORITY
- If nothing changes in 6 months, what happens?
- How important is solving this right now (1–10)?

5. DECISION
- Who else is involved in a decision like this?
- What budget range are you working with?
- What's your timeline?

6. NEXT STEP
"Based on what you shared, the next step is [demo/proposal]. Does [day/time] work?"`,
      },
    ],
  },
  {
    name: "Objection Handling",
    emoji: "🛡️",
    description: "Proven answers to the most common objections.",
    items: [
      {
        title: "Top objections & answers (template)",
        description: "Add the real objections your team hears.",
        tags: ["objections", "template"],
        body: `"IT'S TOO EXPENSIVE"
→ "I understand. Compared to what? … If we [result], how much would that be worth to you each month?"

"SEND ME MORE INFORMATION"
→ "Of course. So I send the right thing — what specifically would you like to see? And when should we review it together?"

"WE ALREADY HAVE SOMEONE"
→ "Great, that means it's a priority. What would you improve about your current solution if you could?"

"I NEED TO THINK ABOUT IT"
→ "Totally fair. What part would you like to think through? Usually it's price, timing or fit — which one is it for you?"

"NOT RIGHT NOW"
→ "Understood. When would be a better time, and what needs to happen before then? I'll follow up on [date]."`,
      },
    ],
  },
  {
    name: "Sales Training Course",
    emoji: "🎓",
    description: "A complete 16-lesson B2B sales course. Each person's progress is tracked.",
    is_course: true,
    items: SALES_COURSE,
  },
  { name: "Case Studies & Proof", emoji: "🏆", description: "Results, testimonials and success stories to share with leads.", items: [] },
  { name: "Price Lists & Packages", emoji: "💰", description: "Current prices, packages and what each one includes.", items: [] },
  PROPOSAL_EXAMPLES,
  {
    name: "Email & Message Templates",
    emoji: "✉️",
    description: "Copy-paste messages for every stage.",
    items: [
      {
        title: "Cold email (template)",
        description: "Short first-touch email.",
        tags: ["email", "template"],
        body: `Subject: Quick idea for {{company}}

Hi {{first_name}},

I noticed [something specific about their business]. We help [similar businesses] [result] — for example [short proof].

Would you be open to a 15-minute call to see if it's a fit? Here's my calendar: {{booking_link}}

Best,
[Your name]`,
      },
    ],
  },
];
