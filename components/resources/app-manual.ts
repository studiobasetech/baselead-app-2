/*
 * The BaseLead AI user manual: a complete, step-by-step guide to every part of the app,
 * shown as a course in Sales Toolkit → "Instructive Manual for BaseLead AI".
 * Same format as the Sales Academy (Module N · Name — summary, ALL-CAPS sections).
 */
import type { CourseLesson } from "@/components/resources/sales-course";

export const MANUAL_FOLDER_NAME = "Instructive Manual for BaseLead AI";
/** Bump this when lessons change: every workspace refreshes its copy automatically. */
export const MANUAL_VERSION = "manual-v4";

export const APP_MANUAL: CourseLesson[] = [
  /* ---------------- MODULE 1 · GETTING STARTED ---------------- */
  {
    title: "Welcome to BaseLead AI",
    description: "Module 1 · Getting started — What BaseLead does and how to use this manual.",
    tags: ["manual", "getting started"],
    body: `WHAT BASELEAD DOES
BaseLead AI is your complete sales app for finding and winning business clients. In one place you can:
• Find real businesses that need what you sell, and the person who decides
• See an AI score (0–100) for every lead, the reasons, and an estimated deal value
• Send personal emails from your own email address, with automatic follow-ups
• Call leads from your own business number, with recordings and AI summaries
• Let leads book meetings with your booking link
• Track every deal in a pipeline, send proposals and get them signed online
• Manage your sales team, goals and training

HOW THIS MANUAL WORKS
• 9 modules, from your first login to advanced features. Each lesson takes 3–6 minutes.
• Every lesson ends with a short "Try it" exercise inside the app.
• Mark each lesson as completed so you can see your progress.
• You can come back anytime: Sales Toolkit → Instructive Manual for BaseLead AI.

THE BASELEAD WORKFLOW IN ONE MINUTE
1. Set up your company profile and connect your email.
2. Run a New Search to find businesses that need you, and save the best ones.
3. Reach out by email (Outreach), automatic follow-ups (Sequences) and calls (Calls).
4. When they reply or book a meeting, BaseLead moves them forward in your Pipeline.
5. Send a proposal, they sign online, and the deal is marked Won.
6. Every morning, open Today to see exactly what to do next.

NEED HELP?
• Ask BaseLead AI (bottom-right button) answers questions about your leads and deals.
• Eva, the voice assistant, can talk you through things out loud.
• Help Center: Settings → Help Center has guides and the support contact.

EXERCISE
Open the left menu and look at each section once: Today, Dashboard (with all reports), Leads, Pipeline, Outreach (Emails and Proposals), Calls, Sequences, Sales Toolkit, Calendar, Team Performance, Integrations and Settings. You'll learn each one in this manual.`,
  },
  {
    title: "Your account, free trial and plans",
    description: "Module 1 · Getting started — Signing up, the 7-day trial and choosing a plan.",
    tags: ["manual", "getting started", "billing"],
    body: `CREATING YOUR ACCOUNT
1. Open BaseLead and tap "Start free trial".
2. Sign up with your email (or Google / Apple where available) and confirm your email address.
3. You land on Today, your daily home screen.

THE FREE TRIAL
• Every new account gets a 7-day free trial. No credit card is needed to start.
• During the trial you can search for leads, save them, use the pipeline and try the main features.
• Some features (like phone calling) turn on when a paid subscription starts.
• You'll see your trial status in Settings → Billing & Plan.

THE PLANS
• Starter: for individuals and small teams getting started. Up to 1,000 leads and 3 users. Phone calling can be added as an add-on.
• Pro: for growing teams. Up to 5,000 leads, 5 users, 3 phone lines with a shared pool of minutes, outreach automation (sequences and scheduled emails) and Team Performance.
• Scale: for larger teams. Up to 20,000 leads, unlimited users, 10 phone lines, up to 5 companies or brands in one account, and API access.
• Yearly billing saves 15%. Prices are shown in Settings → Billing & Plan.

CHOOSING OR CHANGING YOUR PLAN
1. Go to Settings → Billing & Plan.
2. Choose Monthly or Yearly.
3. Click "Choose" on the plan you want. A secure payment page opens.
4. To see invoices, change your card or cancel, click "Manage billing, invoices & cancellation".
• If you have a discount or promo code, enter it on the same page before choosing a plan.
• Your leads and pipeline stay in your account if you change plans.

EXERCISE
Open Settings → Billing & Plan and check your current plan, your trial days left and what each plan includes.`,
  },
  {
    title: "Set up your company profile",
    description: "Module 1 · Getting started — The information BaseLead uses to find and score leads for you.",
    tags: ["manual", "getting started", "settings"],
    body: `WHY THIS MATTERS
BaseLead's AI uses your company profile to decide which businesses are a good fit for you, what to offer each one, how much a deal is worth and how to write your emails. The more specific your profile, the better your leads and emails.

COMPANY INFORMATION (Settings → Company)
• Company name and logo: shown on proposals, your booking page and emails.
• Company description: one or two sentences about what you do.
• Industry, business email, phone, website and address.
• Business & social profiles: your Google Maps profile, Instagram, Facebook, LinkedIn.
• Default currency and time zone (Preferences).

WHAT YOU SELL (Settings → AI & Services)
• Products & Services: add each service with a short description (e.g., "Commercial cleaning — nightly office cleaning with photo reports").
• Target customer: who your ideal client is (industry, size, signs they need you).
• Unique selling points: why clients choose you over others.
• Minimum and maximum project value: helps BaseLead estimate each deal.
• AI instructions: anything the AI should always know or do (for example, "Always mention our 30-day trial").

TARGET LOCATIONS
• Add the cities or areas you serve. BaseLead uses them as your default search areas and in the Leads page filters.

EXERCISE
Fill in Settings → Company and Settings → AI & Services completely, including at least two services, your target customer and one target location. Click Save.`,
  },
  {
    title: "Getting around the app",
    description: "Module 1 · Getting started — Menu, search, shortcuts, notifications, language and dark mode.",
    tags: ["manual", "getting started", "navigation"],
    body: `THE MENU
• On a computer: the menu is on the left. "+ New Search" at the top starts a lead search. Below it is the Search bar.
• On a phone: the main sections are in the bar at the bottom. Tap "More" for everything else.
• Your company, your profile and Log out are at the bottom of the menu.

SEARCH (⌘K)
• Click the Search bar in the menu (or press ⌘K on Mac / Ctrl+K on Windows) to find any lead, page or action.
• Type a company name to jump to it, or type an action like "new sequence" or "schedule a meeting".

KEYBOARD SHORTCUTS (computer)
• ⌘K: open search
• N: new lead search
• A: Ask BaseLead AI
• G then T / L: go to Today or Leads
• G then D: open the Dashboard
• G then P / O / S: go to Pipeline, Outreach or Sequences
• G then C: go to Calendar · G then R: open the report tabs in the Dashboard
• ?: show all shortcuts · Esc: close

NOTIFICATIONS
• The bell in the menu shows replies, bookings, new high-value leads, missed calls and more. A number shows how many are new.
• Choose which notifications you get by email or push in Settings → Notifications.

FLOATING BUTTONS
• Green phone (bottom-left): your dial pad, to call anyone.
• Eva orb (bottom-right): talk to Eva, your AI receptionist and assistant, or open Ask BaseLead AI.

LANGUAGE AND APPEARANCE
• Settings → Preferences: switch between English and Spanish, light and dark mode, and your default lead view.

MORE THAN ONE COMPANY (Scale plan)
• If you sell for several brands, add up to 5 companies. Switch between them with the Company selector at the bottom of the menu. Each company has its own leads, pipeline, team and settings.

EXERCISE
Press ⌘K (or tap Search), type "pipeline" and open it. Then switch the app to dark or light mode in Settings → Preferences and back.`,
  },
  {
    title: "Your launch checklist",
    description: "Module 1 · Getting started — The 5 steps that get you selling on day one.",
    tags: ["manual", "getting started", "checklist"],
    body: `THE GETTING STARTED CARD
On Today you'll see "Set up BaseLead" with 5 steps and a progress circle. Each step has a Start button that takes you to the right place. Completed steps are crossed out automatically.

THE 5 STEPS
1. Tell BaseLead what you sell: your services and ideal client (Lesson 3).
2. Connect your email: so emails go out from your own address (Lesson 6).
3. Find your first leads: run a New Search and save the best businesses (Lesson 9).
4. Send your first email: write it with AI in Outreach (Lesson 15).
5. Start a follow-up sequence: automatic follow-ups until they reply (Lesson 16).

AFTER THE CHECKLIST
• Create your booking link (Lesson 8) so leads can pick a meeting time.
• If you'll make calls, set up your business phone (Lesson 18).
• Invite your team (Lesson 22).
• You can hide the card with the X once you're done.

EXERCISE
Open Today and complete at least the first two steps of the checklist.`,
  },

  /* ---------------- MODULE 2 · CONNECT YOUR TOOLS ---------------- */
  {
    title: "Connect your email",
    description: "Module 2 · Connect your tools — Send from your own inbox and detect replies.",
    tags: ["manual", "integrations", "email"],
    body: `WHY CONNECT YOUR EMAIL
BaseLead sends every email from your own address, so leads see a real person and their replies come straight to your inbox. BaseLead also watches for replies, stops follow-ups automatically and tells you who answered.

GMAIL OR GOOGLE WORKSPACE (one tap)
1. Go to Integrations → Gmail → Connect.
2. Choose your Google account and tap Allow.
3. You're back in BaseLead with Gmail connected. That's it.
• On a phone, Google opens in the browser for security and brings you back to the app when you're done.

ANY OTHER EMAIL (Outlook, Yahoo, iCloud, Hostinger, GoDaddy, Zoho, your own domain…)
1. Go to Integrations → Email accounts → Connect email account.
2. Type your email address. BaseLead detects your provider automatically.
3. Enter your password. Some providers (Yahoo, iCloud, Google, Microsoft) need an "app password": BaseLead shows you the 3 steps and a button to create it.
4. Click "Test & connect". BaseLead checks it can send and read, and you're done.

SENDING LIMITS
• Choose how many emails a day each account can send (30–50 is safest for cold outreach).
• If you connect several accounts, choose which one is used for sending ("Use for sending").
• If a limit is reached, the rest go out the next day automatically.

IF SOMETHING GOES WRONG
• "Your Gmail connection needs to be renewed": open Integrations → Gmail → Reconnect.
• A yellow message under an email account shows the problem (for example, a changed password). Reconnect it with the new password.

EXERCISE
Connect your email. Then go to Settings → Notifications and click "Send test email" to check it works.`,
  },
  {
    title: "Calendar, Sheets and other integrations",
    description: "Module 2 · Connect your tools — Google Calendar, Google Sheets, CSV, map search and webhooks.",
    tags: ["manual", "integrations"],
    body: `GOOGLE CALENDAR
• Integrations → Google Calendar → Connect.
• Your booking link only offers times when you're free, and booked meetings appear in your Google Calendar with a Google Meet link.
• Meetings also show in BaseLead's Calendar and on Today.

GOOGLE SHEETS
• Integrations → Google Sheets → Connect to export leads to a spreadsheet you share with your team or accountant.

CSV IMPORT AND EXPORT
• Already have a list of leads? Integrations → CSV Import & Export lets you upload a spreadsheet file (company, name, email, phone, website, city…). BaseLead skips duplicates.
• Leads → Export CSV downloads your leads anytime.

BUSINESS MAP SEARCH (built in)
• Lead searches use business map data automatically. Nothing to connect.

BASELEAD PHONE (built in)
• Calling is built into BaseLead. See Module 6.

WEBHOOKS (advanced, optional)
• Send events like "new lead" or "deal won" to other tools (Zapier, Make, Slack…). Paste the address your other tool gives you in Integrations → Webhooks or Settings → API & Webhooks. Most users never need this.

EXERCISE
Connect Google Calendar. If you have an existing list of clients or prospects, import it with CSV Import.`,
  },
  {
    title: "Your booking link",
    description: "Module 2 · Connect your tools — Let leads book meetings with you in one click.",
    tags: ["manual", "booking", "calendar"],
    body: `WHAT IT IS
Your booking link is a personal page (baselead…/book/your-name) where anyone can pick a free time in your calendar. No back-and-forth emails.

CREATE IT
1. Go to Today (right column), Calls (under the dial pad) or Outreach (top of the page).
2. Click "Create your booking link".
3. Choose:
• Title (e.g., "Intro call") and a short description
• Meeting length and buffer time between meetings
• Minimum notice (e.g., 12 hours) and how many days ahead people can book
• Your available days and hours, and your time zone
4. Click "Save booking link".

USE IT
• Copy it with one click and paste it anywhere.
• In Outreach, the "Add booking link" button adds it to the end of any email.
• In Sequences, use {{booking_link}} and it's replaced automatically.

WHAT HAPPENS WHEN SOMEONE BOOKS
1. They pick a time and enter their name, email, company and topic.
2. The meeting is added to your calendar (with a Google Meet link if Google Calendar is connected) and they receive an invitation.
3. The person is saved as a lead (or matched to an existing one) and moves to Meeting in your Pipeline.
4. You get a notification and a "Prepare for your call" task on Today.

EXERCISE
Create your booking link, open it with the open button, and look at it like a client would.`,
  },

  /* ---------------- MODULE 3 · FIND CLIENTS ---------------- */
  {
    title: "Lead Discovery: your first search",
    description: "Module 3 · Find clients — How to search for businesses that need what you sell.",
    tags: ["manual", "search", "leads"],
    body: `START A SEARCH
Click "+ New Search" at the top of the menu (or press N).

THE SIMPLE SEARCH
1. What do you offer? e.g., "commercial cleaning", "business insurance", "bookkeeping".
2. Who is your ideal client? Be specific and include a sign of need, e.g., "medical offices with bad reviews about cleanliness", "new restaurants", "contractors with no website".
• "BaseLead understood" shows how the AI read your request (type of business, price level, website or not). Adjust if needed.
3. Optional filters: company size, annual revenue, website (any / has one / no website).
4. How many leads you want (up to 60 per search).
5. Target location: type a city in the USA or Mexico and choose the search radius.
6. Click "Find … Clients".

ADVANCED OPTIONS
• Buying intent: focus on businesses actively looking, growing or recently changed.
• Tags: label the search to organize results.
• AI Search Settings: turn on AI scoring, intent signals, contact enrichment (finding emails and phones) and "Exclude existing leads" so you only see new businesses.

OTHER WAYS TO SEARCH
• AI Prompt Builder: describe your ideal client in your own words and BaseLead turns it into a search.
• Saved Searches: save a search you'll repeat (e.g., every month in a new city).
• Search History: see and reopen your previous searches.

EXERCISE
Run a search for your ideal client in your main city with 20 leads.`,
  },
  {
    title: "Reading results and saving leads",
    description: "Module 3 · Find clients — Understanding scores, values and contacts, and saving the best.",
    tags: ["manual", "search", "leads"],
    body: `WHAT EACH RESULT SHOWS
• Business name, type, city and address
• Website (or "No website")
• Opportunity score from 0 to 100: Good, High or Excellent opportunity
• Why: the reasons behind the score
• Recommended services: what to offer this business
• Estimated value: a likely deal size based on your services
• Contacts: phone, email and the decision maker when found

CONTACTS BEING FOUND
After a search, BaseLead visits each business's website to look for emails, phones and the owner or manager. You'll see "Finding contacts and decision makers…" with a counter. Wait for it to finish before saving to get the most complete data.

FILTER AND SORT
• Tabs: All Leads, High-Intent, Contacted, Responded…
• Sort by opportunity, project value or newest. Use Filters to narrow down.

SAVE THE ONES YOU WANT
• Tick the leads you want and click "Save selected", or "Save all".
• Saved leads go to your Leads page and Pipeline (as New Lead).
• Results you don't save are not kept.

TIPS
• Start with scores of 70 and above.
• Prefer leads with a phone or email found.
• Don't save more than you can contact this week. You can always search again.

EXERCISE
From your search, save your 10 best leads.`,
  },
  {
    title: "The Leads page",
    description: "Module 3 · Find clients — Your full list of saved businesses and everything about each one.",
    tags: ["manual", "leads"],
    body: `THE TOP OF THE PAGE (Opportunity Radar)
• Leads found, High-intent leads (score 80+), Pipeline value (total estimated value) and Conversion rate (leads that became clients).
• "What are you selling / Who do you want to sell to": your current focus. Click "Edit Search" to change it.
• Target markets: the areas you sell in.

FINDING LEADS IN YOUR LIST
• Tabs: All Leads, High-Intent, Contacted, Responded, Client.
• Sort by Opportunity Score, Project Value or Newest.
• Filters: location, category, score and more.
• Switch between card view and list view.

A LEAD'S DETAILS
Click a lead to see:
• Contact information, address, website and social media links
• Opportunity score, reasons and recommended services
• Estimated deal value
• Actions: Generate Outreach (AI email), Add to Pipeline, Create proposal, Call, open the full profile

EXPORT
• "Export CSV" downloads your leads as a spreadsheet.

EXERCISE
Open your highest-scored lead, read why it scored high, and click "Generate Outreach" to see the email BaseLead writes for it (you don't have to send it).`,
  },

  /* ---------------- MODULE 4 · MANAGE YOUR DEALS ---------------- */
  {
    title: "The Pipeline",
    description: "Module 4 · Manage your deals — Follow every deal from first contact to won.",
    tags: ["manual", "pipeline"],
    body: `THE STAGES
New Lead → Contacted → Responded → Meeting → Qualified → Proposal → Negotiation → Won
Deals that don't go ahead can be marked Lost (with a reason) or Nurture (follow up later).

HOW DEALS MOVE
Most moves happen automatically:
• You send the first email → Contacted
• They reply → Responded
• They book with your booking link → Meeting
• They sign a proposal → Won
You can also move a deal yourself at any time.

VIEWS
• Kanban view: a column for each stage. Drag a card to move it.
• List view: a table you can sort and filter.
• Filters: stage, category, opportunity level.

THE DEAL PANEL
Click a deal to open its panel:
• Value, stage, contact details and score
• Notes: write what you learned in calls (saved for your whole team)
• Activity: every email, call, meeting and change, in order
• Create proposal: opens a new proposal with the client and deal value already filled in
• Actions: edit, generate an email, call, mark as lost

ADD A DEAL MANUALLY
• Click "Add Lead" to add a business you met in person or that referred to you.

THE NUMBERS
• Pipeline Value: total estimated value of open deals.
• Conversion rate and sales cycle: how many deals you win and how long it takes.

EXERCISE
Open Pipeline, drag one deal to the next stage and add a note to it.`,
  },
  {
    title: "Today: your daily command center",
    description: "Module 4 · Manage your deals — Everything that needs you today, on one screen.",
    tags: ["manual", "today", "tasks"],
    body: `THE TOP
• A greeting with today's numbers: tasks due, replies this week, meetings today and hot leads waiting.
• "Check replies & run follow-ups": runs your automations right now (they also run automatically every day).

YOUR BRIEF FOR TODAY
• The 3 moves most likely to bring you a client today (who to call, who opened your email, who's going cold). Click one to go straight to it.
• "See all suggestions" opens Ask BaseLead AI with the full list.

YOUR TASKS (the sticky-note board)
• Three columns: Up next, In progress, Done (last 7 days).
• Add a task in the bar: write it, add an optional title, pick a color and an optional due date, then "Stick it".
• Drag notes between columns (on a phone, use the arrows).
• Double-click a note (or the pencil) to edit its text, color or due date.
• Tasks without a date never go overdue. If a task is overdue, tap the red "Overdue" label to change the date, move it to tomorrow or next week, or remove the due date.
• BaseLead adds tasks for you automatically: call back, prepare for a meeting, follow up a reply. They show an "auto" label.

THE RIGHT COLUMN
• Your booking link
• Meetings today and tomorrow, with a link to join

EXERCISE
Add a task for tomorrow, move it to In progress, then mark it done.`,
  },
  {
    title: "Dashboard and Reports",
    description: "Module 4 · Manage your deals — See how your sales are going and where to improve.",
    tags: ["manual", "dashboard", "reports"],
    body: `WHERE TO FIND THEM
Open Dashboard in the menu (right under Today). The first tab is your overview; the detailed reports are in the tabs next to it.

THE DASHBOARD
A quick overview of your business:
• New leads, high-intent leads, contacted and responded
• Pipeline by stage and estimated value
• Recent activity (lead found, contacted, responded, client won)
• Lead sources and target locations
Filter by time (last 7 days, all time) and location.

THE REPORT TABS
Deeper numbers:
• Overview: total leads, contacted, conversion rate, pipeline value
• Lead Performance: leads by industry and by source, average opportunity, top opportunities
• Pipeline Report: deals by stage, conversion funnel, estimated pipeline
• Outreach Report: emails sent, opened, replied, recent outreach
• Revenue Report: won value and revenue overview
• Custom Reports (Scale): build your own
Use the filters at the top (time period, location, lead group) to focus.

HOW TO USE THEM
• Weekly: check reply rate, meetings booked and deals won.
• If you have many leads but few replies, improve your emails (Sales Academy, Outreach module).
• If you have meetings but few wins, improve your proposals and closing (Sales Academy, Closing module).

EXERCISE
Open Dashboard → Outreach tab and find your reply rate for the last 7 days.`,
  },

  /* ---------------- MODULE 5 · REACH OUT ---------------- */
  {
    title: "Sending emails with Outreach",
    description: "Module 5 · Reach out — Write with AI, add your booking link and send from your own email.",
    tags: ["manual", "outreach", "email"],
    body: `WRITE A NEW EMAIL
1. Outreach → New Outreach (or "Generate Outreach" from any lead).
2. Choose the lead.
3. Click "Generate". The AI writes a short, personal email using what BaseLead knows about the business and your services.
4. Edit the subject and message as you like.
5. Click "Add booking link" to add your meeting link at the end.

SEND, SAVE OR SCHEDULE
• Send Outreach: sends it now from your connected email.
• Save Draft: keep it to review later.
• Schedule: choose a date and time to send automatically (Pro and Scale).

THE OUTREACH LIST
• Numbers at the top: all outreach, sent, opened, replied, interested, scheduled.
• Tabs: Drafts, Scheduled, Sent, Opened, Replied, Follow-ups, Interested.
• Click any email to see it, then: Send email now, Generate Follow-up, Reply, Edit, Mark as Sent.
• "AI Next Actions" suggests who to follow up with.

GOOD TO KNOW
• Emails include a short unsubscribe line, as the law requires. If someone unsubscribes, BaseLead never emails them again.
• Opens are tracked when possible. Replies are detected in your connected inbox.
• Sending the first email moves the lead to Contacted automatically.

EXERCISE
Send your first personal email to one of your saved leads, with your booking link.`,
  },
  {
    title: "Automatic follow-ups with Sequences",
    description: "Module 5 · Reach out — Follow-up emails that send themselves and stop when they reply.",
    tags: ["manual", "sequences", "automation"],
    body: `WHAT A SEQUENCE IS
A series of emails sent automatically over days or weeks (for example: day 0, day 3, day 7, day 14). The moment a lead replies, their sequence stops, so you never send a follow-up to someone who already answered.

CREATE A SEQUENCE
1. Sequences → New sequence.
2. Start with a ready-made sequence (cold outreach, follow-up after proposal, re-engage old leads…) or start from scratch.
3. For each step: choose how many days to wait and write the email.
4. Use tokens to personalize automatically: {{first_name}}, {{company}}, {{city}}, {{my_company}}, {{booking_link}}.
5. Click "Preview with sample lead" to see exactly what a lead will receive.
6. Save.

ADD LEADS TO A SEQUENCE
• Open the sequence and add leads, or add them from the Leads page or Pipeline.
• "What will happen" shows the dates each email will be sent.

MANAGE IT
• Pause or stop a sequence anytime.
• See each lead's progress: which step they're on, and who replied.
• Sequences run on the Pro and Scale plans.

EXERCISE
Create a sequence from a ready-made template, preview it, and add 5 leads.`,
  },
  {
    title: "Replies and notifications",
    description: "Module 5 · Reach out — Never miss a reply, booking or call.",
    tags: ["manual", "notifications"],
    body: `HOW REPLIES ARE DETECTED
• BaseLead checks your connected inbox for replies to the emails it sent.
• When a lead replies: the lead moves to Responded, any sequence stops, you get a notification and a task to answer.
• You can also mark a reply yourself in Outreach if you answered by phone.

WHERE YOU'RE NOTIFIED
• The bell in the menu (inside the app)
• Email notifications
• Push notifications on your phone (mobile app)

CHOOSE YOUR NOTIFICATIONS (Settings → Notifications)
• New lead alerts, outreach replies, meeting reminders, missed calls, weekly report
• Turn email and push notifications on or off
• Choose your ringtone for incoming calls
• "Send test email" / "Send test notification" to check they arrive

EXERCISE
Open Settings → Notifications, choose what you want to receive, save, and send a test notification.`,
  },

  /* ---------------- MODULE 6 · CALLS ---------------- */
  {
    title: "Set up your business phone",
    description: "Module 6 · Calls — Get a business number and give lines to your team.",
    tags: ["manual", "calls", "phone"],
    body: `WHAT YOU GET
• Your own business phone number inside BaseLead, to call leads in the USA and Canada from your computer or phone.
• Pro includes 3 lines and Scale includes 10, with a shared pool of minutes for the whole team. Starter can add "Phone for Starter" as an add-on.
• Calling starts when your paid subscription is active.

GET YOUR NUMBER (managers)
1. Go to Calls → Phone setup.
2. Choose an area code and pick a number from the list.
3. Accept the calling policy (calls are recorded and callers hear a short notice).
4. Assign lines to your sales reps: each rep gets their own number.

MINUTES
• Your plan includes a monthly pool of minutes for the whole team.
• Watch your usage in Calls → Phone setup. Managers get alerts at 80% and 100%.
• Need more? Buy a pack of extra minutes, turn on automatic overage with a spending cap, or add more lines (Settings → Billing & Plan → Phone add-ons).

EXERCISE
Open Calls → Phone setup and look at your lines, minutes and options. If calling is active, pick your number.`,
  },
  {
    title: "Making and receiving calls",
    description: "Module 6 · Calls — Call leads, log outcomes and get AI call summaries.",
    tags: ["manual", "calls"],
    body: `MAKE A CALL
• From a lead or deal: click the call button.
• From anywhere: open the green phone button (bottom-left) and dial a number.
• From Calls: use the dial pad on the left.
• Allow your browser or phone to use the microphone the first time.

DURING THE CALL
• Mute, keypad and hang up buttons. The timer shows how long you've been talking.
• The green button shows the timer if you move to another page, so you can keep working.

AFTER THE CALL
• Choose the outcome (connected, voicemail, booked a meeting, not interested…).
• The call is recorded, summarized by AI and saved on the lead with the next step.

RECEIVING CALLS
• When a lead calls your BaseLead number, the app rings (with your chosen ringtone) and shows who's calling.
• Missed calls appear in notifications and Call history.

CALL HISTORY AND ALERTS
• Calls → Dial pad / History: every call with date, duration, outcome, recording and summary. Filter by days or by rep (managers).
• Alerts (managers): unusual activity, missed calls, minutes running low.

EXERCISE
Call your own cell phone from the dial pad to hear how it works, then check the call in History.`,
  },

  /* ---------------- MODULE 7 · MEETINGS & PROPOSALS ---------------- */
  {
    title: "Calendar and meeting prep",
    description: "Module 7 · Meetings & proposals — Your schedule and AI briefings before each meeting.",
    tags: ["manual", "calendar", "meetings"],
    body: `THE CALENDAR
• See your meetings by day and week. With Google Calendar connected, your events sync both ways.
• Click "New Event" to add a meeting: choose the lead or company, type (discovery call, meeting, internal), date, time and the address or meeting link.
• Bookings from your booking link appear automatically.

PREPARE ME (AI briefing)
• Before a meeting, open it and click "Prepare Me". BaseLead gives you:
  – A briefing about the business
  – Talking points
  – A suggested next step
• The right panel shows your day pulse, action queue and the opportunity value of your meetings.

AFTER THE MEETING
• Add notes to the deal, move it to the next stage (Qualified, Proposal…) and set a follow-up task.

EXERCISE
Create a test event for tomorrow linked to one of your leads and open "Prepare Me".`,
  },
  {
    title: "Proposals and e-signature",
    description: "Module 7 · Meetings & proposals — Create a proposal and get it signed online.",
    tags: ["manual", "proposals"],
    body: `WHERE PROPOSALS LIVE
• Outreach has two tabs at the top: Emails and Proposals. Proposals are the natural next step after a meeting.

THE FASTEST WAY: FROM THE DEAL
1. Open the lead (Leads page) or the deal (Pipeline).
2. Click "Create proposal".
3. A new proposal opens with the client, email and deal value already filled in. Adjust and save.

FROM OUTREACH
1. Go to Outreach → Proposals → New proposal.
2. Choose the client (lead) and write a title.
3. Add an introduction in your client's words: their goal and problem.
4. Add line items: each service or product, quantity and price.
5. Add a discount or tax if needed, the currency and "valid until" date.
6. Add your terms.
7. Check the total and save.

SEND IT
• Click send to email the client a secure link, or copy the link and send it yourself.
• Tip: review it with the client on a call instead of just sending it.

WHAT THE CLIENT SEES
• A clean page with your logo, the proposal, the total and a "Sign" button.
• They type their name to sign, online, from any device.

TRACK IT
• Statuses: Draft → Sent → Viewed → Signed.
• You're notified when they open it and when they sign.
• When it's signed, the deal moves to Won automatically.
• The numbers at the top show your open pipeline, won value, proposals awaiting signature and win rate.

EXERCISE
Create a proposal for one of your leads with at least two line items and preview it.`,
  },

  /* ---------------- MODULE 8 · YOUR TEAM ---------------- */
  {
    title: "Invite your team and set roles",
    description: "Module 8 · Your team — Add salespeople and managers to your workspace.",
    tags: ["manual", "team"],
    body: `INVITE SOMEONE
1. Go to Settings → Team.
2. Click "Invite Team Member".
3. Enter their name and email, and choose their role.
4. Click "Create Invitation". They receive an email to join. You can also copy the invite link and send it yourself.
• Pending invitations appear in the list. You can cancel them anytime.

ROLES
• Owner: the account owner. Manages billing and everything else.
• Admin: manages the workspace, team and settings.
• Manager: manages the team's work: sees everyone's leads, calls and performance, adds Sales Toolkit content and sets goals.
• Member (sales rep): works their own leads, emails, calls and tasks, and uses the Sales Toolkit.

HOW MANY PEOPLE
• Starter: up to 3 users · Pro: up to 5 · Scale: unlimited.

REMOVE SOMEONE
• Settings → Team → remove. Their leads stay in your workspace.

EXERCISE
Invite one teammate (or yourself with another email) as a Member.`,
  },
  {
    title: "Team Performance and goals",
    description: "Module 8 · Your team — Leaderboard, monthly goals and each rep's numbers.",
    tags: ["manual", "team", "performance"],
    body: `THE TEAM PERFORMANCE PAGE (Pro and Scale)
• Leaderboard: each rep's emails sent, replies, meetings, proposals and revenue won.
• Monthly goal: set a goal for each person and see their progress.
• Pipeline funnel: how deals move through the stages for the whole team.
• Reply rate and meetings: who's getting the best results.

SET A GOAL
1. Open Team Performance.
2. Click "Set goal" next to a person.
3. Enter the monthly goal and save.

HOW MANAGERS USE IT
• Weekly one-on-ones: review each rep's numbers together.
• If someone has low reply rates, share the best emails in the Sales Toolkit.
• Celebrate wins: the leaderboard motivates the team.

EXERCISE
Open Team Performance and set a monthly goal for yourself.`,
  },
  {
    title: "Sales Toolkit for your team",
    description: "Module 8 · Your team — The library of pitches, price lists, training and documents.",
    tags: ["manual", "sales toolkit"],
    body: `WHAT IT IS
The Sales Toolkit is your team's library: everything a salesperson needs to sell, in one place. Managers add content; everyone can find and use it.

WHAT'S INCLUDED FOR FREE
• Sales Academy: a complete 16-lesson sales course for any industry.
• This Instructive Manual for BaseLead AI.
• Proposal examples: a folder where managers upload model proposals and package sheets for reps to copy from.
• "Add starter kit" creates ready-to-edit folders: Sales Pitch, Objection Handling, Case Studies, Pricing, Email Templates.
• Proposals themselves are created in Outreach → Proposals, not in the Toolkit.

ORGANIZE WITH FOLDERS (managers)
• "New folder": choose an emoji, name and description.
• Tick "Training course" to turn a folder into a course: items become numbered lessons and each person's progress is tracked.
• Edit or delete folders with the pencil and trash icons.

ADD RESOURCES (managers)
Click "Add resource" and choose:
• Upload a file: PDFs, price lists, presentations, images and short videos (up to 50 MB).
• Add a link: Google Drive, YouTube, Loom, Vimeo or any website (videos play inside BaseLead).
• Write text: scripts, pitches and templates your team can copy with one click.
• Add a title, description, folder and tags.

FIND AND USE
• Search and filter by type: documents, videos, images, links, scripts.
• Pin important items to the top (star).
• Open, copy text, download, and mark lessons as completed.

EXERCISE
Open the Proposal examples folder and upload one of your best past proposals (or a package sheet) for your team to copy from.`,
  },

  /* ---------------- MODULE 9 · AI ASSISTANTS & ACCOUNT ---------------- */
  {
    title: "Ask BaseLead AI and Eva",
    description: "Module 9 · AI assistants & account — Get answers about your leads by typing or talking.",
    tags: ["manual", "ai", "eva"],
    body: `ASK BASELEAD AI (chat)
• Click the Eva orb or "Talk to Eva" (bottom-right) and choose Chat, or press A on a computer.
• Ask anything about your own leads and deals, for example:
  – "Who should I contact today?"
  – "Show my hot leads"
  – "Who opened my emails?"
  – "How is my pipeline?"
  – "Write a follow-up for Parkside Medical"
• Answers come from your own data and include buttons to open the right lead or page.

EVA (voice)
• Click the Eva orb and "Start a call with Eva", or choose Voice in Ask BaseLead AI.
• Talk normally. Eva listens, answers out loud and shows the words on screen.
• The first time, allow the microphone. If it's blocked, Eva tells you how to turn it on, and you can always type instead.
• To interrupt Eva, just start talking (or tap the orb).
• Switch between English and Spanish with EN / ES at the top of Eva's window.
• Eva hangs up by herself after a few seconds of silence. Call her again anytime.

TIPS
• Ask Eva every morning: "Who should I call today?"
• Use the chat when you want to copy an answer, like an email draft.

EXERCISE
Ask BaseLead AI "Who should I contact today?" Then try the same question by voice with Eva.`,
  },
  {
    title: "Settings, billing and security",
    description: "Module 9 · AI assistants & account — Everything in Settings, explained.",
    tags: ["manual", "settings"],
    body: `MY PROFILE
• Your name, photo, email and phone. Your name appears on emails and your booking page.

COMPANY and AI & SERVICES
• Your business information, services, ideal client and AI instructions (Lesson 3).

PREFERENCES
• Language (English / Spanish), dark or light mode, compact layout, default lead view (list, grid or kanban), currency, time zone and whether to show the opportunity score.

TEAM
• Invite people and manage roles (Lesson 22).

BILLING & PLAN
• Your plan, trial status and usage (leads, team)
• Change plan, monthly or yearly, discount codes
• Phone add-ons: extra lines, power lines and minute packs
• "Manage billing, invoices & cancellation": invoices, payment card and cancellation

NOTIFICATIONS
• Email and push notifications, ringtone, test notifications (Lesson 17).

SECURITY
• Change your password
• Two-factor sign-in: add a code from an authenticator app for extra security
• See your current session

API & WEBHOOKS (Scale, advanced)
• API keys and webhooks to connect BaseLead with other software. Only needed if a developer is connecting another system.

DANGER ZONE
• Delete your account permanently. This cannot be undone, so export your leads first.

YOU'VE FINISHED THE MANUAL
You now know every part of BaseLead. Next step: open the Sales Academy course in Sales Toolkit to learn the selling side, and open Today every morning to follow your brief.

EXERCISE
Turn on two-factor sign-in in Settings → Security, then mark this lesson as completed to finish the manual.`,
  },
];
