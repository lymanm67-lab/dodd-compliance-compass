export interface ForumReply {
  id: string;
  author: string;
  body: string;
  likes: number;
  createdAt: string;
}

export interface ForumTopic {
  id: string;
  title: string;
  body: string;
  category: string;
  author: string;
  replies: ForumReply[];
  likes: number;
  views: number;
  pinned: boolean;
  createdAt: string;
}

const now = Date.now();
const hours = (h: number) => new Date(now - h * 60 * 60 * 1000).toISOString();
const days = (d: number) => new Date(now - d * 24 * 60 * 60 * 1000).toISOString();

export const forumTopics: ForumTopic[] = [
  {
    id: "1",
    title: "Best practices for EVV compliance in rural Ohio counties?",
    body: "We serve clients in Appalachian counties where GPS signals can be unreliable. Our DSPs are getting flagged for location mismatch even though they're at the right address. What workarounds have you found for EVV clock-in verification? Has anyone dealt with DODD on this issue?",
    category: "compliance",
    author: "AppalachianProvider",
    likes: 34,
    views: 287,
    pinned: true,
    createdAt: days(2),
    replies: [
      {
        id: "1-1",
        author: "RuralCareOH",
        body: "We had the same issue in Hocking County. We started having DSPs take a photo of the client's house number when they arrive as backup documentation. DODD accepted it during our last survey as supplemental evidence when GPS was off.",
        likes: 12,
        createdAt: days(2),
      },
      {
        id: "1-2",
        author: "ComplianceCoach_Lisa",
        body: "OAC 5123-9-32 allows for telephony-based verification as an alternative when GPS is unreliable. Document the rural coverage issue in writing to your county board and request approval for phone-based check-in. We've done this for 3 agencies successfully.",
        likes: 21,
        createdAt: days(1),
      },
      {
        id: "1-3",
        author: "TechSavvyDSP",
        body: "Quick tip: make sure your DSPs have their phone's location services set to 'Always Allow' for the EVV app, not just 'While Using.' That fixed about 60% of our false flags. Also turning off WiFi scanning helped with accuracy in some rural areas.",
        likes: 8,
        createdAt: hours(18),
      },
    ],
  },
  {
    id: "2",
    title: "DODD survey prep — what are surveyors really looking for in 2026?",
    body: "Just had our recertification survey last month. Wanted to share what they focused on so others can prepare. The big areas were: staff training documentation (they checked EVERY DSP's file), incident reporting timelines (they measured response time to the hour), and ISP goal alignment with actual service delivery notes. Anyone else have recent survey experience to share?",
    category: "resources",
    author: "ComplianceQueen",
    likes: 48,
    views: 412,
    pinned: true,
    createdAt: days(5),
    replies: [
      {
        id: "2-1",
        author: "ProviderPro_Columbus",
        body: "Had ours in January. Big focus on rights restrictions — they wanted to see the Human Rights Committee documentation for EVERY restriction, no exceptions. They also checked that our backup staffing plans were actually documented, not just verbal agreements.",
        likes: 15,
        createdAt: days(4),
      },
      {
        id: "2-2",
        author: "QualityMgr_Dayton",
        body: "They hit us hard on medication administration records. Every PRN medication needed documented justification AND follow-up effectiveness notes. Two of our group homes got findings because the follow-up was missing. Make sure your MAR process includes that step.",
        likes: 19,
        createdAt: days(3),
      },
      {
        id: "2-3",
        author: "NewAdmin_2025",
        body: "This is incredibly helpful. Can anyone share a pre-survey checklist template? We're a new agency and our first survey is in 4 months. I'm terrified of missing something obvious.",
        likes: 7,
        createdAt: days(2),
      },
      {
        id: "2-4",
        author: "ComplianceQueen",
        body: "I'll put together a checklist based on our experience and post it in the Resources section. Look for it next week! Key tip for new agencies: start your self-audit at least 90 days before your expected survey window.",
        likes: 22,
        createdAt: days(1),
      },
    ],
  },
  {
    id: "3",
    title: "DSP retention strategies that actually work — share your wins",
    body: "We reduced turnover by 40% over the past year using three main strategies: flexible scheduling with a self-service shift swap system, quarterly retention bonuses ($200 for zero call-offs), and monthly recognition events. Our DSPs say the recognition matters more than the money. What's working at your agency?",
    category: "discussion",
    author: "AgencyOwner_CLE",
    likes: 67,
    views: 523,
    pinned: false,
    createdAt: days(1),
    replies: [
      {
        id: "3-1",
        author: "HR_Director_Cincy",
        body: "We implemented a mentorship program pairing new DSPs with veterans for the first 90 days. Our 90-day retention went from 45% to 78%. The key was paying mentors an extra $1.50/hour during mentorship shifts — it showed we valued their experience.",
        likes: 31,
        createdAt: hours(20),
      },
      {
        id: "3-2",
        author: "SmallAgencyOwner",
        body: "As a small provider (12 DSPs), I can't do big bonuses. But what works for us: we pay for their CPR/First Aid renewals, give them their birthday off (paid), and our admin staff covers one shift per quarter so DSPs get an extra day off. Turnover dropped significantly.",
        likes: 25,
        createdAt: hours(15),
      },
      {
        id: "3-3",
        author: "DSP_Advocate_OH",
        body: "Don't forget about career ladders. We created DSP I, II, and III levels with clear criteria and pay bumps. Our DSPs can see a path forward without having to leave for nursing or admin roles. Several who were about to quit stayed because of the advancement opportunity.",
        likes: 18,
        createdAt: hours(8),
      },
      {
        id: "3-4",
        author: "WageWarrior",
        body: "Honest question: has anyone actually been able to offer competitive wages with current Medicaid reimbursement rates? We're paying $15.50/hour and losing people to Amazon and Walmart. The DSP wage crisis is real.",
        likes: 41,
        createdAt: hours(4),
      },
      {
        id: "3-5",
        author: "AgencyOwner_CLE",
        body: "Totally valid concern. We're at $16.75 which is still below retail. But our exit interviews show that for DSPs who stay past 6 months, it's the relationships with clients and schedule flexibility that keep them — not the pay alone. We need systemic rate reform, but in the meantime, culture matters.",
        likes: 14,
        createdAt: hours(2),
      },
    ],
  },
  {
    id: "4",
    title: "MUI reporting — 4-hour vs 24-hour timeline confusion",
    body: "Our county board is telling us all MUIs need to be reported within 4 hours now, but I'm reading OAC 5123-17-02 and it only says 'immediately' for certain categories. Can someone clarify the actual requirements? We had a staff member panic-report a minor incident as a Category A when it wasn't, because they were afraid of the timeline.",
    category: "compliance",
    author: "QualityMgr_OH",
    likes: 29,
    views: 198,
    pinned: false,
    createdAt: days(3),
    replies: [
      {
        id: "4-1",
        author: "MUI_Expert_Sue",
        body: "Here's the breakdown: Category A (death, exploitation, serious injury, missing person) = immediate notification, meaning as soon as you become aware. Category B (everything else reportable) = by end of the next business day. Your county board may have stricter local expectations, but the OAC is the law. Get their guidance in writing.",
        likes: 33,
        createdAt: days(3),
      },
      {
        id: "4-2",
        author: "RiskManager_NE_OH",
        body: "Pro tip: create a simple one-page decision tree for your DSPs. 'Is the person safe?' → 'Call 911 if no' → 'Is this Category A?' (with examples) → 'Report immediately' vs 'Document and report by next business day.' Laminate it and put it in every home. Reduced our mis-categorization by 80%.",
        likes: 22,
        createdAt: days(2),
      },
      {
        id: "4-3",
        author: "CountyBoardLiaison",
        body: "I work at a county board and I can confirm — many boards are setting their own stricter timelines. Always ask your specific board for their MUI reporting SOP. Some have moved to a 4-hour window for ALL categories. It's frustrating for providers but the intent is faster response.",
        likes: 11,
        createdAt: days(1),
      },
    ],
  },
  {
    id: "5",
    title: "Billing tips: reducing claim denials with MCOs",
    body: "We've been getting an alarming number of denials from CareSource and Molina this quarter. Common reasons: missing prior auth, service code mismatch, and 'timely filing' even though we submitted on time. Anyone else experiencing increased denials? What's your appeals process look like?",
    category: "tips",
    author: "BillingPro_Akron",
    likes: 38,
    views: 276,
    pinned: false,
    createdAt: days(4),
    replies: [
      {
        id: "5-1",
        author: "RevenueRecovery_OH",
        body: "For 'timely filing' denials when you DID submit on time: ALWAYS save your EDI submission confirmation with the timestamp. We scan and attach it to every appeal. Our overturn rate on timely filing denials is 95% when we have the receipt. Without it, you're fighting uphill.",
        likes: 27,
        createdAt: days(3),
      },
      {
        id: "5-2",
        author: "MCO_Navigator",
        body: "CareSource specifically has been cracking down on modifier usage. Make sure you're using the right GT/95 modifiers for telehealth vs in-person. Also, their prior auth portal changed in January — double-check that your auth numbers are being entered in the new format.",
        likes: 16,
        createdAt: days(2),
      },
      {
        id: "5-3",
        author: "SmallAgencyBiller",
        body: "We started doing a weekly 'clean claim review' before submission. One staff member spends 2 hours every Thursday checking every claim against the auth and service plan. Our denial rate dropped from 12% to under 3%. Worth the time investment.",
        likes: 20,
        createdAt: days(1),
      },
    ],
  },
  {
    id: "6",
    title: "How are you handling the new Person-Centered Planning requirements?",
    body: "The updated ISP format is more detailed and requires documented input from the individual at every step. We're finding it takes 3x longer to complete. How are other agencies managing the increased documentation burden while still keeping it genuinely person-centered?",
    category: "discussion",
    author: "ServiceCoord_Toledo",
    likes: 22,
    views: 167,
    pinned: false,
    createdAt: days(6),
    replies: [
      {
        id: "6-1",
        author: "PCP_Champion",
        body: "We switched to doing ISP meetings in the individual's home or favorite community location instead of our office. It takes the same amount of time but the quality of input is dramatically better. People are more comfortable sharing preferences in their own space.",
        likes: 14,
        createdAt: days(5),
      },
      {
        id: "6-2",
        author: "DocumentationGuru",
        body: "Use visual supports! We created picture boards showing daily routine options, activity preferences, and goal categories. For individuals with limited verbal communication, this transformed our ISP meetings from staff-driven to truly person-centered. Happy to share our templates.",
        likes: 19,
        createdAt: days(4),
      },
    ],
  },
  {
    id: "7",
    title: "Starting a new waiver agency — biggest mistakes to avoid?",
    body: "I'm in the process of getting my DODD certification to start an Adult Day Support agency. I've been a DSP for 8 years and feel ready to lead. What are the biggest mistakes new agency owners make in their first year? I want to learn from others' experiences.",
    category: "resources",
    author: "FutureCEO_2026",
    likes: 31,
    views: 245,
    pinned: false,
    createdAt: days(7),
    replies: [
      {
        id: "7-1",
        author: "VeteranOwner_20yrs",
        body: "Top 3 mistakes I see: (1) Underestimating cash flow — you won't get paid for 60-90 days after services start. Have 6 months of operating expenses saved. (2) Hiring friends as DSPs — it rarely works out. (3) Not having a compliance system from day one. Build it before you need it.",
        likes: 28,
        createdAt: days(6),
      },
      {
        id: "7-2",
        author: "AgencyMentor_OH",
        body: "Get a good accountant who understands Medicaid billing BEFORE you start. Not after. Also, join OPRA (Ohio Provider Resource Association) — the networking and resources alone are worth it. And document EVERYTHING from day one. Every policy, every training, every meeting.",
        likes: 15,
        createdAt: days(5),
      },
      {
        id: "7-3",
        author: "NewishOwner_Year2",
        body: "I'm in year 2. My biggest surprise: the amount of time spent on administrative tasks vs actual service delivery. Budget 60% of your time for admin in year one. Also, find a mentor. Seriously. Another agency owner who will answer your panicked 9pm phone calls. It makes all the difference.",
        likes: 20,
        createdAt: days(3),
      },
    ],
  },
  {
    id: "8",
    title: "Anyone using FocusOS for incident tracking? Tips?",
    body: "We just started using the incident reporting module and I'm wondering how other agencies have set up their workflow. Do you have DSPs enter incidents directly, or does a supervisor review and enter? Also, how are you categorizing near-misses?",
    category: "tips",
    author: "AdminCoord_Lima",
    likes: 15,
    views: 112,
    pinned: false,
    createdAt: hours(12),
    replies: [
      {
        id: "8-1",
        author: "IncidentPro",
        body: "We have DSPs do initial entry on their phones immediately after the event — while details are fresh. Then the house manager reviews within 4 hours and adds context. The supervisor does final categorization. This three-tier approach catches errors and ensures accuracy.",
        likes: 9,
        createdAt: hours(8),
      },
      {
        id: "8-2",
        author: "QI_Officer_NW",
        body: "For near-misses, we created a separate 'Safety Observation' category. DSPs were reluctant to report near-misses as 'incidents' because they thought it meant they did something wrong. Reframing it as a safety observation increased our near-miss reporting by 300%.",
        likes: 13,
        createdAt: hours(5),
      },
    ],
  },
];

export const FORUM_TTS_SCRIPT = `Welcome to the Provider Community Forum — your space to ask questions, share best practices, and learn from fellow Ohio I-D-D providers.

Here's how to use the forum:

To read a topic: Simply tap on any topic card to expand it and see the full discussion thread with all replies from other providers.

To post a new topic: Tap the "New Post" button in the top right. Enter your title, write your question or insight, and choose a category like Compliance, Resources, Discussion, or Tips. Then tap "Publish Post" to share with the community.

To reply to a topic: Open any topic and tap the "Reply" button at the bottom of the thread. Your response will be visible to all community members.

To like a post: Tap the thumbs-up icon on any topic or reply to show your appreciation. Popular topics rise to the top so the best content gets seen.

To search: Use the search bar at the top to find specific topics. You can also filter by category using the category buttons.

Pinned topics are marked with a pin icon and stay at the top — these are important announcements or frequently referenced discussions.

This forum is community-powered. The more providers who participate, the more valuable it becomes for everyone. Your experience could help another provider avoid a costly mistake or discover a better way to serve individuals.`;
