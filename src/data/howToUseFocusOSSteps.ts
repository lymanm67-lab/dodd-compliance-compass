import img1 from "@/assets/focusos-tour/sarah-01-login.jpg";
import img2 from "@/assets/focusos-tour/sarah-02-dashboard.jpg";
import img3 from "@/assets/focusos-tour/sarah-03-scheduling.jpg";
import img4 from "@/assets/focusos-tour/sarah-04-compliance.jpg";
import img5 from "@/assets/focusos-tour/sarah-05-clients.jpg";
import img6 from "@/assets/focusos-tour/sarah-06-documentation.jpg";
import img7 from "@/assets/focusos-tour/sarah-07-billing.jpg";
import img8 from "@/assets/focusos-tour/sarah-08-staff.jpg";
import img9 from "@/assets/focusos-tour/sarah-09-analytics.jpg";
import img10 from "@/assets/focusos-tour/sarah-10-mastery.jpg";
import type { DemoStep } from "@/components/demos/DemoPlayer";

const STEP_IMAGES = [img1, img2, img3, img4, img5, img6, img7, img8, img9, img10];
const ACCENTS = ["#0ea5e9", "#8b5cf6", "#10b981", "#22c55e", "#a855f7", "#f59e0b", "#16a34a", "#06b6d4", "#6366f1", "#f97316"];

const _rawSteps: DemoStep[] = [
  {
    id: "login-setup",
    time: "Step 1",
    title: "Sign In & Personalize",
    subtitle: "Your command center, ready in 30 seconds",
    narration: "Welcome to FocusOS. Sarah signs in once and lands in her personalized command center. Notifications, theme, and preferred dashboard are remembered across every device — desktop, tablet, and mobile.",
    presenterNotes: "Highlight: single sign-on, persistent theme, mobile parity.",
    route: "/dashboard",
    icon: "Sunrise",
    gradient: "from-sky-400 to-blue-500",
    policyRefs: [
      { code: "45 CFR 164.312", title: "HIPAA Security Rule — unique user authentication", url: "https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-164/subpart-C/section-164.312" },
      { code: "OAC 5160-1-17.4", title: "Medicaid information security & access control" },
    ],
  },
  {
    id: "command-dashboard",
    time: "Step 2",
    title: "The Command Center Dashboard",
    subtitle: "All KPIs in one tabbed view",
    narration: "The dashboard is the daily home base. Compliance score, revenue snapshot, open shifts, and pending incidents — all visible above the fold. Tabs let Sarah pivot between Operations, Financials, and HR without leaving the page.",
    presenterNotes: "Show tabbed dashboard ecosystem with framer-motion springs.",
    route: "/dashboard",
    icon: "LayoutDashboard",
    gradient: "from-violet-500 to-purple-600",
    policyRefs: [
      { code: "OAC 5123-2-06", title: "Provider compliance review monitoring KPIs", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-06" },
      { code: "DODD Policy", title: "Quality Assurance & Performance Improvement Standards" },
    ],
  },
  {
    id: "scheduling-grid",
    time: "Step 3",
    title: "Daily Scheduling",
    subtitle: "7-day grid with A-I caregiver matching",
    narration: "Open scheduling and the seven-day grid loads instantly. Drag a shift to reassign, or let the A-I caregiver matcher rank staff by client familiarity, certifications, and overtime risk.",
    presenterNotes: "Demo drag-and-drop + match score modal.",
    route: "/scheduling",
    icon: "Calendar",
    gradient: "from-emerald-500 to-green-600",
    policyRefs: [
      { code: "OAC 5123-2-09", title: "Provider staffing & shift coverage requirements", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-09" },
      { code: "OAC 5123:2-3-01", title: "DSP qualification matching to client needs", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123:2-3-01" },
    ],
  },
  {
    id: "compliance-monitoring",
    time: "Step 4",
    title: "Compliance Monitoring",
    subtitle: "Audit specialist watches 24/7",
    narration: "The audit specialist agent scans your golden library every night. Sarah opens compliance and sees a live readiness score across all twenty O-A-C categories — green, yellow, or red, with click-through to the exact gap.",
    presenterNotes: "Tie to Mock Audit System and Audit Specialist.",
    route: "/mock-audit",
    icon: "ShieldCheck",
    gradient: "from-green-500 to-emerald-600",
    policyRefs: [
      { code: "OAC 5123-2-06", title: "Provider compliance reviews — full scope", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-06" },
      { code: "OAC 5123-2-04", title: "Provider certification standards (20+ categories)", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-04" },
      { code: "DODD Policy", title: "Compliance Review Protocol & Scoring Rubric" },
    ],
  },
  {
    id: "client-management",
    time: "Step 5",
    title: "Client & I-S-P Management",
    subtitle: "Care plans, goals, and notes in one place",
    narration: "Each client has a single profile: I-S-P goals, care plan history, MUI log, and contact tree. Sarah can update an outcome, capture a team signature, and the audit trail logs every change automatically.",
    presenterNotes: "Show SignatureCapture + audit log RLS.",
    route: "/care-plans",
    icon: "HeartHandshake",
    gradient: "from-purple-500 to-pink-500",
    policyRefs: [
      { code: "OAC 5123-4-02", title: "Individual Service Plan (ISP) requirements", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-4-02" },
      { code: "OAC 5160-44-02", title: "Person-centered planning under HCBS waivers", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5160-44-02" },
      { code: "45 CFR 164 (HIPAA)", title: "PHI safeguards for client records" },
    ],
  },
  {
    id: "documentation",
    time: "Step 6",
    title: "Documentation & E-Signature",
    subtitle: "Every form digital, every signature captured",
    narration: "Forget paper. Every document — care plans, incident reports, training records — is e-signature ready. The captured canvas is HIPAA-compliant and stored to the audit log with immutable timestamps.",
    presenterNotes: "Demo SignatureCapture canvas component.",
    route: "/care-plans",
    icon: "FileSignature",
    gradient: "from-amber-500 to-orange-500",
    policyRefs: [
      { code: "ESIGN Act 15 USC §7001", title: "Federal electronic signature legal validity" },
      { code: "ORC 1306", title: "Ohio Uniform Electronic Transactions Act", url: "https://codes.ohio.gov/ohio-revised-code/chapter-1306" },
      { code: "45 CFR 164.316", title: "HIPAA documentation retention (6-year minimum)" },
    ],
  },
  {
    id: "billing-revenue",
    time: "Step 7",
    title: "Billing & Revenue",
    subtitle: "EVV → 837P claims in two clicks",
    narration: "Billing is the moneymaker. Sarah pulls verified E-V-V visits, applies the right H-C-P-C-S codes, and the denial-prevention agent flags missing prior auths before submission. Average agency recovers about twelve percent of revenue.",
    presenterNotes: "Show 837P export + denial prevention alerts.",
    route: "/billing",
    icon: "Receipt",
    gradient: "from-emerald-600 to-green-700",
    policyRefs: [
      { code: "OAC 5160-44-31", title: "HCBS waiver billing & claim submission", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5160-44-31" },
      { code: "21st Century Cures Act §12006", title: "Federal EVV mandate" },
      { code: "OAC 5160-1-17.8", title: "Electronic Visit Verification compliance", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5160-1-17.8" },
    ],
  },
  {
    id: "staff-hr",
    time: "Step 8",
    title: "Staff & H-R Management",
    subtitle: "Org chart, P-T-O, performance reviews",
    narration: "The H-R hub keeps the workforce running. Org charts, P-T-O requests, performance reviews, and DSP analytics — wage and turnover tracking included for C-Y twenty-twenty-four reporting.",
    presenterNotes: "Tie to enterprise HR suite + DSP analytics.",
    route: "/hr-hub",
    icon: "Users",
    gradient: "from-rose-500 to-pink-600",
    policyRefs: [
      { code: "OAC 5123-9-19", title: "DSP wage & turnover reporting (CY2024)", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-9-19" },
      { code: "FLSA 29 CFR 785", title: "Federal hours-worked & PTO recordkeeping" },
      { code: "ORC 4111", title: "Ohio minimum wage & payroll compliance", url: "https://codes.ohio.gov/ohio-revised-code/chapter-4111" },
    ],
  },
  {
    id: "analytics-reports",
    time: "Step 9",
    title: "Analytics & Reports",
    subtitle: "Decisions backed by real data",
    narration: "Sarah opens analytics. Revenue per client, staff utilization, incident trends, and projected quarterly tax — all built on live data, no manual reconciliation. Export to P-D-F or share a live link with her county board.",
    presenterNotes: "Mention Live Page Sharing via Supabase Realtime.",
    route: "/financial-reports",
    icon: "BarChart3",
    gradient: "from-indigo-500 to-violet-600",
    policyRefs: [
      { code: "OAC 5123-2-08", title: "Provider financial recordkeeping & reporting", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-08" },
      { code: "DODD Policy", title: "Medicaid Cost Reporting Standards" },
    ],
  },
  {
    id: "mastery",
    time: "Step 10",
    title: "Daily Mastery",
    subtitle: "Twelve to fifteen hours back per week",
    narration: "That is FocusOS — sign in, run your day, sign out. Owners report twelve to fifteen hours back every week and audit-readiness scores above ninety-five percent. Tomorrow, you start here.",
    presenterNotes: "Close with ROI + invite to start free trial.",
    route: "/dashboard",
    icon: "Award",
    gradient: "from-orange-500 to-red-500",
    policyRefs: [
      { code: "OAC 5123-2-06", title: "Sustained provider compliance review readiness", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-06" },
      { code: "DODD Policy", title: "Continuous Quality Improvement Framework" },
    ],
  },
];

export const howToUseFocusOSSteps: DemoStep[] = _rawSteps.map((s, i) => ({
  ...s,
  image: STEP_IMAGES[i],
  accent: ACCENTS[i],
}));
