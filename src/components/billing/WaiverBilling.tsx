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

// ---------- WAIVER BILLING TOPICS ----------

const billingTopics = [
  {
    id: "submitting-claims",
    title: "Submitting Claims for Waiver Services",
    icon: FileText,
    color: "blue",
    summary: "Once services have been provided, certified DODD providers bill through eMBS for services authorized for payment in the PAWS (Payment Authorization for Waiver Services) system.",
    keyFacts: [
      "Providers have up to 350 days from the date of service to submit a claim",
      "Claims are submitted through the eMBS (electronic Medicaid Billing System) application",
      "Services must be authorized in PAWS before billing",
      "Claims are processed against the PAWS authorization for the individual",
    ],
    steps: [
      { step: "Verify PAWS Authorization", detail: "Before delivering service, confirm the individual has an active PAWS authorization for the specific service with sufficient units remaining." },
      { step: "Deliver & Document Service", detail: "Provide service per the Individual Service Plan (ISP). Document start/end times, tasks, and individual's response." },
      { step: "Complete EVV (if required)", detail: "For applicable services, complete Electronic Visit Verification with GPS check-in/out using an approved EVV vendor." },
      { step: "Log into eMBS", detail: "Access the eMBS application at https://embs.odjfs.state.oh.us with your provider credentials." },
      { step: "Enter Claim Details", detail: "Enter individual's Medicaid ID, service code, date of service, units, and your NPI/provider number." },
      { step: "Submit Claim", detail: "Submit the claim electronically. You'll receive a confirmation number. Claims can also be submitted via billing agent." },
      { step: "Monitor Claim Status", detail: "Check eMBS weekly report for claim status: approved, denied, or pending. Claims approved are paid within 15 days." },
    ],
    pitfalls: [
      "Submitting after the 350-day filing deadline — no exceptions",
      "Billing for services not authorized in PAWS",
      "Mismatched service codes between PAWS authorization and claim",
      "Missing or incorrect Medicaid ID number",
      "Not checking the weekly eMBS report for denials",
    ],
    resources: [
      { title: "DODD Waiver Billing Page", url: "https://dodd.ohio.gov/providers/billing" },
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
      { step: "Identify the Error", detail: "Review the weekly eMBS report to identify what went wrong — denied claims show reason codes." },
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
    summary: "PAWS is the system that authorizes waiver services for payment. Before any claim can be submitted, the service must be authorized in PAWS by the county board SSA.",
    keyFacts: [
      "PAWS authorizes services for billing — no PAWS authorization means no payment",
      "Managed by county board Service & Support Administrators (SSAs)",
      "Tied to the individual's ISP (Individual Service Plan)",
      "Specifies service type, units, dates, and provider",
      "Must be active before service is delivered (no retroactive authorizations in most cases)",
    ],
    steps: [
      { step: "SSA Creates PAWS Authorization", detail: "The county board SSA enters the service authorization in PAWS based on the individual's ISP." },
      { step: "Provider Verifies Authorization", detail: "Before delivering service, check PAWS to confirm your agency is authorized, the service code is correct, and units are available." },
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
      { title: "DODD PAWS Information", url: "https://dodd.ohio.gov/providers/billing" },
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
    summary: "Providers are paid 15 days after submitting a claim, if the claim is approved. Claim status can be checked on the weekly report available in eMBS.",
    keyFacts: [
      "Approved claims are paid within 15 days of submission",
      "Weekly eMBS report shows claim status (approved, denied, pending)",
      "Payment is via EFT (Electronic Funds Transfer) direct deposit",
      "Denied claims must be corrected and resubmitted within the filing deadline",
    ],
    steps: [
      { step: "Submit Clean Claims", detail: "Ensure claims have correct codes, dates, units, NPI, and Medicaid ID before submitting." },
      { step: "Check Weekly Report", detail: "Log into eMBS and review the weekly report to see if your claims were approved." },
      { step: "Receive EFT Payment", detail: "Approved claims are paid via direct deposit within 15 days. Verify payment in your bank account." },
      { step: "Address Denials Immediately", detail: "If a claim is denied, review the reason code, correct the issue, and resubmit promptly." },
    ],
    pitfalls: [
      "Not checking the weekly eMBS report — missed denials accumulate",
      "Incorrect EFT/direct deposit information in the system",
      "Waiting to batch claims instead of submitting promptly",
      "Not reconciling payments received against claims submitted",
    ],
    resources: [
      { title: "DODD Payment Info", url: "https://dodd.ohio.gov/providers/billing" },
    ],
  },
  {
    id: "direct-deposit",
    title: "Where is My Direct Deposit?",
    icon: CreditCard,
    color: "violet",
    summary: "It is important that your direct deposit information (EFT) is correct in two systems. Missing payments are almost always due to incorrect or outdated banking information.",
    keyFacts: [
      "EFT information must be correct in both eMBS AND the Ohio Shared Services system",
      "Changes to banking information must be updated in both systems",
      "Missing payments are usually due to outdated EFT information",
      "Allow 1-2 business days for EFT processing after the 15-day payment cycle",
    ],
    steps: [
      { step: "Verify EFT in eMBS", detail: "Log into eMBS and confirm your banking information (routing number, account number) is current." },
      { step: "Verify EFT in Ohio Shared Services", detail: "Contact Ohio Shared Services to ensure your EFT information matches what's in eMBS." },
      { step: "Update Both Systems If Changed", detail: "If you changed banks, update BOTH eMBS and Ohio Shared Services immediately." },
      { step: "Check Payment Status", detail: "If payment is missing, check the weekly eMBS report first to confirm the claim was approved." },
      { step: "Contact DODD If Needed", detail: "If claim is approved but payment not received after 15+ days, contact DODD billing support." },
    ],
    pitfalls: [
      "Updating EFT in only one system — both eMBS AND Ohio Shared Services must match",
      "Not verifying EFT after changing banks or accounts",
      "Assuming a missing payment means a denied claim (check eMBS report first)",
      "Waiting too long to investigate missing payments",
    ],
    resources: [
      { title: "DODD Direct Deposit Info", url: "https://dodd.ohio.gov/providers/billing" },
    ],
  },
];

// ---------- QUICK REFERENCE ----------

const quickReference = [
  { label: "Filing Deadline", value: "350 days from service date", icon: Clock },
  { label: "Payment Cycle", value: "15 days after approval", icon: Timer },
  { label: "Billing System", value: "eMBS", icon: Monitor },
  { label: "Authorization System", value: "PAWS", icon: Shield },
  { label: "EVV Required", value: "Personal care & home health", icon: CheckCircle2 },
  { label: "OT Threshold (IP)", value: "40 hrs / 160 units per week", icon: Clock },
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
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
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
                  <div className="flex items-center gap-3 text-left">
                    <div className={`w-9 h-9 rounded-lg bg-${topic.color}-500/20 flex items-center justify-center flex-shrink-0`}>
                      <topic.icon className={`w-5 h-5 text-${topic.color}-400`} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{topic.title}</p>
                      <p className="text-[10px] text-muted-foreground font-normal line-clamp-1">{topic.summary}</p>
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
          {["submitting-claims", "billing-agent", "fix-billing", "mrc"].map((id) => {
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
          {["evv", "paws"].map((id) => {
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
