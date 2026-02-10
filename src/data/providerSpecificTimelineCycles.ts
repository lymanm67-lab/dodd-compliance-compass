// Provider-specific Timeline Cycles
// Each provider type has tailored Daily, Weekly, Monthly, Quarterly, and Annual tasks

import type { ProviderTypeId, ServiceProviderTypeId } from "@/constants/providerTypes";

export interface TimelineTask {
  id: string;
  task: string;
  description: string;
  isCompliance?: boolean;
  tip?: string;
}

export interface TimelineCycle {
  frequency: "daily" | "weekly" | "monthly" | "quarterly" | "annual";
  label: string;
  color: string;
  bgColor: string;
  tasks: TimelineTask[];
}

export interface ProviderTimelineData {
  providerType: ProviderTypeId;
  cycles: TimelineCycle[];
}

// ICF (Intermediate Care Facility)
const icfCycles: TimelineCycle[] = [
  {
    frequency: "daily",
    label: "Daily",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    tasks: [
      { id: "icf-d1", task: "24-Hour Nursing Documentation", description: "Complete shift notes, vital signs, and medication administration records", isCompliance: true },
      { id: "icf-d2", task: "Active Treatment Activities", description: "Document individual participation in therapeutic programming", isCompliance: true },
      { id: "icf-d3", task: "Dietary Monitoring", description: "Record meal intake, special diet compliance, and nutritional concerns" },
      { id: "icf-d4", task: "Safety Rounds", description: "Conduct and document hourly safety checks and environmental inspections", isCompliance: true },
      { id: "icf-d5", task: "Behavior Documentation", description: "Record behavioral observations and intervention outcomes" },
    ],
  },
  {
    frequency: "weekly",
    label: "Weekly",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    tasks: [
      { id: "icf-w1", task: "QIDP Progress Reviews", description: "Review individual progress toward Active Treatment goals", isCompliance: true },
      { id: "icf-w2", task: "Medication Reconciliation", description: "Verify medication inventory and upcoming refill needs" },
      { id: "icf-w3", task: "Staffing Ratio Review", description: "Verify 24/7 coverage ratios met per CMS requirements", isCompliance: true },
      { id: "icf-w4", task: "Equipment Checks", description: "Inspect medical equipment, mobility devices, and safety systems" },
      { id: "icf-w5", task: "Team Huddles", description: "Conduct interdisciplinary team communication meetings" },
    ],
  },
  {
    frequency: "monthly",
    label: "Monthly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    tasks: [
      { id: "icf-m1", task: "Quality Assurance Committee", description: "Review incidents, outcomes, and improvement initiatives", isCompliance: true },
      { id: "icf-m2", task: "Fire/Safety Drills", description: "Conduct evacuation drill and document participation", isCompliance: true },
      { id: "icf-m3", task: "Pharmacy Review", description: "Complete monthly medication regimen review with pharmacist" },
      { id: "icf-m4", task: "Weight/Nutrition Assessment", description: "Document weight monitoring and dietary plan updates" },
      { id: "icf-m5", task: "Training Verification", description: "Verify staff training compliance and schedule updates" },
    ],
  },
  {
    frequency: "quarterly",
    label: "Quarterly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    tasks: [
      { id: "icf-q1", task: "IPP Quarterly Reviews", description: "Complete Individual Program Plan quarterly reviews with team", isCompliance: true },
      { id: "icf-q2", task: "Infection Control Audit", description: "Conduct quarterly infection surveillance and prevention review" },
      { id: "icf-q3", task: "Restraint Reduction Analysis", description: "Review restraint data and update reduction plans" },
      { id: "icf-q4", task: "Physical Plant Inspection", description: "Complete facility safety and maintenance inspection" },
      { id: "icf-q5", task: "Staff Competency Checks", description: "Verify nursing and direct care staff competencies" },
    ],
  },
  {
    frequency: "annual",
    label: "Annual",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    tasks: [
      { id: "icf-a1", task: "ICF/IID Recertification Survey", description: "Prepare for annual CMS certification survey", isCompliance: true, tip: "Begin preparation 90 days before survey window" },
      { id: "icf-a2", task: "Life Safety Code Inspection", description: "Complete annual fire marshal and Life Safety Code review", isCompliance: true },
      { id: "icf-a3", task: "Annual Physicals", description: "Coordinate annual physical examinations for all individuals" },
      { id: "icf-a4", task: "Policy & Procedure Review", description: "Update all policies and procedures per regulatory changes" },
      { id: "icf-a5", task: "Emergency Preparedness Drill", description: "Conduct full-scale emergency response exercise", isCompliance: true },
    ],
  },
];

// Group Home
const groupHomeCycles: TimelineCycle[] = [
  {
    frequency: "daily",
    label: "Daily",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    tasks: [
      { id: "gh-d1", task: "Shift Documentation", description: "Complete daily notes including activities, behaviors, and health observations", isCompliance: true },
      { id: "gh-d2", task: "Medication Administration", description: "Administer medications per MAR and document in real-time", isCompliance: true },
      { id: "gh-d3", task: "Community Integration Log", description: "Document community outings and skill-building activities" },
      { id: "gh-d4", task: "Shift Communication", description: "Complete shift handoff with incoming staff" },
      { id: "gh-d5", task: "Safety Checks", description: "Complete daily safety and environmental checks" },
    ],
  },
  {
    frequency: "weekly",
    label: "Weekly",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    tasks: [
      { id: "gh-w1", task: "Staff Schedule Review", description: "Verify coverage and address scheduling gaps" },
      { id: "gh-w2", task: "Medication Inventory", description: "Count and verify medication supplies" },
      { id: "gh-w3", task: "House Meeting", description: "Facilitate resident house meeting and document concerns" },
      { id: "gh-w4", task: "Menu Planning", description: "Plan weekly menu considering dietary needs and preferences" },
      { id: "gh-w5", task: "Documentation Audit", description: "Review daily logs for completeness and accuracy" },
    ],
  },
  {
    frequency: "monthly",
    label: "Monthly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    tasks: [
      { id: "gh-m1", task: "Fire Drill", description: "Conduct monthly fire drill and document participation", isCompliance: true },
      { id: "gh-m2", task: "ISP Progress Notes", description: "Complete monthly progress notes for each individual", isCompliance: true },
      { id: "gh-m3", task: "Vehicle Inspection", description: "Complete monthly vehicle safety inspection if applicable" },
      { id: "gh-m4", task: "Staff Supervision", description: "Conduct monthly supervision meetings with DSPs" },
      { id: "gh-m5", task: "Rights Review", description: "Review individual rights and restrictions documentation" },
    ],
  },
  {
    frequency: "quarterly",
    label: "Quarterly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    tasks: [
      { id: "gh-q1", task: "ISP Team Meetings", description: "Participate in quarterly ISP review meetings", isCompliance: true },
      { id: "gh-q2", task: "Behavior Plan Reviews", description: "Update behavior support plans based on data" },
      { id: "gh-q3", task: "Family Communication", description: "Send quarterly updates to families and guardians" },
      { id: "gh-q4", task: "Staff Training Review", description: "Verify all staff training is current" },
      { id: "gh-q5", task: "Quality Review", description: "Review MUI trends and implement improvements" },
    ],
  },
  {
    frequency: "annual",
    label: "Annual",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    tasks: [
      { id: "gh-a1", task: "License Renewal", description: "Submit DODD license renewal application", isCompliance: true, tip: "Begin 90 days before expiration" },
      { id: "gh-a2", task: "Background Check Updates", description: "Renew all staff background checks (5-year cycle)", isCompliance: true },
      { id: "gh-a3", task: "Annual ISP Meetings", description: "Coordinate annual ISP development meetings" },
      { id: "gh-a4", task: "Physical Exams", description: "Schedule annual physical examinations" },
      { id: "gh-a5", task: "Policy Updates", description: "Review and update all policies per regulatory changes" },
    ],
  },
];

// Shared Living
const sharedLivingCycles: TimelineCycle[] = [
  {
    frequency: "daily",
    label: "Daily",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    tasks: [
      { id: "sl-d1", task: "Host Home Check-In", description: "Brief daily communication with host family" },
      { id: "sl-d2", task: "Medication Verification", description: "Confirm medication administration is documented", isCompliance: true },
      { id: "sl-d3", task: "Activity Documentation", description: "Log community activities and skill development" },
      { id: "sl-d4", task: "Incident Screening", description: "Review any concerns reported by host family" },
      { id: "sl-d5", task: "Schedule Coordination", description: "Coordinate next-day appointments and activities" },
    ],
  },
  {
    frequency: "weekly",
    label: "Weekly",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    tasks: [
      { id: "sl-w1", task: "Host Home Visit", description: "Conduct weekly monitoring visit and complete checklist", isCompliance: true },
      { id: "sl-w2", task: "Goal Progress Review", description: "Review ISP goal progress with host family" },
      { id: "sl-w3", task: "Respite Planning", description: "Coordinate upcoming respite care needs" },
      { id: "sl-w4", task: "Financial Review", description: "Review personal spending and budget with individual" },
      { id: "sl-w5", task: "Documentation Submission", description: "Submit weekly documentation to agency" },
    ],
  },
  {
    frequency: "monthly",
    label: "Monthly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    tasks: [
      { id: "sl-m1", task: "In-Home Monitoring", description: "Complete comprehensive monthly monitoring visit", isCompliance: true },
      { id: "sl-m2", task: "Host Family Training", description: "Provide or verify completion of required training hours" },
      { id: "sl-m3", task: "Safety Inspection", description: "Complete monthly home safety checklist" },
      { id: "sl-m4", task: "Medical Appointments", description: "Coordinate and document medical appointments" },
      { id: "sl-m5", task: "Natural Support Meeting", description: "Facilitate connection with family and natural supports" },
    ],
  },
  {
    frequency: "quarterly",
    label: "Quarterly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    tasks: [
      { id: "sl-q1", task: "ISP Team Meeting", description: "Participate in quarterly ISP review", isCompliance: true },
      { id: "sl-q2", task: "Compatibility Assessment", description: "Review placement compatibility and satisfaction" },
      { id: "sl-q3", task: "Host Family Evaluation", description: "Complete quarterly host family performance review" },
      { id: "sl-q4", task: "Backup Provider Verification", description: "Verify respite/backup providers are trained and available" },
      { id: "sl-q5", task: "Crisis Plan Review", description: "Update crisis intervention plans" },
    ],
  },
  {
    frequency: "annual",
    label: "Annual",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    tasks: [
      { id: "sl-a1", task: "Certification Renewal", description: "Renew Shared Living provider certification", isCompliance: true },
      { id: "sl-a2", task: "Background Checks", description: "Complete annual registry checks and 5-year FBI/BCI renewal", isCompliance: true },
      { id: "sl-a3", task: "Host Home Recertification", description: "Complete annual host home recertification process" },
      { id: "sl-a4", task: "Training Requirements", description: "Verify 8 hours annual continuing education for host families", isCompliance: true },
      { id: "sl-a5", task: "Annual ISP Meeting", description: "Coordinate annual ISP development meeting" },
    ],
  },
];

// Independent Provider
const independentCycles: TimelineCycle[] = [
  {
    frequency: "daily",
    label: "Daily",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    tasks: [
      { id: "ip-d1", task: "EVV Clock In/Out", description: "Complete Electronic Visit Verification for each visit", isCompliance: true },
      { id: "ip-d2", task: "Service Documentation", description: "Document services provided same-day", isCompliance: true },
      { id: "ip-d3", task: "Goal Progress Notes", description: "Record progress on ISP goals during visit" },
      { id: "ip-d4", task: "Communication Log", description: "Document communication with team members" },
      { id: "ip-d5", task: "Incident Reporting", description: "Report any incidents or concerns immediately" },
    ],
  },
  {
    frequency: "weekly",
    label: "Weekly",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    tasks: [
      { id: "ip-w1", task: "Hours Reconciliation", description: "Verify documented hours against authorizations" },
      { id: "ip-w2", task: "Schedule Planning", description: "Plan and confirm next week's schedule with individuals" },
      { id: "ip-w3", task: "Documentation Review", description: "Review documentation for completeness before billing" },
      { id: "ip-w4", task: "Mileage Tracking", description: "Document mileage for billable transportation" },
      { id: "ip-w5", task: "Team Communication", description: "Check in with SSA or team coordinator" },
    ],
  },
  {
    frequency: "monthly",
    label: "Monthly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    tasks: [
      { id: "ip-m1", task: "Billing Submission", description: "Submit monthly billing to MCO or fiscal intermediary", isCompliance: true },
      { id: "ip-m2", task: "Authorization Review", description: "Verify service authorizations are current" },
      { id: "ip-m3", task: "Professional Development", description: "Complete continuing education activities" },
      { id: "ip-m4", task: "Business Accounting", description: "Reconcile business income and expenses" },
      { id: "ip-m5", task: "Backup Coverage Plan", description: "Confirm backup provider availability" },
    ],
  },
  {
    frequency: "quarterly",
    label: "Quarterly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    tasks: [
      { id: "ip-q1", task: "ISP Team Meeting", description: "Attend quarterly ISP review meetings", isCompliance: true },
      { id: "ip-q2", task: "Goal Progress Report", description: "Prepare and submit quarterly progress report" },
      { id: "ip-q3", task: "Tax Payments", description: "Make quarterly estimated tax payments" },
      { id: "ip-q4", task: "Insurance Review", description: "Verify liability insurance is current" },
      { id: "ip-q5", task: "Training Update", description: "Update training certifications as needed" },
    ],
  },
  {
    frequency: "annual",
    label: "Annual",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    tasks: [
      { id: "ip-a1", task: "Certification Renewal", description: "Renew Independent Provider certification", isCompliance: true, tip: "Apply 60 days before expiration" },
      { id: "ip-a2", task: "Background Check", description: "Complete annual registry checks", isCompliance: true },
      { id: "ip-a3", task: "Required Training", description: "Complete annual training requirements (First Aid, CPR, Rights)", isCompliance: true },
      { id: "ip-a4", task: "Tax Filing", description: "File annual tax returns with self-employment documentation" },
      { id: "ip-a5", task: "Annual ISP Meeting", description: "Participate in annual ISP development meetings" },
    ],
  },
];

// Agency Provider
const agencyCycles: TimelineCycle[] = [
  {
    frequency: "daily",
    label: "Daily",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    tasks: [
      { id: "ap-d1", task: "EVV Monitoring", description: "Review EVV compliance dashboard for all staff", isCompliance: true },
      { id: "ap-d2", task: "Staffing Coverage", description: "Verify all shifts are covered and address call-offs" },
      { id: "ap-d3", task: "Incident Review", description: "Review and triage any reported incidents" },
      { id: "ap-d4", task: "Documentation Monitoring", description: "Spot check service documentation quality" },
      { id: "ap-d5", task: "Communication Review", description: "Address urgent team and family communications" },
    ],
  },
  {
    frequency: "weekly",
    label: "Weekly",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    tasks: [
      { id: "ap-w1", task: "Staff Scheduling", description: "Finalize upcoming week's schedule and coverage" },
      { id: "ap-w2", task: "Billing Review", description: "Review pending claims and address denials" },
      { id: "ap-w3", task: "Supervision Meetings", description: "Conduct supervisor check-ins and team huddles" },
      { id: "ap-w4", task: "Training Compliance", description: "Review training matrix for upcoming expirations" },
      { id: "ap-w5", task: "Quality Metrics", description: "Review weekly quality and compliance dashboards" },
    ],
  },
  {
    frequency: "monthly",
    label: "Monthly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    tasks: [
      { id: "ap-m1", task: "Billing Cycle Close", description: "Complete monthly billing submission to all payers", isCompliance: true },
      { id: "ap-m2", task: "MUI Analysis", description: "Review monthly incident data and identify trends", isCompliance: true },
      { id: "ap-m3", task: "Staff Performance", description: "Complete monthly DSP supervision and documentation review" },
      { id: "ap-m4", task: "Financial Review", description: "Review P&L statement and cash flow" },
      { id: "ap-m5", task: "Family Communication", description: "Send monthly family updates and satisfaction checks" },
    ],
  },
  {
    frequency: "quarterly",
    label: "Quarterly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    tasks: [
      { id: "ap-q1", task: "QI Committee Meeting", description: "Conduct quarterly Quality Improvement review", isCompliance: true },
      { id: "ap-q2", task: "ISP Meeting Participation", description: "Ensure staff attend all quarterly ISP meetings" },
      { id: "ap-q3", task: "Policy Review", description: "Review and update policies as needed" },
      { id: "ap-q4", task: "Staff Retention Analysis", description: "Review turnover data and retention initiatives" },
      { id: "ap-q5", task: "MCO Contract Review", description: "Review MCO contract compliance and rates" },
    ],
  },
  {
    frequency: "annual",
    label: "Annual",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    tasks: [
      { id: "ap-a1", task: "Agency Certification Renewal", description: "Submit DODD agency certification renewal", isCompliance: true, tip: "Begin 120 days before expiration" },
      { id: "ap-a2", task: "Background Check Cycle", description: "Complete all staff FBI/BCI renewals (5-year)", isCompliance: true },
      { id: "ap-a3", task: "Annual Training Plan", description: "Update annual staff training plan" },
      { id: "ap-a4", task: "Strategic Planning", description: "Complete annual strategic planning and goal-setting" },
      { id: "ap-a5", task: "Financial Audit", description: "Complete annual financial review or audit" },
    ],
  },
];

// Youth Housing
const youthHousingCycles: TimelineCycle[] = [
  {
    frequency: "daily",
    label: "Daily",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    tasks: [
      { id: "yh-d1", task: "Youth Safety Checks", description: "Complete documented safety checks per schedule", isCompliance: true },
      { id: "yh-d2", task: "Medication Administration", description: "Administer and document all medications", isCompliance: true },
      { id: "yh-d3", task: "Behavioral Documentation", description: "Document behavioral observations and interventions" },
      { id: "yh-d4", task: "School Coordination", description: "Communicate with school and document attendance" },
      { id: "yh-d5", task: "Shift Transition", description: "Complete thorough shift handoff documentation" },
    ],
  },
  {
    frequency: "weekly",
    label: "Weekly",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    tasks: [
      { id: "yh-w1", task: "Youth Meetings", description: "Conduct individual and house meetings" },
      { id: "yh-w2", task: "Family Contact", description: "Document family visitation and communication", isCompliance: true },
      { id: "yh-w3", task: "Treatment Progress", description: "Review treatment plan progress for each youth" },
      { id: "yh-w4", task: "Staff Supervision", description: "Conduct trauma-informed supervision sessions" },
      { id: "yh-w5", task: "Incident Review", description: "Review weekly incidents and update plans" },
    ],
  },
  {
    frequency: "monthly",
    label: "Monthly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    tasks: [
      { id: "yh-m1", task: "Fire Drill", description: "Conduct and document monthly fire drill", isCompliance: true },
      { id: "yh-m2", task: "Treatment Team Meetings", description: "Facilitate monthly treatment team meetings" },
      { id: "yh-m3", task: "Educational Progress", description: "Document school progress and IEP coordination" },
      { id: "yh-m4", task: "Medical Reviews", description: "Review and document medical/mental health appointments" },
      { id: "yh-m5", task: "Permanency Planning", description: "Update permanency goals and family work" },
    ],
  },
  {
    frequency: "quarterly",
    label: "Quarterly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    tasks: [
      { id: "yh-q1", task: "Semi-Annual Reviews", description: "Complete quarterly case reviews", isCompliance: true },
      { id: "yh-q2", task: "Transition Planning", description: "Update transition plans for aging-out youth" },
      { id: "yh-q3", task: "Staff Training", description: "Complete quarterly TCI/trauma training refreshers", isCompliance: true },
      { id: "yh-q4", task: "Quality Improvement", description: "Review outcomes and implement improvements" },
      { id: "yh-q5", task: "Licensing Preparation", description: "Conduct internal licensing compliance review" },
    ],
  },
  {
    frequency: "annual",
    label: "Annual",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    tasks: [
      { id: "yh-a1", task: "ODJFS License Renewal", description: "Complete annual license renewal inspection", isCompliance: true, tip: "Prepare 60 days before inspection" },
      { id: "yh-a2", task: "Background Checks", description: "Complete all staff FBI/BCI and registry checks", isCompliance: true },
      { id: "yh-a3", task: "Policy Review", description: "Review and update all policies per ODJFS rules" },
      { id: "yh-a4", task: "Emergency Drill", description: "Conduct full-scale emergency response drill" },
      { id: "yh-a5", task: "Accreditation", description: "Maintain COA or other accreditation requirements" },
    ],
  },
];

// Home Health
const homeHealthCycles: TimelineCycle[] = [
  {
    frequency: "daily",
    label: "Daily",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    tasks: [
      { id: "hh-d1", task: "Visit Documentation", description: "Complete clinical documentation same-day", isCompliance: true },
      { id: "hh-d2", task: "Physician Orders", description: "Implement and document physician orders" },
      { id: "hh-d3", task: "Patient Assessment", description: "Complete skilled nursing assessments" },
      { id: "hh-d4", task: "Care Coordination", description: "Communicate with physicians and care team" },
      { id: "hh-d5", task: "Infection Control", description: "Document infection control practices" },
    ],
  },
  {
    frequency: "weekly",
    label: "Weekly",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    tasks: [
      { id: "hh-w1", task: "Case Conferences", description: "Conduct interdisciplinary team conferences" },
      { id: "hh-w2", task: "OASIS Review", description: "Review OASIS documentation for accuracy" },
      { id: "hh-w3", task: "Care Plan Updates", description: "Update Plans of Care based on patient status" },
      { id: "hh-w4", task: "Supervision Visits", description: "Complete RN supervision of aides", isCompliance: true },
      { id: "hh-w5", task: "Authorization Tracking", description: "Monitor authorization status and recertifications" },
    ],
  },
  {
    frequency: "monthly",
    label: "Monthly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    tasks: [
      { id: "hh-m1", task: "Billing Review", description: "Review claims and address billing issues" },
      { id: "hh-m2", task: "QAPI Committee", description: "Conduct monthly quality committee meeting", isCompliance: true },
      { id: "hh-m3", task: "Staff Competencies", description: "Review aide competency documentation" },
      { id: "hh-m4", task: "Infection Surveillance", description: "Complete monthly infection control review" },
      { id: "hh-m5", task: "Patient Satisfaction", description: "Review patient satisfaction feedback" },
    ],
  },
  {
    frequency: "quarterly",
    label: "Quarterly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    tasks: [
      { id: "hh-q1", task: "Star Rating Review", description: "Review Home Health Compare metrics" },
      { id: "hh-q2", task: "Policy Updates", description: "Review and update clinical policies" },
      { id: "hh-q3", task: "Aide Evaluations", description: "Complete aide competency evaluations", isCompliance: true },
      { id: "hh-q4", task: "Emergency Preparedness", description: "Review and test emergency plans" },
      { id: "hh-q5", task: "Outcome Analysis", description: "Analyze patient outcomes and OASIS data" },
    ],
  },
  {
    frequency: "annual",
    label: "Annual",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    tasks: [
      { id: "hh-a1", task: "ODH License Renewal", description: "Submit ODH Home Health Agency renewal", isCompliance: true },
      { id: "hh-a2", task: "CMS Survey Prep", description: "Prepare for Medicare certification survey", isCompliance: true },
      { id: "hh-a3", task: "Staff Recredentialing", description: "Complete annual staff credentialing review" },
      { id: "hh-a4", task: "QAPI Annual Evaluation", description: "Complete annual QAPI program evaluation" },
      { id: "hh-a5", task: "Aide Annual Evaluations", description: "Complete 12-month aide competency evaluations", isCompliance: true },
    ],
  },
];

// NEMT (Medical Transportation)
const nemtCycles: TimelineCycle[] = [
  {
    frequency: "daily",
    label: "Daily",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    tasks: [
      { id: "nemt-d1", task: "Trip Documentation", description: "Complete trip logs with all required elements", isCompliance: true },
      { id: "nemt-d2", task: "Vehicle Inspection", description: "Complete pre-trip vehicle inspection checklist" },
      { id: "nemt-d3", task: "Schedule Management", description: "Coordinate and confirm next-day trips" },
      { id: "nemt-d4", task: "Broker Communication", description: "Confirm assignments with MTM/Modivcare" },
      { id: "nemt-d5", task: "Incident Reporting", description: "Report any incidents or complaints immediately" },
    ],
  },
  {
    frequency: "weekly",
    label: "Weekly",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    tasks: [
      { id: "nemt-w1", task: "Vehicle Maintenance", description: "Complete weekly vehicle maintenance checks" },
      { id: "nemt-w2", task: "Driver Performance", description: "Review on-time performance and complaints" },
      { id: "nemt-w3", task: "Documentation Review", description: "Audit trip logs for completeness" },
      { id: "nemt-w4", task: "Schedule Optimization", description: "Review efficiency and route planning" },
      { id: "nemt-w5", task: "Equipment Check", description: "Verify wheelchair lifts and safety equipment" },
    ],
  },
  {
    frequency: "monthly",
    label: "Monthly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    tasks: [
      { id: "nemt-m1", task: "Billing Submission", description: "Submit monthly billing to broker/MCO", isCompliance: true },
      { id: "nemt-m2", task: "Vehicle Inspection", description: "Complete detailed monthly vehicle inspection" },
      { id: "nemt-m3", task: "Driver Training", description: "Complete monthly safety training updates" },
      { id: "nemt-m4", task: "Performance Metrics", description: "Review monthly KPIs (on-time, complaints)" },
      { id: "nemt-m5", task: "Insurance Review", description: "Verify insurance documentation is current" },
    ],
  },
  {
    frequency: "quarterly",
    label: "Quarterly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    tasks: [
      { id: "nemt-q1", task: "Broker Audit Prep", description: "Prepare for broker compliance audits" },
      { id: "nemt-q2", task: "Driver Recertification", description: "Verify driver certifications are current" },
      { id: "nemt-q3", task: "Vehicle Service", description: "Complete quarterly preventive maintenance" },
      { id: "nemt-q4", task: "ADA Compliance", description: "Review ADA accessibility compliance" },
      { id: "nemt-q5", task: "Quality Review", description: "Analyze complaint trends and improvements" },
    ],
  },
  {
    frequency: "annual",
    label: "Annual",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    tasks: [
      { id: "nemt-a1", task: "PUCO/ODM Renewal", description: "Renew transportation provider certifications", isCompliance: true },
      { id: "nemt-a2", task: "Background Checks", description: "Complete annual driver background checks", isCompliance: true },
      { id: "nemt-a3", task: "Insurance Renewal", description: "Renew commercial vehicle insurance", isCompliance: true },
      { id: "nemt-a4", task: "Vehicle Inspection", description: "Complete annual state vehicle inspection" },
      { id: "nemt-a5", task: "Driver Physicals", description: "Ensure driver DOT physicals are current" },
    ],
  },
];

// Adult Day Services
const adultDayCycles: TimelineCycle[] = [
  {
    frequency: "daily",
    label: "Daily",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    tasks: [
      { id: "ads-d1", task: "Attendance Documentation", description: "Record attendance and arrival/departure times", isCompliance: true },
      { id: "ads-d2", task: "Activity Participation", description: "Document individual participation in programming" },
      { id: "ads-d3", task: "Medication Administration", description: "Administer and document medications", isCompliance: true },
      { id: "ads-d4", task: "Health Monitoring", description: "Monitor and document health status observations" },
      { id: "ads-d5", task: "Transportation Coordination", description: "Coordinate pickup and dropoff safely" },
    ],
  },
  {
    frequency: "weekly",
    label: "Weekly",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    tasks: [
      { id: "ads-w1", task: "Activity Planning", description: "Plan weekly activities and community outings" },
      { id: "ads-w2", task: "Staff Scheduling", description: "Verify coverage meets ratio requirements" },
      { id: "ads-w3", task: "Family Communication", description: "Send weekly updates to families" },
      { id: "ads-w4", task: "Menu Review", description: "Review and post weekly menu" },
      { id: "ads-w5", task: "Documentation Audit", description: "Review documentation for completeness" },
    ],
  },
  {
    frequency: "monthly",
    label: "Monthly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    tasks: [
      { id: "ads-m1", task: "Fire Drill", description: "Conduct and document monthly fire drill", isCompliance: true },
      { id: "ads-m2", task: "Billing Submission", description: "Submit monthly attendance-based billing" },
      { id: "ads-m3", task: "Goal Progress", description: "Document monthly progress on ISP goals", isCompliance: true },
      { id: "ads-m4", task: "Satisfaction Surveys", description: "Collect monthly participant/family feedback" },
      { id: "ads-m5", task: "Vehicle Inspection", description: "Complete monthly transportation vehicle check" },
    ],
  },
  {
    frequency: "quarterly",
    label: "Quarterly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    tasks: [
      { id: "ads-q1", task: "ISP Team Meetings", description: "Participate in quarterly ISP reviews", isCompliance: true },
      { id: "ads-q2", task: "Program Evaluation", description: "Evaluate program effectiveness and outcomes" },
      { id: "ads-q3", task: "Staff Training", description: "Complete quarterly training requirements" },
      { id: "ads-q4", task: "Community Outing Plan", description: "Plan quarterly community integration events" },
      { id: "ads-q5", task: "Quality Review", description: "Review incident trends and satisfaction data" },
    ],
  },
  {
    frequency: "annual",
    label: "Annual",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    tasks: [
      { id: "ads-a1", task: "DODD Certification", description: "Renew Adult Day Services certification", isCompliance: true, tip: "Begin 90 days before expiration" },
      { id: "ads-a2", task: "Background Checks", description: "Complete all staff background check renewals", isCompliance: true },
      { id: "ads-a3", task: "Policy Review", description: "Review and update program policies" },
      { id: "ads-a4", task: "Annual ISP Meetings", description: "Coordinate annual ISP development meetings" },
      { id: "ads-a5", task: "Program Accreditation", description: "Maintain accreditation requirements" },
    ],
  },
];

// Money Manager
const moneyManagerCycles: TimelineCycle[] = [
  {
    frequency: "daily",
    label: "Daily",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    tasks: [
      { id: "mm-d1", task: "Transaction Processing", description: "Process benefit payments and authorized disbursements" },
      { id: "mm-d2", task: "Account Monitoring", description: "Monitor account balances and pending transactions" },
      { id: "mm-d3", task: "Beneficiary Requests", description: "Document and process money requests", isCompliance: true },
      { id: "mm-d4", task: "Documentation", description: "Maintain detailed records of all transactions" },
      { id: "mm-d5", task: "Communication", description: "Respond to beneficiary and team inquiries" },
    ],
  },
  {
    frequency: "weekly",
    label: "Weekly",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    tasks: [
      { id: "mm-w1", task: "Account Reconciliation", description: "Reconcile beneficiary accounts weekly" },
      { id: "mm-w2", task: "Spending Review", description: "Review spending patterns for each beneficiary" },
      { id: "mm-w3", task: "Bill Payment", description: "Process scheduled bill payments" },
      { id: "mm-w4", task: "Budget Planning", description: "Assist beneficiaries with budget planning" },
      { id: "mm-w5", task: "Documentation Audit", description: "Review documentation for completeness" },
    ],
  },
  {
    frequency: "monthly",
    label: "Monthly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    tasks: [
      { id: "mm-m1", task: "Bank Statements", description: "Reconcile monthly bank statements", isCompliance: true },
      { id: "mm-m2", task: "Benefit Verification", description: "Verify benefit amounts and report changes" },
      { id: "mm-m3", task: "Beneficiary Contact", description: "Document monthly contact with each beneficiary", isCompliance: true },
      { id: "mm-m4", task: "Accounting Reports", description: "Generate monthly accounting reports" },
      { id: "mm-m5", task: "Expense Review", description: "Review expenses against budgets" },
    ],
  },
  {
    frequency: "quarterly",
    label: "Quarterly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    tasks: [
      { id: "mm-q1", task: "Internal Audit", description: "Conduct quarterly internal account audits", isCompliance: true },
      { id: "mm-q2", task: "Beneficiary Review", description: "Review beneficiary needs and spending plans" },
      { id: "mm-q3", task: "Staff Training", description: "Complete fiduciary responsibility training" },
      { id: "mm-q4", task: "Policy Review", description: "Review and update financial procedures" },
      { id: "mm-q5", task: "ISP Participation", description: "Attend quarterly ISP meetings for beneficiaries" },
    ],
  },
  {
    frequency: "annual",
    label: "Annual",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    tasks: [
      { id: "mm-a1", task: "SSA Report (SA-6230)", description: "Submit Annual Representative Payee Report to SSA", isCompliance: true, tip: "Due within 60 days of SSA notice" },
      { id: "mm-a2", task: "Bonding Renewal", description: "Renew organizational bonding insurance", isCompliance: true },
      { id: "mm-a3", task: "Background Checks", description: "Complete staff background check renewals", isCompliance: true },
      { id: "mm-a4", task: "External Audit", description: "Complete annual external audit if required" },
      { id: "mm-a5", task: "Fee Structure Review", description: "Review and update fee structure" },
    ],
  },
];

// Vocational Habilitation
const vocHabCycles: TimelineCycle[] = [
  {
    frequency: "daily",
    label: "Daily",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    tasks: [
      { id: "vh-d1", task: "Job Site Visit Logs", description: "Document each job coaching visit with participant progress, employer feedback, and task completion", isCompliance: true },
      { id: "vh-d2", task: "EVV Clock In/Out", description: "Complete Electronic Visit Verification for all community-based service hours", isCompliance: true },
      { id: "vh-d3", task: "Employer Communication", description: "Check in with employer supervisors on participant performance and any accommodations needed" },
      { id: "vh-d4", task: "Mileage & Travel Tracking", description: "Document mileage between job sites for reimbursement and billing" },
      { id: "vh-d5", task: "Incident / Safety Screening", description: "Report any workplace incidents, near-misses, or safety concerns immediately" },
    ],
  },
  {
    frequency: "weekly",
    label: "Weekly",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    tasks: [
      { id: "vh-w1", task: "Employment Goal Review", description: "Review ISP employment goals and adjust coaching strategies for each participant" },
      { id: "vh-w2", task: "Job Development Outreach", description: "Contact prospective employers and follow up on job leads" },
      { id: "vh-w3", task: "Staff Schedule & Coverage", description: "Confirm job coach assignments and coverage for all active job sites" },
      { id: "vh-w4", task: "Documentation Audit", description: "Review job coaching notes for completeness before billing submission" },
      { id: "vh-w5", task: "Team Huddle", description: "Conduct weekly team meeting to discuss caseloads, challenges, and employer updates" },
    ],
  },
  {
    frequency: "monthly",
    label: "Monthly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    tasks: [
      { id: "vh-m1", task: "Billing Submission", description: "Submit monthly vocational habilitation service billing to MCOs", isCompliance: true },
      { id: "vh-m2", task: "Employment Outcomes Tracking", description: "Update placement rate, retention, and hours-worked metrics", isCompliance: true },
      { id: "vh-m3", task: "Authorization Verification", description: "Verify all service authorizations are current and request renewals as needed" },
      { id: "vh-m4", task: "Staff Supervision & Coaching", description: "Conduct monthly one-on-one supervision with each job coach" },
      { id: "vh-m5", task: "Employer Satisfaction Check", description: "Survey or check in with employer partners on participant performance and support needs" },
    ],
  },
  {
    frequency: "quarterly",
    label: "Quarterly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    tasks: [
      { id: "vh-q1", task: "ISP Team Meetings", description: "Participate in quarterly ISP reviews with employment goal updates", isCompliance: true },
      { id: "vh-q2", task: "Vocational Assessment Reviews", description: "Update vocational profiles and employment readiness assessments" },
      { id: "vh-q3", task: "Benefits Impact Analysis", description: "Review SSI/SSDI benefit impacts for participants with changing earnings" },
      { id: "vh-q4", task: "Quality Improvement Review", description: "Analyze employment retention rates, job match quality, and coaching effectiveness" },
      { id: "vh-q5", task: "OOD / Funding Reports", description: "Submit quarterly reports to OOD or other funding sources as required" },
    ],
  },
  {
    frequency: "annual",
    label: "Annual",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    tasks: [
      { id: "vh-a1", task: "DODD Certification Renewal", description: "Submit vocational habilitation provider certification renewal", isCompliance: true, tip: "Begin 90 days before expiration" },
      { id: "vh-a2", task: "Background Check Renewals", description: "Complete BCI/FBI checks for all staff on the 5-year cycle", isCompliance: true },
      { id: "vh-a3", task: "Annual Training Requirements", description: "Verify CPR/First Aid, Rights & Dignity, and job coaching certifications are current", isCompliance: true },
      { id: "vh-a4", task: "Employer Partnership Review", description: "Evaluate all employer partnerships — renew agreements and develop new sites" },
      { id: "vh-a5", task: "Strategic Employment Plan", description: "Set annual placement targets, new industry goals, and staff development priorities" },
    ],
  },
];

// Map provider types to their timeline data
export const providerTimelineMap: Record<ServiceProviderTypeId, TimelineCycle[]> = {
  icf: icfCycles,
  "group-home": groupHomeCycles,
  "shared-living": sharedLivingCycles,
  independent: independentCycles,
  "agency-nonmed": agencyCycles,
  "youth-housing": youthHousingCycles,
  "home-health": homeHealthCycles,
  "medical-transport": nemtCycles,
  "adult-day": adultDayCycles,
  "money-manager": moneyManagerCycles,
  "vocational-hab": vocHabCycles,
};

// Default/generic timeline cycles
export const genericTimelineCycles: TimelineCycle[] = [
  {
    frequency: "daily",
    label: "Daily",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    tasks: [
      { id: "gen-d1", task: "Documentation", description: "Complete daily service documentation" },
      { id: "gen-d2", task: "Communication", description: "Team and family communication" },
      { id: "gen-d3", task: "Safety Checks", description: "Complete required safety checks" },
    ],
  },
  {
    frequency: "weekly",
    label: "Weekly",
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    tasks: [
      { id: "gen-w1", task: "Scheduling", description: "Review and finalize next week's schedule" },
      { id: "gen-w2", task: "Documentation Review", description: "Audit documentation for completeness" },
      { id: "gen-w3", task: "Team Meeting", description: "Conduct team coordination meeting" },
    ],
  },
  {
    frequency: "monthly",
    label: "Monthly",
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    tasks: [
      { id: "gen-m1", task: "Billing", description: "Submit monthly billing" },
      { id: "gen-m2", task: "Training Review", description: "Review staff training compliance" },
      { id: "gen-m3", task: "Safety Drills", description: "Conduct required safety drills" },
    ],
  },
  {
    frequency: "quarterly",
    label: "Quarterly",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    tasks: [
      { id: "gen-q1", task: "Quality Review", description: "Conduct quarterly quality review" },
      { id: "gen-q2", task: "ISP Meetings", description: "Participate in ISP team meetings" },
      { id: "gen-q3", task: "Policy Updates", description: "Review and update policies" },
    ],
  },
  {
    frequency: "annual",
    label: "Annual",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    tasks: [
      { id: "gen-a1", task: "Certification Renewal", description: "Submit certification renewal" },
      { id: "gen-a2", task: "Background Checks", description: "Complete staff background check renewals" },
      { id: "gen-a3", task: "Strategic Planning", description: "Complete annual planning" },
    ],
  },
];

// Helper function to get timeline cycles for a provider type
export function getTimelineCyclesForProvider(providerType: ProviderTypeId | null): TimelineCycle[] {
  if (!providerType) return genericTimelineCycles;
  return providerTimelineMap[providerType] || genericTimelineCycles;
}
