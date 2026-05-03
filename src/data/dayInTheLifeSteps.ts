import img1 from "@/assets/day-life/sarah-01-morning.jpg";
import img2 from "@/assets/day-life/sarah-02-staffing.jpg";
import img3 from "@/assets/day-life/sarah-03-training.jpg";
import img4 from "@/assets/day-life/sarah-04-incident.jpg";
import img5 from "@/assets/day-life/sarah-05-careplan.jpg";
import img6 from "@/assets/day-life/sarah-06-billing.jpg";
import img7 from "@/assets/day-life/sarah-07-hiring.jpg";
import img8 from "@/assets/day-life/sarah-08-financials.jpg";
import img9 from "@/assets/day-life/sarah-09-audit.jpg";
import img10 from "@/assets/day-life/sarah-10-endday.jpg";

const STEP_IMAGES = [img1, img2, img3, img4, img5, img6, img7, img8, img9, img10];

const ACCENTS = [
  "#f97316", "#3b82f6", "#10b981", "#ef4444", "#a855f7",
  "#22c55e", "#06b6d4", "#eab308", "#6366f1", "#ec4899",
];

export interface PolicyRef {
  code: string;
  title: string;
  url?: string;
}

export interface DemoStep {
  id: string;
  time: string;
  title: string;
  subtitle: string;
  narration: string;
  presenterNotes: string;
  route: string;
  icon: string;
  gradient: string;
  image?: string;
  accent?: string;
  policyRefs?: PolicyRef[];
}

const _rawSteps: DemoStep[] = [
  {
    id: "morning-checkin",
    time: "7:00 AM",
    title: "Morning Compliance Check",
    subtitle: "Owner reviews the overnight compliance dashboard",
    narration:
      "Welcome to a day in the life of a D-O-D-D agency owner. It's 7 A-M. Sarah opens FocusOS and her Command Center shows zero overnight incidents, three certifications expiring this week, and one outstanding M-U-I to review.",
    presenterNotes:
      "Highlight: single dashboard replaces 4-5 spreadsheets. Note the green compliance score in top-right.",
    route: "/dashboard",
    icon: "Sunrise",
    gradient: "from-amber-400 to-orange-500",
    policyRefs: [
      { code: "OAC 5123-2-06", title: "Provider compliance reviews — daily monitoring obligations", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-06" },
      { code: "OAC 5123-17-02", title: "MUI/UI: agency review of overnight incident reports", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-17-02" },
      { code: "DODD Policy", title: "Provider Compliance & Quality Assurance Standards" },
    ],
  },
  {
    id: "staffing-shift",
    time: "7:30 AM",
    title: "Staffing & Shift Coverage",
    subtitle: "Pull up the 7-day grid and fill an open shift",
    narration:
      "Next, Sarah checks staffing. A D-S-P called off for the 8 A-M shift. The A-I caregiver matcher suggests three available staff ranked by client familiarity, certifications, and overtime risk.",
    presenterNotes:
      "Click on the 8AM gap → show match scores. Mention overtime risk score saves ~$1200/mo per agency.",
    route: "/scheduling",
    icon: "Users",
    gradient: "from-blue-500 to-indigo-600",
    policyRefs: [
      { code: "OAC 5123-2-09", title: "Provider staffing requirements & shift coverage", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-09" },
      { code: "OAC 5123:2-3-01", title: "DSP qualifications & assignment to clients", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123:2-3-01" },
      { code: "FLSA 29 CFR 778", title: "Federal overtime calculation for caregiver hours" },
    ],
  },
  {
    id: "training-cert",
    time: "8:15 AM",
    title: "Certification Renewal",
    subtitle: "Auto-flag expiring credentials before they lapse",
    narration:
      "FocusOS flags two staff whose C-P-R certifications expire in 14 days. One click sends them the renewal link and adds it to the training matrix.",
    presenterNotes:
      "Stress: missed cert = audit citation. Auto-reminder sequence runs 30/14/7 days out.",
    route: "/certifications",
    icon: "GraduationCap",
    gradient: "from-emerald-500 to-teal-600",
    policyRefs: [
      { code: "OAC 5123-2-09", title: "Initial & ongoing DSP training requirements", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-09" },
      { code: "OAC 5123:2-2-01", title: "First Aid, CPR, and required certification renewals", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123:2-2-01" },
      { code: "DODD Policy", title: "Direct Support Professional Training Standards" },
    ],
  },
  {
    id: "incident-mui",
    time: "9:30 AM",
    title: "Incident & MUI Reporting",
    subtitle: "File a Major Unusual Incident in under 4 minutes",
    narration:
      "A D-S-P reports a medication error. Sarah opens the M-U-I form. FocusOS pre-fills client demographics, time-stamps the entry, and routes it to the investigative agent for the 24-hour deadline.",
    presenterNotes:
      "Compare to old paper process: 45min → 4min. Show auto-route to county board contact.",
    route: "/incident-reporting",
    icon: "AlertTriangle",
    gradient: "from-rose-500 to-red-600",
    policyRefs: [
      { code: "OAC 5123-17-02", title: "Incidents adversely affecting health & welfare (MUI/UI)", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-17-02" },
      { code: "OAC 5123-17-02(F)", title: "4-hour initial notification & 24-hour MUI report deadlines", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-17-02" },
      { code: "DODD Policy", title: "MUI/UI Reporting & Investigation Protocol" },
    ],
  },
  {
    id: "client-care",
    time: "11:00 AM",
    title: "Client Care Plans",
    subtitle: "Update an I-S-P goal with e-signature",
    narration:
      "It's care plan review time. Sarah updates an I-S-P goal for a client, captures the team's electronic signature on the canvas, and the change is logged to the audit trail automatically.",
    presenterNotes:
      "Show SignatureCapture component. Mention HIPAA-compliant audit log uses WITH CHECK false RLS.",
    route: "/ehr",
    icon: "ClipboardCheck",
    gradient: "from-purple-500 to-violet-600",
    policyRefs: [
      { code: "OAC 5123-4-02", title: "Individual Service Plan (ISP) development & review", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-4-02" },
      { code: "OAC 5160-44-02", title: "Person-centered planning under HCBS waivers", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5160-44-02" },
      { code: "45 CFR 164 (HIPAA)", title: "PHI safeguards & electronic signature audit trails" },
    ],
  },
  {
    id: "billing-evv",
    time: "1:00 PM",
    title: "Billing & EVV Submission",
    subtitle: "Generate the 837P claim batch",
    narration:
      "After lunch, Sarah runs billing. FocusOS pulls verified E-V-V visits, applies the correct H-C-P-C-S codes, and the denial-prevention agent flags two claims missing prior authorization before submission.",
    presenterNotes:
      "Denial prevention = ~12% revenue recovery for typical agency. Show 837P export.",
    route: "/billing",
    icon: "Receipt",
    gradient: "from-green-500 to-emerald-600",
    policyRefs: [
      { code: "OAC 5160-44-31", title: "HCBS waiver billing — claim submission requirements", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5160-44-31" },
      { code: "21st Century Cures Act §12006", title: "Federal EVV mandate for personal care & home health" },
      { code: "OAC 5160-1-17.8", title: "Electronic Visit Verification (EVV) compliance", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5160-1-17.8" },
    ],
  },
  {
    id: "hiring-pipeline",
    time: "2:30 PM",
    title: "Hiring Pipeline",
    subtitle: "Review applicants and trigger background checks",
    narration:
      "Sarah reviews three new D-S-P applicants surfaced by the applicant sourcing agent. She triggers Checkr background checks and the standard new-hire compliance packet auto-attaches to each candidate.",
    presenterNotes:
      "Tie back to recently-built Applicant Sourcing. Show the auto-attached 8-item packet.",
    route: "/staffing-tools/applicant-sourcing",
    icon: "UserPlus",
    gradient: "from-cyan-500 to-blue-600",
    policyRefs: [
      { code: "ORC 5123.081", title: "Ohio DODD criminal records check requirements", url: "https://codes.ohio.gov/ohio-revised-code/section-5123.081" },
      { code: "OAC 5123-2-02", title: "Provider applicant qualifications & disqualifying offenses", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-02" },
      { code: "OAC 5123:2-2-02", title: "BCI/FBI checks for direct-care staff", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123:2-2-02" },
    ],
  },
  {
    id: "financials",
    time: "3:30 PM",
    title: "Financial Snapshot",
    subtitle: "P&L, cash flow, tax projection at a glance",
    narration:
      "Sarah checks the financial snapshot. Month-to-date revenue, cash position, and projected quarterly tax all visible without opening Quick-Books.",
    presenterNotes:
      "QuickBooks/Gusto sync via OAuth. No manual reconciliation needed.",
    route: "/expenses",
    icon: "TrendingUp",
    gradient: "from-yellow-500 to-amber-600",
    policyRefs: [
      { code: "OAC 5123-2-08", title: "Provider financial accountability & record retention", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-08" },
      { code: "IRS Pub 583", title: "Recordkeeping for small-business tax compliance" },
      { code: "DODD Policy", title: "Medicaid Cost Reporting & Financial Audit Standards" },
    ],
  },
  {
    id: "compliance-audit",
    time: "4:30 PM",
    title: "Mock Audit Drill",
    subtitle: "Run a self-service compliance scan",
    narration:
      "Before the day ends, Sarah runs a mock audit across all 20 O-A-C categories. The audit specialist agent reports 96 percent readiness with three minor documentation gaps to close this week.",
    presenterNotes:
      "Mock Audit System covers 20+ OAC categories. 96% readiness = audit-ready.",
    route: "/mock-audit",
    icon: "ShieldCheck",
    gradient: "from-indigo-500 to-purple-600",
    policyRefs: [
      { code: "OAC 5123-2-06", title: "Provider compliance reviews & corrective action plans", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-06" },
      { code: "OAC 5123-2-04", title: "Certification standards for HCBS waiver providers", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-04" },
      { code: "DODD Policy", title: "Provider Compliance Review Protocol & Scoring Rubric" },
    ],
  },
  {
    id: "end-of-day",
    time: "5:30 PM",
    title: "End of Day Wrap-Up",
    subtitle: "Sign out with everything documented",
    narration:
      "Day complete. Every shift verified, every incident documented, every claim submitted, every certification tracked. Sarah closes her laptop knowing tomorrow's audit-ready agency runs on FocusOS.",
    presenterNotes:
      "Close with ROI: avg owner saves 12-15 hours/week. Invite Q&A.",
    route: "/dashboard",
    icon: "Moon",
    gradient: "from-slate-600 to-slate-800",
    policyRefs: [
      { code: "OAC 5123-2-08", title: "Documentation retention — minimum 6 years", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-08" },
      { code: "45 CFR 164.316", title: "HIPAA documentation & audit log retention" },
      { code: "DODD Policy", title: "Daily Operations Closeout & Audit Trail Standards" },
    ],
  },
];

export const dayInTheLifeSteps: DemoStep[] = _rawSteps.map((s, i) => ({
  ...s,
  image: STEP_IMAGES[i],
  accent: ACCENTS[i],
}));
