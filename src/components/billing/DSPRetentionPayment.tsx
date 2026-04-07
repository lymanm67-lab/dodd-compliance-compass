import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  DollarSign, Users, Calendar, CheckCircle2, AlertTriangle, ExternalLink, 
  FileText, Info, Calculator, Building2, Clock, HelpCircle, Shield, 
  Mail, BookOpen, Lightbulb, XCircle, Target, ListChecks
} from "lucide-react";
import { TextToSpeech } from "@/components/TextToSpeech";

const dspRetentionTTSScript = `Welcome to the D-S-P Retention Payment section. This guide covers Ohio's Direct Support Professional Retention Payment Initiative, a county board-funded quarterly incentive program.

Here's what you need to know. The program was launched through House Bill 45 in December 2022 and approved by C-M-S retroactive to July 1, 2022. Each quarter, eligible providers receive a payment equal to 6.5 percent of their eligible claims paid during that quarter. The program is funded by county boards of developmental disabilities with a federal Medicaid match, totaling approximately 143 million dollars per year.

Eligible services include Homemaker Personal Care, On-Site On-Call, Shared Living, Transportation, Adult Day Support, Career Planning, Group Employment Support, Vocational Habilitation, and Individual Employment Support.

For agency providers, at least 82 percent of the retention payment must go directly to D-S-Ps as additional compensation. Agencies may withhold up to 18 percent for implementation costs such as payroll expenses, training, recruitment, and employee incentives. Payment must be distributed to eligible D-S-Ps by the 15th day of the third month of the quarter.

To participate, agency providers must opt in through e-M-B-S during the designated two-week window each quarter, then submit attestation data confirming how funds were distributed. Independent providers are automatically enrolled and receive 6.5 percent of their eligible billing.

Use the tabs below to explore the payment timeline, eligibility requirements, how-to-apply steps, F-A-Qs, and more.`;

// ---------- DATA ----------

const eligibleServices = [
  "Homemaker/Personal Care (HPC)",
  "HPC – Daily Billing Unit",
  "HPC – Participant-Directed",
  "On-Site/On-Call",
  "Shared Living",
  "Non-Medical Transportation",
  "Transportation",
  "Adult Day Support",
  "Career Planning",
  "Group Employment Support",
  "Vocational Habilitation",
  "Individual Employment Support",
];

const paymentTimeline = [
  // SFY 2023 (Historical)
  { period: "Apr – Jun 2022", optInStart: "1/3/23", optInEnd: "1/16/23", processed: "1/18/23", dspBy: "3/15/23", dataBy: "4/15/23", status: "completed" },
  { period: "Jul – Sep 2022", optInStart: "1/3/23", optInEnd: "1/16/23", processed: "1/25/23", dspBy: "3/15/23", dataBy: "4/15/23", status: "completed" },
  { period: "Oct – Dec 2022", optInStart: "1/3/23", optInEnd: "1/16/23", processed: "2/1/23", dspBy: "3/15/23", dataBy: "4/15/23", status: "completed" },
  { period: "Jan – Mar 2023", optInStart: "4/3/23", optInEnd: "4/18/23", processed: "5/3/23", dspBy: "6/15/23", dataBy: "7/15/23", status: "completed" },
  { period: "Apr – Jun 2023", optInStart: "7/3/23", optInEnd: "7/16/23", processed: "8/2/23", dspBy: "9/15/23", dataBy: "10/15/23", status: "completed" },
  { period: "Jul – Sep 2023", optInStart: "10/2/23", optInEnd: "10/16/23", processed: "11/1/23", dspBy: "12/15/23", dataBy: "1/15/24", status: "completed" },
  // SFY 2024
  { period: "Oct – Dec 2023", optInStart: "1/2/24", optInEnd: "1/16/24", processed: "2/1/24", dspBy: "3/15/24", dataBy: "4/15/24", status: "completed" },
  { period: "Jan – Mar 2024", optInStart: "4/1/24", optInEnd: "4/15/24", processed: "5/1/24", dspBy: "6/15/24", dataBy: "7/15/24", status: "completed" },
  { period: "Apr – Jun 2024", optInStart: "7/1/24", optInEnd: "7/15/24", processed: "8/1/24", dspBy: "9/15/24", dataBy: "10/15/24", status: "completed" },
  { period: "Jul – Sep 2024", optInStart: "10/1/24", optInEnd: "10/15/24", processed: "11/1/24", dspBy: "12/15/24", dataBy: "1/15/25", status: "completed" },
  // SFY 2025
  { period: "Oct – Dec 2024", optInStart: "1/2/25", optInEnd: "1/15/25", processed: "2/1/25", dspBy: "3/15/25", dataBy: "4/15/25", status: "completed" },
  { period: "Jan – Mar 2025", optInStart: "4/1/25", optInEnd: "4/15/25", processed: "5/1/25", dspBy: "6/15/25", dataBy: "7/15/25", status: "completed" },
  // SFY 2026
  { period: "Apr – Jun 2025", optInStart: "7/1/25", optInEnd: "7/15/25", processed: "8/1/25", dspBy: "9/15/25", dataBy: "10/15/25", status: "completed" },
  { period: "Jul – Sep 2025", optInStart: "10/1/25", optInEnd: "10/15/25", processed: "11/1/25", dspBy: "12/15/25", dataBy: "1/15/26", status: "completed" },
  { period: "Oct – Dec 2025", optInStart: "1/2/26", optInEnd: "1/15/26", processed: "2/1/26", dspBy: "3/15/26", dataBy: "4/15/26", status: "completed" },
  { period: "Jan – Mar 2026", optInStart: "4/1/26", optInEnd: "4/15/26", processed: "5/1/26", dspBy: "6/15/26", dataBy: "7/15/26", status: "current" },
  // SFY 2027 (Upcoming)
  { period: "Apr – Jun 2026", optInStart: "7/1/26", optInEnd: "7/15/26", processed: "8/1/26", dspBy: "9/15/26", dataBy: "10/15/26", status: "upcoming" },
  { period: "Jul – Sep 2026", optInStart: "10/1/26", optInEnd: "10/15/26", processed: "11/1/26", dspBy: "12/15/26", dataBy: "1/15/27", status: "upcoming" },
];

const eligibilityRequirements = {
  agency: [
    "Must be in good standing (not suspended or revoked by DODD)",
    "Must have paid claims for eligible HCBS waiver services during the quarter",
    "Must opt-in via the eMBS application each quarter",
    "Must attest that funds will be used per program requirements",
    "Must submit required quarterly data elements and reporting",
  ],
  independent: [
    "Must be in good standing (not suspended or revoked by DODD)",
    "Must have paid claims for eligible services during the quarter",
    "Automatically included — no opt-in or reporting required",
    "Cannot opt out of the program",
    "Can view retention payment amounts by logging into eMBS",
  ],
};

const eligibleEmployeeCriteria = [
  "Must have provided direct support or supported the provision of direct support during the quarter",
  "Must still be employed at the time the retention payments are processed by the agency",
  "Must have been alone with or exercised supervision/control over individuals with DD for at least 50% of total hours worked",
  "Includes: DSPs, front-line supervisors, vehicle drivers, and similar employees",
  "Shared living providers who contract with an agency are considered eligible",
];

const ineligibleEmployees = [
  "Non-staff and contracted workers (except shared living contractors)",
  "Administrators, owners, and executive staff (unless they routinely provide direct support at smaller agencies)",
  "Employees who separated before retention payments are processed",
  "Employees who would never provide direct support funded by an HCBS waiver",
];

const pitfalls = [
  {
    title: "Using retention funds to replace existing compensation",
    description: "You cannot use retention payments to offset existing wages, benefits, or bonus programs. The funds must ADD to what you're already providing — not replace it.",
    severity: "critical",
  },
  {
    title: "Increasing hourly wages with retention money",
    description: "DODD explicitly prohibits using these funds to increase hourly wages. Only two calculation methods are allowed: percentage of total wages or flat bonus per eligible employee.",
    severity: "critical",
  },
  {
    title: "Missing the opt-in window",
    description: "Agency providers who fail to opt-in during the designated window will miss the entire quarter's retention payment. There are no extensions or late opt-ins.",
    severity: "critical",
  },
  {
    title: "Retaining more than 18% for administrative costs",
    description: "Agency providers may withhold up to 18% for implementation costs, but exceeding this triggers compliance issues. If OT adjustments are needed, the cost comes from this 18% or your own funds.",
    severity: "high",
  },
  {
    title: "Not paying DSPs by the deadline",
    description: "Retention payments to eligible DSPs must be issued by the 15th day of the third month of the quarter. Late payments violate program requirements and jeopardize future participation.",
    severity: "high",
  },
  {
    title: "Excluding shared living contractors",
    description: "If your agency bills for shared living but contracts with a shared living provider, that contractor MUST be included as an eligible employee in your payment calculation.",
    severity: "high",
  },
  {
    title: "Ignoring overtime implications",
    description: "DODD cannot give legal advice on overtime. Using the 'total wages' method may satisfy FLSA requirements, but the 'equal amount' method may have OT implications. Consult your legal counsel.",
    severity: "medium",
  },
  {
    title: "Claiming retention payment expenses in other programs",
    description: "Agency providers must ensure that expenditures made using retention funds are not claimed in any other program such as ICF cost reports. Double-dipping is a compliance violation.",
    severity: "critical",
  },
  {
    title: "Failing to maintain documentation",
    description: "Whether you use DODD's template or not, you must maintain all records documenting how payments were calculated and distributed to eligible employees.",
    severity: "medium",
  },
  {
    title: "Not including multi-location employees",
    description: "If eligible employees provide direct support across multiple funding streams at your discretion, include ALL eligible employees and ALL their wages (all sources) in the calculation.",
    severity: "medium",
  },
];

const scenarios = [
  {
    title: "Small Agency — 5 DSPs, $200K quarterly claims",
    description: "Your agency billed $200,000 in eligible waiver services paid this quarter.",
    steps: [
      "Retention payment = $200,000 × 6.5% = $13,000",
      "You may withhold up to 18%: $13,000 × 18% = $2,340 for admin costs",
      "Amount to distribute: $13,000 − $2,340 = $10,660",
      "Option A (% of wages): If total DSP wages = $150,000, each gets 7.1% of their wages",
      "Option B (flat): $10,660 ÷ 5 = $2,132 per DSP",
    ],
  },
  {
    title: "Independent Provider — Solo DSP",
    description: "You're an independent provider with $45,000 in eligible paid claims this quarter.",
    steps: [
      "Retention payment = $45,000 × 6.5% = $2,925",
      "Payment is automatic — no opt-in or reporting required",
      "You keep the full amount (no administrative withholding)",
      "Check eMBS to confirm your payment amount each quarter",
      "You cannot opt out of this program",
    ],
  },
  {
    title: "Agency with Shared Living Contractors",
    description: "Your agency bills for shared living services but contracts with 3 shared living providers.",
    steps: [
      "Shared living contractors ARE eligible employees for this program",
      "Report the amount paid to each contractor as 'regular wages'",
      "Do NOT report hours worked for shared living contractors",
      "Use the template column to indicate shared living contractor status",
      "Include them in your total eligible employee count for the calculation",
    ],
  },
  {
    title: "Provider Loses Good Standing Mid-Quarter",
    description: "Your agency was in good standing during opt-in but gets suspended before payment distribution.",
    steps: [
      "You will NOT receive the retention payment for that quarter",
      "Good standing is verified at the time of payment distribution, not at opt-in",
      "Even if you opted in and attested, suspension blocks payment",
      "Any prior quarters already paid are not affected",
      "Resolve the suspension before the next quarter's distribution date",
    ],
  },
];

const requiredDataElements = [
  "Total regular wages for eligible employees for the quarter",
  "Total regular hours worked for eligible employees for the quarter",
  "Total overtime wages for eligible employees for the quarter",
  "Total overtime hours worked for eligible employees for the quarter",
  "Shared living contracts (if applicable)",
  "Number of eligible employees receiving payment",
  "Number of eligible shared living contractors receiving payment",
  "Total retention payment received (auto-populated)",
  "Total amount distributed to eligible employees",
  "Total amount distributed to shared living contractors",
  "Additional overtime paid to eligible employees (if applicable)",
  "Employer payroll taxes allowance (auto-populated)",
  "Total amount withheld for implementation/other costs (auto-populated)",
  "Use of withheld funds: Implementation expenses, Additional compensation, Incentives, Training, DSP recruitment (Y/N each)",
];

const withholdingUses = [
  { category: "Implementation", examples: "Additional payroll expenses, tax obligations, increased worker's comp" },
  { category: "Employee Compensation", examples: "Paid time off, childcare, transportation vouchers, health insurance, 401K match" },
  { category: "Employee Incentives", examples: "Wellness programs, performance/attendance bonuses, recognition initiatives" },
  { category: "Training", examples: "Certification programs, skill-based development, competency-based training" },
  { category: "DSP Recruitment", examples: "Marketing, advertising, hiring/sign-on bonuses" },
];

const faqs = [
  {
    q: "What is a retention payment?",
    a: "A quarterly payment sent to agency and independent providers of direct services to people enrolled in HCBS waivers administered by DODD. Funded through county board local funds and federal Medicaid match, it helps address the nationwide workforce crisis by providing additional financial support to DSPs."
  },
  {
    q: "How is the retention payment calculated?",
    a: "Calculated as 6.5% × total claims paid during the applicable quarter for eligible services. Eligible services include HPC, HPC-Daily, HPC-Participant Directed, On-Site/On-Call, Shared Living, Transportation, Adult Day Support, Career Planning, Group Employment Support, Vocational Habilitation, Individual Employment Support, and Non-Medical Transportation."
  },
  {
    q: "How is the payment transferred to providers?",
    a: "The retention payment is coded like claims for services but issued separately. The retention payment invoice is available in the Year End Summary report in eMBS."
  },
  {
    q: "What does 'good standing' mean?",
    a: "A provider is in good standing if not under suspension, suspension pending revocation, or revocation by DODD. Providers not in good standing at the time of payment distribution will not receive payment — even if they were in good standing during opt-in and attestation."
  },
  {
    q: "Can independent providers opt out?",
    a: "No. Independent providers automatically receive 6.5% of their eligible billing for the quarter. They can view their retention payment by logging into eMBS."
  },
  {
    q: "How do I determine how much to pay each eligible employee?",
    a: "Two options only: (1) Percentage of total wages — each employee gets the same % of their total wages (regular + OT combined); or (2) Flat amount — each eligible employee gets the same dollar amount. Agency providers may withhold up to 18% for implementation costs."
  },
  {
    q: "Does the retention payment affect overtime compensation?",
    a: "DODD cannot provide legal or accounting advice on overtime implications. The DODD template uses 'total wages' which may satisfy FLSA requirements per 29 C.F.R. § 778.210. The 'equal amount' method may have OT implications. Agencies should seek appropriate legal counsel."
  },
  {
    q: "How long will the retention payments be available?",
    a: "There is no definitive end date. DODD continues to work with stakeholders and funding partners to evaluate effectiveness. The last payments were processed on November 1, 2023."
  },
  {
    q: "Can retention funds be used for existing bonus programs?",
    a: "No. Retention funds can only expand or enhance existing programs through the 18% administrative withholding. They cannot replace funds already dedicated to existing retention or workforce enhancement programs."
  },
  {
    q: "How quickly must DSPs be paid after receipt?",
    a: "By the 15th day of the third month of the quarter in which the payment was made to the provider. If an employee separates before payments are processed, they are NOT eligible for payment."
  },
];

// ---------- COMPONENT ----------

export function DSPRetentionPayment() {
  const [activeTab, setActiveTab] = useState("overview");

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
                <CardTitle className="text-lg sm:text-xl">DSP Retention Payment Initiative</CardTitle>
                <CardDescription className="text-sm mt-1">
                  Ohio DODD county board-funded quarterly incentive for Direct Support Professionals
                </CardDescription>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap items-center">
              <TextToSpeech text={dspRetentionTTSScript} variant="button" label="Listen to Overview" />
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Active Program</Badge>
              <Badge variant="outline" className="text-xs">~$143M/year</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-background/60 rounded-lg p-4 border border-border/50">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                Launched via <span className="text-foreground font-semibold">House Bill 45</span> (Dec 2022) and CMS-approved retroactive to July 1, 2022.
                Quarterly payments equal <span className="text-foreground font-semibold">6.5% of eligible claims paid</span> each quarter.
                Funded by county boards of DD with federal Medicaid match. Last payments processed <span className="text-foreground font-semibold">November 1, 2023</span>.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Calculator, label: "Of paid claims", value: "6.5%", color: "emerald" },
          { icon: Calendar, label: "Payment cycle", value: "Quarterly", color: "blue" },
          { icon: Users, label: "Must go to staff", value: "DSPs", color: "purple" },
          { icon: Shield, label: "Max admin withhold", value: "18%", color: "amber" },
        ].map((stat) => (
          <Card key={stat.label} className={`border-${stat.color}-500/20 bg-${stat.color}-500/5`}>
            <CardContent className="pt-4 pb-3">
              <div className="flex items-center gap-2.5">
                <stat.icon className={`w-7 h-7 text-${stat.color}-400`} />
                <div>
                  <p className={`text-xl font-bold text-${stat.color}-300`}>{stat.value}</p>
                  <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabbed Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="flex flex-wrap h-auto gap-1 w-full">
          <TabsTrigger value="overview" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <BookOpen className="h-3 w-3 hidden sm:inline" /> Overview
          </TabsTrigger>
          <TabsTrigger value="eligibility" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <CheckCircle2 className="h-3 w-3 hidden sm:inline" /> Eligibility
          </TabsTrigger>
          <TabsTrigger value="how-to-apply" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <Target className="h-3 w-3 hidden sm:inline" /> How to Apply
          </TabsTrigger>
          <TabsTrigger value="pitfalls" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <AlertTriangle className="h-3 w-3 hidden sm:inline" /> Pitfalls
          </TabsTrigger>
          <TabsTrigger value="scenarios" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <Lightbulb className="h-3 w-3 hidden sm:inline" /> Scenarios
          </TabsTrigger>
          <TabsTrigger value="faq" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <HelpCircle className="h-3 w-3 hidden sm:inline" /> FAQ
          </TabsTrigger>
        </TabsList>

        {/* OVERVIEW TAB */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Eligible Services */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                  Eligible Waiver Services
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1.5">
                  {eligibleServices.map((service) => (
                    <div key={service} className="flex items-center gap-2 p-2 rounded bg-muted/30 border border-border/30 text-sm">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />
                      {service}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Payment Timeline */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-400" />
                  Payment Timeline (All Quarters)
                </CardTitle>
                <CardDescription className="text-xs">Quarterly opt-in windows and payment dates — SFY 2023 through SFY 2027</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border/50">
                        <th className="text-left py-2 pr-2 font-medium text-muted-foreground">Status</th>
                        <th className="text-left py-2 pr-2 font-medium text-muted-foreground">Period</th>
                        <th className="text-left py-2 pr-2 font-medium text-muted-foreground">Opt-In Window</th>
                        <th className="text-left py-2 pr-2 font-medium text-muted-foreground">Processed</th>
                        <th className="text-left py-2 pr-2 font-medium text-muted-foreground">DSP By</th>
                        <th className="text-left py-2 font-medium text-muted-foreground">Data By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paymentTimeline.map((row) => (
                        <tr key={row.period} className={`border-b border-border/20 ${row.status === 'current' ? 'bg-primary/5' : row.status === 'upcoming' ? 'bg-muted/20' : ''}`}>
                          <td className="py-2 pr-2">
                            {row.status === 'completed' && <Badge variant="outline" className="text-[9px] px-1.5 py-0 text-green-400 border-green-500/30">Done</Badge>}
                            {row.status === 'current' && <Badge className="text-[9px] px-1.5 py-0 bg-primary text-primary-foreground">Current</Badge>}
                            {row.status === 'upcoming' && <Badge variant="outline" className="text-[9px] px-1.5 py-0 text-amber-400 border-amber-500/30">Upcoming</Badge>}
                          </td>
                          <td className="py-2 pr-2 font-medium">{row.period}</td>
                          <td className="py-2 pr-2 text-muted-foreground">{row.optInStart} – {row.optInEnd}</td>
                          <td className="py-2 pr-2 text-muted-foreground">{row.processed}</td>
                          <td className="py-2 pr-2 text-muted-foreground">{row.dspBy}</td>
                          <td className="py-2 text-muted-foreground">{row.dataBy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-3 space-y-1">
                  <p className="text-[10px] text-muted-foreground italic">
                    *Dates for SFY 2025–2027 are projected based on the established quarterly pattern. Actual dates may vary slightly — check eMBS for confirmed windows.
                  </p>
                  <p className="text-[10px] text-amber-400/80 flex items-start gap-1">
                    <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    The DODD retention payment pages are currently undergoing restructuring. Monitor eMBS and Memo Monday newsletters for the latest official dates.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* How it Works */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                How the Initiative Works
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                In July 2022, CMS approved the initiative with an effective date of July 1, allowing retroactive payments. Quarterly payments are distributed to participating HCBS waiver providers that opted-in. The vast majority of each payment is distributed to eligible DSPs.
              </p>
              <p>
                Agency providers must quarterly report certain data elements and attest that funds were used per requirements. Independent providers are automatically eligible — no opt-in or reporting needed.
              </p>
              <p>
                With a federal match, county boards generated approximately <span className="text-foreground font-semibold">$143 million annually</span> for retention payments to the DSP workforce.
              </p>
            </CardContent>
          </Card>

          {/* 18% Withholding Uses */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-400" />
                Appropriate Uses for 18% Administrative Withholding
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {withholdingUses.map((use) => (
                  <div key={use.category} className="p-3 rounded-lg bg-muted/30 border border-border/30">
                    <p className="text-sm font-semibold mb-1">{use.category}</p>
                    <p className="text-xs text-muted-foreground">{use.examples}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-amber-400/80 mt-3 flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                Withholding must result in a net increase in workforce expenses — it cannot replace existing spending.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ELIGIBILITY TAB */}
        <TabsContent value="eligibility" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-blue-500/20">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-400" />
                  Agency Provider Requirements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {eligibilityRequirements.agency.map((req, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                      {req}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="border-green-500/20">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="w-5 h-5 text-green-400" />
                  Independent Provider Requirements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {eligibilityRequirements.independent.map((req, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      {req}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Eligible vs Ineligible Employees */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                  Who IS an Eligible Employee
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {eligibleEmployeeCriteria.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-400" />
                  Who is NOT Eligible
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {ineligibleEmployees.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <XCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Calculation Methods */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary" />
                Two Calculation Methods for Employee Payments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">
                  <h4 className="text-sm font-semibold text-blue-300 mb-2">Option A: % of Total Wages</h4>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p>Total amount ÷ Total wages (regular + OT) = <span className="text-foreground">% adjustment</span></p>
                    <p>% adjustment × Employee total wages = <span className="text-foreground">Employee payment</span></p>
                  </div>
                  <Badge variant="outline" className="mt-2 text-[10px] border-blue-500/30 text-blue-400">May satisfy FLSA OT requirements</Badge>
                </div>
                <div className="p-4 rounded-lg bg-purple-500/5 border border-purple-500/20">
                  <h4 className="text-sm font-semibold text-purple-300 mb-2">Option B: Flat Amount</h4>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p>Total amount ÷ Number of eligible employees = <span className="text-foreground">Employee payment</span></p>
                    <p>Each eligible employee gets the <span className="text-foreground">same dollar amount</span></p>
                  </div>
                  <Badge variant="outline" className="mt-2 text-[10px] border-amber-500/30 text-amber-400">May have OT implications — consult counsel</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* HOW TO APPLY TAB */}
        <TabsContent value="how-to-apply" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Agency Steps */}
            <Card className="border-blue-500/20">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-400" />
                  Agency Providers — Step by Step
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { step: 1, title: "Log into eMBS", desc: "Access the eMBS application with your provider credentials", link: "https://embs.odjfs.state.oh.us" },
                    { step: 2, title: "Navigate to Employee Retention Payment tab", desc: "Select the 'Employee Retention Payment' tab within the application" },
                    { step: 3, title: "Opt-in during the designated window", desc: "Complete opt-in before the quarterly deadline (see timeline)" },
                    { step: 4, title: "Sign the attestation", desc: "Attest that funds will be used per program requirements and that you'll comply with reporting" },
                    { step: 5, title: "Receive quarterly payment", desc: "DODD processes payment — check Year End Summary report in eMBS" },
                    { step: 6, title: "Calculate & distribute to DSPs", desc: "Use Option A (% of wages) or Option B (flat amount) — distribute by deadline" },
                    { step: 7, title: "Submit quarterly data elements", desc: "Report wages, hours, distribution amounts, and withholding details in eMBS" },
                  ].map((item) => (
                    <div key={item.step} className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-blue-400">
                        {item.step}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {item.title}
                          {(item as any).link && (
                            <a href={(item as any).link} target="_blank" rel="noopener noreferrer" className="ml-2 text-xs text-primary hover:underline inline-flex items-center gap-1">
                              Login to eMBS <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Independent Provider Steps */}
            <Card className="border-green-500/20">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="w-5 h-5 text-green-400" />
                  Independent Providers — Automatic
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { step: 1, title: "Continue providing eligible services", desc: "No action needed — you're automatically enrolled" },
                    { step: 2, title: "Maintain good standing", desc: "Ensure you're not under suspension or revocation by DODD" },
                    { step: 3, title: "Receive automatic quarterly payment", desc: "6.5% of your eligible paid claims — no opt-in required" },
                    { step: 4, title: "Verify in eMBS", desc: "Log in to eMBS → select quarter under opt-in option to view your payment" },
                  ].map((item) => (
                    <div key={item.step} className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-green-400">
                        {item.step}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 rounded-lg bg-green-500/5 border border-green-500/20">
                  <p className="text-xs text-green-400">
                    💡 Independent providers cannot opt out and do not need to submit any reports or attestations.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Required Data Elements */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ListChecks className="w-5 h-5 text-primary" />
                Required Quarterly Data Elements (Agency Providers)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {requiredDataElements.map((item, i) => (
                  <div key={i} className="flex items-start gap-2 p-2 rounded bg-muted/20 text-xs text-muted-foreground">
                    <span className="text-primary font-mono font-bold flex-shrink-0">{i + 1}.</span>
                    {item}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Resources */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Official DODD Resources & Downloads
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { title: "DSP Retention Payment Page", url: "https://dodd.ohio.gov/providers/RetentionPayment", desc: "Official DODD initiative page" },
                  { title: "Independent Provider Quick Reference (PDF)", url: "https://dodd.ohio.gov/wps/wcm/connect/gov/f510e723-2ae3-4428-b293-143af13a942a/Independent+Provider+-+DSP+Retention+Payment+Initiative.pdf", desc: "One-pager for independent providers" },
                  { title: "Admin Rule 5123-9-05", url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-9-05", desc: "HCBS waivers retention payments rule" },
                  { title: "House Bill 45", url: "https://www.legislature.ohio.gov/legislation/134/hb45", desc: "Legislative authorization" },
                  { title: "Contact DODD", url: "mailto:retentionpay@dodd.ohio.gov", desc: "retentionpay@dodd.ohio.gov" },
                ].map((resource, i) => (
                  <a key={i} href={resource.url} target="_blank" rel="noopener noreferrer"
                    className="group p-3 rounded-lg border border-border/50 bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium group-hover:text-primary transition-colors">{resource.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{resource.desc}</p>
                      </div>
                      {resource.url.startsWith("mailto:") ? (
                        <Mail className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-0.5" />
                      ) : (
                        <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-0.5" />
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PITFALLS TAB */}
        <TabsContent value="pitfalls" className="space-y-4">
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="pt-4 pb-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  These are the most common compliance mistakes that can result in loss of retention funds, additional reporting burdens, or disqualification from the program. Review carefully before each quarterly cycle.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {pitfalls.map((pitfall, i) => (
              <Card key={i} className={`border-l-4 ${
                pitfall.severity === 'critical' ? 'border-l-red-500' :
                pitfall.severity === 'high' ? 'border-l-amber-500' : 'border-l-blue-500'
              }`}>
                <CardContent className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold">{pitfall.title}</h4>
                        <Badge variant="outline" className={`text-[10px] ${
                          pitfall.severity === 'critical' ? 'border-red-500/30 text-red-400' :
                          pitfall.severity === 'high' ? 'border-amber-500/30 text-amber-400' : 'border-blue-500/30 text-blue-400'
                        }`}>
                          {pitfall.severity}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{pitfall.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* SCENARIOS TAB */}
        <TabsContent value="scenarios" className="space-y-4">
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-4 pb-3">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  Walk through these real-world scenarios to understand how the retention payment program applies to different provider situations.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {scenarios.map((scenario, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary">
                      {i + 1}
                    </div>
                    {scenario.title}
                  </CardTitle>
                  <CardDescription className="text-xs">{scenario.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {scenario.steps.map((step, j) => (
                      <div key={j} className="flex items-start gap-2 text-xs text-muted-foreground">
                        <span className="text-primary font-mono font-bold flex-shrink-0">→</span>
                        {step}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* FAQ TAB */}
        <TabsContent value="faq" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-primary" />
                Frequently Asked Questions
              </CardTitle>
              <CardDescription className="text-xs">From the official DODD DSP Retention Payments page</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, i) => (
                  <AccordionItem key={i} value={`faq-${i}`}>
                    <AccordionTrigger className="text-sm text-left">{faq.q}</AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
