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

export interface RoleWalkthrough {
  id: string;
  role: string;
  shortLabel: string;
  tagline: string;
  durationMin: number;
  icon: typeof Crown;
  accent: string; // tailwind text-* class
  gradient: string; // bg-gradient-to-br classes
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
