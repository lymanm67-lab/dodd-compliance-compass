// DODD Pause Prep — 6-month roadmap structure
// Used by the Pause Prep Hub and landing page

export type PausePrepPhase = {
  key: "foundation" | "mastery" | "ready";
  label: string;
  months: string;
  description: string;
  tasks: {
    key: string;
    title: string;
    description: string;
    link?: string;
  }[];
};

export const PAUSE_PREP_PHASES: PausePrepPhase[] = [
  {
    key: "foundation",
    label: "Foundation",
    months: "Months 1–2",
    description: "Form your business, get your federal IDs, and clear background checks.",
    tasks: [
      { key: "llc", title: "Form LLC / Business Entity", description: "Register with Ohio Secretary of State." },
      { key: "ein", title: "Get EIN from IRS", description: "Federal tax ID — needed for banking and Medicaid enrollment." },
      { key: "bank", title: "Open business bank account", description: "Separate business and personal finances from day 1." },
      { key: "npi", title: "Apply for NPI", description: "National Provider Identifier — required for Medicaid billing.", link: "https://nppes.cms.hhs.gov" },
      { key: "bci", title: "BCI/FBI background checks", description: "Required for owner and all DSPs." },
      { key: "hipaa", title: "HIPAA training", description: "Complete HIPAA acknowledgment in FocusOS.", link: "/hipaa-acknowledgment" },
    ],
  },
  {
    key: "mastery",
    label: "Compliance Mastery",
    months: "Months 3–4",
    description: "Master OAC 5123 rules, MUI/UI requirements, and DSP core competencies.",
    tasks: [
      { key: "oac", title: "OAC 5123 study modules", description: "Review the rules that govern your service line.", link: "/compliance" },
      { key: "mui", title: "MUI / UI training", description: "Learn major and unusual incident reporting.", link: "/mui-reporting" },
      { key: "pcp", title: "Person-centered planning", description: "Learn the PCP framework DODD requires.", link: "/lifecourse" },
      { key: "dsp", title: "DSP core competencies", description: "Review the 8 core skill areas.", link: "/training-matrix" },
      { key: "mock", title: "Mock OAC quiz", description: "Test your knowledge with FocusOS Mock Audit.", link: "/mock-audit" },
      { key: "playbook", title: "Paperwork Playbook", description: "Draft your policies & procedures pack.", link: "/paperwork-playbook" },
    ],
  },
  {
    key: "ready",
    label: "Application Ready",
    months: "Months 5–6",
    description: "Walk through the DODD application, run a mock site visit, and connect with county boards.",
    tasks: [
      { key: "app-walkthrough", title: "Mock DODD application walkthrough", description: "Review every section before the pause lifts." },
      { key: "policies", title: "Policies & procedures binder", description: "Finalize your full P&P pack." },
      { key: "care-plans", title: "Sample care plans", description: "Build 3 sample ISPs to show readiness." },
      { key: "site-visit", title: "Mock site visit", description: "Run the FocusOS site-visit prep checklist.", link: "/site-prep" },
      { key: "county", title: "County board outreach", description: "Introduce yourself to your county board(s).", link: "/county-board-portal" },
      { key: "submit", title: "Application submission day", description: "Submit the day DODD reopens." },
    ],
  },
];

export const SERVICE_LINES = [
  { value: "hpc", label: "Homemaker / Personal Care (HPC)" },
  { value: "nmt", label: "Non-Medical Transportation (NMT)" },
  { value: "ads", label: "Adult Day Services (ADS)" },
  { value: "vocational", label: "Vocational Habilitation" },
  { value: "home_health", label: "Home Health" },
  { value: "shared_living", label: "Shared Living" },
  { value: "other", label: "Other / Not sure yet" },
];
