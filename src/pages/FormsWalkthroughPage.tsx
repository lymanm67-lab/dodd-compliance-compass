import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  ClipboardList,
  FileText,
  Car,
  AlertTriangle,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Info,
  ArrowLeft,
  Wand2,
  Pill,
  Flame,
  Activity,
  UserCheck,
  ClipboardCheck,
  ShieldCheck,
  GraduationCap,
  ScrollText,
  Utensils,
  Volume2,
  VolumeX,
  Pause,
  Play,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";

type FormKey =
  | "hpc"
  | "isp"
  | "transport"
  | "incident"
  | "mar"
  | "medError"
  | "fireDrill"
  | "behaviorAbc"
  | "shiftChange"
  | "ots"
  | "staffOnboarding"
  | "annualTraining"
  | "poc"
  | "hipaaBreach"
  | "mealHydration";

interface FieldGuide {
  name: string;
  label: string;
  type: "text" | "date" | "time" | "textarea";
  placeholder: string;
  hint: string;
  example: string;
}

interface FormStep {
  title: string;
  description: string;
  fields: FieldGuide[];
}

interface FormConfig {
  key: FormKey;
  title: string;
  shortTitle: string;
  description: string;
  icon: React.ElementType;
  gradient: string;
  estTime: string;
  liveFormPath: string;
  steps: FormStep[];
}

const FORMS: FormConfig[] = [
  {
    key: "hpc",
    title: "HPC Daily Log",
    shortTitle: "HPC Daily Log",
    description: "Document Homemaker/Personal Care services delivered each shift.",
    icon: ClipboardList,
    gradient: "from-blue-500 to-cyan-500",
    estTime: "5 min",
    liveFormPath: "/ehr",
    steps: [
      {
        title: "Step 1 — Who & When",
        description: "Identify the individual you served and the exact shift window. Times must match your EVV clock-in/out.",
        fields: [
          { name: "individualName", label: "Individual's Full Name", type: "text", placeholder: "Last name, First name", hint: "Use the full legal name as it appears on the ISP. No nicknames.", example: "Doe, Jane" },
          { name: "serviceDate", label: "Service Date", type: "date", placeholder: "", hint: "The actual date services were delivered — not the date you're filling this out.", example: new Date().toISOString().split("T")[0] },
          { name: "startTime", label: "Shift Start Time", type: "time", placeholder: "", hint: "Round to the nearest minute. Must match EVV clock-in within 15 minutes.", example: "09:00" },
          { name: "endTime", label: "Shift End Time", type: "time", placeholder: "", hint: "Time you finished delivering services and clocked out.", example: "13:00" },
        ],
      },
      {
        title: "Step 2 — Where & What",
        description: "Document the service location and the specific HPC tasks completed. Be specific — auditors look for measurable detail.",
        fields: [
          { name: "location", label: "Service Location", type: "text", placeholder: "Address or 'Individual's Home'", hint: "Where services were provided. If community-based, list the destination.", example: "Individual's Home — 123 Main St, Columbus OH" },
          { name: "servicesProvided", label: "Services Provided", type: "textarea", placeholder: "List each task performed...", hint: "Use bullet points. Cover personal care, homemaking, and any goal-directed tasks from the ISP.", example: "• Assisted with morning hygiene (showering, dressing, grooming)\n• Prepared breakfast and lunch\n• Light housekeeping (dishes, laundry, vacuuming)\n• Medication reminder at 10:00 AM\n• Practiced ISP goal: counting money for grocery trip" },
        ],
      },
      {
        title: "Step 3 — Outcome & Signature",
        description: "Capture how the individual responded and certify the log. This section is what protects you in a chart review.",
        fields: [
          { name: "individualResponse", label: "Individual's Response / Notable Events", type: "textarea", placeholder: "How did the individual respond? Any incidents?", hint: "Describe mood, engagement, refusals, or any unusual events. If nothing notable: 'No concerns; individual cooperative throughout shift.'", example: "Individual was engaged and in good spirits. Completed grocery counting goal with 2 prompts (down from 4 last week). No incidents to report." },
          { name: "staffSignature", label: "Staff Signature (Type Full Name)", type: "text", placeholder: "Your full legal name", hint: "Typing your name acts as your electronic signature certifying this log is accurate.", example: "Maria Rodriguez, DSP" },
        ],
      },
    ],
  },
  {
    key: "isp",
    title: "ISP Creator (Individual Service Plan)",
    shortTitle: "ISP Creator",
    description: "Build an Individual Service Plan aligned to outcomes & goals.",
    icon: FileText,
    gradient: "from-purple-500 to-pink-500",
    estTime: "15 min",
    liveFormPath: "/ehr",
    steps: [
      {
        title: "Step 1 — Individual Profile",
        description: "Capture the foundational identifiers. Every ISP starts with a clear picture of WHO the plan is for.",
        fields: [
          { name: "individualName", label: "Individual's Full Name", type: "text", placeholder: "Last name, First name", hint: "Match exactly to the County Board record and Medicaid card.", example: "Smith, Marcus" },
          { name: "dob", label: "Date of Birth", type: "date", placeholder: "", hint: "Used to verify Medicaid eligibility and age-appropriate services.", example: "1995-04-12" },
          { name: "ssaName", label: "SSA / Case Manager", type: "text", placeholder: "Service & Support Administrator", hint: "The County Board SSA who authorizes services. They must approve every ISP.", example: "Linda Carter, SSA — Franklin County BDD" },
          { name: "planEffectiveDate", label: "Plan Effective Date", type: "date", placeholder: "", hint: "First day this ISP is in force. Cannot be backdated.", example: new Date().toISOString().split("T")[0] },
        ],
      },
      {
        title: "Step 2 — Outcomes & Goals",
        description: "What does the individual want? Person-centered outcomes are required by Ohio DODD — write them in the individual's own voice.",
        fields: [
          { name: "personalOutcomes", label: "Personal Outcomes (in their words)", type: "textarea", placeholder: "What does the individual want to achieve?", hint: "Use first-person language. Tie to the 21 Council on Quality outcomes (work, friendships, choice, etc.).", example: "• I want to get a part-time job at the library\n• I want to learn to ride the COTA bus by myself\n• I want to invite my friend Tasha over for dinner once a month" },
          { name: "measurableGoals", label: "Measurable Goals & Action Steps", type: "textarea", placeholder: "Specific, measurable, time-bound goals...", hint: "Each goal must be SMART. Include who is responsible and how progress is measured.", example: "Goal 1: Marcus will independently navigate COTA Route 2 to the library by 06/30. DSP will accompany weekly, fading prompts from full to verbal-only over 8 weeks. Measured by # of unprompted bus actions." },
        ],
      },
      {
        title: "Step 3 — Services & Supports",
        description: "Authorize the specific services that will be billed against this plan.",
        fields: [
          { name: "authorizedServices", label: "Authorized Waiver Services", type: "textarea", placeholder: "List each service, units, and frequency...", hint: "Match the SSA's authorization exactly. Wrong units = billing recoupment.", example: "• Homemaker/Personal Care (HPC) — 20 hrs/week, T1019\n• Vocational Habilitation — 10 hrs/week, T2015\n• Non-Medical Transportation — 40 trips/month, T2003" },
          { name: "providerName", label: "Primary Provider Agency", type: "text", placeholder: "Your agency's legal name", hint: "Must match your Ohio DODD certification.", example: "Bright Path Community Services LLC" },
        ],
      },
      {
        title: "Step 4 — Signatures & Review",
        description: "An ISP is not active until the team signs. Lock the version and schedule the next review.",
        fields: [
          { name: "individualSignature", label: "Individual / Guardian Signature", type: "text", placeholder: "Type full name", hint: "Required. If guardian signs, note the guardianship type (full, limited, etc.).", example: "Marcus Smith (self)" },
          { name: "ssaSignature", label: "SSA Signature", type: "text", placeholder: "SSA full name", hint: "The County Board SSA must sign to authorize services for billing.", example: "Linda Carter, SSA" },
          { name: "nextReviewDate", label: "Next Annual Review Date", type: "date", placeholder: "", hint: "Maximum 365 days from effective date. Calendar a reminder 60 days prior.", example: new Date(Date.now() + 365 * 86400000).toISOString().split("T")[0] },
        ],
      },
    ],
  },
  {
    key: "transport",
    title: "Non-Medical Transportation Log",
    shortTitle: "Transportation Log",
    description: "Track non-medical transportation trips for billing & audit.",
    icon: Car,
    gradient: "from-emerald-500 to-teal-500",
    estTime: "3 min",
    liveFormPath: "/route-optimization",
    steps: [
      {
        title: "Step 1 — Trip Details",
        description: "Each trip gets one log entry. Round-trips count as TWO entries unless billed as round-trip code.",
        fields: [
          { name: "individualName", label: "Individual's Name", type: "text", placeholder: "Last name, First name", hint: "Only one individual per trip log unless group transportation is authorized.", example: "Doe, Jane" },
          { name: "tripDate", label: "Trip Date", type: "date", placeholder: "", hint: "Date of the actual trip.", example: new Date().toISOString().split("T")[0] },
          { name: "pickupTime", label: "Pickup Time", type: "time", placeholder: "", hint: "Time you began transport (engine on at pickup location).", example: "09:15" },
          { name: "dropoffTime", label: "Drop-off Time", type: "time", placeholder: "", hint: "Time you arrived at destination.", example: "09:42" },
        ],
      },
      {
        title: "Step 2 — Route & Mileage",
        description: "Auditors verify mileage against MapQuest/Google. Don't pad — recoupments are common here.",
        fields: [
          { name: "originAddress", label: "Origin Address", type: "text", placeholder: "Street, City, State", hint: "Full street address. 'Home' is not specific enough for an audit.", example: "456 Oak Ave, Columbus OH 43215" },
          { name: "destinationAddress", label: "Destination Address", type: "text", placeholder: "Street, City, State", hint: "Full street address of where you dropped off.", example: "Whitehall Library — 4445 E Broad St, Columbus OH" },
          { name: "mileage", label: "Total Miles", type: "text", placeholder: "Number of miles", hint: "Odometer end minus odometer start. Match within 10% of mapping software.", example: "8.2" },
          { name: "tripPurpose", label: "Trip Purpose", type: "textarea", placeholder: "Why this trip?", hint: "Tie to an ISP outcome. 'Errand' alone is not billable — name the specific community goal.", example: "Transport to public library to support ISP outcome #2 (community integration & literacy goal). Individual checked out 2 books and met with librarian for reading group sign-up." },
        ],
      },
      {
        title: "Step 3 — Driver Certification",
        description: "Sign and certify. Your signature attests the trip happened exactly as logged.",
        fields: [
          { name: "vehicleId", label: "Vehicle ID / License Plate", type: "text", placeholder: "Plate number or fleet ID", hint: "Required for fleet vehicles. For personal vehicles, list make/model and plate.", example: "Fleet #07 — Toyota Sienna, OH HJK-4421" },
          { name: "driverSignature", label: "Driver Signature (Type Full Name)", type: "text", placeholder: "Your full legal name", hint: "Electronic signature. You're certifying mileage, times, and purpose are accurate.", example: "Maria Rodriguez, DSP" },
        ],
      },
    ],
  },
  {
    key: "incident",
    title: "MUI / UI Incident Report",
    shortTitle: "Incident Report",
    description: "Log Major and Unusual Incidents per Ohio DODD requirements.",
    icon: AlertTriangle,
    gradient: "from-amber-500 to-red-500",
    estTime: "10 min",
    liveFormPath: "/incident-reporting",
    steps: [
      {
        title: "Step 1 — Incident Identification",
        description: "Per OAC 5123-17-02, you have 4 hours to notify your supervisor and 24 hours to file with the County Board for MUIs.",
        fields: [
          { name: "individualName", label: "Individual Involved", type: "text", placeholder: "Last name, First name", hint: "The person who experienced the incident. One report per individual.", example: "Doe, Jane" },
          { name: "incidentDate", label: "Date of Incident", type: "date", placeholder: "", hint: "When it actually happened (not when discovered, unless that's all you know).", example: new Date().toISOString().split("T")[0] },
          { name: "incidentTime", label: "Time of Incident", type: "time", placeholder: "", hint: "Approximate time. Mark 'unknown' in description if not observed.", example: "14:30" },
          { name: "incidentType", label: "Incident Category", type: "text", placeholder: "MUI category (e.g., Injury, Medication Error, Death)", hint: "Pick from the 13 MUI categories or 8 UI categories. When in doubt, file as MUI.", example: "MUI — Injury of Unknown Cause" },
        ],
      },
      {
        title: "Step 2 — What Happened",
        description: "Facts only. No speculation, no blame. Write what you observed and what was reported to you.",
        fields: [
          { name: "location", label: "Location of Incident", type: "text", placeholder: "Where did this occur?", hint: "Specific room/area. 'Day program' is not enough — say which room.", example: "Individual's bedroom at 123 Main St — bathroom, near tub" },
          { name: "description", label: "Factual Description", type: "textarea", placeholder: "Describe what happened, what you saw, what was said...", hint: "Use objective language. 'Individual stated...' or 'I observed...' Avoid 'seemed' or 'probably.'", example: "At approximately 2:30 PM, I (DSP M. Rodriguez) entered the bathroom after hearing a loud sound. I observed Jane Doe sitting on the bathroom floor next to the tub. Jane stated, 'I slipped getting out.' I observed a 2-inch red mark on her left elbow. No bleeding. Jane was alert and oriented and able to stand with one-person assist." },
          { name: "actionsTaken", label: "Immediate Actions Taken", type: "textarea", placeholder: "Step-by-step what you did...", hint: "Include first aid, who you called, time of each action. Auditors verify response time.", example: "2:31 PM — Assisted Jane to her chair. Applied cold compress to elbow.\n2:35 PM — Called supervisor T. Williams (notified per protocol).\n2:40 PM — Called Jane's emergency contact, sister Karen Doe.\n3:15 PM — Per supervisor, transported Jane to urgent care for evaluation." },
        ],
      },
      {
        title: "Step 3 — Notifications & Follow-Up",
        description: "DODD requires documented notification of specific parties within strict timelines. Miss one and the agency is cited.",
        fields: [
          { name: "supervisorNotified", label: "Supervisor Notified (Name & Time)", type: "text", placeholder: "Name + timestamp", hint: "Within 4 hours for MUI. Document NAME and EXACT TIME.", example: "Tracy Williams, Program Manager — notified 2:35 PM (5 min after incident)" },
          { name: "guardianNotified", label: "Guardian / Family Notified", type: "text", placeholder: "Name + timestamp", hint: "Required notification party. Document who, when, and how (call, text, in-person).", example: "Karen Doe (sister/guardian) — called 2:40 PM, spoke directly. Verbal acknowledgment received." },
          { name: "countyBoardNotified", label: "County Board MUI Coordinator", type: "text", placeholder: "Name + timestamp", hint: "Within 24 hours for MUI. Filed via the County Board's reporting portal or phone.", example: "Filed via Franklin County BDD MUI Portal — confirmation #FC-2026-0419, 4:12 PM same day." },
          { name: "reporterSignature", label: "Reporter Signature", type: "text", placeholder: "Your full legal name + role", hint: "You are certifying every fact above. False reporting is a chargeable offense.", example: "Maria Rodriguez, DSP" },
        ],
      },
    ],
  },
  // ===== Medication =====
  {
    key: "mar",
    title: "MAR (Medication Administration Record)",
    shortTitle: "MAR",
    description: "Document every medication pass per OAC 5123-6-05.",
    icon: Pill,
    gradient: "from-rose-500 to-pink-500",
    estTime: "4 min",
    liveFormPath: "/ehr",
    steps: [
      {
        title: "Step 1 — Individual & Medication",
        description: "Verify the 5 Rights: right person, right med, right dose, right route, right time.",
        fields: [
          { name: "individualName", label: "Individual's Name", type: "text", placeholder: "Last name, First name", hint: "Verify wristband or photo ID before administering.", example: "Doe, Jane" },
          { name: "medication", label: "Medication & Dose", type: "text", placeholder: "Drug name + strength + dose", hint: "Match the physician's order exactly. Generic names are acceptable if order allows.", example: "Lisinopril 10mg — 1 tablet PO" },
          { name: "route", label: "Route of Administration", type: "text", placeholder: "PO, topical, etc.", hint: "Use standard abbreviations. PO = by mouth.", example: "PO (by mouth)" },
          { name: "scheduledTime", label: "Scheduled Time", type: "time", placeholder: "", hint: "Per physician order. Administer within ±60 minutes.", example: "08:00" },
        ],
      },
      {
        title: "Step 2 — Administration",
        description: "Record the actual administration. Initial each dose given; circle and document when held.",
        fields: [
          { name: "actualTime", label: "Actual Time Given", type: "time", placeholder: "", hint: "Time the medication was actually swallowed/applied — not when prepared.", example: "08:05" },
          { name: "staffInitials", label: "Staff Initials", type: "text", placeholder: "Your initials", hint: "Use your registered MAR initials. Each staff has a unique signature key.", example: "MR" },
          { name: "notes", label: "Notes / Effect Observed", type: "textarea", placeholder: "Any observations...", hint: "Note refusals, side effects, or PRN effectiveness. Required for PRN doses.", example: "Individual took medication without difficulty. No adverse reactions observed within 30 minutes." },
        ],
      },
    ],
  },
  {
    key: "medError",
    title: "Medication Error Report",
    shortTitle: "Med Error",
    description: "Required filing for any medication variance per OAC 5123-17-02.",
    icon: AlertTriangle,
    gradient: "from-red-500 to-orange-500",
    estTime: "8 min",
    liveFormPath: "/incident-reporting",
    steps: [
      {
        title: "Step 1 — Error Identification",
        description: "Med errors are MUI Category 7. File within the same MUI timelines (4hr supervisor, 24hr County Board).",
        fields: [
          { name: "individualName", label: "Individual's Name", type: "text", placeholder: "Last name, First name", hint: "The person affected by the error.", example: "Doe, Jane" },
          { name: "medication", label: "Medication Involved", type: "text", placeholder: "Drug name + dose", hint: "List the medication that was given incorrectly OR was supposed to be given.", example: "Metformin 500mg" },
          { name: "errorType", label: "Type of Error", type: "text", placeholder: "Wrong dose, missed, wrong time, wrong med, wrong route", hint: "Pick from the 6 standard error categories.", example: "Missed dose — discovered at next scheduled pass" },
          { name: "discoveryTime", label: "When Discovered", type: "time", placeholder: "", hint: "Time the error was identified.", example: "14:30" },
        ],
      },
      {
        title: "Step 2 — Response & Notifications",
        description: "Document who you called, when, and what they instructed. Pharmacist or nurse direction is required for next steps.",
        fields: [
          { name: "responseActions", label: "Actions Taken", type: "textarea", placeholder: "Step-by-step response...", hint: "Include calls to nurse, pharmacy, physician. Document any vitals or observations.", example: "2:31 PM — Notified RN on call (Sarah Mills). Per RN, monitor blood pressure q1h x4.\n2:45 PM — BP 128/82, asymptomatic.\n3:00 PM — Notified prescriber via portal message." },
          { name: "supervisorNotified", label: "Supervisor Notified (Name + Time)", type: "text", placeholder: "Name + timestamp", hint: "Within 4 hours of discovery.", example: "Tracy Williams, PM — 2:35 PM" },
          { name: "rootCause", label: "Likely Root Cause", type: "textarea", placeholder: "Why did this happen?", hint: "Look at system causes (staffing, MAR clarity, distraction). Avoid blaming the individual staff member.", example: "MAR was not initialed at 8 AM pass; relief staff did not perform a count-back at shift change." },
        ],
      },
    ],
  },

  // ===== Incident & Safety =====
  {
    key: "fireDrill",
    title: "Fire / Tornado Drill Log",
    shortTitle: "Fire Drill",
    description: "Quarterly drills required by Ohio DODD waiver standards.",
    icon: Flame,
    gradient: "from-orange-500 to-red-600",
    estTime: "3 min",
    liveFormPath: "/ehr",
    steps: [
      {
        title: "Step 1 — Drill Details",
        description: "Drills must be conducted at varying times of day across all shifts. Track the type and quarter.",
        fields: [
          { name: "drillType", label: "Type of Drill", type: "text", placeholder: "Fire / Tornado / Severe Weather", hint: "Fire drills required quarterly. Tornado drills required annually (March–November in Ohio).", example: "Fire — unannounced" },
          { name: "drillDate", label: "Date of Drill", type: "date", placeholder: "", hint: "Actual date the drill was conducted.", example: new Date().toISOString().split("T")[0] },
          { name: "drillTime", label: "Time of Drill", type: "time", placeholder: "", hint: "Vary times across quarters. Auditors look for day, evening, AND overnight drills.", example: "21:15" },
          { name: "evacuationTime", label: "Evacuation Time (mm:ss)", type: "text", placeholder: "Total seconds to clear", hint: "From alarm activation to last person at muster point. Goal: under 2:30.", example: "1:48" },
        ],
      },
      {
        title: "Step 2 — Participants & Outcome",
        description: "List everyone present and any issues observed. Issues become corrective actions.",
        fields: [
          { name: "participants", label: "Individuals & Staff Present", type: "textarea", placeholder: "List all participants...", hint: "Full names of every individual and staff person on site at drill time.", example: "Individuals: Jane Doe, Marcus Smith, Tom Lee\nStaff: Maria Rodriguez (DSP), Tracy Williams (PM)" },
          { name: "issuesObserved", label: "Issues / Corrective Actions", type: "textarea", placeholder: "What didn't go smoothly?", hint: "Be honest — drills exist to surface gaps. 'No issues' for every drill is a red flag to surveyors.", example: "Marcus needed full physical assist to door (added to ISP as needs-1-on-1 evac). Hallway exit light bulb out — replaced same day." },
          { name: "staffSignature", label: "Drill Coordinator Signature", type: "text", placeholder: "Full name", hint: "The staff member who ran and certified the drill.", example: "Tracy Williams, Program Manager" },
        ],
      },
    ],
  },
  {
    key: "behaviorAbc",
    title: "Behavior Tracking Log (ABC)",
    shortTitle: "ABC Behavior Log",
    description: "Antecedent–Behavior–Consequence data for behavior support plans.",
    icon: Activity,
    gradient: "from-violet-500 to-fuchsia-500",
    estTime: "5 min",
    liveFormPath: "/ehr",
    steps: [
      {
        title: "Step 1 — When & Where",
        description: "Capture the context. Patterns only emerge when location, time, and activity are tracked precisely.",
        fields: [
          { name: "individualName", label: "Individual", type: "text", placeholder: "Last name, First name", hint: "Person whose behavior is being tracked under their BSP.", example: "Smith, Marcus" },
          { name: "incidentDate", label: "Date", type: "date", placeholder: "", hint: "Date the behavior occurred.", example: new Date().toISOString().split("T")[0] },
          { name: "incidentTime", label: "Time", type: "time", placeholder: "", hint: "Time the behavior began.", example: "16:45" },
          { name: "location", label: "Location / Activity", type: "text", placeholder: "Where + what was happening", hint: "Specific room and current activity (transition, meal, group, etc.).", example: "Living room — transition from group activity to dinner prep" },
        ],
      },
      {
        title: "Step 2 — Antecedent → Behavior → Consequence",
        description: "Stay objective. Describe what you saw, not what you think the person was feeling.",
        fields: [
          { name: "antecedent", label: "Antecedent (what happened just before)", type: "textarea", placeholder: "Trigger or setting event...", hint: "What was happening in the 1–5 minutes before the behavior?", example: "Staff announced it was time to clean up activity materials. Marcus had been working on a puzzle for 20 minutes." },
          { name: "behavior", label: "Behavior (what the individual did)", type: "textarea", placeholder: "Observable behavior only...", hint: "Use measurable, observable language. Frequency, duration, intensity.", example: "Marcus said 'No!' three times, stood up quickly, and threw two puzzle pieces toward the floor. Duration: ~30 seconds." },
          { name: "consequence", label: "Consequence (what happened after)", type: "textarea", placeholder: "Staff response & outcome...", hint: "What did staff do? How did the individual respond?", example: "Staff offered a 5-minute warning visual timer (per BSP). Marcus accepted the timer and finished the puzzle calmly within 4 minutes." },
          { name: "staffSignature", label: "Staff Signature", type: "text", placeholder: "Full name + role", hint: "Person who observed and documented the behavior.", example: "Maria Rodriguez, DSP" },
        ],
      },
    ],
  },

  // ===== Daily Service (additional) =====
  {
    key: "shiftChange",
    title: "Shift Change / Communication Log",
    shortTitle: "Shift Change Log",
    description: "Hand-off between outgoing and incoming staff.",
    icon: ClipboardCheck,
    gradient: "from-sky-500 to-indigo-500",
    estTime: "3 min",
    liveFormPath: "/ehr",
    steps: [
      {
        title: "Step 1 — Hand-Off Summary",
        description: "Communicate the critical things the next shift must know. Skipping this causes med errors and missed appointments.",
        fields: [
          { name: "outgoingStaff", label: "Outgoing Staff", type: "text", placeholder: "Full name", hint: "Person ending shift.", example: "Maria Rodriguez, DSP" },
          { name: "incomingStaff", label: "Incoming Staff", type: "text", placeholder: "Full name", hint: "Person starting shift.", example: "James Holt, DSP" },
          { name: "shiftDate", label: "Date of Hand-Off", type: "date", placeholder: "", hint: "Date the hand-off occurred.", example: new Date().toISOString().split("T")[0] },
          { name: "summary", label: "Critical Notes for Next Shift", type: "textarea", placeholder: "Meds given, appts, behaviors, mood...", hint: "Cover medications, appointments, behavior changes, completed tasks, and pending items.", example: "• 8 AM and 12 PM meds given on time, all initialed.\n• Jane has dental appt at 3 PM — transport sheet ready.\n• Marcus had elevated anxiety this AM; resolved after walk. Watch for re-escalation at dinner.\n• Need: refill paper towels, send weekly progress note to SSA." },
          { name: "signatures", label: "Both Signatures", type: "text", placeholder: "Outgoing / Incoming names", hint: "Both staff sign confirming the hand-off was given and received.", example: "M. Rodriguez (out) / J. Holt (in)" },
        ],
      },
    ],
  },
  {
    key: "mealHydration",
    title: "Meal & Hydration Log",
    shortTitle: "Meal & Hydration",
    description: "Track intake for individuals on monitored diets or hydration plans.",
    icon: Utensils,
    gradient: "from-lime-500 to-emerald-500",
    estTime: "2 min",
    liveFormPath: "/ehr",
    steps: [
      {
        title: "Step 1 — Meal Details",
        description: "Required when there's a physician order, swallow plan, or weight-monitoring goal.",
        fields: [
          { name: "individualName", label: "Individual", type: "text", placeholder: "Last name, First name", hint: "Person being monitored.", example: "Doe, Jane" },
          { name: "mealDate", label: "Date", type: "date", placeholder: "", hint: "Date of meal.", example: new Date().toISOString().split("T")[0] },
          { name: "mealType", label: "Meal", type: "text", placeholder: "Breakfast / Lunch / Dinner / Snack", hint: "Specific meal — log each separately.", example: "Lunch" },
          { name: "foodOffered", label: "Food & Fluid Offered", type: "textarea", placeholder: "What was served + amounts", hint: "List each item and the portion offered.", example: "Turkey sandwich (1), apple slices (1 cup), milk (8 oz), water (16 oz)" },
          { name: "intakePercent", label: "Intake (%)", type: "text", placeholder: "% consumed", hint: "Estimate percentage of each item consumed.", example: "Sandwich 100%, apple 75%, milk 100%, water 50%" },
          { name: "staffSignature", label: "Staff Signature", type: "text", placeholder: "Full name", hint: "Staff who served and observed the meal.", example: "Maria Rodriguez, DSP" },
        ],
      },
    ],
  },

  // ===== Person-Centered (additional) =====
  {
    key: "ots",
    title: "Outcome Tracking (OTS) Update",
    shortTitle: "OTS Update",
    description: "Ohio's required Outcome Tracking System data — 14+ metrics.",
    icon: ShieldCheck,
    gradient: "from-indigo-500 to-blue-600",
    estTime: "10 min",
    liveFormPath: "/ehr",
    steps: [
      {
        title: "Step 1 — Outcome Domain & Goal",
        description: "Tie every OTS entry to a specific outcome from the ISP. Domain selection drives the metric.",
        fields: [
          { name: "individualName", label: "Individual", type: "text", placeholder: "Last name, First name", hint: "Person whose outcome is being tracked.", example: "Smith, Marcus" },
          { name: "domain", label: "Outcome Domain", type: "text", placeholder: "e.g., Employment, Community, Relationships", hint: "One of the 6 LifeCourse domains tied to the ISP outcome.", example: "Community Living — Independent Bus Travel" },
          { name: "goalStatement", label: "Goal Statement (from ISP)", type: "textarea", placeholder: "Copy the SMART goal verbatim...", hint: "Must match the ISP language exactly.", example: "Marcus will independently navigate COTA Route 2 to the library by 06/30, fading from full prompt to verbal-only over 8 weeks." },
        ],
      },
      {
        title: "Step 2 — Progress Data",
        description: "Quantitative + qualitative. Auditors want numbers AND narrative.",
        fields: [
          { name: "dataPoint", label: "Data Point (this period)", type: "text", placeholder: "Number / percentage / level", hint: "The measurable progress for this reporting period (week, month, quarter).", example: "Week 6: 4 of 6 bus actions completed without prompts (67%)" },
          { name: "narrative", label: "Narrative Notes", type: "textarea", placeholder: "Context, barriers, supports...", hint: "Explain what's working, what's not, and what changes are planned.", example: "Marcus is consistently signaling stops independently. Still needs verbal cue to hold rail when bus brakes. Plan: practice rail-holding during indoor sessions next week." },
          { name: "nextSteps", label: "Next Steps", type: "textarea", placeholder: "Action items for the team...", hint: "Concrete next-period actions with owners.", example: "DSP: 2 indoor rail-practice sessions before next outing. SSA: confirm if family wants to join Sat practice ride." },
          { name: "staffSignature", label: "Staff Signature", type: "text", placeholder: "Full name + role", hint: "Person submitting this OTS entry.", example: "Maria Rodriguez, DSP" },
        ],
      },
    ],
  },

  // ===== Staff / HR =====
  {
    key: "staffOnboarding",
    title: "Staff Onboarding Checklist",
    shortTitle: "Staff Onboarding",
    description: "Pre-service requirements before any solo shift.",
    icon: UserCheck,
    gradient: "from-teal-500 to-cyan-600",
    estTime: "8 min",
    liveFormPath: "/team",
    steps: [
      {
        title: "Step 1 — Identity & Eligibility",
        description: "All items must be verified BEFORE the new hire is left alone with an individual.",
        fields: [
          { name: "staffName", label: "New Hire Full Name", type: "text", placeholder: "Last name, First name", hint: "Match the legal name on the I-9 and background check.", example: "Holt, James" },
          { name: "hireDate", label: "Hire Date", type: "date", placeholder: "", hint: "First day of paid employment.", example: new Date().toISOString().split("T")[0] },
          { name: "bciFbi", label: "BCI / FBI Background Check", type: "text", placeholder: "Result + date cleared", hint: "Required by OAC 5123-2-02. Must be cleared before unsupervised contact.", example: "Cleared via WebCheck — 03/15/2026" },
          { name: "abuserRegistry", label: "Abuser Registry / OIG Check", type: "text", placeholder: "Cleared date + checker", hint: "Must check Ohio Abuser Registry, OIG/SAM, and Nurse Aide Registry.", example: "All registries clear — checked by HR 03/16/2026" },
        ],
      },
      {
        title: "Step 2 — Required Training",
        description: "Pre-service training hours per OAC 5123-2-09. Document completion dates and trainer.",
        fields: [
          { name: "trainings", label: "Trainings Completed", type: "textarea", placeholder: "List each training + date + trainer", hint: "Cover MUI Reporting, HIPAA, CPR/First Aid, Med Admin (if applicable), Person-Centered, Rights.", example: "• MUI Reporting (1hr) — 03/16, T. Williams\n• HIPAA Basics (1hr) — 03/16, T. Williams\n• CPR/First Aid — 03/17, Red Cross cert #...\n• Person-Centered Practices (2hr) — 03/17, T. Williams\n• Med Admin Cat 1 (8hr) — pending; cannot pass meds until complete" },
          { name: "shadowShifts", label: "Shadow Shifts Completed", type: "text", placeholder: "Count + dates", hint: "At least 2 shadow shifts with experienced staff before solo work.", example: "3 shadow shifts: 03/18, 03/19, 03/20 with M. Rodriguez" },
          { name: "supervisorSignature", label: "Supervisor Sign-Off", type: "text", placeholder: "Full name + role", hint: "Supervisor certifies new hire is ready for solo shifts.", example: "Tracy Williams, Program Manager — cleared for solo 03/21/2026" },
        ],
      },
    ],
  },
  {
    key: "annualTraining",
    title: "Annual Training Verification (8 hr)",
    shortTitle: "Annual Training",
    description: "8-hour annual continuing education per OAC.",
    icon: GraduationCap,
    gradient: "from-amber-500 to-yellow-500",
    estTime: "4 min",
    liveFormPath: "/training-matrix",
    steps: [
      {
        title: "Step 1 — Training Year & Hours",
        description: "Each direct service staff must complete 8 hours of relevant training each calendar year.",
        fields: [
          { name: "staffName", label: "Staff Name", type: "text", placeholder: "Last name, First name", hint: "The staff member completing the training.", example: "Rodriguez, Maria" },
          { name: "trainingYear", label: "Training Year", type: "text", placeholder: "YYYY", hint: "Calendar year these hours apply to.", example: "2026" },
          { name: "hoursCompleted", label: "Total Hours This Year", type: "text", placeholder: "Total CEU/training hours", hint: "Must reach 8 hours by 12/31. Track running total.", example: "8.5 hours" },
          { name: "topics", label: "Topics & Hours per Topic", type: "textarea", placeholder: "Topic — hours — date — provider", hint: "Topics must be relevant to DD direct service. Cite source/instructor for each.", example: "• Trauma-Informed Care (2hr) — 02/10, OPRA webinar\n• Autism Communication (2hr) — 04/22, Relias\n• Diabetes Mgmt for DSPs (1.5hr) — 06/18, in-house, T.Williams\n• Mental Health First Aid (3hr) — 09/05, county" },
        ],
      },
    ],
  },

  // ===== Compliance & Quality =====
  {
    key: "poc",
    title: "Plan of Correction (POC)",
    shortTitle: "POC",
    description: "Formal response to citations — uses DRIVEN™ + DODD framework.",
    icon: ScrollText,
    gradient: "from-fuchsia-500 to-purple-600",
    estTime: "20 min",
    liveFormPath: "/poc-helper",
    steps: [
      {
        title: "Step 1 — Citation Identification",
        description: "Tie the POC to the specific finding. One POC can address multiple findings, but each gets its own root cause.",
        fields: [
          { name: "auditDate", label: "Audit / Survey Date", type: "date", placeholder: "", hint: "Date the surveyor was on site.", example: new Date(Date.now() - 14 * 86400000).toISOString().split("T")[0] },
          { name: "citationNumber", label: "Citation / Tag Number", type: "text", placeholder: "OAC reference", hint: "Cite the exact OAC rule that was found out of compliance.", example: "OAC 5123-2-09 (B)(2) — DSP annual training under 8 hrs" },
          { name: "findingSummary", label: "Finding Summary", type: "textarea", placeholder: "Surveyor's exact wording...", hint: "Quote the surveyor's finding verbatim. Don't paraphrase.", example: "'Review of 5 randomly selected DSP files showed 2 of 5 staff did not complete the required 8 hours of annual training in calendar year 2025.'" },
        ],
      },
      {
        title: "Step 2 — Root Cause (DRIVEN™ Diagnose)",
        description: "Why did this happen? Look at systems, not individuals. Avoid 'staff forgot' — that's a symptom, not a cause.",
        fields: [
          { name: "rootCause", label: "Root Cause Analysis", type: "textarea", placeholder: "System-level cause...", hint: "Use 5 Whys or fishbone. Identify the broken process.", example: "No automated reminder system tracks individual training hours against the 8-hour requirement. Training Matrix existed but was updated quarterly, allowing gaps to go undetected mid-year." },
          { name: "scopeImpact", label: "Scope & Impact", type: "textarea", placeholder: "How many individuals/staff affected?", hint: "Quantify. Include any potential harm.", example: "2 of 12 DSPs (17%) under-trained. No documented harm to individuals — both staff had relevant prior-year hours and active CPR/MUI." },
        ],
      },
      {
        title: "Step 3 — Corrective Action (DRIVEN™ Resolve & Implement)",
        description: "Specific, measurable steps with owners and dates. This is what the surveyor will verify on follow-up.",
        fields: [
          { name: "correctiveAction", label: "Corrective Actions", type: "textarea", placeholder: "Numbered action steps...", hint: "Each action gets an owner and a deadline. Include immediate fix AND long-term prevention.", example: "1. Both under-trained DSPs complete remaining hours by 04/30/2026 (Owner: T. Williams)\n2. Implement FocusOS Training Matrix monthly auto-alert at 6hr threshold (Owner: HR, Live by 05/15)\n3. PM monthly review of training dashboard (Owner: T. Williams, ongoing)" },
          { name: "responsibleStaff", label: "Responsible Party / QA Lead", type: "text", placeholder: "Name + role", hint: "One named person owns the POC overall.", example: "Tracy Williams, Program Manager / QA Lead" },
          { name: "completionDate", label: "Target Completion Date", type: "date", placeholder: "", hint: "Most POCs require completion within 30–60 days.", example: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0] },
        ],
      },
      {
        title: "Step 4 — Verify & Sign (DRIVEN™ Verify & Nurture)",
        description: "How will you prove the fix sticks? Schedule the follow-up audit and provider sign-off.",
        fields: [
          { name: "verificationPlan", label: "Verification & Monitoring Plan", type: "textarea", placeholder: "How you'll prove ongoing compliance...", hint: "Specify audit frequency, sample size, and reporting cadence.", example: "Monthly: PM audits 100% of staff training records via FocusOS dashboard. Quarterly: random 10% file pull. Results reported to Owner each quarter." },
          { name: "nextReviewDate", label: "Next Self-Audit Date", type: "date", placeholder: "", hint: "Schedule the verification audit before signing.", example: new Date(Date.now() + 60 * 86400000).toISOString().split("T")[0] },
          { name: "providerSignature", label: "Provider Sign-Off", type: "text", placeholder: "Owner full name + title", hint: "Agency owner or designee certifies the POC. Will reuse SignaturePad in live form.", example: "Patricia Wells, CEO — Bright Path Community Services LLC" },
        ],
      },
    ],
  },
  {
    key: "hipaaBreach",
    title: "HIPAA Breach Notification",
    shortTitle: "HIPAA Breach",
    description: "60-day notification window for any PHI exposure.",
    icon: ShieldCheck,
    gradient: "from-red-600 to-rose-700",
    estTime: "12 min",
    liveFormPath: "/security-compliance",
    steps: [
      {
        title: "Step 1 — Breach Details",
        description: "Per 45 CFR §164.404, you have 60 calendar days from discovery to notify affected individuals.",
        fields: [
          { name: "discoveryDate", label: "Date Discovered", type: "date", placeholder: "", hint: "Day a workforce member knew or should have known of the breach.", example: new Date().toISOString().split("T")[0] },
          { name: "incidentDate", label: "Date Incident Occurred (if known)", type: "date", placeholder: "", hint: "May differ from discovery. Use best estimate if unknown.", example: new Date(Date.now() - 5 * 86400000).toISOString().split("T")[0] },
          { name: "phiInvolved", label: "PHI Involved", type: "textarea", placeholder: "Types of data exposed...", hint: "Name, SSN, DOB, diagnosis, etc. Be specific — drives risk assessment.", example: "Names, dates of birth, Medicaid numbers, and diagnoses for 4 individuals served." },
          { name: "affectedCount", label: "Number of Individuals Affected", type: "text", placeholder: "Count", hint: "<500 = HHS annual log. ≥500 = HHS within 60 days + media notice.", example: "4 individuals" },
        ],
      },
      {
        title: "Step 2 — Risk Assessment & Mitigation",
        description: "Document the 4-factor risk assessment from the Breach Notification Rule.",
        fields: [
          { name: "incidentDescription", label: "What Happened", type: "textarea", placeholder: "Factual description...", hint: "Objective facts. No speculation.", example: "Unencrypted USB drive containing 4 individual records was lost during transport between office and group home on 04/25. Searches of vehicle and both sites unsuccessful." },
          { name: "riskAssessment", label: "4-Factor Risk Assessment", type: "textarea", placeholder: "Nature/extent of PHI, who accessed, was it acquired/viewed, mitigation...", hint: "Required by §164.402. Determines whether notification is required.", example: "(1) PHI nature: name, DOB, Medicaid #, dx — high sensitivity.\n(2) Unauthorized recipient: unknown.\n(3) Acquired/viewed: cannot rule out.\n(4) Mitigation: drive password-protected but not encrypted to NIST standard. Notification REQUIRED." },
          { name: "mitigationSteps", label: "Mitigation & Prevention", type: "textarea", placeholder: "Immediate + long-term steps...", hint: "What you did to limit harm and prevent recurrence.", example: "Immediate: Reported to Privacy Officer same day. Notified affected individuals/guardians via certified mail within 7 days. Long-term: Banned unencrypted removable media; deployed encrypted USBs only; updated transport policy." },
          { name: "privacyOfficer", label: "Privacy Officer Sign-Off", type: "text", placeholder: "Name + date", hint: "HIPAA Privacy Officer must approve and sign every breach response.", example: "Patricia Wells, Privacy Officer — 04/26/2026" },
        ],
      },
    ],
  },
];

function buildEmpty(form: FormConfig): Record<string, string> {
  const empty: Record<string, string> = {};
  form.steps.forEach((s) => s.fields.forEach((f) => (empty[f.name] = "")));
  return empty;
}

const NARRATION_TEXT = `Welcome to the Forms and Templates Walkthrough in FocusOS. This is your guided demo library covering every electronic form your agency uses to stay in compliance with Ohio D-O-D-D rules.

You'll find walkthroughs across five categories. First, daily service documentation, including the H-P-C Daily Log, Transportation Log, Shift Change Log, Behavior A-B-C Log, and Meal and Hydration Log. Second, medication and safety, including the M-A-R, Medication Error Report, and Fire and Tornado Drill Log. Third, the M-U-I and U-I Incident Report for major and unusual incidents. Fourth, person-centered planning, including the I-S-P Creator and Outcome Tracking System updates. And fifth, staff and compliance forms, including Staff Onboarding, Annual Training Verification, the Plan of Correction wizard, and the HIPAA Breach Notification.

Click any card to start a step-by-step demo. You can use the Fill With Example button on each step to see exactly how a compliant entry looks. When you're ready, the link at the bottom of each demo takes you to the live electronic form where you can save and submit real data.`;

export default function FormsWalkthroughPage() {
  const [activeKey, setActiveKey] = useState<FormKey | null>(null);
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Record<string, string>>({});
  const [ttsState, setTtsState] = useState<"idle" | "loading" | "playing" | "paused">("idle");
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const activeForm = FORMS.find((f) => f.key === activeKey) ?? null;

  const playNarration = useCallback(async () => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech is not supported in your browser");
      return;
    }
    if (ttsState === "playing") {
      window.speechSynthesis.pause();
      setTtsState("paused");
      return;
    }
    if (ttsState === "paused") {
      window.speechSynthesis.resume();
      setTtsState("playing");
      return;
    }
    setTtsState("loading");
    window.speechSynthesis.cancel();
    await waitForVoices();
    const utterance = createNaturalUtterance(NARRATION_TEXT, "female");
    utteranceRef.current = utterance;
    utterance.onstart = () => setTtsState("playing");
    utterance.onend = () => setTtsState("idle");
    utterance.onerror = () => {
      setTtsState("idle");
      toast.error("Failed to play narration. Please try again.");
    };
    window.speechSynthesis.speak(utterance);
  }, [ttsState]);

  const stopNarration = useCallback(() => {
    window.speechSynthesis.cancel();
    setTtsState("idle");
  }, []);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);


  const handleSelectForm = (key: FormKey) => {
    const form = FORMS.find((f) => f.key === key)!;
    setActiveKey(key);
    setStep(0);
    setData(buildEmpty(form));
  };

  const fillExample = () => {
    if (!activeForm) return;
    const filled = { ...data };
    activeForm.steps[step].fields.forEach((f) => {
      filled[f.name] = f.example;
    });
    setData(filled);
    toast.success("Example data filled in", { description: "Review each field to see how a real entry looks." });
  };

  const next = () => {
    if (!activeForm) return;
    if (step < activeForm.steps.length - 1) {
      setStep(step + 1);
    } else {
      toast.success("Walkthrough complete!", {
        description: `You've seen every section of the ${activeForm.shortTitle}.`,
      });
      setActiveKey(null);
      setData({});
      setStep(0);
    }
  };

  const back = () => {
    if (step > 0) setStep(step - 1);
  };

  // ============ HUB VIEW ============
  if (!activeForm) {
    return (
      <div className="container mx-auto px-4 py-10 max-w-6xl">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Badge variant="secondary" className="gap-1 mb-3">
            <Sparkles className="h-3 w-3" /> Interactive Walkthroughs
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Forms & Templates Demo</h1>
          <p className="text-muted-foreground max-w-2xl">
            Step-by-step demos of every electronic form in FocusOS™. Click a card to walk through each
            field, see compliant examples, and learn what auditors look for.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-6"
        >
          <Card className="bg-gradient-to-br from-emerald-50 via-sky-50 to-violet-50 dark:from-emerald-950/30 dark:via-sky-950/30 dark:to-violet-950/30 border-emerald-200/60 dark:border-emerald-800/40">
            <CardContent className="py-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 flex items-center justify-center flex-shrink-0 shadow-md">
                    <Volume2 className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm">Listen to the Forms Library Overview</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      A 90-second narrated tour of every form category — daily service, medication, incidents, person-centered, staff & compliance.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-stretch sm:self-auto">
                  {ttsState === "loading" ? (
                    <Button variant="outline" disabled size="sm" className="gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" /> Loading…
                    </Button>
                  ) : ttsState === "playing" || ttsState === "paused" ? (
                    <>
                      <Button variant="outline" size="sm" onClick={playNarration} className="gap-2">
                        {ttsState === "paused" ? (
                          <><Play className="h-4 w-4" /> Resume</>
                        ) : (
                          <><Pause className="h-4 w-4" /> Pause</>
                        )}
                      </Button>
                      <Button variant="destructive" size="icon" className="h-9 w-9" onClick={stopNarration}>
                        <VolumeX className="h-4 w-4" />
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={playNarration}
                      size="sm"
                      className="gap-2 bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-700 hover:to-sky-700 text-white shadow-md"
                    >
                      <Volume2 className="h-4 w-4" /> Listen
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FORMS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
              >
                <Card
                  onClick={() => handleSelectForm(card.key)}
                  className="cursor-pointer hover:shadow-lg transition-all hover:-translate-y-0.5 h-full"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-md`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <Badge>Interactive Demo</Badge>
                    </div>
                    <CardTitle className="mt-3">{card.title}</CardTitle>
                    <CardDescription>{card.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">⏱ ~{card.estTime} • {card.steps.length} steps</span>
                      <span className="text-primary font-medium flex items-center gap-1">
                        Start walkthrough <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // ============ WALKTHROUGH VIEW ============
  const currentStep = activeForm.steps[step];
  const progress = ((step + 1) / activeForm.steps.length) * 100;

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <Button variant="ghost" size="sm" onClick={() => setActiveKey(null)} className="mb-4 -ml-2">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to all forms
      </Button>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary">{activeForm.shortTitle} Walkthrough</Badge>
          <span className="text-xs text-muted-foreground">
            Step {step + 1} of {activeForm.steps.length}
          </span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeForm.key}-${step}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>{currentStep.title}</CardTitle>
              <CardDescription>{currentStep.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex justify-end">
                <Button variant="outline" size="sm" onClick={fillExample} className="gap-2">
                  <Wand2 className="h-4 w-4" /> Fill with example
                </Button>
              </div>

              {currentStep.fields.map((field) => (
                <div key={field.name} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor={field.name}>{field.label}</Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button type="button" className="text-muted-foreground hover:text-primary">
                          <Info className="h-3.5 w-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="right" className="max-w-xs">
                        <p className="text-xs">{field.hint}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>

                  {field.type === "textarea" ? (
                    <Textarea
                      id={field.name}
                      value={data[field.name] ?? ""}
                      onChange={(e) => setData({ ...data, [field.name]: e.target.value })}
                      placeholder={field.placeholder}
                      rows={5}
                    />
                  ) : (
                    <Input
                      id={field.name}
                      type={field.type}
                      value={data[field.name] ?? ""}
                      onChange={(e) => setData({ ...data, [field.name]: e.target.value })}
                      placeholder={field.placeholder}
                    />
                  )}

                  <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <Info className="h-3 w-3 mt-0.5 shrink-0" />
                    {field.hint}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between mt-6">
        <Button variant="ghost" onClick={back} disabled={step === 0}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <Button onClick={next} className="gap-1">
          {step === activeForm.steps.length - 1 ? (
            <>Finish <CheckCircle2 className="h-4 w-4" /></>
          ) : (
            <>Next Step <ChevronRight className="h-4 w-4" /></>
          )}
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground mt-6">
        This is a training demo. No data is saved.{" "}
        <Link to={activeForm.liveFormPath} className="text-primary hover:underline">
          Go to the live form →
        </Link>
      </p>
    </div>
  );
}
