// Provider-specific Operations Readiness Assessment Questions
// Each provider type has 10 tailored questions based on their regulatory requirements

import type { ProviderTypeId, ServiceProviderTypeId } from "@/constants/providerTypes";

export interface AssessmentQuestionOption {
  label: string;
  score: number;
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: AssessmentQuestionOption[];
}

// Standard options used across all assessments (scores 0-3)
const standardOptions: AssessmentQuestionOption[] = [
  { label: "Fully Compliant", score: 3 },
  { label: "Mostly Compliant", score: 2 },
  { label: "Partially Compliant", score: 1 },
  { label: "Not Compliant", score: 0 },
];

// ICF (Intermediate Care Facility) - Green
const icfQuestions: AssessmentQuestion[] = [
  { id: "icf-1", question: "Do you have current ICF/IID certification with all CMS Conditions of Participation documented?", options: standardOptions },
  { id: "icf-2", question: "Is your Active Treatment program documented with individual goals, objectives, and quarterly reviews?", options: standardOptions },
  { id: "icf-3", question: "Do you maintain 24/7 nursing coverage ratios as required by OAC 5123-3-05?", options: standardOptions },
  { id: "icf-4", question: "Are your QIDPs credentialed and documenting per CMS requirements?", options: standardOptions },
  { id: "icf-5", question: "Is your Life Safety Code compliance current with annual fire marshal inspections?", options: standardOptions },
  { id: "icf-6", question: "Do you have documented restraint reduction plans and behavior support protocols?", options: standardOptions },
  { id: "icf-7", question: "Are your pharmacy services and medication administration meeting CMS Conditions of Participation?", options: standardOptions },
  { id: "icf-8", question: "Is your dietary program supervised by a licensed dietitian with documented nutritional assessments?", options: standardOptions },
  { id: "icf-9", question: "Do you have an active Quality Assurance committee meeting monthly with documented improvement plans?", options: standardOptions },
  { id: "icf-10", question: "Are your infection control policies current with documented outbreak response procedures?", options: standardOptions },
];

// Group Home - Blue
const groupHomeQuestions: AssessmentQuestion[] = [
  { id: "gh-1", question: "Do you have current DODD licensure under OAC 5123-2-08 with all site-specific certifications?", options: standardOptions },
  { id: "gh-2", question: "Are your ISP documentation and team meeting schedules compliant with rule timelines?", options: standardOptions },
  { id: "gh-3", question: "Do you maintain proper DSP-to-individual ratios documented for each shift per OAC requirements?", options: standardOptions },
  { id: "gh-4", question: "Is your medication administration training (DSP-certified) current for all direct care staff?", options: standardOptions },
  { id: "gh-5", question: "Do you have documented fire drills, evacuation plans, and emergency procedures posted?", options: standardOptions },
  { id: "gh-6", question: "Are your behavior support plans current with positive intervention strategies documented?", options: standardOptions },
  { id: "gh-7", question: "Do you have a system for tracking and reporting Major Unusual Incidents within 3 business days?", options: standardOptions },
  { id: "gh-8", question: "Are individual rights training and documentation current for all staff and individuals served?", options: standardOptions },
  { id: "gh-9", question: "Do you maintain community integration logs showing meaningful activities and skill development?", options: standardOptions },
  { id: "gh-10", question: "Is your supervisory structure documented with regular DSP performance reviews?", options: standardOptions },
];

// Shared Living - Orange
const sharedLivingQuestions: AssessmentQuestion[] = [
  { id: "sl-1", question: "Do you have current Shared Living provider certification under OAC 5123-9-35?", options: standardOptions },
  { id: "sl-2", question: "Are your host home agreements and compensation structures compliant with DODD guidelines?", options: standardOptions },
  { id: "sl-3", question: "Do you conduct and document monthly in-home monitoring visits with checklists?", options: standardOptions },
  { id: "sl-4", question: "Is your host family background check process current (FBI/BCI every 5 years, registry checks annually)?", options: standardOptions },
  { id: "sl-5", question: "Do you maintain documented compatibility assessments before placements?", options: standardOptions },
  { id: "sl-6", question: "Are your respite care arrangements documented with trained backup providers identified?", options: standardOptions },
  { id: "sl-7", question: "Do you have a crisis intervention plan specific to each host home environment?", options: standardOptions },
  { id: "sl-8", question: "Is host family training documented (initial 16 hours + annual continuing education)?", options: standardOptions },
  { id: "sl-9", question: "Do you facilitate and document regular natural support network meetings?", options: standardOptions },
  { id: "sl-10", question: "Is your agency oversight structure clear with assigned coordinators for each host home?", options: standardOptions },
];

// Independent Provider - Purple
const independentQuestions: AssessmentQuestion[] = [
  { id: "ip-1", question: "Do you have current Independent Provider certification under OAC 5123-2-03?", options: standardOptions },
  { id: "ip-2", question: "Is your service documentation template capturing all required billable activity elements?", options: standardOptions },
  { id: "ip-3", question: "Do you maintain a separate business account with proper financial record-keeping?", options: standardOptions },
  { id: "ip-4", question: "Are your required training certifications current (First Aid, CPR, Rights, Abuse Prevention)?", options: standardOptions },
  { id: "ip-5", question: "Do you have documented backup provider arrangements for emergencies or time off?", options: standardOptions },
  { id: "ip-6", question: "Is your EVV (Electronic Visit Verification) system properly configured and used consistently?", options: standardOptions },
  { id: "ip-7", question: "Do you participate in ISP team meetings and document your input professionally?", options: standardOptions },
  { id: "ip-8", question: "Are your liability insurance and bonding requirements current and documented?", options: standardOptions },
  { id: "ip-9", question: "Do you have a system for tracking authorization hours and avoiding over-billing?", options: standardOptions },
  { id: "ip-10", question: "Is your professional development plan documented with annual continuing education goals?", options: standardOptions },
];

// Agency Provider (Non-Medical) - Pink
const agencyQuestions: AssessmentQuestion[] = [
  { id: "ap-1", question: "Do you have current Agency Provider certification under OAC 5123-2-08?", options: standardOptions },
  { id: "ap-2", question: "Is your organizational chart current with clear reporting structures and span of control?", options: standardOptions },
  { id: "ap-3", question: "Do you have documented DSP recruitment, onboarding, and retention programs?", options: standardOptions },
  { id: "ap-4", question: "Is your training matrix tracking all staff credentials with expiration alerts?", options: standardOptions },
  { id: "ap-5", question: "Do you have a documented Quality Improvement Plan with measurable outcomes?", options: standardOptions },
  { id: "ap-6", question: "Are your billing procedures compliant with MCO/Medicaid requirements and audited regularly?", options: standardOptions },
  { id: "ap-7", question: "Do you maintain proper personnel files with all required documentation per OAC?", options: standardOptions },
  { id: "ap-8", question: "Is your incident management system tracking MUIs with root cause analysis?", options: standardOptions },
  { id: "ap-9", question: "Do you have documented supervision ratios and regular performance review cycles?", options: standardOptions },
  { id: "ap-10", question: "Is your family engagement protocol documented with regular satisfaction surveys?", options: standardOptions },
];

// Youth Housing - Teal
const youthHousingQuestions: AssessmentQuestion[] = [
  { id: "yh-1", question: "Do you have current ODJFS licensure for residential care under OAC 5101:2-9?", options: standardOptions },
  { id: "yh-2", question: "Are your trauma-informed care training requirements met for all staff (TCI, Handle with Care)?", options: standardOptions },
  { id: "yh-3", question: "Do you have documented transition planning protocols for youth aging out?", options: standardOptions },
  { id: "yh-4", question: "Is your educational coordination documented with school liaison relationships?", options: standardOptions },
  { id: "yh-5", question: "Do you maintain proper staff-to-youth ratios per licensing (awake night staff requirements)?", options: standardOptions },
  { id: "yh-6", question: "Are your behavior management plans trauma-informed with de-escalation focus?", options: standardOptions },
  { id: "yh-7", question: "Do you have documented family reunification or permanency planning processes?", options: standardOptions },
  { id: "yh-8", question: "Is your medication management system compliant with ODJFS requirements?", options: standardOptions },
  { id: "yh-9", question: "Do you conduct and document regular house meetings and youth feedback sessions?", options: standardOptions },
  { id: "yh-10", question: "Are your incident reporting and seclusion/restraint protocols ODJFS-compliant?", options: standardOptions },
];

// Home Health - Red
const homeHealthQuestions: AssessmentQuestion[] = [
  { id: "hh-1", question: "Do you have current ODH Home Health Agency licensure under OAC 3701-56?", options: standardOptions },
  { id: "hh-2", question: "Are your skilled nursing documentation requirements (OASIS assessments) being met?", options: standardOptions },
  { id: "hh-3", question: "Do you have current Medicare/Medicaid certification with Conditions of Participation met?", options: standardOptions },
  { id: "hh-4", question: "Is your clinical supervision structure compliant with nursing board requirements?", options: standardOptions },
  { id: "hh-5", question: "Do you maintain proper Plan of Care documentation with physician orders?", options: standardOptions },
  { id: "hh-6", question: "Is your infection control program documented with hand hygiene and PPE protocols?", options: standardOptions },
  { id: "hh-7", question: "Do you have a Quality Assessment and Performance Improvement (QAPI) program?", options: standardOptions },
  { id: "hh-8", question: "Are your aide competency evaluations documented (12-month requirement)?", options: standardOptions },
  { id: "hh-9", question: "Do you have documented emergency preparedness and patient discharge protocols?", options: standardOptions },
  { id: "hh-10", question: "Is your patient rights program documented with grievance procedures?", options: standardOptions },
];

// Medical Transportation (NEMT) - Amber
const nemtQuestions: AssessmentQuestion[] = [
  { id: "nemt-1", question: "Do you have current PUCO certification or ODM NEMT provider enrollment?", options: standardOptions },
  { id: "nemt-2", question: "Are all drivers background-checked with current licenses and medical certifications?", options: standardOptions },
  { id: "nemt-3", question: "Do you maintain vehicle inspection logs with proper maintenance documentation?", options: standardOptions },
  { id: "nemt-4", question: "Is your wheelchair-accessible vehicle equipment inspected and documented regularly?", options: standardOptions },
  { id: "nemt-5", question: "Do you have documented driver training for special needs passenger assistance?", options: standardOptions },
  { id: "nemt-6", question: "Is your trip documentation capturing all required Medicaid billing elements?", options: standardOptions },
  { id: "nemt-7", question: "Do you have proper insurance coverage documented (commercial vehicle, passenger liability)?", options: standardOptions },
  { id: "nemt-8", question: "Is your scheduling system tracking on-time performance metrics?", options: standardOptions },
  { id: "nemt-9", question: "Do you have documented protocols for medical emergencies during transport?", options: standardOptions },
  { id: "nemt-10", question: "Are your billing procedures compliant with MTM/Modivcare broker requirements?", options: standardOptions },
];

// Adult Day Services - Yellow
const adultDayQuestions: AssessmentQuestion[] = [
  { id: "ads-1", question: "Do you have current Adult Day Services certification under OAC 5123-2-08?", options: standardOptions },
  { id: "ads-2", question: "Is your activity programming documented with individual skill-building goals?", options: standardOptions },
  { id: "ads-3", question: "Do you maintain proper staff-to-participant ratios documented for each activity?", options: standardOptions },
  { id: "ads-4", question: "Are your health and safety protocols (dietary, medical, emergency) documented?", options: standardOptions },
  { id: "ads-5", question: "Do you have documented transportation procedures for participant pickup/dropoff?", options: standardOptions },
  { id: "ads-6", question: "Is your medication administration program compliant with DODD requirements?", options: standardOptions },
  { id: "ads-7", question: "Do you conduct and document regular community integration outings?", options: standardOptions },
  { id: "ads-8", question: "Are your attendance records and billing documentation audit-ready?", options: standardOptions },
  { id: "ads-9", question: "Do you have a documented behavior support program with trained staff?", options: standardOptions },
  { id: "ads-10", question: "Is your family communication system documented with regular progress updates?", options: standardOptions },
];

// Money Manager (Representative Payee) - Wallet
const moneyManagerQuestions: AssessmentQuestion[] = [
  { id: "mm-1", question: "Do you have current SSA organizational representative payee authorization?", options: standardOptions },
  { id: "mm-2", question: "Are your beneficiary accounting records compliant with SSA requirements (SA-6230)?", options: standardOptions },
  { id: "mm-3", question: "Do you maintain separate beneficiary accounts with proper fiduciary documentation?", options: standardOptions },
  { id: "mm-4", question: "Is your bonding and insurance coverage current per SSA and Ohio requirements?", options: standardOptions },
  { id: "mm-5", question: "Do you have documented procedures for beneficiary money requests and approvals?", options: standardOptions },
  { id: "mm-6", question: "Are your annual Representative Payee Reports filed timely and accurately?", options: standardOptions },
  { id: "mm-7", question: "Do you maintain documentation of beneficiary involvement in spending decisions?", options: standardOptions },
  { id: "mm-8", question: "Is your staff trained on SSA regulations and ethical standards?", options: standardOptions },
  { id: "mm-9", question: "Do you have documented internal audit procedures for account reconciliation?", options: standardOptions },
  { id: "mm-10", question: "Are your beneficiary contact records documented with regular check-ins?", options: standardOptions },
];

// Map provider types to their assessment data
export const providerAssessmentMap: Record<ServiceProviderTypeId, AssessmentQuestion[]> = {
  icf: icfQuestions,
  "group-home": groupHomeQuestions,
  "shared-living": sharedLivingQuestions,
  independent: independentQuestions,
  "agency-nonmed": agencyQuestions,
  "youth-housing": youthHousingQuestions,
  "home-health": homeHealthQuestions,
  "medical-transport": nemtQuestions,
  "adult-day": adultDayQuestions,
  "money-manager": moneyManagerQuestions,
  "vocational-hab": [
    { id: "vh-1", question: "Do you have documented pre-employment training curricula aligned with ISP employment goals?", options: standardOptions },
    { id: "vh-2", question: "Are your job coaching staff trained in task analysis and systematic instruction methods?", options: standardOptions },
    { id: "vh-3", question: "Do you maintain employer partnership agreements with community businesses?", options: standardOptions },
    { id: "vh-4", question: "Is your employment outcomes data tracked and reported per DODD requirements?", options: standardOptions },
    { id: "vh-5", question: "Do you have a documented process for matching individuals to job opportunities based on interests and abilities?", options: standardOptions },
    { id: "vh-6", question: "Are your vocational assessments conducted using standardized instruments?", options: standardOptions },
    { id: "vh-7", question: "Do you maintain documentation of community-based work experiences and internships?", options: standardOptions },
    { id: "vh-8", question: "Is your staff trained on benefits counseling to address SSI/SSDI work incentives?", options: standardOptions },
    { id: "vh-9", question: "Do you have a quality improvement process for employment retention rates?", options: standardOptions },
    { id: "vh-10", question: "Are your billing practices aligned with DODD vocational habilitation service codes and unit requirements?", options: standardOptions },
  ],
};

// Default/generic questions for when no provider is selected
export const genericAssessmentQuestions: AssessmentQuestion[] = [
  { id: "gen-1", question: "How often do you review service documentation for completeness?", options: [
    { label: "Daily", score: 3 },
    { label: "Weekly", score: 2 },
    { label: "Monthly", score: 1 },
    { label: "Rarely", score: 0 },
  ]},
  { id: "gen-2", question: "Do you have a system for tracking training expirations?", options: [
    { label: "Yes, automated alerts", score: 3 },
    { label: "Yes, manual tracking", score: 2 },
    { label: "Somewhat", score: 1 },
    { label: "No system", score: 0 },
  ]},
  { id: "gen-3", question: "How prepared are you for an unannounced site visit?", options: [
    { label: "Always ready", score: 3 },
    { label: "Mostly ready", score: 2 },
    { label: "Would need time", score: 1 },
    { label: "Not prepared", score: 0 },
  ]},
  { id: "gen-4", question: "How do you handle MUI reporting?", options: [
    { label: "Immediate & documented", score: 3 },
    { label: "Same-day reporting", score: 2 },
    { label: "Within timeframe", score: 1 },
    { label: "Inconsistent", score: 0 },
  ]},
  { id: "gen-5", question: "How current are your ISP documents?", options: [
    { label: "Always current", score: 3 },
    { label: "Mostly current", score: 2 },
    { label: "Some outdated", score: 1 },
    { label: "Many outdated", score: 0 },
  ]},
  { id: "gen-6", question: "How do you verify staff-to-individual ratios?", options: [
    { label: "Real-time tracking", score: 3 },
    { label: "Daily verification", score: 2 },
    { label: "Periodic checks", score: 1 },
    { label: "No formal process", score: 0 },
  ]},
  { id: "gen-7", question: "How do you handle medication administration records?", options: [
    { label: "Electronic, real-time", score: 3 },
    { label: "Paper, same-day", score: 2 },
    { label: "Completed later", score: 1 },
    { label: "Often delayed", score: 0 },
  ]},
  { id: "gen-8", question: "How do you track and address individual rights restrictions?", options: [
    { label: "Formal committee review", score: 3 },
    { label: "Documented process", score: 2 },
    { label: "Informal tracking", score: 1 },
    { label: "No formal process", score: 0 },
  ]},
  { id: "gen-9", question: "How do you ensure billing documentation matches services provided?", options: [
    { label: "Daily reconciliation", score: 3 },
    { label: "Weekly review", score: 2 },
    { label: "Monthly audit", score: 1 },
    { label: "Rarely verified", score: 0 },
  ]},
  { id: "gen-10", question: "How do you conduct internal quality assurance reviews?", options: [
    { label: "Scheduled & documented", score: 3 },
    { label: "Regular but informal", score: 2 },
    { label: "Occasional", score: 1 },
    { label: "None conducted", score: 0 },
  ]},
];

// Helper function to get assessment questions for a provider type
export function getAssessmentQuestionsForProvider(providerType: ProviderTypeId | null): AssessmentQuestion[] {
  if (!providerType) return genericAssessmentQuestions;
  return providerAssessmentMap[providerType] || genericAssessmentQuestions;
}
