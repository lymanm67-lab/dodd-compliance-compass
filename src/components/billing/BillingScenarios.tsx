import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  FileText, DollarSign, CheckCircle2, AlertTriangle, ArrowRight,
  Clock, Building2, Users, Truck, Home, Briefcase, Heart, Shield,
  HelpCircle, Target, BookOpen, Lightbulb, XCircle
} from "lucide-react";
import { TextToSpeech } from "@/components/TextToSpeech";

// ---------- BILLING TYPES ----------

const billingTypes = [
  {
    id: "hpc",
    title: "Homemaker/Personal Care (HPC)",
    icon: Home,
    color: "blue",
    codes: ["T2021 – HPC", "T2021 TF – HPC Daily", "T2021 UD – HPC Participant-Directed"],
    description: "The most common HCBS waiver service. Covers assistance with daily living activities such as bathing, dressing, meal preparation, and housekeeping.",
    authorization: "Requires active Individual Service Plan (ISP) with authorized HPC units. Prior authorization via county board SSA.",
    unitType: "15-minute increments (or daily for HPC-Daily)",
    typicalRate: "$5.39 – $8.14 per 15-min unit (varies by county/MCO)",
    claimSteps: [
      { step: "Verify Authorization", detail: "Confirm ISP has active HPC authorization with sufficient units remaining for the service period." },
      { step: "Deliver & Document Service", detail: "DSP provides care per the ISP. Document start/end time, tasks performed, and individual's response." },
      { step: "Complete EVV Check-in/out", detail: "Clock in and out using approved EVV system (Sandata, HHAeXchange, etc.). GPS verifies location." },
      { step: "Verify EVV Match", detail: "Match EVV records to service documentation. Resolve any GPS, time, or caregiver mismatches within 48 hours." },
      { step: "Generate & Submit Claim", detail: "Create 837P claim with correct procedure code (T2021), modifier, diagnosis codes, NPI, and place of service." },
      { step: "Submit to MITS or MCO Portal", detail: "File via Ohio MITS (fee-for-service) or the appropriate MCO portal (CareSource, Molina, Buckeye, UHC)." },
      { step: "Track Claim Status", detail: "Monitor in MITS/MCO portal. Claims typically adjudicate in 14-30 days. Watch for pend/deny status." },
      { step: "Receive Payment (ERA/835)", detail: "Payment arrives via EFT with Electronic Remittance Advice. Reconcile paid amounts against billed amounts." },
      { step: "Address Denials", detail: "If denied, review denial code, correct the issue (auth, EVV, coding), and resubmit within filing deadline." },
    ],
    pitfalls: [
      "Missing or expired ISP authorization — always verify before service delivery",
      "EVV clock-in/out gaps — ensure DSPs complete EVV every visit",
      "Billing beyond authorized units — track remaining units weekly",
      "Wrong modifier (TF vs UD vs no modifier) — match to service type",
      "Exceeding MCO filing deadline (CareSource: 365 days, UHC: 180 days)",
    ],
  },
  {
    id: "shared-living",
    title: "Shared Living",
    icon: Heart,
    color: "rose",
    codes: ["H0043 – Shared Living"],
    description: "A residential service where an individual lives with a provider who receives a monthly stipend. The provider shares their home and provides supports as defined in the ISP.",
    authorization: "Requires ISP authorization and active shared living arrangement approved by county board.",
    unitType: "Daily rate",
    typicalRate: "$80 – $150+ per day (varies by level of support)",
    claimSteps: [
      { step: "Verify Shared Living Agreement", detail: "Confirm active arrangement with county board. Verify ISP authorizes shared living services." },
      { step: "Maintain Daily Service Records", detail: "Document daily supports provided, health observations, community activities, and any incidents." },
      { step: "Submit Monthly Claims", detail: "Generate monthly 837P claims for each day of service. Code: H0043 with appropriate modifiers." },
      { step: "Include Required Documentation", detail: "Attach ISP reference, monthly summary, and any MUI reports if applicable." },
      { step: "Submit to MITS or MCO", detail: "File claims monthly. Shared living is often fee-for-service through MITS." },
      { step: "Reconcile Monthly Payments", detail: "Verify monthly stipend against days of service. Account for any days the individual was absent (hospitalization, respite)." },
      { step: "Address Under/Overpayments", detail: "If individual was absent for 14+ consecutive days, notify county board and adjust billing accordingly." },
    ],
    pitfalls: [
      "Not accounting for absent days (hospitalization, family visits over 14 days)",
      "Failing to submit monthly summary documentation",
      "Shared living contractors not being included in DSP retention payment calculations",
      "Missing the distinction between agency-billed vs independent shared living",
    ],
  },
  {
    id: "day-services",
    title: "Adult Day Support",
    icon: Users,
    color: "purple",
    codes: ["T2021 HQ – Adult Day Support (group)", "T2021 – Adult Day Support (individual)"],
    description: "Structured daytime activities focused on community inclusion, skill building, and socialization. Can be group-based or individual.",
    authorization: "ISP must authorize Adult Day Support with specific units. Group vs individual must be specified.",
    unitType: "15-minute increments",
    typicalRate: "$3.50 – $6.80 per 15-min unit",
    claimSteps: [
      { step: "Verify ISP Authorization", detail: "Confirm adult day support is authorized with correct group/individual designation and available units." },
      { step: "Complete Attendance Records", detail: "Document daily attendance with arrival/departure times. Track participation in planned activities." },
      { step: "Complete EVV (if applicable)", detail: "Community-based day services require EVV. Facility-based may use attendance logs depending on MCO." },
      { step: "Document Service Delivery", detail: "Record activities, individual participation, progress on ISP goals, and any behavioral observations." },
      { step: "Generate Claims with Correct Modifier", detail: "Use HQ modifier for group services. Individual services use standard code. Ensure staff-to-individual ratios match." },
      { step: "Submit Claims Weekly/Biweekly", detail: "Best practice: submit claims weekly to maintain cash flow. Don't batch monthly." },
      { step: "Monitor & Reconcile", detail: "Track claim status. Adult day has higher denial rates due to modifier and ratio errors." },
    ],
    pitfalls: [
      "Using wrong modifier (HQ for group vs none for individual) — most common denial reason",
      "Staff-to-individual ratio not matching what's billed",
      "Billing for days when individual didn't attend",
      "Not tracking transportation separately from day services",
    ],
  },
  {
    id: "transportation",
    title: "Non-Medical Transportation",
    icon: Truck,
    color: "emerald",
    codes: ["T2003 – Non-Medical Transportation (per trip)", "A0120 – Transportation (mileage-based)"],
    description: "Transporting individuals to and from waiver services, community activities, medical appointments, and other ISP-authorized destinations.",
    authorization: "Must be part of the ISP. Some MCOs require separate transportation authorization.",
    unitType: "Per trip or per mile (varies by waiver/MCO)",
    typicalRate: "$10 – $25 per trip or $0.55 – $0.67 per mile",
    claimSteps: [
      { step: "Verify Transportation Authorization", detail: "Confirm ISP authorizes transportation. Check if MCO requires separate prior auth for transport." },
      { step: "Complete Trip Log", detail: "Record date, pickup/dropoff locations, mileage, start/end times, individual transported, and purpose." },
      { step: "Complete EVV if Required", detail: "Some MCOs now require EVV for transportation. Use mobile EVV to capture trip start/end." },
      { step: "Verify Trip Matches Service", detail: "Transportation must be linked to an authorized waiver service or ISP activity — not personal errands." },
      { step: "Generate Claim with Trip/Mileage Data", detail: "Code T2003 (per trip) or A0120 (mileage). Include origin/destination and reason for transport." },
      { step: "Submit to MCO or MITS", detail: "File promptly. Transportation claims are often scrutinized — accurate trip logs are essential." },
      { step: "Reconcile & Track Denials", detail: "Common denials: trip not linked to authorized service, duplicate trip, missing driver information." },
    ],
    pitfalls: [
      "Billing transportation for non-waiver purposes",
      "Not linking each trip to the specific waiver service it supports",
      "Missing driver name, license, or vehicle information in documentation",
      "Billing both per-trip and per-mile for the same transport",
      "Forgetting to separate transportation billing from the underlying service",
    ],
  },
  {
    id: "vocational",
    title: "Vocational Habilitation & Employment",
    icon: Briefcase,
    color: "amber",
    codes: ["H2016 – Vocational Habilitation", "H2023 – Individual Employment Support", "H2024 – Group Employment Support", "H2000 – Career Planning"],
    description: "Employment-related services including job coaching, supported employment, career exploration, and pre-vocational skill building.",
    authorization: "Requires ISP authorization. Employment First documentation may be required by county board.",
    unitType: "15-minute increments",
    typicalRate: "$4.50 – $9.00 per 15-min unit (varies by service type)",
    claimSteps: [
      { step: "Verify ISP Employment Authorization", detail: "Confirm the specific employment service is authorized (career planning vs job coaching vs group employment)." },
      { step: "Document Job Coaching / Support", detail: "Record employer, job site, hours worked by individual, supports provided, and skill acquisition progress." },
      { step: "Complete EVV at Job Site", detail: "Clock in/out at the employment location. Document travel between sites if providing group employment support." },
      { step: "Track Ratio for Group Services", detail: "Group employment support has ratio requirements. Document all individuals in the group and staffing levels." },
      { step: "Generate Claims with Correct Service Code", detail: "H2016 (voc hab), H2023 (individual employment), H2024 (group employment), H2000 (career planning). Don't mix." },
      { step: "Submit and Monitor", detail: "File weekly. Employment services have moderate denial rates — usually from wrong service code or ratio issues." },
      { step: "Coordinate with Opportunities for Ohioans (OOD)", detail: "If individual also receives OOD funding, ensure no duplicate billing for the same time periods." },
    ],
    pitfalls: [
      "Using wrong employment service code — each has distinct requirements",
      "Billing career planning and job coaching on the same day without proper documentation",
      "Not documenting employer contact and job site details",
      "Overlapping billing with OOD-funded employment services",
      "Group employment ratio violations — billing individual rates for group settings",
    ],
  },
  {
    id: "on-site-on-call",
    title: "On-Site/On-Call (Residential)",
    icon: Shield,
    color: "cyan",
    codes: ["T2016 – On-Site/On-Call"],
    description: "Overnight or on-call residential support where staff are present but the individual is primarily independent. Lower intensity than full residential support.",
    authorization: "Requires ISP authorization with specified hours. County board SSA approves level of support.",
    unitType: "15-minute increments or daily",
    typicalRate: "$2.50 – $4.50 per 15-min unit",
    claimSteps: [
      { step: "Verify Residential Authorization", detail: "Confirm ISP authorizes on-site/on-call with the correct number of units and schedule." },
      { step: "Staff the Shift", detail: "Ensure qualified DSP is present during authorized hours. Document any awake vs sleep time distinctions." },
      { step: "Complete EVV Check-in/out", detail: "Clock in at the residential location. Clock out at shift end. EVV is mandatory for residential services." },
      { step: "Document Overnight Activities", detail: "Record any support provided, safety checks, individual status, and any incidents during the shift." },
      { step: "Generate Claims for Actual Hours", detail: "Bill only for hours staff was present and on-site. Do not bill for gaps in coverage." },
      { step: "Submit Claims", detail: "File via MITS or MCO portal. Include proper place of service code for the residential setting." },
      { step: "Monitor for Overlapping Services", detail: "On-site/on-call cannot overlap with HPC or other direct services at the same time." },
    ],
    pitfalls: [
      "Billing on-site/on-call concurrently with HPC or other direct services",
      "Not distinguishing between awake and sleep overnight support levels",
      "Missing EVV for residential visits — this is a top audit flag",
      "Billing for hours when staff was not physically present on-site",
    ],
  },
];

// ---------- LIFECYCLE PIPELINE ----------

const claimLifecycle = [
  { phase: "1. Pre-Service", icon: Target, color: "blue", items: ["Verify ISP authorization & remaining units", "Confirm individual eligibility & Medicaid enrollment", "Check MCO assignment (fee-for-service vs managed care)", "Verify provider credentialing with the MCO is active"] },
  { phase: "2. Service Delivery", icon: CheckCircle2, color: "green", items: ["Deliver service per ISP requirements", "Complete EVV clock-in/out with GPS", "Document services: what, when, who, how long", "Obtain individual/guardian signatures if required"] },
  { phase: "3. Documentation QA", icon: FileText, color: "purple", items: ["Verify EVV matches service documentation", "Resolve any EVV exceptions within 48 hours", "Ensure correct service codes & modifiers", "Verify diagnosis codes and NPI numbers"] },
  { phase: "4. Claim Generation", icon: DollarSign, color: "amber", items: ["Generate 837P professional claim file", "Include: service code, modifier, units, dates, NPI, diagnosis", "Validate against Ohio-specific billing rules", "Run claim scrubber to catch errors before submission"] },
  { phase: "5. Submission", icon: ArrowRight, color: "emerald", items: ["Submit to MITS (fee-for-service) or MCO portal", "Track submission confirmation/receipt", "Note filing deadline per MCO", "File within 90 days of service (best practice)"] },
  { phase: "6. Adjudication", icon: Clock, color: "cyan", items: ["MCO/MITS processes claim (14-30 days typical)", "Monitor claim status: accepted, pended, denied", "Respond to any additional information requests", "Track timely filing for appeal deadlines"] },
  { phase: "7. Payment", icon: DollarSign, color: "green", items: ["Receive EFT payment with ERA/835 remittance", "Post payment to accounting system", "Reconcile paid amount vs billed amount", "Identify underpayments and adjustment needs"] },
  { phase: "8. Denial Management", icon: AlertTriangle, color: "red", items: ["Review denial reason codes (CARC/RARC)", "Correct documentation or coding errors", "Resubmit corrected claim within deadline", "Appeal if denial is incorrect (within 60 days typically)"] },
];

// ---------- MCO INFO ----------

const mcoInfo = [
  { name: "CareSource", filingDeadline: "365 days", appealDeadline: "60 days", portal: "CareSource Provider Portal", notes: "Most lenient filing deadline. Accepts electronic and paper claims." },
  { name: "Buckeye Health Plan", filingDeadline: "180 days", appealDeadline: "60 days", portal: "Availity / Buckeye Portal", notes: "Specific HCBS billing guide available. Requires NPI validation." },
  { name: "Molina Healthcare", filingDeadline: "180 days", appealDeadline: "60 days", portal: "Molina Provider Portal", notes: "Strict EVV compliance requirements. Frequent pend for missing auth." },
  { name: "UnitedHealthcare (UHC)", filingDeadline: "180 days", appealDeadline: "60 days", portal: "UHC Community Plan Portal", notes: "Shortest effective filing window. Submit claims promptly." },
  { name: "Ohio MITS (Fee-for-Service)", filingDeadline: "365 days", appealDeadline: "120 days", portal: "MITS Web Portal", notes: "Used for individuals not enrolled in an MCO. Direct Medicaid billing." },
];

// ---------- COMMON DENIAL CODES ----------

const commonDenials = [
  { code: "CO-4", reason: "Procedure code inconsistent with modifier", fix: "Verify correct modifier for the service type (HQ for group, TF for daily, UD for participant-directed)" },
  { code: "CO-16", reason: "Missing or invalid claim information", fix: "Check all required fields: NPI, taxonomy, diagnosis codes, place of service" },
  { code: "CO-18", reason: "Duplicate claim", fix: "Check if original claim was already paid. If resubmitting, use frequency code 7 (replacement)" },
  { code: "CO-29", reason: "Filing deadline exceeded", fix: "File appeal with proof of timely original submission or good cause for delay" },
  { code: "CO-197", reason: "Prior authorization not on file", fix: "Obtain retroactive auth if possible, or verify auth number matches claim dates" },
  { code: "CO-252", reason: "Service not covered/authorized", fix: "Verify ISP authorization covers the exact service code and dates billed" },
  { code: "OA-23", reason: "Payment adjusted per contract", fix: "Review MCO contract rates. May need to file rate dispute if underpaid" },
  { code: "N432", reason: "EVV data missing or incomplete", fix: "Submit corrected EVV records. Resolve clock-in/out gaps before resubmitting claim" },
];

// ---------- COMPONENT ----------

export function BillingScenarios() {
  const [activeTab, setActiveTab] = useState("lifecycle");

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardHeader>
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg sm:text-xl">Agency Billing Scenarios</CardTitle>
                <CardDescription className="text-sm mt-1">
                  Every billing type an Ohio HCBS agency may have — from service delivery to payment
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="text-xs">{billingTypes.length} Service Types</Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Sub-Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="flex flex-wrap h-auto gap-1 w-full">
          <TabsTrigger value="lifecycle" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <ArrowRight className="h-3 w-3 hidden sm:inline" /> Claim Lifecycle
          </TabsTrigger>
          <TabsTrigger value="services" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <FileText className="h-3 w-3 hidden sm:inline" /> By Service Type
          </TabsTrigger>
          <TabsTrigger value="mcos" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <Building2 className="h-3 w-3 hidden sm:inline" /> MCO Guide
          </TabsTrigger>
          <TabsTrigger value="denials" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <AlertTriangle className="h-3 w-3 hidden sm:inline" /> Denial Codes
          </TabsTrigger>
        </TabsList>

        {/* CLAIM LIFECYCLE TAB */}
        <TabsContent value="lifecycle" className="space-y-4">
          <Card className="border-blue-500/10 bg-blue-500/5">
            <CardContent className="pt-4 pb-3">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  Every waiver claim follows this 8-phase lifecycle — from verifying authorization before service delivery to managing denials and receiving payment.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Visual Pipeline */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {claimLifecycle.map((phase, i) => (
              <Card key={phase.phase} className="relative">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg bg-${phase.color}-500/20 flex items-center justify-center`}>
                      <phase.icon className={`w-4 h-4 text-${phase.color}-400`} />
                    </div>
                    <CardTitle className="text-xs font-semibold">{phase.phase}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1.5">
                    {phase.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3 text-green-400 mt-0.5 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                {i < claimLifecycle.length - 1 && (
                  <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                    <ArrowRight className="w-5 h-5 text-muted-foreground/30" />
                  </div>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* BY SERVICE TYPE TAB */}
        <TabsContent value="services" className="space-y-4">
          <Accordion type="single" collapsible className="w-full space-y-3">
            {billingTypes.map((billing) => (
              <AccordionItem key={billing.id} value={billing.id} className="border rounded-lg overflow-hidden">
                <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-muted/30">
                  <div className="flex items-center gap-3 text-left flex-1">
                    <div className={`w-9 h-9 rounded-lg bg-${billing.color}-500/20 flex items-center justify-center flex-shrink-0`}>
                      <billing.icon className={`w-5 h-5 text-${billing.color}-400`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold">{billing.title}</p>
                      <p className="text-[10px] text-muted-foreground font-normal">{billing.codes.join(" • ")}</p>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                      <TextToSpeech
                        text={`${billing.title}. ${billing.description}. Billing codes: ${billing.codes.join(", ")}. Authorization: ${billing.authorization}. Billing unit: ${billing.unitType}. Typical rate: ${billing.typicalRate}. Claim steps: ${billing.claimSteps.map(s => `${s.step}: ${s.detail}`).join(". ")}. Pitfalls to avoid: ${billing.pitfalls.join(". ")}`}
                        className="h-7 w-7"
                      />
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <div className="space-y-4">
                    {/* Description & Key Facts */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg bg-muted/20 border border-border/30">
                        <p className="text-xs font-semibold mb-1">Description</p>
                        <p className="text-xs text-muted-foreground">{billing.description}</p>
                      </div>
                      <div className="space-y-2">
                        <div className="p-2 rounded bg-muted/20 border border-border/30">
                          <p className="text-[10px] text-muted-foreground">Authorization</p>
                          <p className="text-xs">{billing.authorization}</p>
                        </div>
                        <div className="flex gap-2">
                          <div className="p-2 rounded bg-muted/20 border border-border/30 flex-1">
                            <p className="text-[10px] text-muted-foreground">Billing Unit</p>
                            <p className="text-xs font-medium">{billing.unitType}</p>
                          </div>
                          <div className="p-2 rounded bg-muted/20 border border-border/30 flex-1">
                            <p className="text-[10px] text-muted-foreground">Typical Rate</p>
                            <p className="text-xs font-medium">{billing.typicalRate}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Step-by-step claim process */}
                    <div>
                      <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                        <ArrowRight className="w-3.5 h-3.5 text-primary" />
                        Claim Process: Start to Payment
                      </p>
                      <div className="space-y-2">
                        {billing.claimSteps.map((s, i) => (
                          <div key={i} className="flex gap-3">
                            <div className={`w-6 h-6 rounded-full bg-${billing.color}-500/20 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-${billing.color}-400`}>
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
                        Common Pitfalls
                      </p>
                      <ul className="space-y-1.5">
                        {billing.pitfalls.map((pitfall, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                            <XCircle className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
                            {pitfall}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </TabsContent>

        {/* MCO GUIDE TAB */}
        <TabsContent value="mcos" className="space-y-4">
          <Card className="border-blue-500/10 bg-blue-500/5">
            <CardContent className="pt-4 pb-3">
              <div className="flex items-start gap-2">
                <Building2 className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  Ohio HCBS agencies may bill through MITS (fee-for-service) or one of four managed care organizations. Each has different filing deadlines, portals, and quirks.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mcoInfo.map((mco) => (
              <Card key={mco.name}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" />
                    {mco.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded bg-muted/20 border border-border/30">
                      <p className="text-[10px] text-muted-foreground">Filing Deadline</p>
                      <p className="text-xs font-bold">{mco.filingDeadline}</p>
                    </div>
                    <div className="p-2 rounded bg-muted/20 border border-border/30">
                      <p className="text-[10px] text-muted-foreground">Appeal Deadline</p>
                      <p className="text-xs font-bold">{mco.appealDeadline}</p>
                    </div>
                  </div>
                  <div className="p-2 rounded bg-muted/20 border border-border/30">
                    <p className="text-[10px] text-muted-foreground">Portal</p>
                    <p className="text-xs font-medium">{mco.portal}</p>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{mco.notes}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* DENIAL CODES TAB */}
        <TabsContent value="denials" className="space-y-4">
          <Card className="border-red-500/10 bg-red-500/5">
            <CardContent className="pt-4 pb-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  These are the most common CARC/RARC denial codes Ohio HCBS agencies encounter. Knowing these codes and their fixes can recover thousands in lost revenue.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {commonDenials.map((denial) => (
              <Card key={denial.code} className="border-l-4 border-l-red-500/50">
                <CardContent className="py-4">
                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="font-mono text-xs border-red-500/30 text-red-400 flex-shrink-0 mt-0.5">
                      {denial.code}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium mb-1">{denial.reason}</p>
                      <div className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-400 mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-muted-foreground"><span className="text-green-400 font-medium">Fix:</span> {denial.fix}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
