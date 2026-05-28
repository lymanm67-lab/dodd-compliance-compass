// Role-specific cinematic demo step packs. Each role gets 10 chapters with
// narration, route deep-links, Ohio/federal policy citations, and a unique
// AI-generated scene image per step.
import nmtCover from "@/assets/role-demos/nmt-driver-cover.jpg";
import dspCover from "@/assets/role-demos/dsp-cover.jpg";
import qidpCover from "@/assets/role-demos/qidp-cover.jpg";
import qaCover from "@/assets/role-demos/qa-cover.jpg";
import schedulerCover from "@/assets/role-demos/scheduler-cover.jpg";
import billingCover from "@/assets/role-demos/billing-cover.jpg";

// NMT
import nmt02 from "@/assets/role-demos/nmt-02-route.jpg";
import nmt03 from "@/assets/role-demos/nmt-03-clockin.jpg";
import nmt04 from "@/assets/role-demos/nmt-04-pickup.jpg";
import nmt05 from "@/assets/role-demos/nmt-05-incident.jpg";
import nmt06 from "@/assets/role-demos/nmt-06-handoff.jpg";
import nmt07 from "@/assets/role-demos/nmt-07-fuel.jpg";
import nmt08 from "@/assets/role-demos/nmt-08-afternoon.jpg";
import nmt09 from "@/assets/role-demos/nmt-09-posttrip.jpg";
import nmt10 from "@/assets/role-demos/nmt-10-endshift.jpg";

// DSP
import dsp02 from "@/assets/role-demos/dsp-02-handoff.jpg";
import dsp03 from "@/assets/role-demos/dsp-03-meds.jpg";
import dsp04 from "@/assets/role-demos/dsp-04-isp.jpg";
import dsp05 from "@/assets/role-demos/dsp-05-community.jpg";
import dsp06 from "@/assets/role-demos/dsp-06-incident.jpg";
import dsp07 from "@/assets/role-demos/dsp-07-activity.jpg";
import dsp08 from "@/assets/role-demos/dsp-08-training.jpg";
import dsp09 from "@/assets/role-demos/dsp-09-endnotes.jpg";
import dsp10 from "@/assets/role-demos/dsp-10-clockout.jpg";

// QIDP
import qidp02 from "@/assets/role-demos/qidp-02-ui.jpg";
import qidp03 from "@/assets/role-demos/qidp-03-isp.jpg";
import qidp04 from "@/assets/role-demos/qidp-04-team.jpg";
import qidp05 from "@/assets/role-demos/qidp-05-county.jpg";
import qidp06 from "@/assets/role-demos/qidp-06-medicaid.jpg";
import qidp07 from "@/assets/role-demos/qidp-07-supervision.jpg";
import qidp08 from "@/assets/role-demos/qidp-08-outcomes.jpg";
import qidp09 from "@/assets/role-demos/qidp-09-audit.jpg";
import qidp10 from "@/assets/role-demos/qidp-10-endday.jpg";

// QA
import qa02 from "@/assets/role-demos/qa-02-mui.jpg";
import qa03 from "@/assets/role-demos/qa-03-training.jpg";
import qa04 from "@/assets/role-demos/qa-04-records.jpg";
import qa05 from "@/assets/role-demos/qa-05-evv.jpg";
import qa06 from "@/assets/role-demos/qa-06-regulatory.jpg";
import qa07 from "@/assets/role-demos/qa-07-cap.jpg";
import qa08 from "@/assets/role-demos/qa-08-policy.jpg";
import qa09 from "@/assets/role-demos/qa-09-mock.jpg";
import qa10 from "@/assets/role-demos/qa-10-endday.jpg";

// Scheduler
import sched02 from "@/assets/role-demos/sched-02-callout.jpg";
import sched03 from "@/assets/role-demos/sched-03-confirm.jpg";
import sched04 from "@/assets/role-demos/sched-04-evv.jpg";
import sched05 from "@/assets/role-demos/sched-05-route.jpg";
import sched06 from "@/assets/role-demos/sched-06-overtime.jpg";
import sched07 from "@/assets/role-demos/sched-07-newclient.jpg";
import sched08 from "@/assets/role-demos/sched-08-trades.jpg";
import sched09 from "@/assets/role-demos/sched-09-nextweek.jpg";
import sched10 from "@/assets/role-demos/sched-10-endday.jpg";

// Billing
import bill02 from "@/assets/role-demos/bill-02-evvpull.jpg";
import bill03 from "@/assets/role-demos/bill-03-priorauth.jpg";
import bill04 from "@/assets/role-demos/bill-04-denial.jpg";
import bill05 from "@/assets/role-demos/bill-05-837p.jpg";
import bill06 from "@/assets/role-demos/bill-06-remit.jpg";
import bill07 from "@/assets/role-demos/bill-07-appeals.jpg";
import bill08 from "@/assets/role-demos/bill-08-mco.jpg";
import bill09 from "@/assets/role-demos/bill-09-payroll.jpg";
import bill10 from "@/assets/role-demos/bill-10-endday.jpg";

import type { DemoStep, PolicyRef } from "./dayInTheLifeSteps";

const NMT_IMAGES = [nmtCover, nmt02, nmt03, nmt04, nmt05, nmt06, nmt07, nmt08, nmt09, nmt10];
const DSP_IMAGES = [dspCover, dsp02, dsp03, dsp04, dsp05, dsp06, dsp07, dsp08, dsp09, dsp10];
const QIDP_IMAGES = [qidpCover, qidp02, qidp03, qidp04, qidp05, qidp06, qidp07, qidp08, qidp09, qidp10];
const QA_IMAGES = [qaCover, qa02, qa03, qa04, qa05, qa06, qa07, qa08, qa09, qa10];
const SCHED_IMAGES = [schedulerCover, sched02, sched03, sched04, sched05, sched06, sched07, sched08, sched09, sched10];
const BILL_IMAGES = [billingCover, bill02, bill03, bill04, bill05, bill06, bill07, bill08, bill09, bill10];

const ACCENTS = [
  "#f97316", "#3b82f6", "#10b981", "#ef4444", "#a855f7",
  "#22c55e", "#06b6d4", "#eab308", "#6366f1", "#ec4899",
];

function withImagesAndAccents(steps: Omit<DemoStep, "image" | "accent">[], images: string[]): DemoStep[] {
  return steps.map((s, i) => ({
    ...s,
    image: images[i] ?? images[0],
    accent: ACCENTS[i % ACCENTS.length],
  }));
}

// ============================================================
// NMT-DRIVER — Non-Medical Transportation Driver
// ============================================================
const NMT_STEPS: Omit<DemoStep, "image" | "accent">[] = [
  {
    id: "nmt-pre-trip",
    time: "6:30 AM",
    title: "Pre-Trip Vehicle Inspection",
    subtitle: "Daily DOT-style safety check before first pickup",
    narration: "Welcome to a day driving N-M-T. It's 6:30 A-M. Marcus opens FocusOS, taps Start My Shift, and completes the pre-trip vehicle inspection — tires, lights, seatbelts, wheelchair lift. Photos auto-attach to today's trip log.",
    presenterNotes: "Pre-trip inspection is required by OAC for NMT providers. App captures timestamp + GPS + photo evidence.",
    route: "/scheduling",
    icon: "Truck",
    gradient: "from-orange-400 to-amber-500",
    policyRefs: [
      { code: "OAC 5160-15-21", title: "Non-Emergency Medical Transportation — vehicle safety standards", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5160-15-21" },
      { code: "OAC 5160-15-22", title: "NMT driver qualifications & pre-trip inspections" },
    ],
  },
  {
    id: "nmt-route",
    time: "7:00 AM",
    title: "Route Optimization",
    subtitle: "A-I plans the most efficient pickup order",
    narration: "FocusOS shows today's seven trips. The route optimizer reorders them by traffic, appointment times, and wheelchair-accessible stops — saving 38 miles versus yesterday.",
    presenterNotes: "Tie back to RouteOptimization page. Mileage savings = direct fuel + billable mile recovery.",
    route: "/route-optimization",
    icon: "Map",
    gradient: "from-blue-500 to-indigo-600",
    policyRefs: [
      { code: "OAC 5160-15-13", title: "NMT trip reimbursement — mileage documentation" },
      { code: "Medicaid HCBS Waiver", title: "Transportation as a covered waiver service" },
    ],
  },
  {
    id: "nmt-clock-in",
    time: "7:15 AM",
    title: "Clock In & Manifest",
    subtitle: "Driver self-service shift start with passenger manifest",
    narration: "Marcus clocks in from the Employee Self-Service portal. Today's manifest lists each rider's name, pickup window, destination, and any mobility notes — all on his phone.",
    presenterNotes: "Show Employee Portal time clock. Note self-serve eliminates supervisor approval bottleneck.",
    route: "/employee-portal",
    icon: "Clock",
    gradient: "from-emerald-500 to-teal-600",
    policyRefs: [
      { code: "FLSA 29 CFR 785", title: "Hours worked — drive time recordkeeping" },
      { code: "OAC 5160-15-22", title: "NMT manifest & passenger log requirements" },
    ],
  },
  {
    id: "nmt-pickup",
    time: "7:45 AM",
    title: "First Pickup — G-P-S Confirmed",
    subtitle: "Arrival verified with geofence",
    narration: "Marcus arrives at his first pickup. FocusOS confirms the geofence, captures the passenger's signature on the tablet, and starts the trip timer automatically.",
    presenterNotes: "Geofence + signature replaces paper trip ticket. Audit-defensible automatically.",
    route: "/evv",
    icon: "MapPin",
    gradient: "from-rose-500 to-red-600",
    policyRefs: [
      { code: "21st Century Cures Act §12006", title: "EVV mandate — applies to NMT under HCBS waivers" },
      { code: "OAC 5160-1-17.8", title: "Electronic Visit Verification — six required data points" },
    ],
  },
  {
    id: "nmt-incident",
    time: "9:20 AM",
    title: "Mid-Route Incident",
    subtitle: "Minor passenger concern reported in real time",
    narration: "A passenger feels lightheaded. Marcus pulls over safely, taps Report Incident, and FocusOS notifies the on-call coordinator and creates a draft incident report — all in under a minute.",
    presenterNotes: "Demonstrates rapid incident capture without leaving the vehicle. Coordinator gets push notification.",
    route: "/incident-reporting",
    icon: "AlertTriangle",
    gradient: "from-amber-500 to-orange-600",
    policyRefs: [
      { code: "OAC 5123-17-02", title: "MUI/UI reporting — applies to incidents during transport" },
      { code: "OAC 5160-15-22", title: "NMT driver duties during medical events" },
    ],
  },
  {
    id: "nmt-handoff",
    time: "10:00 AM",
    title: "Day Program Drop-Off",
    subtitle: "Signed handoff to receiving staff",
    narration: "At the day program, Marcus completes a signed handoff to receiving staff. The signature, timestamp, and G-P-S all attach to the trip record for billing.",
    presenterNotes: "Handoff = critical for waiver billing audit trail.",
    route: "/evv",
    icon: "Handshake",
    gradient: "from-green-500 to-emerald-600",
    policyRefs: [
      { code: "OAC 5160-15-13", title: "NMT — receiving party verification of arrival" },
    ],
  },
  {
    id: "nmt-fuel-log",
    time: "12:00 PM",
    title: "Fuel & Mileage Log",
    subtitle: "Receipt scanned, mileage auto-logged",
    narration: "Lunch break. Marcus fuels up, snaps the receipt, and the A-I expense tracker reads the gallons and total — categorized to the right vehicle automatically.",
    presenterNotes: "Tie to AI Expense Tracker. Eliminates expense reports for drivers.",
    route: "/expenses",
    icon: "Fuel",
    gradient: "from-yellow-500 to-amber-600",
    policyRefs: [
      { code: "IRS Pub 463", title: "Vehicle expense substantiation requirements" },
    ],
  },
  {
    id: "nmt-afternoon",
    time: "2:30 PM",
    title: "Afternoon Return Trips",
    subtitle: "Three return pickups in a single optimized loop",
    narration: "Afternoon return trips run on the same optimized loop. Each pickup auto-clocks. By 4 P-M, Marcus has completed 14 legs without paperwork.",
    presenterNotes: "14 legs = typical day. Paperless = 1.5hr/day saved per driver.",
    route: "/route-optimization",
    icon: "Route",
    gradient: "from-cyan-500 to-blue-600",
    policyRefs: [
      { code: "OAC 5160-15-13", title: "NMT — billable units per trip leg" },
    ],
  },
  {
    id: "nmt-post-trip",
    time: "4:30 PM",
    title: "Post-Trip Inspection",
    subtitle: "End-of-day vehicle check & cleaning log",
    narration: "Marcus completes the post-trip inspection — fuel level, cleanliness, any damage. FocusOS files it with photos for the maintenance team.",
    presenterNotes: "Post-trip = required by most insurers and OAC.",
    route: "/scheduling",
    icon: "ClipboardCheck",
    gradient: "from-indigo-500 to-purple-600",
    policyRefs: [
      { code: "OAC 5160-15-21", title: "NMT vehicle maintenance & sanitation logs" },
    ],
  },
  {
    id: "nmt-end-shift",
    time: "5:00 PM",
    title: "End Shift & Trip Sheet",
    subtitle: "Clock out — trip sheet auto-submitted to billing",
    narration: "Marcus clocks out. His complete trip sheet — 14 legs, 187 miles, all signatures captured — flows straight to billing for tomorrow's claim batch. No paperwork left on his seat.",
    presenterNotes: "Close: driver paperwork goes from 45min/day → 0. Billing accuracy goes up.",
    route: "/billing",
    icon: "Moon",
    gradient: "from-slate-600 to-slate-800",
    policyRefs: [
      { code: "OAC 5160-15-13", title: "NMT — daily trip log retention (minimum 6 years)" },
      { code: "OAC 5123-2-08", title: "Provider record retention standards" },
    ],
  },
];

// ============================================================
// DSP — Direct Support Professional
// ============================================================
const DSP_STEPS: Omit<DemoStep, "image" | "accent">[] = [
  {
    id: "dsp-arrival",
    time: "7:00 AM",
    title: "Arrive at Client Home",
    subtitle: "Clock in with E-V-V verification",
    narration: "Welcome to a day as a D-S-P. It's 7 A-M. Jamie arrives at the client's home, taps Clock In, and FocusOS verifies the location, time, and service code automatically through E-V-V.",
    presenterNotes: "EVV captures the six federally-required data points without DSP needing to know what they are.",
    route: "/evv",
    icon: "MapPin",
    gradient: "from-emerald-400 to-teal-500",
    policyRefs: [
      { code: "21st Century Cures Act §12006", title: "Federal EVV mandate for personal care services" },
      { code: "OAC 5160-1-17.8", title: "Ohio EVV requirements — six data points" },
      { code: "OAC 5123:2-3-01", title: "DSP qualifications & client assignment" },
    ],
  },
  {
    id: "dsp-shift-handoff",
    time: "7:10 AM",
    title: "Shift Handoff Notes",
    subtitle: "Read overnight notes from the previous D-S-P",
    narration: "Jamie reads the overnight handoff — the client slept well, took morning medication at 6:30, and has a doctor's appointment at 10. All pinned to the top of today's care log.",
    presenterNotes: "Handoff continuity reduces care errors. Replaces sticky notes or text chains.",
    route: "/ehr",
    icon: "BookOpen",
    gradient: "from-blue-500 to-indigo-600",
    policyRefs: [
      { code: "OAC 5123-2-09", title: "DSP shift handoff & continuity of care" },
    ],
  },
  {
    id: "dsp-meds",
    time: "8:00 AM",
    title: "Medication Administration",
    subtitle: "M-A-R logging with two-step verification",
    narration: "Time for morning meds. The Medication Administration Record on Jamie's phone shows three meds, the right doses, and the times. Two-step verification logs each administration with a timestamp.",
    presenterNotes: "MAR replaces paper logs. Errors trigger immediate supervisor alert.",
    route: "/ehr",
    icon: "Pill",
    gradient: "from-rose-500 to-red-600",
    policyRefs: [
      { code: "OAC 5123:2-6", title: "Medication administration by unlicensed DSP staff" },
      { code: "OAC 5123-6-02", title: "MAR documentation requirements" },
    ],
  },
  {
    id: "dsp-isp-goal",
    time: "9:00 AM",
    title: "Work an I-S-P Goal",
    subtitle: "Document progress on a person-centered goal",
    narration: "The client's I-S-P includes a goal of preparing his own breakfast. Jamie supports him through cracking eggs and toasting bread, then logs the prompts used and the client's progress against the goal.",
    presenterNotes: "ISP goal documentation = waiver-billable. Person-centered language baked in.",
    route: "/ehr",
    icon: "Target",
    gradient: "from-purple-500 to-violet-600",
    policyRefs: [
      { code: "OAC 5123-4-02", title: "Individual Service Plan implementation & documentation" },
      { code: "OAC 5160-44-02", title: "Person-centered planning under HCBS waivers" },
    ],
  },
  {
    id: "dsp-community",
    time: "10:00 AM",
    title: "Community Outing",
    subtitle: "Doctor's appointment with transport documentation",
    narration: "Jamie drives the client to his appointment. FocusOS logs the community engagement, mileage, and the appointment outcome — all part of meaningful community integration.",
    presenterNotes: "Community integration = HCBS rule requirement. Tracks compliance with settings rule.",
    route: "/scheduling",
    icon: "Users",
    gradient: "from-cyan-500 to-blue-600",
    policyRefs: [
      { code: "42 CFR 441.301", title: "HCBS Settings Rule — community integration requirements" },
      { code: "OAC 5123-9-30", title: "Community-based service documentation" },
    ],
  },
  {
    id: "dsp-incident",
    time: "12:30 PM",
    title: "Minor Incident Report",
    subtitle: "Client refuses medication — documented and routed",
    narration: "After lunch, the client refuses an as-needed medication. Jamie taps Incident, picks Medication Refusal from the list, and the system routes the U-I to the QIDP for review within the 4-hour deadline.",
    presenterNotes: "UI categorization built-in. DSP doesn't need to know MUI vs UI distinction.",
    route: "/incident-reporting",
    icon: "AlertTriangle",
    gradient: "from-amber-500 to-orange-600",
    policyRefs: [
      { code: "OAC 5123-17-02", title: "Unusual Incident reporting — 4-hour deadline" },
      { code: "OAC 5123-17-02(F)", title: "Initial notification & 24-hour report" },
    ],
  },
  {
    id: "dsp-afternoon",
    time: "2:00 PM",
    title: "Afternoon Activities",
    subtitle: "Document a meaningful afternoon activity",
    narration: "Jamie and the client spend an hour at the community library — another I-S-P goal around literacy. Photos and a quick voice note become the day's activity log.",
    presenterNotes: "Voice-to-text on activity logging dramatically reduces DSP charting time.",
    route: "/ehr",
    icon: "Heart",
    gradient: "from-pink-500 to-rose-600",
    policyRefs: [
      { code: "OAC 5123-4-02", title: "ISP goal progress documentation" },
    ],
  },
  {
    id: "dsp-training",
    time: "3:30 PM",
    title: "Mandatory Microlearning",
    subtitle: "5-minute training on positive behavior support",
    narration: "FocusOS reminds Jamie of a 5-minute microlearning module due this week. Jamie completes it on her phone and the certificate auto-files to her training matrix.",
    presenterNotes: "DSP training fragmented into microlearning increases completion rates 4x.",
    route: "/certifications",
    icon: "GraduationCap",
    gradient: "from-indigo-500 to-purple-600",
    policyRefs: [
      { code: "OAC 5123-2-09", title: "DSP ongoing training requirements" },
      { code: "OAC 5123:2-2-01", title: "Required annual training topics" },
    ],
  },
  {
    id: "dsp-end-shift-notes",
    time: "5:30 PM",
    title: "End-of-Shift Documentation",
    subtitle: "Daily notes complete, handoff ready",
    narration: "Jamie writes the day's shift summary using the smart-prompt template. Three minutes later — meds, goals, activities, incidents, mood — all captured for the next D-S-P.",
    presenterNotes: "Smart templates = consistent documentation, audit-ready.",
    route: "/ehr",
    icon: "ClipboardCheck",
    gradient: "from-green-500 to-emerald-600",
    policyRefs: [
      { code: "OAC 5123-2-08", title: "Daily progress notes — content & retention" },
    ],
  },
  {
    id: "dsp-clock-out",
    time: "7:00 PM",
    title: "Clock Out — E-V-V Verified",
    subtitle: "Shift complete, billable units finalized",
    narration: "Jamie clocks out. The shift's twelve billable units flow straight to billing, the I-S-P goals are tracked, the meds are logged. The next D-S-P sees everything at 7 P-M handoff. Quality care, fully documented.",
    presenterNotes: "Close: DSP went home on time with zero paperwork at home. ROI = retention.",
    route: "/evv",
    icon: "Moon",
    gradient: "from-slate-600 to-slate-800",
    policyRefs: [
      { code: "OAC 5160-1-17.8", title: "EVV — clock-out & unit verification" },
      { code: "OAC 5160-44-31", title: "HCBS billing — service unit calculations" },
    ],
  },
];

// ============================================================
// QIDP — Service Coordinator
// ============================================================
const QIDP_STEPS: Omit<DemoStep, "image" | "accent">[] = [
  {
    id: "qidp-morning",
    time: "8:00 AM",
    title: "Caseload Dashboard",
    subtitle: "Review overnight incidents and I-S-P deadlines",
    narration: "Welcome to a day as a Q-I-D-P. It's 8 A-M. Priya opens FocusOS and her caseload dashboard surfaces three U-Is from overnight, two I-S-P annual reviews due this week, and one county board check-in scheduled for today.",
    presenterNotes: "QIDP caseload typically 25-40 clients. Dashboard replaces 3-4 trackers.",
    route: "/",
    icon: "LayoutDashboard",
    gradient: "from-blue-400 to-indigo-500",
    policyRefs: [
      { code: "OAC 5123-4-02", title: "QIDP responsibilities & caseload management" },
      { code: "OAC 5123-2-09", title: "Quality assurance review oversight" },
    ],
  },
  {
    id: "qidp-incident-review",
    time: "8:30 AM",
    title: "U-I Review & Investigation",
    subtitle: "Approve overnight Unusual Incident reports",
    narration: "Priya reviews the three overnight U-Is. Two are routine medication refusals. One requires investigation. She assigns it, sets the deadline, and notifies the QA team — all in 90 seconds.",
    presenterNotes: "Investigation routing built into MUI/UI workflow. Compliant with 24-hour deadline.",
    route: "/incident-reporting",
    icon: "AlertTriangle",
    gradient: "from-rose-500 to-red-600",
    policyRefs: [
      { code: "OAC 5123-17-02", title: "MUI/UI categorization & 24-hour deadlines" },
      { code: "OAC 5123-17-02(G)", title: "Investigation timelines & corrective action" },
    ],
  },
  {
    id: "qidp-isp-update",
    time: "9:30 AM",
    title: "I-S-P Annual Review",
    subtitle: "Update goals with person-centered language",
    narration: "Priya pulls up a client's I-S-P for annual review. The person-centered planning template walks her through outcomes, goals, services, and natural supports. The team meeting is pre-loaded.",
    presenterNotes: "Person-centered template = HCBS rule compliant out of the box.",
    route: "/ehr",
    icon: "FileText",
    gradient: "from-purple-500 to-violet-600",
    policyRefs: [
      { code: "OAC 5123-4-02", title: "ISP annual review requirements" },
      { code: "42 CFR 441.301", title: "Federal HCBS Settings Rule — person-centered planning" },
      { code: "OAC 5160-44-02", title: "Ohio person-centered planning standards" },
    ],
  },
  {
    id: "qidp-team-meeting",
    time: "11:00 AM",
    title: "Team Meeting",
    subtitle: "Person-centered planning with the client and family",
    narration: "Priya joins the team meeting via Zoom — the meeting link was auto-generated from FocusOS. Real-time goal updates, e-signatures from the client and guardian, and audit trail logging happen as the meeting runs.",
    presenterNotes: "Zoom integration auto-generates meeting links. SignatureCapture on canvas.",
    route: "/scheduling",
    icon: "Users",
    gradient: "from-emerald-500 to-teal-600",
    policyRefs: [
      { code: "OAC 5123-4-02(D)", title: "Team meeting documentation requirements" },
      { code: "45 CFR 164", title: "HIPAA — telehealth & electronic signature standards" },
    ],
  },
  {
    id: "qidp-county-board",
    time: "12:30 PM",
    title: "County Board Check-In",
    subtitle: "Submit weekly status to S-S-A",
    narration: "Priya prepares the weekly status update for the client's S-S-A at the county board. FocusOS pulls service usage, goal progress, and incident counts — auto-formatted for the county portal.",
    presenterNotes: "County board portal integration auto-fills weekly reports.",
    route: "/client-acquisition",
    icon: "Building2",
    gradient: "from-cyan-500 to-blue-600",
    policyRefs: [
      { code: "ORC 5126", title: "County board of DD — provider coordination" },
      { code: "OAC 5123-4-02(F)", title: "QIDP reporting to county board SSAs" },
    ],
  },
  {
    id: "qidp-medicaid-eligibility",
    time: "1:30 PM",
    title: "Medicaid Eligibility Check",
    subtitle: "Flag client whose waiver renewal is approaching",
    narration: "Priya gets an alert: one client's Medicaid waiver renews in 60 days. FocusOS attaches the renewal packet, reminders go out to the family, and the QIDP dashboard tracks each milestone.",
    presenterNotes: "Lapsed Medicaid = lost revenue + service interruption. Auto-tracking prevents both.",
    route: "/certifications",
    icon: "ShieldCheck",
    gradient: "from-yellow-500 to-amber-600",
    policyRefs: [
      { code: "OAC 5160-58", title: "Medicaid waiver redetermination" },
      { code: "OAC 5123-9-30", title: "Waiver enrollment & QIDP responsibilities" },
    ],
  },
  {
    id: "qidp-staff-supervision",
    time: "2:30 PM",
    title: "D-S-P Supervision",
    subtitle: "Review D-S-P documentation across the caseload",
    narration: "Priya spot-checks D-S-P daily notes across her caseload. The system flags two clients whose documentation is incomplete this week. One click sends each D-S-P a coaching prompt.",
    presenterNotes: "Documentation gap detection runs automatically. Coaching prompts pre-templated.",
    route: "/ehr",
    icon: "UserCheck",
    gradient: "from-indigo-500 to-purple-600",
    policyRefs: [
      { code: "OAC 5123-2-09", title: "DSP supervision & documentation oversight" },
    ],
  },
  {
    id: "qidp-outcomes",
    time: "3:30 PM",
    title: "Outcomes Tracking",
    subtitle: "Update Ohio O-T-S metrics for the quarter",
    narration: "Priya updates Ohio's Outcome Tracking System metrics for the quarter — employment, community engagement, choice, and health and safety indicators across her caseload.",
    presenterNotes: "Ohio OTS = 14+ mandatory metrics. Tracking surfaces low-performing outcomes early.",
    route: "/ots-tracking",
    icon: "TrendingUp",
    gradient: "from-green-500 to-emerald-600",
    policyRefs: [
      { code: "OAC 5123-9-31", title: "Ohio Outcome Tracking System (OTS)" },
      { code: "CMS HCBS Quality Framework", title: "Federal quality measure reporting" },
    ],
  },
  {
    id: "qidp-mock-audit",
    time: "4:30 PM",
    title: "Caseload Audit Drill",
    subtitle: "Self-service compliance scan on the QIDP caseload",
    narration: "Priya runs a caseload mock audit. The audit specialist agent reports 94 percent readiness — flagging two missing signed I-S-P reviews and one overdue annual physical. All resolved before close of day.",
    presenterNotes: "Mock audit per QIDP caseload, not just per agency. Highly actionable.",
    route: "/mock-audit",
    icon: "ClipboardCheck",
    gradient: "from-pink-500 to-rose-600",
    policyRefs: [
      { code: "OAC 5123-2-06", title: "Provider compliance reviews — QIDP caseload audits" },
    ],
  },
  {
    id: "qidp-end-day",
    time: "5:30 PM",
    title: "End of Day",
    subtitle: "Caseload closed out — every client moved forward",
    narration: "Priya closes her laptop. Three U-Is reviewed, one I-S-P updated, one team meeting led, one Medicaid renewal started, two coaching prompts sent. Every client moved forward today. The audit trail proves it.",
    presenterNotes: "Close: QIDP retention = #1 predictor of agency stability. FocusOS reduces burnout.",
    route: "/",
    icon: "Moon",
    gradient: "from-slate-600 to-slate-800",
    policyRefs: [
      { code: "OAC 5123-2-08", title: "QIDP daily documentation retention" },
    ],
  },
];

// ============================================================
// QA — Quality Assurance / Compliance Lead
// ============================================================
const QA_STEPS: Omit<DemoStep, "image" | "accent">[] = [
  {
    id: "qa-dashboard",
    time: "8:00 AM",
    title: "Compliance Heatmap",
    subtitle: "Agency-wide compliance score and risk areas",
    narration: "Welcome to a day as the Q-A Lead. It's 8 A-M. Alex opens the compliance heatmap. The agency's score is 94 — three categories flagged yellow, one M-U-I investigation due, two annual training renewals overdue.",
    presenterNotes: "Heatmap synthesizes 20+ OAC categories into a single dashboard.",
    route: "/mock-audit",
    icon: "LayoutDashboard",
    gradient: "from-emerald-400 to-teal-500",
    policyRefs: [
      { code: "OAC 5123-2-06", title: "Provider compliance reviews & scoring" },
      { code: "DODD Policy", title: "Provider Compliance & Quality Assurance Standards" },
    ],
  },
  {
    id: "qa-mui-investigation",
    time: "8:45 AM",
    title: "M-U-I Investigation",
    subtitle: "Complete the 24-hour M-U-I report",
    narration: "An overnight M-U-I needs the 24-hour report. Alex pulls the incident, interviews the D-S-P via the in-app interview template, attaches photos, and submits to the county board — all within deadline.",
    presenterNotes: "MUI investigation templates = OAC-compliant out of the box.",
    route: "/incident-reporting",
    icon: "AlertTriangle",
    gradient: "from-rose-500 to-red-600",
    policyRefs: [
      { code: "OAC 5123-17-02", title: "MUI investigation requirements & timelines" },
      { code: "OAC 5123-17-02(G)", title: "Investigation report content standards" },
      { code: "DODD MUI Policy", title: "MUI Reporting & Investigation Protocol" },
    ],
  },
  {
    id: "qa-training-audit",
    time: "10:00 AM",
    title: "Training Matrix Audit",
    subtitle: "Find every staff member with an expiring certification",
    narration: "Alex audits the training matrix. Two D-S-Ps have C-P-R expiring this week and one Q-I-D-P is overdue on annual O-A-C 5123 refresher training. Auto-reminders go out and the supervisor is C-C-ed.",
    presenterNotes: "Auto-reminders prevent the #1 audit citation: expired DSP credentials.",
    route: "/certifications",
    icon: "GraduationCap",
    gradient: "from-indigo-500 to-purple-600",
    policyRefs: [
      { code: "OAC 5123-2-09", title: "DSP training requirements" },
      { code: "OAC 5123:2-2-01", title: "First Aid, CPR, and annual refresher topics" },
    ],
  },
  {
    id: "qa-record-review",
    time: "11:00 AM",
    title: "Client Record Spot-Check",
    subtitle: "Review 5 random client charts for documentation gaps",
    narration: "Alex spot-checks five randomly selected client charts. The audit specialist agent pre-scored each. One has a missing signed I-S-P review. Alex assigns it to the Q-I-D-P with a 48-hour deadline.",
    presenterNotes: "AI agent pre-scoring focuses human QA time on the highest-risk records.",
    route: "/ehr",
    icon: "FileSearch",
    gradient: "from-purple-500 to-violet-600",
    policyRefs: [
      { code: "OAC 5123-2-06", title: "Client record review standards" },
      { code: "OAC 5123-4-02", title: "ISP content & review requirements" },
    ],
  },
  {
    id: "qa-evv-discrepancy",
    time: "12:30 PM",
    title: "E-V-V Discrepancy Review",
    subtitle: "Investigate clock-in anomalies",
    narration: "After lunch, Alex reviews E-V-V discrepancies. Three shifts had geofence overrides last week. Each is documented, justified, and approved — keeping the agency clean for billing audits.",
    presenterNotes: "Geofence overrides are normal but audit-flagged. Documentation prevents claim denials.",
    route: "/evv",
    icon: "MapPin",
    gradient: "from-cyan-500 to-blue-600",
    policyRefs: [
      { code: "OAC 5160-1-17.8", title: "EVV — exception documentation requirements" },
      { code: "21st Century Cures Act", title: "EVV federal mandate" },
    ],
  },
  {
    id: "qa-regulatory-update",
    time: "1:30 PM",
    title: "Regulatory Change Brief",
    subtitle: "Review this week's DODD policy updates",
    narration: "FocusOS auto-monitors 22 DODD sources. This week brought two policy updates and one O-A-C amendment. Alex reads the AI-summarized brief and assigns one update for staff training.",
    presenterNotes: "DODD Monitoring System scrapes 22 sources daily. AI summaries save 5+ hrs/week.",
    route: "/dodd-changes",
    icon: "Bell",
    gradient: "from-yellow-500 to-amber-600",
    policyRefs: [
      { code: "ORC 5123", title: "DODD rulemaking authority" },
      { code: "OAC 5123 Chapter", title: "Recently amended Ohio Administrative Code sections" },
    ],
  },
  {
    id: "qa-corrective-action",
    time: "2:30 PM",
    title: "Corrective Action Plan",
    subtitle: "Track open C-A-Ps from prior site visit",
    narration: "Alex updates open Corrective Action Plans from the last site visit. Three of four are now complete with evidence attached. The fourth — adding additional training — is on schedule for next week.",
    presenterNotes: "CAP tracking prevents repeat findings, which are the most damaging audit outcome.",
    route: "/mock-audit",
    icon: "CheckSquare",
    gradient: "from-green-500 to-emerald-600",
    policyRefs: [
      { code: "OAC 5123-2-06(G)", title: "Corrective action plan requirements" },
      { code: "DODD Site Visit Protocol", title: "Provider corrective action procedures" },
    ],
  },
  {
    id: "qa-policy-update",
    time: "3:30 PM",
    title: "Policy & Procedure Update",
    subtitle: "Publish new procedure to the staff handbook",
    narration: "Alex publishes a new medication procedure to the digital staff handbook. All D-S-Ps get a notification, must acknowledge, and the acknowledgment log files automatically for the next audit.",
    presenterNotes: "Acknowledgment log = audit-defensible proof of staff awareness.",
    route: "/ehr",
    icon: "FileText",
    gradient: "from-pink-500 to-rose-600",
    policyRefs: [
      { code: "OAC 5123-2-08", title: "Policy & procedure documentation requirements" },
    ],
  },
  {
    id: "qa-mock-audit",
    time: "4:30 PM",
    title: "Full Mock Audit",
    subtitle: "Run the comprehensive O-A-C 20-category scan",
    narration: "Before close, Alex runs the comprehensive mock audit. The system scores 96 percent across 20+ O-A-C categories — agency is site-visit-ready. The three documentation gaps from this morning are now closed.",
    presenterNotes: "Mock audit produces a printable Golden Library — site-visit ready binder.",
    route: "/mock-audit",
    icon: "ShieldCheck",
    gradient: "from-indigo-500 to-purple-600",
    policyRefs: [
      { code: "OAC 5123-2-06", title: "Provider compliance reviews — full scope" },
      { code: "OAC 5123-2-04", title: "HCBS waiver certification standards" },
    ],
  },
  {
    id: "qa-end-day",
    time: "5:30 PM",
    title: "End of Day",
    subtitle: "Compliance log complete, audit-ready",
    narration: "Day complete. One M-U-I investigated, three C-A-Ps tracked, five charts reviewed, one new policy published, mock audit at 96 percent. Alex closes her laptop knowing the agency would pass a site visit tomorrow.",
    presenterNotes: "Close: QA Lead is the highest-leverage hire in any HCBS agency. FocusOS multiplies that.",
    route: "/",
    icon: "Moon",
    gradient: "from-slate-600 to-slate-800",
    policyRefs: [
      { code: "OAC 5123-2-08", title: "Compliance documentation retention — 6 years" },
      { code: "45 CFR 164.316", title: "HIPAA audit log retention" },
    ],
  },
];

// ============================================================
// SCHEDULER — Scheduler / Operations Manager
// ============================================================
const SCHED_STEPS: Omit<DemoStep, "image" | "accent">[] = [
  {
    id: "sched-morning",
    time: "6:30 AM",
    title: "Morning Coverage Check",
    subtitle: "Verify every shift has a D-S-P clocked in",
    narration: "Welcome to a day as the Scheduler. It's 6:30 A-M. Tomás opens the scheduling grid. Out of 47 shifts today, 45 have a D-S-P clocked in. Two are running late — system already auto-paged backups.",
    presenterNotes: "Auto-pager triggers at 15-min late mark. Reduces missed shifts by 80%+.",
    route: "/scheduling",
    icon: "LayoutGrid",
    gradient: "from-blue-400 to-indigo-500",
    policyRefs: [
      { code: "OAC 5123-2-09", title: "Provider staffing requirements & coverage" },
    ],
  },
  {
    id: "sched-callout",
    time: "7:00 AM",
    title: "Last-Minute Call-Out",
    subtitle: "Fill an open shift with A-I caregiver matching",
    narration: "A D-S-P calls out sick for the 9 A-M shift. Tomás pulls up the open shift. The A-I matcher ranks three available staff by client familiarity, certifications, drive distance, and overtime risk.",
    presenterNotes: "AI matcher considers 6+ factors. Replaces 30-min phone tree.",
    route: "/scheduling",
    icon: "UserCheck",
    gradient: "from-rose-500 to-red-600",
    policyRefs: [
      { code: "OAC 5123:2-3-01", title: "DSP assignment & client familiarity standards" },
      { code: "FLSA 29 CFR 778", title: "Overtime threshold & calculation" },
    ],
  },
  {
    id: "sched-fill",
    time: "7:15 AM",
    title: "Confirm & Notify",
    subtitle: "One-tap shift offer with auto-text confirmation",
    narration: "Tomás taps the top-ranked D-S-P. FocusOS sends an offer text. Two minutes later, the D-S-P accepts in-app, the schedule updates, and the client's family gets the change notice automatically.",
    presenterNotes: "Two-minute fill time vs 30-minute phone tree. Family notifications baked in.",
    route: "/scheduling",
    icon: "Send",
    gradient: "from-emerald-500 to-teal-600",
    policyRefs: [
      { code: "OAC 5123-9-30", title: "Provider notification of service changes to families" },
    ],
  },
  {
    id: "sched-evv-monitor",
    time: "8:30 AM",
    title: "Live E-V-V Monitor",
    subtitle: "Map view of every active visit in real time",
    narration: "Tomás switches to the live E-V-V map. Forty-five D-S-Ps appear as dots across the service area. Two are flagged — one outside geofence, one stayed late. Each is investigated and resolved.",
    presenterNotes: "Live map = situational awareness no spreadsheet can match.",
    route: "/evv",
    icon: "MapPin",
    gradient: "from-cyan-500 to-blue-600",
    policyRefs: [
      { code: "OAC 5160-1-17.8", title: "EVV — real-time visit verification" },
    ],
  },
  {
    id: "sched-route-opt",
    time: "10:00 AM",
    title: "Route Optimization",
    subtitle: "Re-route afternoon transport runs",
    narration: "Tomás updates afternoon transport routes — a road closure shifts two pickups. The optimizer recalculates in seconds and pushes updated manifests to the affected drivers.",
    presenterNotes: "Route changes propagate instantly to drivers' mobile apps.",
    route: "/route-optimization",
    icon: "Route",
    gradient: "from-yellow-500 to-amber-600",
    policyRefs: [
      { code: "OAC 5160-15-13", title: "NMT — trip planning & reroute documentation" },
    ],
  },
  {
    id: "sched-overtime",
    time: "11:30 AM",
    title: "Overtime Risk Review",
    subtitle: "Flag staff approaching the 40-hour threshold",
    narration: "Tomás reviews the overtime risk dashboard. Four D-S-Ps are projected to cross 40 hours this week. He rebalances assignments to avoid avoidable overtime — saving roughly twelve hundred dollars.",
    presenterNotes: "Overtime savings = direct margin. Typical mid-size agency saves $40-60k/yr.",
    route: "/staff-scheduling",
    icon: "Clock",
    gradient: "from-amber-500 to-orange-600",
    policyRefs: [
      { code: "FLSA 29 CFR 778", title: "Overtime calculation & exemptions" },
      { code: "DOL Wage & Hour", title: "Home care overtime rules" },
    ],
  },
  {
    id: "sched-client-acq",
    time: "1:30 PM",
    title: "New Client Onboarding",
    subtitle: "Assign caregivers to a new referral",
    narration: "A new client referral arrived from the county board. Tomás creates the schedule template, the A-I suggests an initial caregiver based on the client's preferences and location, and the first visit is on the calendar.",
    presenterNotes: "Referral-to-schedule time drops from 3-5 days to same-day.",
    route: "/client-acquisition",
    icon: "UserPlus",
    gradient: "from-purple-500 to-violet-600",
    policyRefs: [
      { code: "OAC 5123-9-30", title: "Service initiation & person-centered scheduling" },
    ],
  },
  {
    id: "sched-shift-trades",
    time: "2:30 PM",
    title: "Shift Trade Approvals",
    subtitle: "Approve D-S-P-initiated shift swaps",
    narration: "Three D-S-Ps requested shift trades. FocusOS auto-checked compliance — credentials, client compatibility, overtime — and Tomás approves all three with a single click.",
    presenterNotes: "Auto-compliance check on trades = zero risk of an unqualified DSP at a shift.",
    route: "/scheduling",
    icon: "RefreshCw",
    gradient: "from-green-500 to-emerald-600",
    policyRefs: [
      { code: "OAC 5123:2-3-01", title: "DSP assignment compliance — shift trades" },
    ],
  },
  {
    id: "sched-next-week",
    time: "3:30 PM",
    title: "Next Week's Schedule",
    subtitle: "Publish next week to all 47 D-S-Ps",
    narration: "Tomás reviews next week's auto-generated schedule. The A-I balanced client preferences, D-S-P preferences, certifications, and overtime caps. One click publishes — all 47 D-S-Ps see their week instantly.",
    presenterNotes: "Auto-schedule then human-approve = 6+ hours saved per week for scheduler.",
    route: "/staff-scheduling",
    icon: "CalendarDays",
    gradient: "from-indigo-500 to-purple-600",
    policyRefs: [
      { code: "OAC 5123-2-09", title: "Advance schedule notice to staff" },
    ],
  },
  {
    id: "sched-end-day",
    time: "4:30 PM",
    title: "End of Day",
    subtitle: "Day's coverage complete — zero missed shifts",
    narration: "Day complete. Forty-seven shifts covered. Zero missed clients. Four overtime situations avoided. One new client onboarded. Three shift trades approved. Next week's schedule live. Tomás logs off — for once, on time.",
    presenterNotes: "Close: Scheduler is the most-burned-out role in HCBS. FocusOS keeps them.",
    route: "/scheduling",
    icon: "Moon",
    gradient: "from-slate-600 to-slate-800",
    policyRefs: [
      { code: "OAC 5123-2-09", title: "Daily staffing log retention" },
    ],
  },
];

// ============================================================
// BILLING — Billing / Revenue Specialist
// ============================================================
const BILL_STEPS: Omit<DemoStep, "image" | "accent">[] = [
  {
    id: "bill-morning",
    time: "8:00 AM",
    title: "Revenue Dashboard",
    subtitle: "M-T-D revenue, A-R aging, and pending claims",
    narration: "Welcome to a day as the Billing Specialist. It's 8 A-M. Diane opens the revenue dashboard. Month-to-date revenue is on pace, A-R aging is healthy, and 23 new claims from yesterday's shifts are ready to scrub.",
    presenterNotes: "Revenue dashboard replaces 4-5 spreadsheets. AR aging in real time.",
    route: "/billing",
    icon: "TrendingUp",
    gradient: "from-emerald-400 to-teal-500",
    policyRefs: [
      { code: "OAC 5160-44-31", title: "HCBS waiver billing — claim submission requirements" },
      { code: "OAC 5160-1-19", title: "Medicaid provider billing & remittance" },
    ],
  },
  {
    id: "bill-evv-pull",
    time: "8:30 AM",
    title: "Pull Verified E-V-V Visits",
    subtitle: "Auto-convert visits to billable claims",
    narration: "Diane pulls yesterday's verified E-V-V visits. FocusOS auto-applies the correct H-C-P-C-S codes, modifiers, and units. Two visits flag for missing prior authorization — exception queue handles those.",
    presenterNotes: "EVV-to-claim auto-conversion eliminates double-entry. ~12% revenue recovery.",
    route: "/evv",
    icon: "RefreshCw",
    gradient: "from-blue-500 to-indigo-600",
    policyRefs: [
      { code: "21st Century Cures Act §12006", title: "EVV federal mandate" },
      { code: "CMS HCPCS Code Set", title: "HCPCS billing code requirements" },
    ],
  },
  {
    id: "bill-prior-auth",
    time: "9:30 AM",
    title: "Prior Authorization Recovery",
    subtitle: "Pull P-A from MCO portal before denial",
    narration: "Two visits need prior auth. Diane checks the M-C-O portal — both have active authorizations. She attaches the P-A numbers, clears the exception queue, and the claims rejoin tonight's batch.",
    presenterNotes: "Missing PA = #1 cause of HCBS claim denial. Pre-submission catch saves the revenue.",
    route: "/billing",
    icon: "ShieldCheck",
    gradient: "from-purple-500 to-violet-600",
    policyRefs: [
      { code: "OAC 5160-44-31(D)", title: "Prior authorization requirements — HCBS services" },
      { code: "OAC 5160-26-03", title: "Managed Care Organization prior authorization standards" },
    ],
  },
  {
    id: "bill-denial-prevention",
    time: "10:30 AM",
    title: "Denial Prevention Agent",
    subtitle: "A-I scrubs every claim against denial patterns",
    narration: "The denial prevention agent scrubs all 23 claims against 80+ known denial patterns. Three claims flag — one wrong modifier, one unit overage, one missing place-of-service. Diane fixes all three in five minutes.",
    presenterNotes: "Denial prevention = ~12% revenue recovery. Typical agency: $80-120k/yr saved.",
    route: "/billing",
    icon: "ShieldCheck",
    gradient: "from-rose-500 to-red-600",
    policyRefs: [
      { code: "OAC 5160-1-19", title: "Medicaid claim accuracy & denial appeal procedures" },
      { code: "CMS Medicaid Manual", title: "Federal claim scrubbing best practices" },
    ],
  },
  {
    id: "bill-837p",
    time: "11:30 AM",
    title: "Generate 837P Batch",
    subtitle: "Export the day's claim batch",
    narration: "Diane generates the 837P claim batch. FocusOS validates the X12 format, signs it, and uploads to the M-I-T-S clearinghouse. Acknowledgment file expected within an hour.",
    presenterNotes: "MITS = Ohio Medicaid clearinghouse. X12 837P = federal claims standard.",
    route: "/billing",
    icon: "FileText",
    gradient: "from-cyan-500 to-blue-600",
    policyRefs: [
      { code: "HIPAA X12 837P", title: "Healthcare claim transaction standard" },
      { code: "OAC 5160-1-19", title: "Electronic claim submission requirements" },
    ],
  },
  {
    id: "bill-remit-review",
    time: "1:30 PM",
    title: "Remittance Review",
    subtitle: "Reconcile yesterday's 835 remittance file",
    narration: "After lunch, Diane reconciles yesterday's 835 remittance. Ninety-six percent of submitted claims paid. The four denials auto-route to the denial worklist with reason codes parsed and root cause assigned.",
    presenterNotes: "835 auto-reconciliation = zero manual posting. Reason code parsing surfaces patterns.",
    route: "/billing",
    icon: "Receipt",
    gradient: "from-emerald-500 to-teal-600",
    policyRefs: [
      { code: "HIPAA X12 835", title: "Healthcare claim payment / advice transaction" },
      { code: "OAC 5160-1-19", title: "Medicaid remittance & posting standards" },
    ],
  },
  {
    id: "bill-appeals",
    time: "2:30 PM",
    title: "Denial Appeals",
    subtitle: "Auto-draft appeal letters for denied claims",
    narration: "Four denied claims need appeals. Diane reviews each — FocusOS pre-drafted three with the right denial-rebuttal language and attached supporting documentation. She edits, signs, and submits all four in ten minutes.",
    presenterNotes: "Pre-drafted appeals using AI = 80% time savings. Recovery rate stays at 60%+.",
    route: "/billing",
    icon: "FileSignature",
    gradient: "from-yellow-500 to-amber-600",
    policyRefs: [
      { code: "OAC 5160-1-19(E)", title: "Medicaid appeal procedures & timelines" },
      { code: "42 CFR 431.220", title: "Federal Medicaid fair hearing rights" },
    ],
  },
  {
    id: "bill-mco-followup",
    time: "3:00 PM",
    title: "M-C-O Follow-Up",
    subtitle: "Chase aged claims with M-C-Os",
    narration: "Diane reviews aged A-R. Eight claims are at the 30-day mark with three different M-C-Os. FocusOS pre-loads the M-C-O contact info, status URLs, and the standard follow-up message — eight follow-ups in twelve minutes.",
    presenterNotes: "MCO contact directory + follow-up scripts = systematic AR chasing.",
    route: "/billing",
    icon: "Phone",
    gradient: "from-pink-500 to-rose-600",
    policyRefs: [
      { code: "OAC 5160-26-03", title: "MCO claim payment timelines" },
      { code: "ORC 3902.20", title: "Ohio prompt-pay statute" },
    ],
  },
  {
    id: "bill-payroll-sync",
    time: "4:00 PM",
    title: "Payroll Sync",
    subtitle: "Push verified hours to QuickBooks payroll",
    narration: "Diane pushes verified E-V-V hours to payroll. QuickBooks sync runs in seconds. Payroll for Friday is now reconciled with billable revenue — no manual data entry, no mismatches.",
    presenterNotes: "Payroll-revenue reconciliation eliminates the #1 source of margin leakage.",
    route: "/payroll-integrations",
    icon: "RefreshCw",
    gradient: "from-indigo-500 to-purple-600",
    policyRefs: [
      { code: "IRS Pub 15", title: "Employer payroll tax requirements" },
      { code: "OAC 5160-44-31", title: "Service unit reconciliation — billing vs payroll" },
    ],
  },
  {
    id: "bill-end-day",
    time: "5:00 PM",
    title: "End of Day",
    subtitle: "Batch submitted, A-R chased, payroll synced",
    narration: "Day complete. Twenty-three claims submitted, three denials prevented, four appeals filed, eight M-C-O follow-ups sent, payroll reconciled. Diane closes her laptop knowing every billable dollar moved closer to the agency's bank account today.",
    presenterNotes: "Close: Billing Specialist with FocusOS = revenue recovery + work-life balance.",
    route: "/billing",
    icon: "Moon",
    gradient: "from-slate-600 to-slate-800",
    policyRefs: [
      { code: "OAC 5160-1-19", title: "Billing record retention — minimum 6 years" },
    ],
  },
];

// ============================================================
// EXPORTS
// ============================================================
export const nmtDriverDemoSteps: DemoStep[] = withImagesAndAccents(NMT_STEPS, NMT_IMAGES);
export const dspDemoSteps: DemoStep[] = withImagesAndAccents(DSP_STEPS, DSP_IMAGES);
export const qidpDemoSteps: DemoStep[] = withImagesAndAccents(QIDP_STEPS, QIDP_IMAGES);
export const qaDemoSteps: DemoStep[] = withImagesAndAccents(QA_STEPS, QA_IMAGES);
export const schedulerDemoSteps: DemoStep[] = withImagesAndAccents(SCHED_STEPS, SCHED_IMAGES);
export const billingDemoSteps: DemoStep[] = withImagesAndAccents(BILL_STEPS, BILL_IMAGES);
