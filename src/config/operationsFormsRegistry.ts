// Forms Hub — single source of truth for all 36 electronic forms
// Each form has: key, title, category, citation, fields schema, requires_signature

export type FieldType =
  | "text"
  | "textarea"
  | "date"
  | "datetime-local"
  | "time"
  | "number"
  | "select"
  | "checkbox";

export interface FormField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[]; // for select
  placeholder?: string;
  helpText?: string;
}

export interface OperationsFormDef {
  key: string; // stable id
  title: string;
  category: string;
  citation: string;
  citationDetail?: string;
  badge?: string;
  fields: FormField[];
  requiresSignature?: boolean;
  defaultPeriod?: "daily" | "weekly" | "monthly" | "quarterly" | "annual";
}

const COMMON_INDIVIDUAL: FormField = {
  name: "individual_served",
  label: "Individual Served",
  type: "text",
  required: true,
  placeholder: "Full name of person served",
};

const COMMON_DATE: FormField = {
  name: "service_date",
  label: "Service Date",
  type: "date",
  required: true,
};

export const OPERATIONS_FORMS: OperationsFormDef[] = [
  // ================= DAILY SERVICE DOCUMENTATION =================
  {
    key: "hpc-daily-log",
    title: "HPC Daily Service Log",
    category: "Daily Service Documentation",
    citation: "OAC 5123-9-30",
    citationDetail: "Homemaker/Personal Care service documentation per Ohio DODD HPC rule.",
    badge: "Required",
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      COMMON_DATE,
      { name: "start_time", label: "Start Time", type: "time", required: true },
      { name: "end_time", label: "End Time", type: "time", required: true },
      { name: "location", label: "Service Location", type: "text", required: true },
      { name: "tasks_completed", label: "Tasks Completed (per ISP)", type: "textarea", required: true, placeholder: "Bathing, meal prep, medication reminder, community outing..." },
      { name: "notes", label: "Notes / Observations", type: "textarea" },
    ],
  },
  {
    key: "transportation-trip-log",
    title: "Transportation / Trip Log",
    category: "Daily Service Documentation",
    citation: "OAC 5123-9-18",
    citationDetail: "Non-medical transportation documentation per DODD waiver service rule.",
    badge: "Required",
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      COMMON_DATE,
      { name: "trip_purpose", label: "Trip Purpose", type: "text", required: true },
      { name: "origin", label: "Origin Address", type: "text", required: true },
      { name: "destination", label: "Destination Address", type: "text", required: true },
      { name: "miles", label: "Miles Driven", type: "number", required: true },
      { name: "vehicle", label: "Vehicle / Plate #", type: "text" },
    ],
  },
  {
    key: "evv-visit-verification",
    title: "EVV Visit Verification",
    category: "Daily Service Documentation",
    citation: "21st Century Cures Act §12006 / OAC 5160-1-40",
    citationDetail: "Federal EVV mandate enforced by Ohio Medicaid for personal care & home health.",
    badge: "Required",
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "check_in", label: "Check-In (timestamp)", type: "datetime-local", required: true },
      { name: "check_out", label: "Check-Out (timestamp)", type: "datetime-local", required: true },
      { name: "service_code", label: "HCPCS Service Code", type: "text", required: true, placeholder: "T1019 / G0156..." },
      { name: "location_verified", label: "Location verified at point of service", type: "checkbox" },
    ],
  },
  {
    key: "shift-change-log",
    title: "Shift Change / Communication Log",
    category: "Daily Service Documentation",
    citation: "OAC 5123-2-09",
    citationDetail: "Staff communication and continuity-of-care requirements.",
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "shift_end_time", label: "Shift End Time", type: "datetime-local", required: true },
      { name: "outgoing_staff", label: "Outgoing Staff Name", type: "text", required: true },
      { name: "incoming_staff", label: "Incoming Staff Name", type: "text", required: true },
      { name: "handoff_notes", label: "Handoff Notes", type: "textarea", required: true },
    ],
  },
  {
    key: "behavior-tracking-abc",
    title: "Behavior Tracking Log (ABC)",
    category: "Daily Service Documentation",
    citation: "OAC 5123-2-06",
    citationDetail: "Behavioral support documentation. Antecedent / Behavior / Consequence format.",
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "incident_time", label: "Time of Behavior", type: "datetime-local", required: true },
      { name: "antecedent", label: "Antecedent (what happened before)", type: "textarea", required: true },
      { name: "behavior", label: "Behavior Observed", type: "textarea", required: true },
      { name: "consequence", label: "Consequence / Response", type: "textarea", required: true },
      { name: "duration_minutes", label: "Duration (minutes)", type: "number" },
    ],
  },
  {
    key: "meal-hydration-log",
    title: "Meal & Hydration Log",
    category: "Daily Service Documentation",
    citation: "OAC 5123-9-30(C)(4)",
    citationDetail: "Meal preparation and hydration tracking under HPC rule.",
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      COMMON_DATE,
      { name: "breakfast", label: "Breakfast (description / % eaten)", type: "text" },
      { name: "lunch", label: "Lunch (description / % eaten)", type: "text" },
      { name: "dinner", label: "Dinner (description / % eaten)", type: "text" },
      { name: "fluids_oz", label: "Total Fluids (oz)", type: "number" },
      { name: "concerns", label: "Concerns", type: "textarea" },
    ],
  },

  // ================= INCIDENT & SAFETY =================
  {
    key: "mui-ui-incident-report",
    title: "MUI / UI Incident Report",
    category: "Incident & Safety",
    citation: "OAC 5123-17-02",
    citationDetail: "DODD MUI/UI rule. Report to County Board within 24 hours for MUIs; 3 business days for UIs.",
    badge: "24hr Deadline",
    requiresSignature: true,
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "incident_datetime", label: "Date/Time of Incident", type: "datetime-local", required: true },
      { name: "category", label: "Category", type: "select", required: true, options: ["MUI - Death", "MUI - Abuse", "MUI - Neglect", "MUI - Exploitation", "MUI - Misappropriation", "MUI - Prohibited Sexual Relations", "MUI - Significant Injury", "MUI - Medical Emergency", "MUI - Law Enforcement", "MUI - Missing Person", "UI - Unusual Incident"] },
      { name: "location", label: "Location of Incident", type: "text", required: true },
      { name: "description", label: "Description (factual, no opinion)", type: "textarea", required: true },
      { name: "immediate_action", label: "Immediate Action Taken", type: "textarea", required: true },
      { name: "notified_county_board", label: "County Board notified", type: "checkbox" },
      { name: "notified_guardian", label: "Guardian/Family notified", type: "checkbox" },
    ],
  },
  {
    key: "incident-witness-statement",
    title: "Incident Witness Statement",
    category: "Incident & Safety",
    citation: "OAC 5123-17-02(F)",
    citationDetail: "Witness statements required for MUI investigations.",
    requiresSignature: true,
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "witness_name", label: "Witness Full Name", type: "text", required: true },
      { name: "witness_role", label: "Witness Role", type: "text", required: true },
      { name: "incident_datetime", label: "Date/Time Witnessed", type: "datetime-local", required: true },
      { name: "statement", label: "Witness Statement (in own words)", type: "textarea", required: true },
    ],
  },
  {
    key: "fire-tornado-drill",
    title: "Fire / Tornado Drill Log",
    category: "Incident & Safety",
    citation: "OAC 5123-9-30(D) / Life Safety Code",
    citationDetail: "Required emergency drills for residential & day program sites.",
    defaultPeriod: "monthly",
    fields: [
      { name: "drill_type", label: "Drill Type", type: "select", required: true, options: ["Fire", "Tornado / Severe Weather", "Active Threat", "Utility Failure"] },
      { name: "drill_datetime", label: "Drill Date/Time", type: "datetime-local", required: true },
      { name: "location", label: "Site / Location", type: "text", required: true },
      { name: "evacuation_minutes", label: "Evacuation Time (minutes)", type: "number" },
      { name: "individuals_present", label: "# Individuals Present", type: "number" },
      { name: "staff_present", label: "# Staff Present", type: "number" },
      { name: "issues", label: "Issues / Improvements Needed", type: "textarea" },
    ],
  },
  {
    key: "vehicle-incident-report",
    title: "Vehicle Incident / Accident Report",
    category: "Incident & Safety",
    citation: "OAC 5123-9-18(E)",
    citationDetail: "Vehicle incident documentation for transportation services.",
    requiresSignature: true,
    defaultPeriod: "daily",
    fields: [
      { name: "incident_datetime", label: "Date/Time of Incident", type: "datetime-local", required: true },
      { name: "vehicle", label: "Vehicle / Plate #", type: "text", required: true },
      { name: "driver_name", label: "Driver Name", type: "text", required: true },
      { name: "passengers", label: "Passengers (names)", type: "textarea" },
      { name: "location", label: "Location", type: "text", required: true },
      { name: "description", label: "Description of Incident", type: "textarea", required: true },
      { name: "injuries", label: "Injuries (Y/N + details)", type: "textarea" },
      { name: "police_report", label: "Police Report Filed", type: "checkbox" },
    ],
  },
  {
    key: "restraint-crisis-log",
    title: "Restraint / Crisis Intervention Log",
    category: "Incident & Safety",
    citation: "OAC 5123-2-06",
    citationDetail: "Restraint and crisis intervention reporting per DODD behavioral support rule.",
    badge: "Restricted",
    requiresSignature: true,
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "incident_datetime", label: "Date/Time", type: "datetime-local", required: true },
      { name: "intervention_type", label: "Intervention Type", type: "select", required: true, options: ["Verbal de-escalation", "Physical redirection", "Manual restraint (approved)", "Mechanical restraint (emergency only)", "PRN medication"] },
      { name: "duration_minutes", label: "Duration (minutes)", type: "number", required: true },
      { name: "trigger", label: "Trigger / Antecedent", type: "textarea", required: true },
      { name: "outcome", label: "Outcome", type: "textarea", required: true },
      { name: "approved_in_isp", label: "Intervention is approved in ISP/Behavior Plan", type: "checkbox" },
    ],
  },
  {
    key: "environmental-safety-check",
    title: "Environmental Hazard / Safety Check",
    category: "Incident & Safety",
    citation: "OAC 5123-9-30(D)(2)",
    citationDetail: "Environmental safety inspection requirements.",
    defaultPeriod: "monthly",
    fields: [
      { name: "site", label: "Site / Address", type: "text", required: true },
      { name: "inspection_date", label: "Inspection Date", type: "date", required: true },
      { name: "smoke_detectors_ok", label: "Smoke detectors tested & working", type: "checkbox" },
      { name: "extinguishers_ok", label: "Fire extinguishers in date", type: "checkbox" },
      { name: "exits_clear", label: "Exits unobstructed", type: "checkbox" },
      { name: "first_aid_stocked", label: "First aid kit stocked", type: "checkbox" },
      { name: "hazards_found", label: "Hazards Found", type: "textarea" },
      { name: "corrective_action", label: "Corrective Action", type: "textarea" },
    ],
  },

  // ================= PERSON-CENTERED PLANNING =================
  {
    key: "isp-implementation-note",
    title: "ISP Implementation Note",
    category: "Person-Centered Planning",
    citation: "OAC 5123-4-02",
    citationDetail: "Person-centered planning and Individual Service Plan implementation.",
    badge: "Required",
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      COMMON_DATE,
      { name: "isp_goal", label: "ISP Goal Worked On", type: "text", required: true },
      { name: "activity", label: "Activity / Strategy Used", type: "textarea", required: true },
      { name: "progress", label: "Progress Toward Goal", type: "select", required: true, options: ["No progress", "Some progress", "On track", "Goal met"] },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  {
    key: "outcome-tracking-update",
    title: "Outcome Tracking (OTS) Update",
    category: "Person-Centered Planning",
    citation: "OAC 5123-4-02(G) / DODD OTS Tool",
    citationDetail: "Outcome Tracking System metrics required for waiver providers.",
    defaultPeriod: "monthly",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "reporting_month", label: "Reporting Month", type: "text", required: true, placeholder: "e.g., April 2026" },
      { name: "outcome_area", label: "Outcome Area", type: "select", required: true, options: ["Health", "Safety", "Community", "Choice", "Relationships", "Rights", "Employment"] },
      { name: "metric", label: "Metric / Measurement", type: "textarea", required: true },
      { name: "result", label: "Result this period", type: "textarea", required: true },
    ],
  },
  {
    key: "quarterly-progress-summary",
    title: "Quarterly Progress Summary",
    category: "Person-Centered Planning",
    citation: "OAC 5123-4-02(H)",
    citationDetail: "Quarterly summary of progress toward ISP outcomes.",
    requiresSignature: true,
    defaultPeriod: "quarterly",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "quarter", label: "Quarter", type: "select", required: true, options: ["Q1", "Q2", "Q3", "Q4"] },
      { name: "year", label: "Year", type: "number", required: true },
      { name: "summary", label: "Progress Summary", type: "textarea", required: true },
      { name: "barriers", label: "Barriers Encountered", type: "textarea" },
      { name: "next_steps", label: "Recommended Next Steps", type: "textarea", required: true },
    ],
  },
  {
    key: "annual-isp-review-prep",
    title: "Annual ISP Review Prep",
    category: "Person-Centered Planning",
    citation: "OAC 5123-4-02(I)",
    citationDetail: "Annual ISP review documentation prep.",
    defaultPeriod: "annual",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "review_date", label: "Scheduled Review Date", type: "date", required: true },
      { name: "outcomes_achieved", label: "Outcomes Achieved This Year", type: "textarea", required: true },
      { name: "outcomes_continued", label: "Outcomes to Continue", type: "textarea" },
      { name: "new_outcomes_proposed", label: "New Outcomes Proposed", type: "textarea" },
      { name: "team_attendees", label: "Team Members Invited", type: "textarea", required: true },
    ],
  },
  {
    key: "person-centered-discovery",
    title: "Person-Centered Discovery Tool",
    category: "Person-Centered Planning",
    citation: "OAC 5123-4-02(C)",
    citationDetail: "Discovery process to inform person-centered planning.",
    defaultPeriod: "annual",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "important_to", label: "What's Important TO the Person", type: "textarea", required: true },
      { name: "important_for", label: "What's Important FOR the Person (health/safety)", type: "textarea", required: true },
      { name: "strengths", label: "Strengths & Gifts", type: "textarea", required: true },
      { name: "dreams", label: "Dreams / Long-term Goals", type: "textarea" },
    ],
  },
  {
    key: "rights-restriction-justification",
    title: "Rights Restriction Justification",
    category: "Person-Centered Planning",
    citation: "OAC 5123-2-04",
    citationDetail: "Justification required for any restriction of individual rights.",
    badge: "Restricted",
    requiresSignature: true,
    defaultPeriod: "annual",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "right_restricted", label: "Right Being Restricted", type: "text", required: true },
      { name: "justification", label: "Health/Safety Justification", type: "textarea", required: true },
      { name: "less_restrictive_tried", label: "Less Restrictive Alternatives Tried", type: "textarea", required: true },
      { name: "review_date", label: "Next Review Date", type: "date", required: true },
      { name: "team_approval", label: "Team approved (HRC/Guardian)", type: "checkbox" },
    ],
  },

  // ================= MEDICATION =================
  {
    key: "mar-medication-administration",
    title: "MAR (Medication Administration Record)",
    category: "Medication",
    citation: "OAC 5123-6-04 / ORC 5123.41",
    citationDetail: "DODD certified medication administration documentation requirements.",
    badge: "Required",
    requiresSignature: true,
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "medication", label: "Medication Name", type: "text", required: true },
      { name: "dose", label: "Dose", type: "text", required: true },
      { name: "route", label: "Route", type: "select", required: true, options: ["Oral", "Topical", "Inhaled", "Injection", "Other"] },
      { name: "scheduled_time", label: "Scheduled Time", type: "datetime-local", required: true },
      { name: "actual_time", label: "Actual Time Given", type: "datetime-local", required: true },
      { name: "given_by", label: "Given by (Cert. Med. Aide)", type: "text", required: true },
      { name: "outcome", label: "Outcome", type: "select", required: true, options: ["Given as ordered", "Refused", "Held", "Error"] },
    ],
  },
  {
    key: "medication-error-report",
    title: "Medication Error Report",
    category: "Medication",
    citation: "OAC 5123-6-04(K)",
    citationDetail: "Medication error reporting per DODD med administration rule.",
    badge: "24hr Deadline",
    requiresSignature: true,
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "error_datetime", label: "Date/Time of Error", type: "datetime-local", required: true },
      { name: "medication", label: "Medication Involved", type: "text", required: true },
      { name: "error_type", label: "Error Type", type: "select", required: true, options: ["Wrong med", "Wrong dose", "Wrong time", "Wrong route", "Wrong person", "Omitted dose", "Other"] },
      { name: "description", label: "Description", type: "textarea", required: true },
      { name: "physician_notified", label: "Physician notified", type: "checkbox" },
      { name: "follow_up", label: "Follow-up Action", type: "textarea", required: true },
    ],
  },
  {
    key: "prn-medication-justification",
    title: "PRN Medication Justification",
    category: "Medication",
    citation: "OAC 5123-6-04(F)",
    citationDetail: "PRN (as-needed) medication documentation requirements.",
    requiresSignature: true,
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "medication", label: "PRN Medication", type: "text", required: true },
      { name: "given_datetime", label: "Date/Time Given", type: "datetime-local", required: true },
      { name: "indication", label: "Indication / Reason", type: "textarea", required: true },
      { name: "dose", label: "Dose", type: "text", required: true },
      { name: "effectiveness", label: "Effectiveness (1hr post)", type: "textarea", required: true },
    ],
  },
  {
    key: "med-count-reconciliation",
    title: "Med Count / Reconciliation",
    category: "Medication",
    citation: "OAC 5123-6-04(I)",
    citationDetail: "Controlled medication counts and reconciliation.",
    defaultPeriod: "weekly",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "count_date", label: "Count Date", type: "date", required: true },
      { name: "medication", label: "Medication", type: "text", required: true },
      { name: "expected_count", label: "Expected Count", type: "number", required: true },
      { name: "actual_count", label: "Actual Count", type: "number", required: true },
      { name: "discrepancy", label: "Discrepancy Notes", type: "textarea" },
      { name: "two_staff_verified", label: "Two-staff verification", type: "checkbox" },
    ],
  },
  {
    key: "med-refusal",
    title: "Med Refusal Documentation",
    category: "Medication",
    citation: "OAC 5123-6-04(H)",
    citationDetail: "Documentation of medication refusal.",
    defaultPeriod: "daily",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "refusal_datetime", label: "Date/Time of Refusal", type: "datetime-local", required: true },
      { name: "medication", label: "Medication Refused", type: "text", required: true },
      { name: "reason_given", label: "Reason Individual Gave", type: "textarea" },
      { name: "physician_notified", label: "Physician notified", type: "checkbox" },
      { name: "guardian_notified", label: "Guardian notified", type: "checkbox" },
    ],
  },
  {
    key: "med-disposal-log",
    title: "Med Disposal / Destruction Log",
    category: "Medication",
    citation: "OAC 5123-6-04(J)",
    citationDetail: "Medication disposal and destruction documentation.",
    requiresSignature: true,
    defaultPeriod: "monthly",
    fields: [
      COMMON_INDIVIDUAL,
      { name: "disposal_date", label: "Disposal Date", type: "date", required: true },
      { name: "medication", label: "Medication Disposed", type: "text", required: true },
      { name: "quantity", label: "Quantity", type: "text", required: true },
      { name: "reason", label: "Reason", type: "select", required: true, options: ["Expired", "Discontinued", "Recalled", "Death of individual"] },
      { name: "method", label: "Disposal Method", type: "text", required: true },
      { name: "witness_name", label: "Witness Name", type: "text", required: true },
    ],
  },

  // ================= STAFF / HR =================
  {
    key: "dsp-daily-timesheet",
    title: "DSP Daily Time Sheet",
    category: "Staff / HR Reporting",
    citation: "FLSA / OAC 5123-2-09",
    citationDetail: "Federal Fair Labor Standards Act and DODD staffing recordkeeping.",
    defaultPeriod: "daily",
    fields: [
      { name: "dsp_name", label: "DSP Name", type: "text", required: true },
      { name: "shift_date", label: "Shift Date", type: "date", required: true },
      { name: "start_time", label: "Start Time", type: "time", required: true },
      { name: "end_time", label: "End Time", type: "time", required: true },
      { name: "break_minutes", label: "Unpaid Break (minutes)", type: "number" },
      { name: "individuals_served", label: "Individuals Served (names)", type: "textarea", required: true },
      { name: "site", label: "Site / Location", type: "text", required: true },
    ],
  },
  {
    key: "staff-onboarding-checklist",
    title: "Staff Onboarding Checklist",
    category: "Staff / HR Reporting",
    citation: "OAC 5123-2-09(D)",
    citationDetail: "Pre-service training and onboarding requirements.",
    defaultPeriod: "annual",
    fields: [
      { name: "staff_name", label: "Staff Name", type: "text", required: true },
      { name: "hire_date", label: "Hire Date", type: "date", required: true },
      { name: "i9_complete", label: "I-9 verified", type: "checkbox" },
      { name: "w4_complete", label: "W-4 collected", type: "checkbox" },
      { name: "bci_fbi", label: "BCI/FBI background check passed", type: "checkbox" },
      { name: "abuser_registry", label: "Abuser Registry checked", type: "checkbox" },
      { name: "cpr_first_aid", label: "CPR/First Aid current", type: "checkbox" },
      { name: "8hr_training", label: "8-hr DSP initial training complete", type: "checkbox" },
      { name: "handbook_signed", label: "Handbook acknowledgment signed", type: "checkbox" },
    ],
  },
  {
    key: "annual-training-verification",
    title: "Annual Training Verification (8hr)",
    category: "Staff / HR Reporting",
    citation: "OAC 5123-2-09(E)",
    citationDetail: "Annual 8-hour DSP training requirement.",
    requiresSignature: true,
    defaultPeriod: "annual",
    fields: [
      { name: "staff_name", label: "Staff Name", type: "text", required: true },
      { name: "training_year", label: "Training Year", type: "number", required: true },
      { name: "completion_date", label: "Completion Date", type: "date", required: true },
      { name: "topics_covered", label: "Topics Covered", type: "textarea", required: true, placeholder: "MUI, abuse/neglect, rights, person-centered, etc." },
      { name: "trainer_name", label: "Trainer Name", type: "text", required: true },
      { name: "hours", label: "Total Hours", type: "number", required: true },
    ],
  },
  {
    key: "supervision-coaching-note",
    title: "Supervision / Coaching Note",
    category: "Staff / HR Reporting",
    citation: "OAC 5123-2-09(F)",
    citationDetail: "Supervisory observations and coaching documentation.",
    defaultPeriod: "monthly",
    fields: [
      { name: "staff_name", label: "Staff Member", type: "text", required: true },
      { name: "supervisor_name", label: "Supervisor", type: "text", required: true },
      { name: "session_date", label: "Session Date", type: "date", required: true },
      { name: "topics_discussed", label: "Topics Discussed", type: "textarea", required: true },
      { name: "action_items", label: "Action Items / Goals", type: "textarea" },
    ],
  },
  {
    key: "staff-incident-injury",
    title: "Staff Incident / Injury Report",
    category: "Staff / HR Reporting",
    citation: "OSHA 1904 / Ohio BWC",
    citationDetail: "Federal OSHA recordkeeping and Ohio Workers' Comp requirements.",
    requiresSignature: true,
    defaultPeriod: "daily",
    fields: [
      { name: "staff_name", label: "Staff Name", type: "text", required: true },
      { name: "incident_datetime", label: "Date/Time of Incident", type: "datetime-local", required: true },
      { name: "location", label: "Location", type: "text", required: true },
      { name: "injury_description", label: "Injury Description", type: "textarea", required: true },
      { name: "body_part", label: "Body Part Affected", type: "text" },
      { name: "medical_attention", label: "Medical Attention Sought", type: "checkbox" },
      { name: "bwc_filed", label: "BWC claim to be filed", type: "checkbox" },
    ],
  },
  {
    key: "exit-interview",
    title: "Termination / Exit Interview",
    category: "Staff / HR Reporting",
    citation: "OAC 5123-2-08",
    citationDetail: "Personnel records retention and exit documentation.",
    defaultPeriod: "annual",
    fields: [
      { name: "staff_name", label: "Departing Staff", type: "text", required: true },
      { name: "last_day", label: "Last Day Worked", type: "date", required: true },
      { name: "reason", label: "Reason for Departure", type: "select", required: true, options: ["Resignation", "Termination", "Layoff", "Retirement", "Other"] },
      { name: "feedback", label: "Exit Feedback", type: "textarea" },
      { name: "final_pay_processed", label: "Final pay processed", type: "checkbox" },
      { name: "keys_returned", label: "Keys / property returned", type: "checkbox" },
      { name: "registry_check", label: "Registry / abuse referral evaluated", type: "checkbox" },
    ],
  },

  // ================= COMPLIANCE & QUALITY =================
  {
    key: "plan-of-correction",
    title: "Plan of Correction (POC)",
    category: "Compliance & Quality",
    citation: "OAC 5123-2-08(L)",
    citationDetail: "Provider Plan of Correction in response to compliance review citations.",
    requiresSignature: true,
    defaultPeriod: "quarterly",
    fields: [
      { name: "citation_id", label: "Citation # / OAC Reference", type: "text", required: true },
      { name: "finding", label: "Finding / Deficiency", type: "textarea", required: true },
      { name: "root_cause", label: "Root Cause Analysis", type: "textarea", required: true },
      { name: "corrective_action", label: "Corrective Action", type: "textarea", required: true },
      { name: "responsible_party", label: "Responsible Party", type: "text", required: true },
      { name: "completion_date", label: "Target Completion Date", type: "date", required: true },
      { name: "monitoring_plan", label: "Ongoing Monitoring Plan", type: "textarea", required: true },
    ],
  },
  {
    key: "self-assessment-mock-audit",
    title: "Self-Assessment / Mock Audit",
    category: "Compliance & Quality",
    citation: "OAC 5123-2-08(M)",
    citationDetail: "Provider self-assessment in preparation for compliance review.",
    defaultPeriod: "quarterly",
    fields: [
      { name: "audit_date", label: "Audit Date", type: "date", required: true },
      { name: "auditor", label: "Auditor Name", type: "text", required: true },
      { name: "scope", label: "Audit Scope (categories reviewed)", type: "textarea", required: true },
      { name: "findings", label: "Findings", type: "textarea", required: true },
      { name: "score", label: "Overall Score / Rating", type: "text" },
      { name: "follow_up", label: "Follow-up Required", type: "textarea" },
    ],
  },
  {
    key: "hipaa-breach-notification",
    title: "HIPAA Breach Notification",
    category: "Compliance & Quality",
    citation: "45 CFR §164.400-414",
    citationDetail: "HIPAA Breach Notification Rule. Report to OCR within 60 days.",
    badge: "60-day Deadline",
    requiresSignature: true,
    defaultPeriod: "daily",
    fields: [
      { name: "discovery_date", label: "Date Breach Discovered", type: "date", required: true },
      { name: "breach_date", label: "Date Breach Occurred", type: "date" },
      { name: "individuals_affected", label: "# Individuals Affected", type: "number", required: true },
      { name: "phi_involved", label: "PHI Involved", type: "textarea", required: true },
      { name: "description", label: "What Happened", type: "textarea", required: true },
      { name: "mitigation", label: "Mitigation Steps Taken", type: "textarea", required: true },
      { name: "notified_individuals", label: "Affected individuals notified", type: "checkbox" },
      { name: "notified_hhs", label: "HHS/OCR notified", type: "checkbox" },
    ],
  },
  {
    key: "background-check-renewal",
    title: "Background Check Renewal Log",
    category: "Compliance & Quality",
    citation: "OAC 5123-2-02 / ORC 5123.081",
    citationDetail: "Periodic background check renewal requirements.",
    defaultPeriod: "annual",
    fields: [
      { name: "staff_name", label: "Staff Name", type: "text", required: true },
      { name: "check_type", label: "Check Type", type: "select", required: true, options: ["BCI", "FBI", "Abuser Registry", "Sex Offender", "Nurse Aide Registry"] },
      { name: "completed_date", label: "Date Completed", type: "date", required: true },
      { name: "next_due", label: "Next Renewal Due", type: "date", required: true },
      { name: "result", label: "Result", type: "select", required: true, options: ["Cleared", "Cleared with explanation", "Disqualified"] },
    ],
  },
  {
    key: "insurance-liability-verification",
    title: "Insurance / Liability Verification",
    category: "Compliance & Quality",
    citation: "OAC 5123-2-08(C)",
    citationDetail: "Required insurance coverage verification.",
    defaultPeriod: "annual",
    fields: [
      { name: "policy_type", label: "Policy Type", type: "select", required: true, options: ["General Liability", "Professional Liability", "Workers' Comp", "Auto", "Bonding"] },
      { name: "carrier", label: "Carrier", type: "text", required: true },
      { name: "policy_number", label: "Policy #", type: "text", required: true },
      { name: "coverage_amount", label: "Coverage Amount", type: "text", required: true },
      { name: "effective_date", label: "Effective Date", type: "date", required: true },
      { name: "expiration_date", label: "Expiration Date", type: "date", required: true },
    ],
  },
  {
    key: "annual-compliance-attestation",
    title: "Annual Provider Compliance Attestation",
    category: "Compliance & Quality",
    citation: "OAC 5123-2-08",
    citationDetail: "Annual provider attestation of compliance with DODD rules.",
    requiresSignature: true,
    defaultPeriod: "annual",
    fields: [
      { name: "agency_name", label: "Agency Name", type: "text", required: true },
      { name: "provider_number", label: "Provider Number", type: "text", required: true },
      { name: "reporting_year", label: "Reporting Year", type: "number", required: true },
      { name: "attest_isps", label: "All ISPs are current", type: "checkbox" },
      { name: "attest_training", label: "All staff training is current", type: "checkbox" },
      { name: "attest_background", label: "All background checks are current", type: "checkbox" },
      { name: "attest_incidents", label: "All MUIs/UIs reported timely", type: "checkbox" },
      { name: "attest_billing", label: "All billing reflects services delivered", type: "checkbox" },
      { name: "exceptions", label: "Exceptions / Disclosures", type: "textarea" },
    ],
  },
];

export const FORMS_BY_KEY: Record<string, OperationsFormDef> = OPERATIONS_FORMS.reduce(
  (acc, f) => ({ ...acc, [f.key]: f }),
  {}
);

export const FORMS_BY_CATEGORY = OPERATIONS_FORMS.reduce<Record<string, OperationsFormDef[]>>(
  (acc, f) => {
    if (!acc[f.category]) acc[f.category] = [];
    acc[f.category].push(f);
    return acc;
  },
  {}
);

export const FORM_CATEGORIES = [
  "Daily Service Documentation",
  "Incident & Safety",
  "Person-Centered Planning",
  "Medication",
  "Staff / HR Reporting",
  "Compliance & Quality",
];
