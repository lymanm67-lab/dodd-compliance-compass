import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  FileText, DollarSign, CheckCircle2, AlertTriangle, ExternalLink,
  Clock, Building2, Users, Calculator, Shield, HelpCircle, ArrowRight,
  CreditCard, Truck, BookOpen, Lightbulb, XCircle, Mail, Monitor,
  ClipboardList, Banknote, UserCheck, Stethoscope, Timer
} from "lucide-react";
import { TextToSpeech } from "@/components/TextToSpeech";

// ---------- WAIVER BILLING TOPICS ----------

const billingTopics = [
  {
    id: "billing-claims-overview",
    title: "Billing and Claims – Overview",
    icon: ClipboardList,
    color: "sky",
    summary: "Providers are reimbursed when services are on an approved ISP, authorized in PAWS, the provider is DODD-certified, the service was delivered, and claims are filed within 350 days.",
    keyFacts: [
      "Services must be identified on an approved Individual Service Plan (ISP)",
      "Services must be recommended for payment through PAWS",
      "Provider must be certified by DODD to provide the service",
      "Service must have actually been provided before billing",
      "Claims must be submitted within 350 days of the date of service",
    ],
    steps: [
      { step: "Verify ISP Approval", detail: "Confirm the service is listed on the individual's approved ISP before delivering it." },
      { step: "Check PAWS Authorization", detail: "Verify the service is authorized in PAWS and units/dates are correct. Providers have read-only access to PAWS." },
      { step: "Confirm DODD Certification", detail: "Ensure your agency is currently certified by DODD to provide the specific service." },
      { step: "Deliver & Document Service", detail: "Provide the service and maintain documentation stored in an accessible location for 6+ years." },
      { step: "Submit Claim via eMBS", detail: "Log into eMBS, navigate to Single Claim Entry, and enter contract number, Medicaid recipient number, service date, code, and units." },
      { step: "Review Weekly Reports", detail: "Check eMBS every Friday for Billed Claims, Error Detail, and Invoice reports." },
    ],
    pitfalls: [
      "Submitting after the 350-day filing deadline — no extensions",
      "Billing for services not on the individual's approved ISP",
      "Not maintaining service documentation for the required 6-year retention period",
      "Failing to verify PAWS authorization before providing services",
      "Not using PAWS to verify waiver enrollment status before delivering services",
    ],
    resources: [
      { title: "DODD Billing & Claims", url: "https://dodd.ohio.gov/providers/billing" },
      { title: "Billing & Documentation Training (MyLearning)", url: "https://dodd.ohio.gov/providers/billing" },
    ],
  },
  {
    id: "submitting-claims",
    title: "Submitting Claims – Step by Step",
    icon: FileText,
    color: "blue",
    summary: "Use eMBS Single Claim Entry to submit claims. You need your final approval letter and Security Affidavit login credentials. Submit on Mon/Tue — Wednesday noon is the weekly cutoff.",
    keyFacts: [
      "Access eMBS via the DODD Portal using your OH|ID",
      "If eMBS is not visible, add it through the portal's App Store",
      "Submit claims by Wednesday at 12:00 PM (noon) EST for that week's processing",
      "Best practice: submit on Mondays or Tuesdays to allow time for error correction",
      "Claims are continuously picked up for processing each Wednesday until noon",
    ],
    steps: [
      { step: "Pre-Submission Verification", detail: "Verify: services are on the approved ISP, authorized in PAWS, you are certified, service was provided, and documentation is on file." },
      { step: "Log into DODD Portal", detail: "Use your OH|ID to log in to the DODD Portal. Navigate to the eMBS application." },
      { step: "Select Single Claim Entry", detail: "Go to Billing Submissions → Single Claim Entry." },
      { step: "Enter Required Fields", detail: "Contract Number (7-digit), Medicaid Recipient Number (12-digit), Recipient Name (first initial + first 5 letters of last name), Service Date, Service Code (from PAWS/cost projection), and Units of Service." },
      { step: "Submit Claim", detail: "Click Submit Claim. A green confirmation message confirms successful submission." },
      { step: "Review Billed Claims Report (Friday)", detail: "Check eMBS → Provider Weekly Reports → BILLED_CLAIM to confirm claims were received." },
      { step: "Check for Errors (Friday)", detail: "Review ERROR_DETAIL report for failed claims and the reason (unit conflicts, invalid Medicaid numbers, etc.)." },
      { step: "Review Invoice (13 days later)", detail: "Invoice Report shows approved payment amount. Available the 2nd Monday after your billed report." },
    ],
    pitfalls: [
      "Missing the Wednesday noon cutoff — claims roll to the next week",
      "Entering wrong Medicaid Recipient Number (must be exactly 12 digits)",
      "Using incorrect Recipient Name format (first initial + 5 letters of last name)",
      "Not checking ERROR_DETAIL report — errors accumulate silently",
      "Submitting duplicate claims for the same date/service/individual",
    ],
    resources: [
      { title: "DODD Submitting Claims", url: "https://dodd.ohio.gov/providers/billing" },
      { title: "eMBS Application", url: "https://embs.odjfs.state.oh.us" },
    ],
  },
  {
    id: "billing-agent",
    title: "Billing Agent",
    icon: UserCheck,
    color: "purple",
    summary: "Instead of submitting claims on their own, providers may contract with a billing agent to submit claims on their behalf. This can be especially helpful for smaller agencies without dedicated billing staff.",
    keyFacts: [
      "A billing agent submits claims to eMBS on the provider's behalf",
      "The provider remains responsible for claim accuracy and compliance",
      "Billing agent must be set up and authorized in eMBS",
      "Common for small to mid-size agencies to use billing agents",
      "For complex billing needs, a DODD-authorized billing agent is recommended",
    ],
    steps: [
      { step: "Select a Billing Agent", detail: "Choose a billing agent experienced with Ohio DODD waiver services and eMBS system." },
      { step: "Execute a Contract", detail: "Sign a formal agreement outlining responsibilities, fees, and compliance obligations." },
      { step: "Set Up in eMBS", detail: "Register the billing agent in eMBS and authorize them to submit claims under your provider number." },
      { step: "Provide Service Documentation", detail: "Send complete service records, EVV data, and authorization details to your billing agent promptly." },
      { step: "Review Submitted Claims", detail: "Regularly review claims your agent submits to ensure accuracy. You are ultimately responsible." },
    ],
    pitfalls: [
      "Assuming the billing agent is responsible for compliance — the provider always is",
      "Not reviewing claims before or after submission",
      "Delays in sending documentation to the billing agent, causing late filing",
      "Not verifying the agent is properly set up in eMBS",
    ],
    resources: [
      { title: "DODD Billing Agent Info", url: "https://dodd.ohio.gov/providers/billing" },
    ],
  },
  {
    id: "evv",
    title: "Electronic Visit Verification (EVV)",
    icon: Monitor,
    color: "green",
    summary: "EVV is required under the 21st Century Cures Act (2016). States must implement an electronic system to verify certain home and community-based services were delivered to continue receiving federal financial support.",
    keyFacts: [
      "Federal mandate under the 21st Century Cures Act",
      "Verifies: who provided the service, who received it, when, where, and what was done",
      "Required for personal care and home health services",
      "Ohio uses approved EVV vendors (Sandata, HHAeXchange, etc.)",
      "EVV data must match claims — mismatches cause denials",
    ],
    steps: [
      { step: "Select Approved EVV Vendor", detail: "Choose from Ohio-approved EVV systems. Most agencies use Sandata or HHAeXchange." },
      { step: "Set Up Caregiver Profiles", detail: "Register all DSPs/caregivers in the EVV system with correct credentials and NPI linkage." },
      { step: "Train DSPs on Clock-In/Out", detail: "DSPs must clock in at service start and clock out at end. GPS verifies location." },
      { step: "Resolve Exceptions Within 48 Hours", detail: "Any EVV mismatches (GPS, time, caregiver) should be resolved in the EVV system within 48 hours." },
      { step: "Match EVV to Claims", detail: "Before submitting claims, verify EVV records match service documentation and dates." },
      { step: "Maintain EVV Records", detail: "Keep all EVV records for audit purposes. Non-compliance can result in claim denials and penalties." },
    ],
    pitfalls: [
      "DSPs forgetting to clock in or out — most common EVV issue",
      "GPS not enabled on the DSP's device, causing location verification failure",
      "Not resolving EVV exceptions promptly (48-hour window)",
      "EVV records not matching submitted claim dates/times",
      "Using a non-approved EVV vendor",
    ],
    resources: [
      { title: "Ohio EVV Information", url: "https://dodd.ohio.gov/providers/billing" },
      { title: "21st Century Cures Act", url: "https://www.congress.gov/bill/114th-congress/house-bill/34" },
    ],
  },
  {
    id: "fix-billing",
    title: "How Do I Fix My Billing?",
    icon: AlertTriangle,
    color: "amber",
    summary: "Found an error in a claim you've submitted? Don't panic. DODD provides processes to correct, void, or adjust claims that were submitted with errors.",
    keyFacts: [
      "Claim corrections can be made through eMBS",
      "You can void a paid claim and resubmit a corrected one",
      "Adjustments must be made within the filing deadline",
      "Common fixes: wrong service code, wrong dates, wrong units, wrong individual",
    ],
    steps: [
      { step: "Identify the Error", detail: "Review the weekly ERROR_DETAIL report in eMBS to identify what went wrong — denied claims show reason codes." },
      { step: "Determine Fix Type", detail: "Decide if you need to void and resubmit, adjust the claim, or submit a new corrected claim." },
      { step: "Void the Original (if needed)", detail: "In eMBS, void the incorrect claim. This reverses the payment for that claim." },
      { step: "Submit Corrected Claim", detail: "Enter the corrected claim with accurate information. Use the same service dates." },
      { step: "Verify Correction", detail: "Check the next weekly report to confirm the corrected claim was accepted and processed." },
    ],
    pitfalls: [
      "Waiting too long to fix — still subject to the 350-day filing deadline",
      "Voiding a claim but forgetting to resubmit the correction",
      "Not checking that the correction was actually accepted",
      "Fixing the claim but not fixing the underlying documentation",
    ],
    resources: [
      { title: "DODD Fix Billing Guide", url: "https://dodd.ohio.gov/providers/billing" },
    ],
  },
  {
    id: "mrc",
    title: "Monthly Rate Calculator (MRC)",
    icon: Calculator,
    color: "cyan",
    summary: "The Monthly Rate Calculator is part of the Medicaid Service System and projects costs and service hours for billing. It helps providers and county boards estimate monthly service costs.",
    keyFacts: [
      "Part of the Medicaid Service System",
      "Projects costs and service hours for billing",
      "Used for budget planning and rate estimation",
      "Helps determine monthly billing amounts based on authorized services",
    ],
    steps: [
      { step: "Access the MRC", detail: "Log into the Medicaid Service System to access the Monthly Rate Calculator tool." },
      { step: "Select Individual & Services", detail: "Choose the individual and their authorized waiver services to calculate rates." },
      { step: "Review Projected Costs", detail: "The MRC calculates projected monthly costs based on authorized service hours and rates." },
      { step: "Use for Budget Planning", detail: "Apply MRC projections to your agency's financial planning and cash flow forecasting." },
    ],
    pitfalls: [
      "Relying solely on MRC without checking actual PAWS authorizations",
      "Not updating MRC calculations when service authorizations change",
      "Confusing MRC projections with actual billable amounts",
    ],
    resources: [
      { title: "DODD MRC Information", url: "https://dodd.ohio.gov/providers/billing" },
    ],
  },
  {
    id: "nursing",
    title: "Nursing Services Billing",
    icon: Stethoscope,
    color: "rose",
    summary: "Nursing services support individuals who have different nursing needs. Billing for nursing follows specific DODD guidelines with distinct service codes and documentation requirements.",
    keyFacts: [
      "Covers skilled nursing, delegated nursing, and nursing assessment services",
      "Requires specific nursing credentials and documentation",
      "Uses distinct service codes from other waiver services",
      "Authorization through PAWS is required before service delivery",
    ],
    steps: [
      { step: "Verify Nursing Authorization", detail: "Confirm PAWS authorization for the specific nursing service type and units." },
      { step: "Deliver Nursing Service", detail: "Provide nursing care per the individual's health care plan and ISP requirements." },
      { step: "Document Clinical Notes", detail: "Complete detailed clinical nursing notes including assessments, interventions, and outcomes." },
      { step: "Submit Claim with Nursing Codes", detail: "Bill through eMBS using the correct nursing procedure codes and modifiers." },
      { step: "Maintain Clinical Records", detail: "Keep all nursing documentation for audit. Nursing claims are frequently audited." },
    ],
    pitfalls: [
      "Billing nursing services without proper nursing credentials on file",
      "Using incorrect nursing service codes or modifiers",
      "Inadequate clinical documentation to support the service",
      "Not separating delegated nursing from skilled nursing billing",
    ],
    resources: [
      { title: "DODD Nursing Services", url: "https://dodd.ohio.gov/providers/billing" },
    ],
  },
  {
    id: "overtime-ip",
    title: "Overtime: Independent Providers",
    icon: Clock,
    color: "orange",
    summary: "DODD makes overtime payments to eligible independent providers who bill for more than 40 hours or 160 15-minute units in a workweek. This ensures fair compensation for high-volume providers.",
    keyFacts: [
      "Overtime kicks in after 40 hours (160 15-minute units) per workweek",
      "DODD automatically calculates and pays overtime for independent providers",
      "Applies to eligible waiver services billed through eMBS",
      "Independent providers don't need to request overtime — it's automatic",
      "Workweek is defined as Sunday through Saturday",
    ],
    steps: [
      { step: "Bill Normally Through eMBS", detail: "Submit all claims for services provided, regardless of total hours. Don't split claims to avoid overtime." },
      { step: "DODD Calculates Overtime", detail: "The system automatically identifies weeks where you billed more than 40 hours of eligible services." },
      { step: "Overtime Payment Issued", detail: "Additional overtime payment is processed and sent to you. Check eMBS for payment details." },
      { step: "Verify Payment", detail: "Review your payment records to ensure overtime was correctly calculated for all applicable weeks." },
    ],
    pitfalls: [
      "Splitting claims across weeks to avoid appearing over 40 hours — this is a compliance issue",
      "Not understanding the Sunday-Saturday workweek definition",
      "Assuming overtime applies to agency DSPs (it doesn't — this is for independent providers only)",
      "Not checking that overtime payments were processed correctly",
    ],
    resources: [
      { title: "DODD Overtime Policy", url: "https://dodd.ohio.gov/providers/billing" },
    ],
  },
  {
    id: "paws",
    title: "PAWS – Payment Authorization for Waiver Services",
    icon: Shield,
    color: "indigo",
    summary: "PAWS authorizes waiver services for payment. County Board users in eMBS can access PAWSRULE_EXCEPTIONS reports showing paid claims not supported by a current PAWS plan.",
    keyFacts: [
      "PAWS authorizes services for billing — no PAWS authorization means no payment",
      "Managed by county board Service & Support Administrators (SSAs)",
      "Providers have read-only access to verify enrollment and authorizations",
      "Must be active before service is delivered (no retroactive authorizations in most cases)",
      "County boards access PAWSRULE_EXCEPTIONS reports in eMBS weekly",
    ],
    steps: [
      { step: "SSA Creates PAWS Authorization", detail: "The county board SSA enters the service authorization in PAWS based on the individual's ISP." },
      { step: "Provider Verifies Authorization", detail: "Use read-only PAWS access to confirm your agency is authorized, the service code is correct, and units are available." },
      { step: "Monitor Remaining Units", detail: "Track PAWS units throughout the authorization period. Running out of units means claims will be denied." },
      { step: "Request Authorization Changes", detail: "If the individual needs more or different services, work with the SSA to update PAWS before billing." },
      { step: "Bill Against PAWS", detail: "When submitting claims in eMBS, the system validates against the PAWS authorization automatically." },
    ],
    pitfalls: [
      "Providing services before PAWS authorization is in place — you won't get paid",
      "Not monitoring remaining PAWS units — claims denied when units run out",
      "Wrong provider listed in PAWS (especially after provider changes)",
      "Authorization dates don't cover the service dates being billed",
      "Not communicating with the SSA when authorizations need updating",
    ],
    resources: [
      { title: "DODD PAWS Information", url: "https://dodd.ohio.gov/providers/billing/paws" },
    ],
  },
  {
    id: "paws-exception-reports",
    title: "PAWS Exception Reports",
    icon: ClipboardList,
    color: "red",
    summary: "County boards can access PAWSRULE_EXCEPTIONS Excel reports in eMBS showing paid claims not supported by a current PAWS plan or exceeding authorization. Reports have four tabs.",
    keyFacts: [
      "Available in eMBS under Provider Weekly Reports since October 5, 2020",
      "Report name format: PAWSRULE_EXCEPTIONS_FY20XX_(Billing Cycle)_(County contract number)",
      "County boards search by their DODD-assigned contract number",
      "One Excel workbook per fiscal year with four tabs",
      "Reports include billing pending MITS approval, approved, and paid claims",
      "Data drops off once a PAWS is enrolled that covers claims or billing is reversed",
    ],
    steps: [
      { step: "Access eMBS Weekly Reports", detail: "Log into eMBS and navigate to Provider Weekly Reports." },
      { step: "Select the Appropriate Week", detail: "Choose the billing week you want to review." },
      { step: "Search by County Contract Number", detail: "Enter your county's DODD-assigned contract number to find the exception report." },
      { step: "Review MISSING PAWS Tab", detail: "Summary of all billing paid without a PAWS for the service/individual/date/provider. Shows roll-up code, claims, units, dollars, and date span." },
      { step: "Review MISSING PAWS DETAIL Tab", detail: "Breakdown of all claim details for each date of service in the MISSING PAWS summary." },
      { step: "Review SHORT PAWS Tab", detail: "Summary of billing that exceeds PAWS authorization by dollars and/or units per provider." },
      { step: "Review SHORT PAWS DETAIL Tab", detail: "Breakdown of all claim details for each date of service in the SHORT PAWS summary." },
      { step: "Take Corrective Action", detail: "Enroll a PAWS that covers the paid claims or reverse billing to clear the report." },
    ],
    pitfalls: [
      "Ignoring exception reports — they indicate compliance and financial risk",
      "Not understanding the difference between MISSING PAWS (no authorization at all) and SHORT PAWS (authorization exceeded)",
      "Failing to work with SSAs to enroll corrective PAWS authorizations promptly",
      "Not checking reports weekly — data is current as of the run date",
    ],
    resources: [
      { title: "DODD PAWS Reports", url: "https://dodd.ohio.gov/providers/billing/paws" },
    ],
  },
  {
    id: "patient-liability",
    title: "Reporting Patient Liability",
    icon: Banknote,
    color: "teal",
    summary: "When an individual pays a provider directly for a portion of their waiver services cost, providers must report that amount on their claims. This is known as patient liability.",
    keyFacts: [
      "Patient liability is the individual's share of cost for waiver services",
      "Must be reported on claims submitted through eMBS",
      "Determined by the individual's financial eligibility assessment",
      "Failure to report patient liability is a compliance violation",
      "The provider collects the liability amount directly from the individual or their representative",
    ],
    steps: [
      { step: "Identify Patient Liability Amount", detail: "Check the individual's Medicaid eligibility records for any patient liability obligation." },
      { step: "Collect Payment from Individual", detail: "Collect the patient liability amount from the individual or their authorized representative." },
      { step: "Document Collection", detail: "Maintain records of patient liability amounts collected, including receipts and dates." },
      { step: "Report on Claims", detail: "When submitting claims in eMBS, report the patient liability amount on the applicable claim." },
      { step: "Reconcile Monthly", detail: "Reconcile collected patient liability amounts against what was reported on claims each month." },
    ],
    pitfalls: [
      "Not reporting patient liability on claims — this is a compliance violation",
      "Waiving patient liability without proper documentation or approval",
      "Not collecting the liability amount from the individual",
      "Reporting incorrect patient liability amounts",
    ],
    resources: [
      { title: "DODD Patient Liability", url: "https://dodd.ohio.gov/providers/billing" },
    ],
  },
  {
    id: "when-paid",
    title: "When Do I Get Paid?",
    icon: Timer,
    color: "emerald",
    summary: "You will be paid 15 days after submitting a claim, if approved. Invoice Reports are available Monday afternoons in eMBS. Deposits typically arrive Thursday; checks are mailed the same day.",
    keyFacts: [
      "Payment is 15 days after a submitted claim is picked up for processing (if approved)",
      "Invoice Report available Monday afternoons in eMBS (Provider Weekly Reports)",
      "Billed Claims Report (what was processed) available Friday in eMBS",
      "Error Report lists claims that could not be processed",
      "Claims are sent by DODD to Ohio Dept. of Medicaid for approval after processing",
      "Direct deposits typically arrive Thursday; checks mailed the same day",
      "Best practice: submit Mon/Tue — Wednesday noon is the weekly cutoff",
    ],
    steps: [
      { step: "Submit Claims Mon/Tue", detail: "Submit claims on Monday or Tuesday. The weekly cutoff is Wednesday at 12:00 PM (noon) EST." },
      { step: "Check Billed Claims Report (Friday)", detail: "On Friday, review your Billed Claims Report in eMBS under Provider Weekly Reports to see what was processed." },
      { step: "Review Error Report (Friday)", detail: "Also on Friday, check the Error Report for any claims that couldn't be processed and why." },
      { step: "DODD Sends to Medicaid", detail: "Successfully processed claims are forwarded to the Ohio Department of Medicaid for approval." },
      { step: "Invoice Report (2nd Monday)", detail: "Your Invoice Report shows approved payment amounts. Available 13 days after your billed report." },
      { step: "Receive Payment (15 days)", detail: "Payment arrives via direct deposit on Thursday, or checks mailed Thursday, 15 days after processing." },
    ],
    pitfalls: [
      "Not checking the weekly eMBS report — missed denials accumulate",
      "Submitting after Wednesday noon — claims won't be processed until the next week",
      "Not reconciling Invoice Report against submitted claims",
      "Assuming payment is 15 days from submission — it's 15 days from processing (Wednesday pickup)",
    ],
    resources: [
      { title: "DODD Payment Timeline", url: "https://dodd.ohio.gov/providers/billing/when-do-i-get-paid" },
    ],
  },
  {
    id: "direct-deposit",
    title: "Where is My Direct Deposit?",
    icon: CreditCard,
    color: "violet",
    summary: "Your direct deposit info must be correct in the OhioPays (Supplier) Portal at ohiopays.ohio.gov. You must set up this account before becoming certified. Changes trigger a check for the next payment.",
    keyFacts: [
      "Direct deposit (EFT) must be set up at ohiopays.ohio.gov (State of Ohio OBM/Shared Services)",
      "Providers must set up OhioPays before becoming certified to deliver waiver services",
      "If you already have an OH|ID, you only need one",
      "Bank info changes in OhioPays automatically trigger a check for the next DODD payment while the system updates",
      "Checks are sent to the address on file in your OhioPays profile",
      "You must keep Billing & Payment addresses updated in PNM, PSM, AND OhioPays Portal",
      "Missing payment? Call DODD at 1-800-617-6733, select 'claims'",
      "OhioPays support: OBM.Sharedservices@obm.ohio.gov or 1-877-644-6771 (Mon-Fri 8am-5pm EST)",
    ],
    steps: [
      { step: "Set Up OhioPays Account", detail: "Go to ohiopays.ohio.gov and create or log into your Supplier Portal using your OH|ID." },
      { step: "Enter Bank Information", detail: "In your OhioPays profile, enter your routing number and account number for direct deposit." },
      { step: "Keep Addresses Updated", detail: "Update your Billing and Payment address in PNM, PSM, and OhioPays Portal whenever there's a change." },
      { step: "If Changing Banks", detail: "Update OhioPays immediately. Be aware: the next DODD payment will come as a check while the system updates." },
      { step: "If Payment Is Missing", detail: "Contact DODD at 1-800-617-6733 (select claims). For OhioPays issues: OBM.Sharedservices@obm.ohio.gov or 1-877-644-6771." },
    ],
    pitfalls: [
      "Not setting up OhioPays before certification — payments will have no deposit destination",
      "Changing bank info and not realizing the next payment auto-converts to a check",
      "Keeping outdated addresses in PNM/PSM but not OhioPays (or vice versa) — checks go to wrong address",
      "Updating only one system — PNM, PSM, and OhioPays must ALL match",
      "Waiting too long to investigate missing payments",
    ],
    resources: [
      { title: "OhioPays Portal", url: "https://ohiopays.ohio.gov" },
      { title: "OBM Shared Services", url: "https://obm.ohio.gov/areas-of-interest/state-of-ohio+payees" },
      { title: "DODD Direct Deposit Info", url: "https://dodd.ohio.gov/providers/billing/where-is-my-direct-deposit" },
    ],
  },
  {
    id: "service-documentation",
    title: "Service Documentation Requirements",
    icon: BookOpen,
    color: "lime",
    summary: "Providers must maintain evidence they have provided services. Documentation must be stored accessibly, available for audit, and retained for 6 years from date of payment or until audit outcome.",
    keyFacts: [
      "Documentation must be stored in an accessible location",
      "Must be provided upon request for review or audit",
      "Retain for 6 years from date of payment OR until audit outcome — whichever is longer",
      "DODD does not require a specific form — but content requirements are in service-specific rules",
      "Incomplete documentation can result in claim recoupment during audits",
    ],
    steps: [
      { step: "Know Your Service Rules", detail: "Locate the specific OAC rules for each service you provide — they define what must be documented." },
      { step: "Document at Time of Service", detail: "Complete documentation contemporaneously. Include who, what, when, where, and outcomes." },
      { step: "Store Accessibly", detail: "Keep records in a secure, accessible location — both electronic and paper systems are acceptable." },
      { step: "Prepare for Audits", detail: "Be ready to produce any documentation upon DODD or Medicaid request." },
      { step: "Maintain for 6+ Years", detail: "Set a retention policy for at least 6 years from payment date or audit completion." },
    ],
    pitfalls: [
      "Completing documentation days or weeks after service delivery",
      "Not knowing the specific content requirements for each service type",
      "Destroying records before the 6-year retention period",
      "Storing records in inaccessible locations or without backup",
    ],
    resources: [
      { title: "DODD Billing & Documentation", url: "https://dodd.ohio.gov/providers/billing" },
    ],
  },
];
// ---------- QUICK REFERENCE ----------

const quickReference = [
  { label: "Filing Deadline", value: "350 days from service date", icon: Clock },
  { label: "Payment Cycle", value: "15 days after processing", icon: Timer },
  { label: "Submit By", value: "Wed 12 PM (noon) EST", icon: Clock },
  { label: "Billing System", value: "eMBS", icon: Monitor },
  { label: "Authorization", value: "PAWS (read-only)", icon: Shield },
  { label: "Doc Retention", value: "6 years minimum", icon: BookOpen },
  { label: "EVV Required", value: "Personal care & home health", icon: CheckCircle2 },
  { label: "Direct Deposit", value: "ohiopays.ohio.gov", icon: CreditCard },
];

// ---------- COMPONENT ----------

export function WaiverBilling() {
  const [activeTab, setActiveTab] = useState("overview");
  const [filterKeyword, setFilterKeyword] = useState("");

  const filteredTopics = filterKeyword
    ? billingTopics.filter(t =>
        t.title.toLowerCase().includes(filterKeyword.toLowerCase()) ||
        t.summary.toLowerCase().includes(filterKeyword.toLowerCase())
      )
    : billingTopics;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardHeader>
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg sm:text-xl">Waiver Billing Guide</CardTitle>
                <CardDescription className="text-sm mt-1">
                  Ohio DODD waiver billing — eMBS, PAWS, EVV, claims, and payment
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="text-xs">{billingTopics.length} Topics</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-background/60 rounded-lg p-4 border border-border/50">
            <div className="flex items-start gap-2">
              <BookOpen className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                Once services have been provided, certified DODD providers bill through <span className="text-foreground font-semibold">eMBS</span> for services authorized in <span className="text-foreground font-semibold">PAWS</span> (Payment Authorization for Waiver Services). Providers have up to <span className="text-foreground font-semibold">350 days</span> to submit a claim and are paid <span className="text-foreground font-semibold">15 days</span> after approval.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Reference Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {quickReference.map((item) => (
          <Card key={item.label} className="border-border/50">
            <CardContent className="pt-3 pb-2.5 text-center">
              <item.icon className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-xs font-bold">{item.value}</p>
              <p className="text-[10px] text-muted-foreground">{item.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Sub-Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="flex flex-wrap h-auto gap-1 w-full">
          <TabsTrigger value="overview" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <BookOpen className="h-3 w-3 hidden sm:inline" /> All Topics
          </TabsTrigger>
          <TabsTrigger value="claim-process" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <ArrowRight className="h-3 w-3 hidden sm:inline" /> Claim Process
          </TabsTrigger>
          <TabsTrigger value="evv-paws" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <Shield className="h-3 w-3 hidden sm:inline" /> EVV & PAWS
          </TabsTrigger>
          <TabsTrigger value="payments" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <Banknote className="h-3 w-3 hidden sm:inline" /> Payments
          </TabsTrigger>
        </TabsList>

        {/* ALL TOPICS TAB */}
        <TabsContent value="overview" className="space-y-3">
          {/* Search Filter */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Filter topics by keyword..."
              value={filterKeyword}
              onChange={(e) => setFilterKeyword(e.target.value)}
              className="flex-1 px-3 py-2 text-sm rounded-lg bg-muted/30 border border-border/50 focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
            {filterKeyword && (
              <button onClick={() => setFilterKeyword("")} className="px-3 py-2 text-xs rounded-lg bg-muted/30 border border-border/50 hover:bg-muted/50">
                Clear
              </button>
            )}
          </div>

          <Accordion type="single" collapsible className="w-full space-y-2">
            {filteredTopics.map((topic) => (
              <AccordionItem key={topic.id} value={topic.id} className="border rounded-lg overflow-hidden">
                <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-muted/30">
                  <div className="flex items-center gap-3 text-left flex-1">
                    <div className={`w-9 h-9 rounded-lg bg-${topic.color}-500/20 flex items-center justify-center flex-shrink-0`}>
                      <topic.icon className={`w-5 h-5 text-${topic.color}-400`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold">{topic.title}</p>
                      <p className="text-[10px] text-muted-foreground font-normal line-clamp-1">{topic.summary}</p>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                      <TextToSpeech
                        text={`${topic.title}. ${topic.summary}. Key facts: ${topic.keyFacts.join(". ")}. Steps: ${topic.steps.map(s => `${s.step}: ${s.detail}`).join(". ")}. Pitfalls to avoid: ${topic.pitfalls.join(". ")}`}
                        className="h-7 w-7"
                      />
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <TopicDetail topic={topic} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </TabsContent>

        {/* CLAIM PROCESS TAB */}
        <TabsContent value="claim-process" className="space-y-4">
          {["billing-claims-overview", "submitting-claims", "billing-agent", "fix-billing", "mrc", "service-documentation"].map((id) => {
            const topic = billingTopics.find(t => t.id === id);
            if (!topic) return null;
            return (
              <Card key={id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <topic.icon className={`w-5 h-5 text-${topic.color}-400`} />
                    {topic.title}
                  </CardTitle>
                  <CardDescription className="text-xs">{topic.summary}</CardDescription>
                </CardHeader>
                <CardContent>
                  <TopicDetail topic={topic} />
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* EVV & PAWS TAB */}
        <TabsContent value="evv-paws" className="space-y-4">
          {["evv", "paws", "paws-exception-reports"].map((id) => {
            const topic = billingTopics.find(t => t.id === id);
            if (!topic) return null;
            return (
              <Card key={id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <topic.icon className={`w-5 h-5 text-${topic.color}-400`} />
                    {topic.title}
                  </CardTitle>
                  <CardDescription className="text-xs">{topic.summary}</CardDescription>
                </CardHeader>
                <CardContent>
                  <TopicDetail topic={topic} />
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* PAYMENTS TAB */}
        <TabsContent value="payments" className="space-y-4">
          {["when-paid", "direct-deposit", "overtime-ip", "patient-liability"].map((id) => {
            const topic = billingTopics.find(t => t.id === id);
            if (!topic) return null;
            return (
              <Card key={id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <topic.icon className={`w-5 h-5 text-${topic.color}-400`} />
                    {topic.title}
                  </CardTitle>
                  <CardDescription className="text-xs">{topic.summary}</CardDescription>
                </CardHeader>
                <CardContent>
                  <TopicDetail topic={topic} />
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ---------- TOPIC DETAIL COMPONENT ----------

function TopicDetail({ topic }: { topic: typeof billingTopics[number] }) {
  return (
    <div className="space-y-4">
      {/* Key Facts */}
      <div>
        <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
          Key Facts
        </p>
        <div className="space-y-1.5">
          {topic.keyFacts.map((fact, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
              <CheckCircle2 className="w-3 h-3 text-green-400 mt-0.5 flex-shrink-0" />
              {fact}
            </div>
          ))}
        </div>
      </div>

      {/* Steps */}
      <div>
        <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
          <ArrowRight className="w-3.5 h-3.5 text-primary" />
          Step-by-Step Process
        </p>
        <div className="space-y-2">
          {topic.steps.map((s, i) => (
            <div key={i} className="flex gap-3">
              <div className={`w-6 h-6 rounded-full bg-${topic.color}-500/20 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-${topic.color}-400`}>
                {i + 1}
              </div>
              <div>
                <p className="text-xs font-medium">{s.step}</p>
                <p className="text-[11px] text-muted-foreground">{s.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pitfalls */}
      <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
        <p className="text-xs font-semibold mb-2 flex items-center gap-1.5 text-amber-400">
          <AlertTriangle className="w-3.5 h-3.5" />
          Pitfalls to Avoid
        </p>
        <ul className="space-y-1.5">
          {topic.pitfalls.map((pitfall, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
              <XCircle className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
              {pitfall}
            </li>
          ))}
        </ul>
      </div>

      {/* Resources */}
      <div className="flex flex-wrap gap-2">
        {topic.resources.map((resource, i) => (
          <a
            key={i}
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-muted/20 border border-border/30 text-xs hover:bg-muted/40 transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            {resource.title}
          </a>
        ))}
      </div>
    </div>
  );
}
