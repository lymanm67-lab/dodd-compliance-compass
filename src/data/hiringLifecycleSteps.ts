import img1 from "@/assets/hiring-lifecycle/sarah-01-need.jpg";
import img2 from "@/assets/hiring-lifecycle/sarah-02-posting.jpg";
import img3 from "@/assets/hiring-lifecycle/sarah-03-applicants.jpg";
import img4 from "@/assets/hiring-lifecycle/sarah-04-interview.jpg";
import img5 from "@/assets/hiring-lifecycle/sarah-05-background.jpg";
import img6 from "@/assets/hiring-lifecycle/sarah-06-offer.jpg";
import img7 from "@/assets/hiring-lifecycle/sarah-07-onboarding.jpg";
import img8 from "@/assets/hiring-lifecycle/sarah-08-training.jpg";
import img9 from "@/assets/hiring-lifecycle/sarah-09-firstshift.jpg";
import img10 from "@/assets/hiring-lifecycle/sarah-10-retention.jpg";
import type { DemoStep } from "@/components/demos/DemoPlayer";

const STEP_IMAGES = [img1, img2, img3, img4, img5, img6, img7, img8, img9, img10];
const ACCENTS = ["#f97316", "#ec4899", "#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#06b6d4", "#a855f7", "#22c55e", "#ef4444"];

const _rawSteps: DemoStep[] = [
  {
    id: "identify-need",
    time: "Day 1",
    title: "Identify the Hiring Need",
    subtitle: "Forecast openings before they hurt",
    narration: "It starts with a need. Sarah opens the staffing intelligence suite. The knowledge-loss calculator and forecast show she will be short two D-S-Ps in thirty days. She marks the requisition open and the lifecycle begins.",
    presenterNotes: "Tie to Staffing Intelligence Suite — 91 roles + Knowledge Loss calculator.",
    route: "/staffing-intelligence",
    icon: "Lightbulb",
    gradient: "from-orange-500 to-red-500",
  },
  {
    id: "post-job",
    time: "Day 1",
    title: "Post the Job",
    subtitle: "One click to multiple boards",
    narration: "Sarah writes the job once. FocusOS syndicates the listing to Indeed, Z-i-p-Recruiter, the FocusOS marketplace, and the agency's career page — branded, S-E-O optimized, and tracked end-to-end.",
    presenterNotes: "Show one-click multi-board posting + UTM tracking.",
    route: "/applicant-sourcing",
    icon: "Briefcase",
    gradient: "from-pink-500 to-rose-600",
  },
  {
    id: "review-applicants",
    time: "Day 2-5",
    title: "Review Applicants",
    subtitle: "A-I-ranked, bias-aware shortlist",
    narration: "Applicants flow in. The applicant sourcing agent ranks each one against the role rubric — experience, certifications, distance, schedule fit — and generates a shortlist Sarah can trust without losing a half-day to resume reading.",
    presenterNotes: "Show match scores + bias-aware ranking.",
    route: "/applicant-sourcing",
    icon: "Search",
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    id: "interview",
    time: "Day 5-7",
    title: "Schedule & Interview",
    subtitle: "Calendly-style bookings, virtual ready",
    narration: "Sarah sends the top five candidates a self-serve scheduling link. They pick a slot, FocusOS auto-generates a Zoom link, sends reminders, and drops the interview into Sarah's calendar. No back-and-forth emails.",
    presenterNotes: "Tie to Meeting Automation — Server-to-Server OAuth Zoom.",
    route: "/scheduling",
    icon: "MessageSquare",
    gradient: "from-violet-500 to-purple-600",
  },
  {
    id: "background-check",
    time: "Day 7-9",
    title: "Background & Reference Checks",
    subtitle: "Checkr, B-C-I, and references in parallel",
    narration: "Two finalists. Sarah triggers Checkr background and B-C-I fingerprint requests with one click each. Reference check requests fire to three contacts. All results stream back into the candidate profile.",
    presenterNotes: "Show parallel background + reference automation.",
    route: "/applicant-sourcing",
    icon: "BadgeCheck",
    gradient: "from-emerald-500 to-green-600",
  },
  {
    id: "offer",
    time: "Day 10",
    title: "Send the Offer",
    subtitle: "Branded, e-signable in minutes",
    narration: "The decision is made. Sarah generates a branded offer letter from the template library, the system pre-fills wage, start date, and benefits. The candidate signs electronically — no printing, no scanning.",
    presenterNotes: "Show offer template library + e-sign.",
    route: "/applicant-sourcing",
    icon: "FileCheck",
    gradient: "from-amber-500 to-yellow-600",
  },
  {
    id: "onboarding-paperwork",
    time: "Day 11-14",
    title: "New Hire Paperwork",
    subtitle: "Eight-item compliance packet auto-attached",
    narration: "Once accepted, the standard new-hire packet auto-attaches: I-nine, W-four, direct deposit, confidentiality, code of conduct, abuser registry attestation, vehicle insurance, and CPR proof. The hire fills it on their phone.",
    presenterNotes: "Tie to Paperwork Playbook — 4-phase agency documentation.",
    route: "/paperwork-playbook",
    icon: "FileSignature",
    gradient: "from-cyan-500 to-sky-600",
  },
  {
    id: "training",
    time: "Day 15-21",
    title: "Initial Training",
    subtitle: "Required curriculum, automatic completion tracking",
    narration: "Training kicks off. Required modules — H-I-P-A-A, abuse awareness, individual rights, M-U-I reporting — are assigned and tracked. Completion certificates auto-file to the staff record. The county board can pull the training matrix on demand.",
    presenterNotes: "Show training matrix + cert tracking.",
    route: "/certifications",
    icon: "GraduationCap",
    gradient: "from-purple-500 to-fuchsia-600",
  },
  {
    id: "first-shift",
    time: "Day 22",
    title: "First Shift",
    subtitle: "Schedule, mentor, and check-in built in",
    narration: "Day twenty-two. The new D-S-P clocks in via E-V-V on her phone, sees her client schedule, and is paired with a mentor. The thirty-day check-in is already on Sarah's calendar.",
    presenterNotes: "Show EVV mobile clock-in + mentor pairing.",
    route: "/scheduling",
    icon: "Rocket",
    gradient: "from-green-500 to-emerald-600",
  },
  {
    id: "retention",
    time: "Day 30+",
    title: "Retention & Performance",
    subtitle: "Stay interviews, reviews, and turnover signals",
    narration: "Hiring does not end at day one. The H-R hub schedules stay interviews at thirty, sixty, and ninety days. DSP analytics flag turnover risk early — wage compression, overtime spikes, missed shifts — so Sarah can act before someone walks out.",
    presenterNotes: "Tie to DSP analytics + HR Hub stay interviews.",
    route: "/hr-hub",
    icon: "Target",
    gradient: "from-red-500 to-rose-600",
  },
];

export const hiringLifecycleSteps: DemoStep[] = _rawSteps.map((s, i) => ({
  ...s,
  image: STEP_IMAGES[i],
  accent: ACCENTS[i],
}));
