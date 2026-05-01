/**
 * DODD-relevant hiring roles for Ohio HCBS agencies.
 * Each role has synonyms (for Firecrawl multi-keyword search) and required certs.
 */

export type RoleCategory = "Direct Care" | "Clinical" | "Admin" | "Specialized";

export interface DoddRole {
  key: string;
  label: string;
  category: RoleCategory;
  synonyms: string[];
  requiredCerts: string[];
  description: string;
}

export const DODD_HIRING_ROLES: DoddRole[] = [
  // Direct Care
  {
    key: "dsp",
    label: "Direct Support Professional (DSP)",
    category: "Direct Care",
    synonyms: ["Direct Support Professional", "DSP", "DD caregiver", "developmental disabilities aide", "waiver caregiver"],
    requiredCerts: ["BCI/FBI", "Abuser Registry", "OIG/SAM", "I-9", "W-4", "TB Test", "CPR/First Aid", "Abuse/Neglect Training", "DODD 8-Hour Initial"],
    description: "Provides hands-on support for individuals with IDD in home and community settings.",
  },
  {
    key: "stna",
    label: "State Tested Nursing Assistant (STNA)",
    category: "Direct Care",
    synonyms: ["STNA", "State Tested Nurse Aide", "certified nurse aide Ohio", "nursing assistant"],
    requiredCerts: ["STNA License", "BCI/FBI", "Abuser Registry", "OIG/SAM", "TB Test", "CPR/First Aid"],
    description: "Ohio-certified nurse aide for medical and personal care.",
  },
  {
    key: "hha",
    label: "Home Health Aide (HHA)",
    category: "Direct Care",
    synonyms: ["Home Health Aide", "HHA", "in-home caregiver", "personal care aide", "PCA"],
    requiredCerts: ["BCI/FBI", "Abuser Registry", "OIG/SAM", "TB Test", "CPR/First Aid", "HHA Certification"],
    description: "Provides personal care and basic health services in the home.",
  },
  {
    key: "awake_overnight",
    label: "Awake Overnight Staff",
    category: "Direct Care",
    synonyms: ["awake overnight", "overnight DSP", "third shift caregiver", "night staff DD"],
    requiredCerts: ["BCI/FBI", "Abuser Registry", "OIG/SAM", "CPR/First Aid", "Medication Administration"],
    description: "Awake supervision during overnight hours in residential settings.",
  },
  {
    key: "transportation_driver",
    label: "Transportation Driver",
    category: "Direct Care",
    synonyms: ["non-emergency medical transport driver", "DD transportation driver", "NEMT driver"],
    requiredCerts: ["Valid Driver's License", "BCI/FBI", "MVR Check", "CPR/First Aid", "Defensive Driving"],
    description: "Transports individuals to day programs, medical appointments, and community activities.",
  },

  // Clinical
  {
    key: "rn",
    label: "Registered Nurse (RN)",
    category: "Clinical",
    synonyms: ["Registered Nurse", "RN home care", "RN DD waiver", "delegating nurse"],
    requiredCerts: ["RN License Ohio", "BCI/FBI", "OIG/SAM", "CPR/BLS", "TB Test", "Nurse Delegation Training"],
    description: "Licensed nurse for assessments, delegation, and clinical oversight.",
  },
  {
    key: "lpn",
    label: "Licensed Practical Nurse (LPN)",
    category: "Clinical",
    synonyms: ["Licensed Practical Nurse", "LPN home health", "LPN waiver", "vocational nurse"],
    requiredCerts: ["LPN License Ohio", "BCI/FBI", "OIG/SAM", "CPR/BLS", "TB Test"],
    description: "Provides nursing care under RN/MD supervision.",
  },
  {
    key: "bcba",
    label: "Board Certified Behavior Analyst (BCBA)",
    category: "Clinical",
    synonyms: ["BCBA", "Board Certified Behavior Analyst", "behavior analyst Ohio", "ABA clinician"],
    requiredCerts: ["BCBA Certification", "BCI/FBI", "OIG/SAM", "Liability Insurance"],
    description: "Designs and supervises behavior support plans.",
  },
  {
    key: "behavior_tech",
    label: "Registered Behavior Technician (RBT)",
    category: "Clinical",
    synonyms: ["Registered Behavior Technician", "RBT", "behavior technician DD", "ABA tech"],
    requiredCerts: ["RBT Certification", "BCI/FBI", "OIG/SAM", "CPR/First Aid", "40-hr RBT Training"],
    description: "Implements behavior plans under BCBA supervision.",
  },
  {
    key: "qidp",
    label: "Qualified Intellectual Disabilities Professional (QIDP)",
    category: "Clinical",
    synonyms: ["QIDP", "Qualified Intellectual Disabilities Professional", "QMRP", "ICF/IID coordinator"],
    requiredCerts: ["Bachelor's + 1yr DD experience", "BCI/FBI", "OIG/SAM", "QIDP Training"],
    description: "Coordinates ISP development and team meetings for ICF/IID.",
  },

  // Admin
  {
    key: "ssa",
    label: "Service & Support Administrator (SSA)",
    category: "Admin",
    synonyms: ["Service and Support Administrator", "SSA Ohio DD", "case manager DD waiver"],
    requiredCerts: ["SSA Certification", "BCI/FBI", "OIG/SAM", "DODD Initial Training"],
    description: "County-board case management and ISP oversight.",
  },
  {
    key: "program_coordinator",
    label: "Program Coordinator",
    category: "Admin",
    synonyms: ["program coordinator HCBS", "DD program manager", "residential coordinator"],
    requiredCerts: ["BCI/FBI", "OIG/SAM", "DODD Initial Training", "Supervision Training"],
    description: "Oversees daily program operations and staff supervision.",
  },
  {
    key: "compliance_qa",
    label: "Compliance / QA Lead",
    category: "Admin",
    synonyms: ["compliance manager HCBS", "QA specialist DD", "quality assurance lead waiver"],
    requiredCerts: ["BCI/FBI", "OIG/SAM", "OAC 5123 Training", "MUI Investigator Training"],
    description: "Audits documentation and manages MUI/UI investigations.",
  },
  {
    key: "scheduler",
    label: "Scheduler",
    category: "Admin",
    synonyms: ["staffing scheduler home care", "shift coordinator DD", "scheduling coordinator HCBS"],
    requiredCerts: ["BCI/FBI", "OIG/SAM"],
    description: "Builds and maintains staff schedules across clients.",
  },
  {
    key: "billing_specialist",
    label: "Billing Specialist",
    category: "Admin",
    synonyms: ["medical billing specialist Medicaid", "HCBS waiver biller", "837P claims specialist"],
    requiredCerts: ["BCI/FBI", "OIG/SAM", "Medicaid Billing Training"],
    description: "Manages 837P claims, EVV reconciliation, and denial work.",
  },
  {
    key: "trainer",
    label: "Staff Trainer",
    category: "Admin",
    synonyms: ["DSP trainer", "staff development coordinator DD", "DODD certified trainer"],
    requiredCerts: ["DODD Train-the-Trainer", "BCI/FBI", "OIG/SAM", "CPR Instructor (preferred)"],
    description: "Delivers initial and ongoing DSP training.",
  },
  {
    key: "site_supervisor",
    label: "Site / House Supervisor",
    category: "Admin",
    synonyms: ["house manager DD", "residential supervisor HCBS", "site lead group home"],
    requiredCerts: ["BCI/FBI", "OIG/SAM", "Medication Administration", "Supervision Training"],
    description: "On-site lead for residential settings.",
  },
  {
    key: "intake_coordinator",
    label: "Intake Coordinator",
    category: "Admin",
    synonyms: ["intake coordinator HCBS", "client onboarding specialist DD", "referral coordinator waiver"],
    requiredCerts: ["BCI/FBI", "OIG/SAM"],
    description: "Manages new client referrals and onboarding paperwork.",
  },
  {
    key: "hr_coordinator",
    label: "HR Coordinator",
    category: "Admin",
    synonyms: ["HR coordinator home care", "human resources HCBS", "people operations DD agency"],
    requiredCerts: ["BCI/FBI", "OIG/SAM"],
    description: "Manages hiring, onboarding paperwork, and employee records.",
  },

  // Specialized
  {
    key: "voc_hab_coach",
    label: "Vocational Habilitation Coach",
    category: "Specialized",
    synonyms: ["vocational habilitation coach", "voc hab specialist", "DD employment specialist"],
    requiredCerts: ["BCI/FBI", "OIG/SAM", "Vocational Habilitation Training", "CPR/First Aid"],
    description: "Supports individuals in developing work skills.",
  },
  {
    key: "job_coach",
    label: "Job Coach / Employment Specialist",
    category: "Specialized",
    synonyms: ["job coach DD", "supported employment specialist", "community employment coach"],
    requiredCerts: ["BCI/FBI", "OIG/SAM", "Supported Employment Training", "CPR/First Aid"],
    description: "On-site coaching for community-based employment.",
  },
  {
    key: "community_inclusion",
    label: "Community Inclusion Specialist",
    category: "Specialized",
    synonyms: ["community inclusion specialist DD", "community engagement coach IDD"],
    requiredCerts: ["BCI/FBI", "OIG/SAM", "CPR/First Aid"],
    description: "Facilitates community participation and integration.",
  },
  {
    key: "respite_provider",
    label: "Respite Care Provider",
    category: "Specialized",
    synonyms: ["respite caregiver DD", "respite provider waiver Ohio", "short-term caregiver IDD"],
    requiredCerts: ["BCI/FBI", "Abuser Registry", "OIG/SAM", "CPR/First Aid", "Abuse/Neglect Training"],
    description: "Provides short-term relief for primary caregivers.",
  },
  {
    key: "med_admin_certified",
    label: "Medication Administration Certified DSP",
    category: "Specialized",
    synonyms: ["medication administration DSP Ohio", "Cat 1 med admin certified", "DD med pass"],
    requiredCerts: ["DODD Med Admin Cert", "BCI/FBI", "Abuser Registry", "OIG/SAM", "CPR/First Aid"],
    description: "DSP certified to administer prescribed medications.",
  },
  {
    key: "social_worker",
    label: "Social Worker (LSW/LISW)",
    category: "Specialized",
    synonyms: ["LSW Ohio DD", "LISW HCBS", "social worker waiver", "MSW DD agency"],
    requiredCerts: ["LSW or LISW License", "BCI/FBI", "OIG/SAM", "CEU compliance"],
    description: "Provides counseling and care coordination.",
  },
];

export const ROLE_CATEGORIES: RoleCategory[] = ["Direct Care", "Clinical", "Admin", "Specialized"];

export function getRoleByKey(key: string): DoddRole | undefined {
  return DODD_HIRING_ROLES.find((r) => r.key === key);
}

export const LIFECYCLE_STAGES = [
  { key: "sourced", label: "Sourced", color: "bg-slate-100 text-slate-700" },
  { key: "screened", label: "Screened", color: "bg-blue-100 text-blue-700" },
  { key: "interview_scheduled", label: "Interview Scheduled", color: "bg-cyan-100 text-cyan-700" },
  { key: "interviewed", label: "Interviewed", color: "bg-indigo-100 text-indigo-700" },
  { key: "background_check", label: "Background Check", color: "bg-amber-100 text-amber-700" },
  { key: "offer", label: "Offer Extended", color: "bg-violet-100 text-violet-700" },
  { key: "onboarding", label: "Onboarding", color: "bg-purple-100 text-purple-700" },
  { key: "training", label: "Training", color: "bg-fuchsia-100 text-fuchsia-700" },
  { key: "active", label: "Active", color: "bg-green-100 text-green-700" },
  { key: "terminated", label: "Terminated", color: "bg-rose-100 text-rose-700" },
] as const;

export type LifecycleStageKey = typeof LIFECYCLE_STAGES[number]["key"];

/** Standard new-hire compliance packet auto-attached to every lead. */
export const STANDARD_COMPLIANCE_PACKET = [
  "BCI/FBI Background Check",
  "Ohio Abuser Registry Check",
  "OIG/SAM Exclusion Check",
  "I-9 Employment Eligibility",
  "W-4 Tax Withholding",
  "TB Test",
  "CPR/First Aid Certification",
  "Abuse/Neglect Recognition Training",
];
