/**
 * Demo data for ODH/ODJFS/ODM integration pages
 * Includes realistic scenarios, pitfalls, and workflow guidance
 */

import { addDays, addMonths, subDays, subMonths, format } from "date-fns";

const today = new Date();

// Demo ODH Licenses
export const DEMO_ODH_LICENSES = [
  {
    id: "demo-license-1",
    license_type: "HEA-0411",
    license_number: "HHA-2024-00847",
    business_name: "Sunrise Home Health Agency",
    license_status: "active",
    issue_date: format(subMonths(today, 10), "yyyy-MM-dd"),
    expiration_date: format(addMonths(today, 2), "yyyy-MM-dd"),
    renewal_due_date: format(addDays(today, 30), "yyyy-MM-dd"),
    notes: "Primary home health agency license",
    isDemo: true,
  },
  {
    id: "demo-license-2",
    license_type: "HEA-0412",
    license_number: "HC-2023-01234",
    business_name: "Sunrise Home Care Services",
    license_status: "active",
    issue_date: format(subMonths(today, 18), "yyyy-MM-dd"),
    expiration_date: format(addMonths(today, 6), "yyyy-MM-dd"),
    notes: "Non-medical home care services",
    isDemo: true,
  },
  {
    id: "demo-license-3",
    license_type: "HEA-0414",
    license_number: "PASS-2024-00156",
    business_name: "Sunrise PASSPORT Services",
    license_status: "pending",
    application_date: format(subDays(today, 45), "yyyy-MM-dd"),
    notes: "PASSPORT waiver certification pending approval",
    isDemo: true,
  },
];

// Demo MCO Credentials
export const DEMO_MCO_CREDENTIALS = [
  {
    id: "demo-mco-1",
    mco_name: "Buckeye Health Plan",
    mco_provider_id: "BHP-78432",
    npi: "1234567890",
    application_status: "approved",
    application_date: format(subMonths(today, 8), "yyyy-MM-dd"),
    approval_date: format(subMonths(today, 6), "yyyy-MM-dd"),
    expiration_date: format(addMonths(today, 18), "yyyy-MM-dd"),
    caqh_id: "12345678",
    portal_url: "https://www.buckeyehealthplan.com/providers.html",
    contact_name: "Provider Relations",
    contact_phone: "1-866-246-4358",
    isDemo: true,
  },
  {
    id: "demo-mco-2",
    mco_name: "CareSource",
    mco_provider_id: "CS-99281",
    npi: "1234567890",
    application_status: "approved",
    approval_date: format(subMonths(today, 12), "yyyy-MM-dd"),
    expiration_date: format(addDays(today, 45), "yyyy-MM-dd"), // Expiring soon!
    caqh_id: "12345678",
    portal_url: "https://www.caresource.com/providers/",
    isDemo: true,
  },
  {
    id: "demo-mco-3",
    mco_name: "Molina Healthcare",
    mco_provider_id: "MOL-45621",
    application_status: "pending_review",
    application_date: format(subDays(today, 30), "yyyy-MM-dd"),
    portal_url: "https://www.molinahealthcare.com/providers/",
    notes: "Waiting for site visit scheduling",
    isDemo: true,
  },
  {
    id: "demo-mco-4",
    mco_name: "UnitedHealthcare Community Plan",
    application_status: "in_progress",
    application_date: format(subDays(today, 14), "yyyy-MM-dd"),
    portal_url: "https://www.uhccommunityplan.com/oh/providers",
    notes: "Submitted application, gathering documents",
    isDemo: true,
  },
  {
    id: "demo-mco-5",
    mco_name: "Aetna Better Health of Ohio",
    application_status: "not_started",
    portal_url: "https://www.aetnabetterhealth.com/ohio/providers",
    isDemo: true,
  },
  {
    id: "demo-mco-6",
    mco_name: "AmeriHealth Caritas Ohio",
    application_status: "not_started",
    portal_url: "https://www.amerihealthcaritasoh.com/provider/",
    isDemo: true,
  },
];

// Demo ODJFS Compliance Events
export const DEMO_ODJFS_EVENTS = [
  {
    id: "demo-event-1",
    event_type: "reporting_deadline",
    event_name: "ODJFS Provider Cost Report",
    description: "Annual cost report submission for Medicaid reimbursement",
    agency_source: "ODJFS",
    due_date: format(addDays(today, 21), "yyyy-MM-dd"),
    status: "upcoming",
    recurrence_pattern: "annually",
    related_url: "https://medicaid.ohio.gov/resources-for-providers/billing/cost-reports",
    isDemo: true,
  },
  {
    id: "demo-event-2",
    event_type: "certification",
    event_name: "CAQH ProView Attestation",
    description: "Quarterly CAQH profile attestation required by MCOs",
    agency_source: "CAQH",
    due_date: format(addDays(today, 7), "yyyy-MM-dd"),
    status: "upcoming",
    recurrence_pattern: "quarterly",
    related_url: "https://proview.caqh.org/",
    isDemo: true,
  },
  {
    id: "demo-event-3",
    event_type: "renewal",
    event_name: "Home Health Agency License Renewal (HEA-0411)",
    description: "Annual ODH license renewal for Medicare-certified home health agencies",
    agency_source: "ODH",
    due_date: format(addMonths(today, 2), "yyyy-MM-dd"),
    status: "upcoming",
    recurrence_pattern: "annually",
    related_url: "https://odh.ohio.gov/know-our-programs/health-care-facility-regulation/home-health-hospice",
    isDemo: true,
  },
  {
    id: "demo-event-4",
    event_type: "reporting_deadline",
    event_name: "ODM EVV Data Submission",
    description: "Monthly EVV data aggregation submission to Ohio Medicaid",
    agency_source: "ODM",
    due_date: format(subDays(today, 3), "yyyy-MM-dd"),
    status: "overdue",
    recurrence_pattern: "monthly",
    related_url: "https://medicaid.ohio.gov/providers/evv",
    isDemo: true,
  },
  {
    id: "demo-event-5",
    event_type: "training",
    event_name: "ODJFS Required In-Service Training",
    description: "12-hour annual in-service training requirement for home health aides",
    agency_source: "ODJFS",
    due_date: format(addMonths(today, 4), "yyyy-MM-dd"),
    status: "upcoming",
    recurrence_pattern: "annually",
    isDemo: true,
  },
  {
    id: "demo-event-6",
    event_type: "audit",
    event_name: "ODM Program Integrity Audit Prep",
    description: "Maintain documentation for potential Medicaid program integrity audits",
    agency_source: "ODM",
    due_date: format(addMonths(today, 1), "yyyy-MM-dd"),
    status: "upcoming",
    recurrence_pattern: "quarterly",
    isDemo: true,
  },
];

// ODH Licensure Scenarios
export const ODH_SCENARIOS = [
  {
    id: "scenario-1",
    title: "New Agency License Application",
    situation: "You're starting a new home health agency and need to obtain your initial ODH license (HEA-0411).",
    challenge: "The application process takes 90-120 days and requires specific documentation.",
    correctAction: "Submit application at least 4 months before planned launch, complete pre-licensure survey, ensure administrator meets qualifications (RN with 2+ years experience).",
    incorrectAction: "Waiting until you have clients lined up before starting the application process.",
    outcome: "Proper planning prevents delays. Starting early allows time for corrections if ODH requests additional information.",
    pitfall: "Many new agencies underestimate the timeline and lose their first clients to competitors.",
  },
  {
    id: "scenario-2",
    title: "License Renewal with Deficiencies",
    situation: "Your renewal survey revealed 3 deficiencies related to documentation and staff training.",
    challenge: "You have 10 days to submit a Plan of Correction (POC) and demonstrate compliance.",
    correctAction: "Immediately review the Statement of Deficiencies, create specific POCs with realistic timelines, assign responsible staff, and document all corrective actions.",
    incorrectAction: "Submitting a generic POC without specific corrective measures or timelines.",
    outcome: "A thorough POC shows ODH you understand the issues and have concrete steps to prevent recurrence.",
    pitfall: "Vague POCs lead to follow-up surveys and potential license suspension.",
  },
  {
    id: "scenario-3",
    title: "Expanding Services (Adding PASSPORT)",
    situation: "Your home health agency wants to add Ohio PASSPORT waiver services.",
    challenge: "PASSPORT requires separate certification and enrollment with Area Agencies on Aging.",
    correctAction: "Apply for PASSPORT certification (HEA-0414), complete AAA enrollment, train staff on PASSPORT-specific documentation requirements.",
    incorrectAction: "Assuming your existing HHA license covers waiver services.",
    outcome: "Proper PASSPORT enrollment opens access to waiver population and diversifies revenue.",
    pitfall: "Providing PASSPORT services without proper certification results in claim denials and potential fraud investigation.",
  },
];

// MCO Credentialing Scenarios
export const MCO_SCENARIOS = [
  {
    id: "mco-scenario-1",
    title: "Initial MCO Credentialing",
    situation: "You're a newly licensed agency starting the MCO credentialing process.",
    challenge: "Each Ohio MCO has different requirements and timelines (60-180 days).",
    correctAction: "Complete CAQH ProView first, then submit to all 6 MCOs simultaneously. Track each application separately and respond to requests within 48 hours.",
    incorrectAction: "Credentialing with MCOs one at a time sequentially.",
    outcome: "Parallel applications mean you can start seeing patients from multiple MCOs within 3-4 months rather than 12+ months.",
    pitfall: "Most new agencies only credential with 1-2 MCOs, missing 60% of potential patients.",
  },
  {
    id: "mco-scenario-2",
    title: "CAQH Attestation Lapse",
    situation: "You forgot to re-attest your CAQH profile and it's been 125 days since your last attestation.",
    challenge: "MCOs require CAQH attestation every 120 days. Lapsed profiles can trigger credentialing suspension.",
    correctAction: "Log into CAQH immediately, update any changed information, and re-attest. Contact each MCO's provider relations to confirm your status.",
    incorrectAction: "Assuming the lapse won't affect your credentialing status.",
    outcome: "Quick action prevents claims from being denied due to inactive credentialing.",
    pitfall: "Some MCOs auto-terminate providers with lapsed CAQH, requiring full re-credentialing (90+ days).",
  },
  {
    id: "mco-scenario-3",
    title: "Recredentialing Deadline Approaching",
    situation: "Your CareSource credentialing expires in 60 days and you haven't started the recredentialing process.",
    challenge: "Recredentialing requires updated documentation and can take 30-60 days.",
    correctAction: "Submit recredentialing application immediately, update any changed information (address, staff, services), ensure all current credentials and licenses are uploaded.",
    incorrectAction: "Waiting until closer to the expiration date to begin.",
    outcome: "Starting early ensures no gap in credentialing and uninterrupted claims payment.",
    pitfall: "Gaps in credentialing mean you can't bill for services during that period—even if services were provided.",
  },
];

// ODJFS Compliance Scenarios
export const ODJFS_SCENARIOS = [
  {
    id: "odjfs-scenario-1",
    title: "EVV Non-Compliance Notice",
    situation: "You received an ODM notice that your EVV compliance rate is 78% (below the 90% threshold).",
    challenge: "Continued non-compliance results in claims being denied and potential provider agreement termination.",
    correctAction: "Audit all visits with missing EVV data, implement real-time monitoring, retrain staff on proper clock-in/out procedures, consider GPS verification.",
    incorrectAction: "Disputing the compliance rate without investigating root causes.",
    outcome: "Addressing EVV compliance quickly prevents payment recoupment and maintains your provider status.",
    pitfall: "Ohio can recoup payments for visits without compliant EVV data retroactively.",
  },
  {
    id: "odjfs-scenario-2",
    title: "Background Check Expiration",
    situation: "Three of your caregivers have background checks expiring this month.",
    challenge: "Ohio requires current background checks for all staff with individual contact. Expired checks = can't work with individuals.",
    correctAction: "Initiate RAPBACK renewal 60 days before expiration, schedule BCI/FBI fingerprinting, ensure continuous compliance tracking.",
    incorrectAction: "Letting caregivers continue working while renewals are 'in process.'",
    outcome: "Proactive renewal prevents service disruption and maintains compliance.",
    pitfall: "DODD surveys specifically check background check dates. Expired checks result in immediate deficiency.",
  },
  {
    id: "odjfs-scenario-3",
    title: "Cost Report Deadline",
    situation: "The annual ODJFS provider cost report is due in 30 days.",
    challenge: "Cost reports affect your reimbursement rates and require detailed financial documentation.",
    correctAction: "Gather all financial statements, payroll records, and expense documentation. Work with your accountant to ensure accuracy before submission.",
    incorrectAction: "Rushing the report at the last minute with incomplete data.",
    outcome: "Accurate cost reports ensure appropriate reimbursement and avoid audit triggers.",
    pitfall: "Inaccurate cost reports can trigger full financial audits and rate adjustments.",
  },
];

// Common Pitfalls across all modules
export const COMMON_PITFALLS = [
  {
    id: "pitfall-1",
    category: "Licensure",
    title: "Administrator Qualification Gap",
    description: "Many home health agencies hire administrators who don't meet Ohio's RN with 2+ years home health experience requirement.",
    consequence: "License application denial or deficiency on survey.",
    prevention: "Verify credentials before hire. Keep documentation of qualifying experience.",
    icon: "FileCheck",
  },
  {
    id: "pitfall-2",
    category: "MCO Credentialing",
    title: "CAQH Profile Incomplete",
    description: "Incomplete CAQH profiles delay credentialing with all MCOs since they all pull from CAQH.",
    consequence: "Credentialing delays of 60+ days per missing document.",
    prevention: "Complete CAQH 100% before applying to any MCO. Verify all documents are uploaded and current.",
    icon: "Users",
  },
  {
    id: "pitfall-3",
    category: "Billing",
    title: "Authorization Expiration",
    description: "Continuing services after prior authorization expires without renewal.",
    consequence: "Claims denied for all services after expiration date. Cannot bill retroactively.",
    prevention: "Track authorization end dates. Request renewals 30 days before expiration.",
    icon: "CreditCard",
  },
  {
    id: "pitfall-4",
    category: "Compliance",
    title: "EVV Exceptions Not Documented",
    description: "Failing to document legitimate EVV exceptions (landline issues, emergency visits).",
    consequence: "Low EVV compliance rate despite valid visits.",
    prevention: "Document all exceptions in real-time. Use EVV exception reports properly.",
    icon: "Smartphone",
  },
  {
    id: "pitfall-5",
    category: "Training",
    title: "In-Service Training Gaps",
    description: "Not tracking the 12-hour annual in-service requirement for each aide.",
    consequence: "Survey deficiency, potential aide decertification.",
    prevention: "Track training hours per aide. Schedule monthly in-service sessions.",
    icon: "GraduationCap",
  },
  {
    id: "pitfall-6",
    category: "Documentation",
    title: "Plan of Care Signature Missing",
    description: "Providing services without physician-signed Plan of Care.",
    consequence: "100% of claims denied for that patient until POC is signed.",
    prevention: "Never start services without signed POC. Track pending signatures daily.",
    icon: "FileText",
  },
];

// Workflow guidance
export const WORKFLOW_GUIDANCE = {
  newAgencyTimeline: [
    { month: 1, tasks: ["Begin ODH license application", "Secure location", "Hire qualified administrator"] },
    { month: 2, tasks: ["Complete CAQH ProView profile", "Apply for NPI", "Start MCO applications"] },
    { month: 3, tasks: ["ODH pre-licensure survey", "Complete MCO credentialing paperwork", "Set up EVV system"] },
    { month: 4, tasks: ["Receive ODH license", "MCO credentialing approvals begin", "Hire and train initial staff"] },
    { month: 5, tasks: ["Final MCO approvals", "Begin accepting referrals", "First billing cycle"] },
  ],
  monthlyChecklist: [
    "Verify all staff background checks are current",
    "Re-attest CAQH if due (every 120 days)",
    "Review EVV compliance rate",
    "Check authorization expiration dates",
    "Submit any pending billing",
    "Update compliance calendar",
  ],
  quarterlyChecklist: [
    "CAQH attestation",
    "Review MCO contract terms",
    "Staff training hours audit",
    "Documentation quality review",
    "Emergency preparedness drill",
  ],
  annualChecklist: [
    "ODH license renewal",
    "ODJFS cost report submission",
    "MCO recredentialing",
    "Policy and procedure review",
    "HIPAA training refresh",
    "Emergency plan update",
  ],
};

export const TOOLS_REFERENCE = [
  {
    id: "tool-1",
    name: "ODH eLicense Portal",
    description: "Apply for and renew home health licenses",
    url: "https://elicense.ohio.gov/",
    whenToUse: "Initial application, renewals, status checks, address changes",
  },
  {
    id: "tool-2",
    name: "CAQH ProView",
    description: "Centralized credentialing profile used by all MCOs",
    url: "https://proview.caqh.org/",
    whenToUse: "Before applying to MCOs, quarterly attestation, any practice changes",
  },
  {
    id: "tool-3",
    name: "Ohio MITS Portal",
    description: "Ohio Medicaid billing and claims submission",
    url: "https://ohiomits.com/",
    whenToUse: "FFS billing, eligibility verification, remittance downloads",
  },
  {
    id: "tool-4",
    name: "BCII/Webcheck",
    description: "Ohio Bureau of Criminal Investigation background checks",
    url: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck",
    whenToUse: "New hire background checks, renewals via RAPBACK",
  },
  {
    id: "tool-5",
    name: "ODM EVV Portal",
    description: "Electronic Visit Verification compliance tracking",
    url: "https://medicaid.ohio.gov/providers/evv",
    whenToUse: "Review EVV compliance reports, submit exception documentation",
  },
];
