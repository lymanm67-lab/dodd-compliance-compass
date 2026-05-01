import { Crown, ShieldCheck, HeartHandshake, Car, Briefcase, Users } from "lucide-react";

export type WalkthroughStep =
  | {
      type: "narrative";
      id: string;
      title: string;
      body: string;
    }
  | {
      type: "tour";
      id: string;
      title: string;
      body: string;
      route: string; // appended with ?preview=1
      ctaLabel?: string;
    }
  | {
      type: "task";
      id: string;
      title: string;
      body: string;
      taskKind: TaskKind;
    };

export type TaskKind =
  | "owner-revenue-goal"
  | "qa-mock-score"
  | "dsp-clock-in"
  | "nmt-trip-log"
  | "vochab-job-session"
  | "dayservices-group-note";

export interface Scenario {
  title: string;
  situation: string;
  rightMove: string;
}

export interface Pitfall {
  mistake: string;
  cost: string;
  avoid: string;
}

export interface ToolLink {
  name: string;
  why: string;
  route: string;
}

export interface DemoSeed {
  recordType: string;
  payload: Record<string, unknown>;
}

export interface RoleWalkthrough {
  id: string;
  role: string;
  shortLabel: string;
  tagline: string;
  durationMin: number;
  icon: typeof Crown;
  accent: string; // tailwind text-* class
  gradient: string; // bg-gradient-to-br classes
  intro: {
    hook: string; // 1-line opener
    bullets: string[]; // 3 quick beats animated in
    closer: string;
  };
  scenarios: Scenario[];
  pitfalls: Pitfall[];
  tools: ToolLink[];
  demoSeed: DemoSeed[]; // sandbox seed records
  steps: WalkthroughStep[];
}

export const ROLE_WALKTHROUGHS: RoleWalkthrough[] = [
  {
    id: "owner",
    role: "Agency Owner",
    shortLabel: "Owner",
    tagline: "Your week in 5 numbers",
    durationMin: 4,
    icon: Crown,
    accent: "text-amber-500",
    gradient: "from-amber-500/10 to-orange-500/5",
    intro: {
      hook: "Most owners drown in dashboards. You only need 5 numbers.",
      bullets: [
        "Revenue. Denied claims. Payroll %.",
        "Open shifts. Audit readiness.",
        "All on one screen, refreshed every login.",
      ],
      closer: "Let's tour your Command Center.",
    },
    scenarios: [
      {
        title: "Monday morning triage",
        situation: "You log in. Revenue is pacing 12% behind last month.",
        rightMove: "Open Denial Prevention → see which 3 claims kicked back Friday → reassign for resubmit before noon.",
      },
      {
        title: "Surprise DODD visit",
        situation: "DODD calls — they're at the door in 30 minutes.",
        rightMove: "Open Site Visit Prep → run the 90-day game plan checklist → print POC binder if needed.",
      },
      {
        title: "Cash crunch",
        situation: "Payroll is Friday. Your bank account is light.",
        rightMove: "Open Cash Flow → see receivables aging → call the 3 oldest payers personally.",
      },
    ],
    pitfalls: [
      {
        mistake: "Checking dashboards weekly instead of daily",
        cost: "Denials compound. By the time you notice, you've lost 2 weeks of revenue.",
        avoid: "Pin Command Center as your browser homepage. 60 seconds, every morning.",
      },
      {
        mistake: "Ignoring 'open shifts' as a staffing problem",
        cost: "Open shifts = unbilled units. Each one is $80–$200 in lost revenue.",
        avoid: "Treat the open-shifts number as a revenue alert, not an HR alert.",
      },
    ],
    tools: [
      { name: "Command Center", why: "5 numbers, every morning", route: "/command-center" },
      { name: "Denial Prevention", why: "Catch kicked claims before they age out", route: "/revenue-management" },
      { name: "Cash Flow", why: "See receivables aging in one view", route: "/expenses" },
      { name: "Site Visit Prep", why: "Run the 90-day game plan", route: "/site-visit-prep" },
    ],
    demoSeed: [
      { recordType: "kpi_snapshot", payload: { revenue_mtd: 84200, denied_claims: 3, payroll_pct: 62, open_shifts: 7, audit_score: 88 } },
      { recordType: "alert", payload: { type: "denial", message: "Claim #4421 denied — missing T2019 modifier", priority: "high" } },
    ],
    steps: [
      {
        type: "narrative",
        id: "owner-intro",
        title: "Why this matters",
        body: "As an owner you live and die by 5 numbers: revenue, denied claims, payroll %, open shifts, and audit readiness. Every screen here is built so you can see all 5 in under 60 seconds.",
      },
      {
        type: "tour",
        id: "owner-cc",
        title: "Tour the Command Center",
        body: "This is your daily home base. Numbers refresh on load, alerts surface anything that needs you today.",
        route: "/command-center",
        ctaLabel: "Open Command Center",
      },
      {
        type: "task",
        id: "owner-task",
        title: "Try it: set a monthly revenue goal",
        body: "Pick a number you'd like to hit this month. We'll show you how the dashboard tracks pace toward it.",
        taskKind: "owner-revenue-goal",
      },
    ],
  },
  {
    id: "qa-lead",
    role: "QA Lead",
    shortLabel: "QA Lead",
    tagline: "Audit-ready in 10 minutes",
    durationMin: 5,
    icon: ShieldCheck,
    accent: "text-emerald-500",
    gradient: "from-emerald-500/10 to-teal-500/5",
    intro: {
      hook: "DODD doesn't surprise you. You surprise yourself first.",
      bullets: [
        "Self-audit before they do.",
        "20+ OAC categories, scored honestly.",
        "POC drafts itself from the gaps.",
      ],
      closer: "Let's walk a Mock Audit together.",
    },
    scenarios: [
      {
        title: "Quarterly self-audit",
        situation: "It's the first of the quarter. You haven't checked compliance posture in 90 days.",
        rightMove: "Run Mock Audit on all categories → export the gap report → assign owners with deadlines.",
      },
      {
        title: "POC due in 7 days",
        situation: "DODD cited you on 4 items. POC is due in a week.",
        rightMove: "Open POC Helper → it pre-fills root cause and corrective action language from the cite text.",
      },
      {
        title: "New staff training gap",
        situation: "3 DSPs missed mandatory training last month.",
        rightMove: "Pull Training Compliance report → assign make-up modules → re-run Mock Audit on 'Personnel'.",
      },
    ],
    pitfalls: [
      {
        mistake: "Treating QA as a once-a-year activity",
        cost: "Stale documentation = sample failures. Sample failures = expanded audit scope.",
        avoid: "Run one Mock Audit category every Monday. Done in 15 minutes.",
      },
      {
        mistake: "Writing POCs from scratch every time",
        cost: "Hours of work + risk of weak language that gets the POC rejected.",
        avoid: "Use POC Helper. It pulls compliant language from the Golden Library.",
      },
    ],
    tools: [
      { name: "Mock Audit", why: "20+ OAC categories, self-scored", route: "/mock-audit" },
      { name: "POC Helper", why: "Drafts your plan of correction from cites", route: "/poc-helper" },
      { name: "Golden Library", why: "Compliant policy and procedure language", route: "/golden-library" },
      { name: "Incident Reporting", why: "MUI/UI tracking with deadlines", route: "/incident-reporting" },
    ],
    demoSeed: [
      { recordType: "mock_score", payload: { category: "Personnel Records", score: 78, gaps: ["Missing TB test for J. Smith"] } },
      { recordType: "mock_score", payload: { category: "Service Documentation", score: 92, gaps: [] } },
      { recordType: "mock_score", payload: { category: "Incident Reporting", score: 65, gaps: ["MUI #221 — late submission", "POC #14 — incomplete root cause"] } },
    ],
    steps: [
      {
        type: "narrative",
        id: "qa-intro",
        title: "What QA actually does here",
        body: "You self-audit before DODD does. Mock Audit walks 20+ OAC categories. POC Helper drafts your plan of correction. Both pull from the same Golden Library so nothing slips.",
      },
      {
        type: "tour",
        id: "qa-mock",
        title: "Walk a Mock Audit",
        body: "Pick any category, score yourself, see what's missing. Free-jump — no order required.",
        route: "/mock-audit",
        ctaLabel: "Open Mock Audit",
      },
      {
        type: "task",
        id: "qa-task",
        title: "Try it: score one mock item",
        body: "We'll give you a real OAC question. Pick Pass / Needs Work / Fail. There's no wrong answer here — this is practice.",
        taskKind: "qa-mock-score",
      },
    ],
  },
  {
    id: "dsp",
    role: "Direct Support Professional",
    shortLabel: "DSP",
    tagline: "Your shift, start to finish",
    durationMin: 4,
    icon: HeartHandshake,
    accent: "text-rose-500",
    gradient: "from-rose-500/10 to-pink-500/5",
    intro: {
      hook: "If it's not documented, it didn't happen.",
      bullets: [
        "Clock in. EVV captures location.",
        "Document the goal you supported.",
        "Clock out. The claim builds itself.",
      ],
      closer: "Let's walk one shift together.",
    },
    scenarios: [
      {
        title: "Late arrival",
        situation: "Traffic. You're 12 minutes late to the individual's home.",
        rightMove: "Clock in when you arrive — never backdate. Note the late start in the service note.",
      },
      {
        title: "Behavior incident",
        situation: "The person you support hits their head on a cabinet.",
        rightMove: "Stabilize → call supervisor → file MUI within 4 hours → finish your shift note.",
      },
      {
        title: "No phone signal",
        situation: "You're at a community event with no cell signal to clock out.",
        rightMove: "Use Offline Mode — it queues your clock-out and syncs when signal returns.",
      },
    ],
    pitfalls: [
      {
        mistake: "Writing 'helped with daily tasks' as your service note",
        cost: "Generic notes don't tie to ISP goals. Auditors throw them out → claim denied.",
        avoid: "Always reference the goal. 'Supported Goal #3 — independent meal prep — for 45 min.'",
      },
      {
        mistake: "Clocking in from home before you arrive",
        cost: "EVV catches the GPS mismatch. This is fraud and grounds for termination.",
        avoid: "Clock in only when you're physically at the service location.",
      },
    ],
    tools: [
      { name: "EVV", why: "Clock-in/out with GPS verification", route: "/evv" },
      { name: "Service Notes", why: "Tie every shift to an ISP goal", route: "/ehr" },
      { name: "MUI Reporting", why: "File incidents within compliance windows", route: "/incident-reporting" },
      { name: "Offline Mode", why: "Document without signal, sync later", route: "/evv" },
    ],
    demoSeed: [
      { recordType: "individual", payload: { name: "M. Johnson", goals: ["Independent meal prep", "Community access"] } },
      { recordType: "shift", payload: { date: "today", scheduled_start: "09:00", scheduled_end: "13:00", location: "1234 Maple St" } },
    ],
    steps: [
      {
        type: "narrative",
        id: "dsp-intro",
        title: "A shift you'll actually enjoy logging",
        body: "Clock in. Document. Clock out. EVV captures location, timestamps, and notes — no paper, no end-of-week scramble. If it's not documented, it didn't happen.",
      },
      {
        type: "tour",
        id: "dsp-evv",
        title: "Tour EVV",
        body: "This is where every shift starts and ends. Notice the 'preview' banner — you can poke around without hurting anything.",
        route: "/evv",
        ctaLabel: "Open EVV",
      },
      {
        type: "task",
        id: "dsp-task",
        title: "Try it: mock clock-in + service note",
        body: "Pretend you just arrived at an individual's home. Enter the time and a quick note about what you did.",
        taskKind: "dsp-clock-in",
      },
    ],
  },
  {
    id: "nmt",
    role: "Non-Medical Transportation Driver",
    shortLabel: "NMT",
    tagline: "Every trip is a billable unit — if you log it right",
    durationMin: 4,
    icon: Car,
    accent: "text-blue-500",
    gradient: "from-blue-500/10 to-cyan-500/5",
    intro: {
      hook: "You don't get paid for the trip. You get paid for the log.",
      bullets: [
        "Pickup time, odometer in.",
        "Destination, odometer out, signature.",
        "Miss one field → claim denied.",
      ],
      closer: "Let's log a trip together.",
    },
    scenarios: [
      {
        title: "Rider no-show",
        situation: "You arrive at pickup. The rider isn't there and isn't answering.",
        rightMove: "Wait 10 minutes → log as 'no-show' with timestamps → bill the no-show code (still reimbursable in many waivers).",
      },
      {
        title: "Multi-stop trip",
        situation: "Rider needs grocery store, then pharmacy, then home.",
        rightMove: "Log each leg separately with odometer at each stop. Single combined log = one billable trip only.",
      },
      {
        title: "Vehicle breakdown mid-trip",
        situation: "Engine light comes on. You finish the trip but document it.",
        rightMove: "Complete the trip log normally → file vehicle incident in Fleet → schedule maintenance before next shift.",
      },
    ],
    pitfalls: [
      {
        mistake: "Estimating odometer readings at end of day",
        cost: "Auditors compare your logs to vehicle GPS. Mismatch = recoupment.",
        avoid: "Snap a photo of the odometer at start and end of EACH trip.",
      },
      {
        mistake: "Skipping the rider signature",
        cost: "No signature = no proof of service = denied claim.",
        avoid: "Use the in-app signature pad. Takes 5 seconds, locks the trip as billable.",
      },
    ],
    tools: [
      { name: "Trip Log (EVV)", why: "Capture mileage, signatures, GPS", route: "/evv" },
      { name: "Billing", why: "T2003 mileage codes auto-calculated", route: "/billing" },
      { name: "Fleet (Vehicle Maintenance)", why: "Log breakdowns and inspections", route: "/operations" },
      { name: "Offline Mode", why: "Rural routes without signal", route: "/evv" },
    ],
    demoSeed: [
      { recordType: "rider", payload: { name: "T. Williams", pickup: "456 Oak Ave", waiver: "Individual Options" } },
      { recordType: "rider", payload: { name: "S. Chen", pickup: "789 Elm Rd", waiver: "Level One" } },
      { recordType: "trip", payload: { rider: "T. Williams", destination: "Kroger", odometer_start: 45221, odometer_end: 45234, status: "completed" } },
    ],
    steps: [
      {
        type: "narrative",
        id: "nmt-intro",
        title: "What NMT really requires",
        body: "Non-Medical Transportation pays per mile and per trip — but only with a complete trip log. Pickup time, odometer in/out, destination, and rider signature. Miss one field and the claim denies.",
      },
      {
        type: "tour",
        id: "nmt-tour",
        title: "Tour the trip log",
        body: "EVV doubles as your trip manifest. See where mileage and signatures are captured.",
        route: "/evv",
        ctaLabel: "Open Trip Log",
      },
      {
        type: "task",
        id: "nmt-task",
        title: "Try it: log one trip",
        body: "Enter a mock pickup time, starting odometer, ending odometer, and destination. We'll calculate the billable miles for you.",
        taskKind: "nmt-trip-log",
      },
    ],
  },
  {
    id: "voc-hab",
    role: "Vocational Habilitation Specialist",
    shortLabel: "Voc Hab",
    tagline: "Job coaching that actually bills",
    durationMin: 5,
    icon: Briefcase,
    accent: "text-purple-500",
    gradient: "from-purple-500/10 to-fuchsia-500/5",
    intro: {
      hook: "'Helped at the food pantry' is not a billable note.",
      bullets: [
        "Every session = one ISP goal.",
        "Tie the activity to the goal in writing.",
        "T2019 codes, units, dollars.",
      ],
      closer: "Let's write one billable note together.",
    },
    scenarios: [
      {
        title: "First day at a job site",
        situation: "Your client starts a 90-day trial at a coffee shop today.",
        rightMove: "Pull up Goal #1 (cash handling) → log the session referencing it → note any prompts/supports given.",
      },
      {
        title: "Client refuses to participate",
        situation: "The client won't go in the building today.",
        rightMove: "Document the refusal as a billable session (face-to-face contact happened) → note de-escalation attempts.",
      },
      {
        title: "Goal already met",
        situation: "Client mastered cash handling 2 months ago. You're still billing against it.",
        rightMove: "Request ISP team meeting to add new goal → STOP billing the old goal once met.",
      },
    ],
    pitfalls: [
      {
        mistake: "Vague notes like 'worked on job skills'",
        cost: "Auditors flag every vague note. 1 vague note in a sample = 100% sample failure.",
        avoid: "Always cite the goal number and a measurable observation. 'Goal #2: counted change correctly 6/8 transactions.'",
      },
      {
        mistake: "Billing over the authorized units",
        cost: "Recoupment + possible fraud investigation.",
        avoid: "Check authorized units before each session. The dashboard shows units remaining.",
      },
    ],
    tools: [
      { name: "Service Notes", why: "Tie every session to an ISP goal", route: "/ehr" },
      { name: "Billing", why: "T2019 codes, units, and rates", route: "/billing" },
      { name: "ISP Goals", why: "See all goals and units remaining", route: "/care-plans" },
      { name: "Job Site Library", why: "Track placements and outcomes", route: "/operations" },
    ],
    demoSeed: [
      { recordType: "client", payload: { name: "R. Patel", job_site: "Bean Coffee Co.", goals: ["Cash handling", "Customer greeting"] } },
      { recordType: "session", payload: { client: "R. Patel", goal: "Cash handling", units: 4, note: "Counted change 6/8 correctly with verbal prompts" } },
    ],
    steps: [
      {
        type: "narrative",
        id: "voc-intro",
        title: "Voc Hab is documentation-heavy",
        body: "T2019 billing requires you tie every session to a job-skill goal from the ISP. 'Helped at the food pantry for 3 hours' is not a billable note. 'Worked on cash-handling skills toward goal #2' is.",
      },
      {
        type: "tour",
        id: "voc-tour",
        title: "Tour the billing screen",
        body: "See where T2019 codes live and how units convert to dollars.",
        route: "/billing",
        ctaLabel: "Open Billing",
      },
      {
        type: "task",
        id: "voc-task",
        title: "Try it: write one billable note",
        body: "Pick a job site, a goal, and write 1-2 sentences tying the activity to that goal.",
        taskKind: "vochab-job-session",
      },
    ],
  },
  {
    id: "day-services",
    role: "Day Services Coordinator",
    shortLabel: "Day Services",
    tagline: "Group billing, individual goals",
    durationMin: 5,
    icon: Users,
    accent: "text-indigo-500",
    gradient: "from-indigo-500/10 to-violet-500/5",
    intro: {
      hook: "Five people in art class. Five different notes.",
      bullets: [
        "Group rate, individual goals.",
        "Skip one goal note → lose one claim.",
        "The schedule does the math for you.",
      ],
      closer: "Let's build one group session.",
    },
    scenarios: [
      {
        title: "Mixed-ratio group",
        situation: "You have 6 people in art class — 4 are 1:6 ratio, 2 are 1:3.",
        rightMove: "Build 2 groups in scheduling → bill each at the correct ratio code.",
      },
      {
        title: "Person leaves early",
        situation: "One participant goes home sick at 11am from a 9–3 program.",
        rightMove: "Log partial-day attendance → bill only the 2 hours present.",
      },
      {
        title: "Substitute staff",
        situation: "Your usual lead is sick. A sub covers art class.",
        rightMove: "Verify sub has current training → reassign in scheduling → sub completes notes under their own login.",
      },
    ],
    pitfalls: [
      {
        mistake: "Copy-pasting the same note across all 5 participants",
        cost: "Auditors spot duplicates instantly. All 5 notes thrown out.",
        avoid: "Each person's note must reference their specific goal and observation.",
      },
      {
        mistake: "Billing full-day attendance when someone left early",
        cost: "Recoupment per occurrence. Pattern triggers full audit.",
        avoid: "Use the attendance toggle — it auto-adjusts billable units.",
      },
    ],
    tools: [
      { name: "Scheduling", why: "Build groups, assign staff, set ratios", route: "/scheduling" },
      { name: "Service Notes", why: "Per-person goal documentation", route: "/ehr" },
      { name: "Billing", why: "Group rate codes (T2021) and ratios", route: "/billing" },
      { name: "Attendance", why: "Track partial days correctly", route: "/scheduling" },
    ],
    demoSeed: [
      { recordType: "group", payload: { name: "Art Class — Tuesdays", ratio: "1:6", capacity: 6 } },
      { recordType: "participant", payload: { group: "Art Class — Tuesdays", name: "K. Brown", goal: "Express choice in colors" } },
      { recordType: "participant", payload: { group: "Art Class — Tuesdays", name: "D. Lopez", goal: "Fine motor — brush control" } },
      { recordType: "participant", payload: { group: "Art Class — Tuesdays", name: "A. Singh", goal: "Social — turn-taking" } },
    ],
    steps: [
      {
        type: "narrative",
        id: "ds-intro",
        title: "The group/individual paradox",
        body: "Adult Day Support bills as a group rate, but every person needs an individual goal note. Five people in art class = five different notes tied to five different ISPs. Skip one, lose one claim.",
      },
      {
        type: "tour",
        id: "ds-tour",
        title: "Tour group scheduling",
        body: "See how to build a group activity once and document each individual's progress separately.",
        route: "/scheduling",
        ctaLabel: "Open Scheduling",
      },
      {
        type: "task",
        id: "ds-task",
        title: "Try it: group activity + per-person note",
        body: "Pick an activity, add 3 mock participants, write a one-line goal note for each.",
        taskKind: "dayservices-group-note",
      },
    ],
  },
];

export function getWalkthrough(id: string): RoleWalkthrough | undefined {
  return ROLE_WALKTHROUGHS.find((w) => w.id === id);
}
