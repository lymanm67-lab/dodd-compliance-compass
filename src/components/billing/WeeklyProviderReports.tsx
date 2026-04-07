import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  FileText, CheckCircle2, AlertTriangle, ExternalLink, Clock, Shield,
  ArrowRight, XCircle, Monitor, ClipboardList, Calendar, Phone,
  BarChart3, Download, Search, Info, Lightbulb, Timer
} from "lucide-react";
import { TextToSpeech } from "@/components/TextToSpeech";

// ---------- BILLING CYCLE TIMELINE ----------

const billingCycleSteps = [
  { day: "Mon/Tue", label: "Submit Claims", desc: "Best practice: submit early in the week", color: "blue" },
  { day: "Wed Noon", label: "Cutoff", desc: "Claims pulled into production at noon EST", color: "amber" },
  { day: "Thu", label: "DODD Processing", desc: "DODD processes all received billing files", color: "purple" },
  { day: "Fri", label: "Reports Posted", desc: "BILLED_CLAIM, ERROR, EVV_INFO reports available", color: "green" },
  { day: "Fri", label: "Sent to ODM", desc: "Clean claims forwarded to Medicaid (MITS)", color: "cyan" },
  { day: "Days 4-12", label: "ODM Adjudication", desc: "Medicaid processes and adjudicates claims", color: "indigo" },
  { day: "Day 13 (Mon)", label: "Results Back", desc: "REIMB_APPROVED, REIMB_DENIED, INVOICE reports", color: "emerald" },
  { day: "Days 16-21", label: "Payment", desc: "Direct deposit Thu; checks mailed same day", color: "green" },
];

// ---------- ALL 13 REPORTS ----------

const eMBSReports = [
  {
    id: "billed-claim",
    name: "BILLED_CLAIM",
    flatVersion: "BILL_FLAT",
    category: "friday",
    summary: "Claims that passed eMBS validation and were submitted to ODM for adjudication.",
    availableWhen: "Friday of the processing week",
    whyItMatters: "Confirmation that claims passed DODD's internal checks — billing code valid, dates correct, PAWS authorization active, certification current.",
    whatToLookFor: [
      "Compare against what you submitted — if you billed 20 claims and only 15 appear, the other 5 are on your ERROR report",
      "Every claim on this report is now in Medicaid's queue for payment",
      "This is your baseline for reconciliation two weeks later",
    ],
  },
  {
    id: "error-detail",
    name: "ERROR_DETAIL",
    flatVersion: "ERROR_FLAT",
    category: "friday",
    summary: "Detailed breakdown of every claim that failed eMBS validation, with specific error codes and descriptions.",
    availableWhen: "Friday of the processing week",
    whyItMatters: "These claims never reached Medicaid — they were caught by DODD's system first. Most errors are fixable and can be resubmitted.",
    whatToLookFor: [
      "Check this report EVERY SINGLE WEEK",
      "Common errors: date issues, PAWS authorization mismatches, service code problems",
      "Fix and resubmit as quickly as possible — 350-day window applies",
    ],
  },
  {
    id: "error-summed",
    name: "ERROR_SUMMED",
    flatVersion: null,
    category: "friday",
    summary: "Summary of three specific recurring error types: Error 4 (claims >365 days old), Error 28 (duplicate batches), Error 32 (duplicate claims).",
    availableWhen: "Friday of the processing week",
    whyItMatters: "These three errors pile up if ignored. Error 4 is especially painful — once a claim ages past 365 days, you lose the ability to bill for that service entirely.",
    whatToLookFor: [
      "Error 4: Lost revenue — past the submission deadline with no extensions",
      "Error 28: Duplicate batch claims — likely uploaded same flat file twice",
      "Error 32: Claims identical to previously submitted — check if correction was intentional",
    ],
  },
  {
    id: "error-summed-detail",
    name: "ERROR_SUMMED_DETAIL",
    flatVersion: null,
    category: "friday",
    summary: "Claim-level detail behind ERROR_SUMMED — shows exactly which claims triggered errors 4, 28, or 32.",
    availableWhen: "Friday of the processing week",
    whyItMatters: "Identifies the specific claims to address. For duplicate errors, review whether resubmission was intentional (correction) or accidental.",
    whatToLookFor: [
      "Cross-reference with ERROR_SUMMED to understand scope",
      "Identify patterns — same individual or service code repeatedly erroring",
    ],
  },
  {
    id: "evv-info",
    name: "EVV_INFO",
    flatVersion: null,
    category: "friday",
    summary: "EVV compliance report showing how billed claims align with Sandata EVV records. Since Oct 1, 2025, EVV matching is required for applicable services.",
    availableWhen: "Friday of the processing week",
    whyItMatters: "Claims without matching EVV records WILL be denied. Shows first/last service dates, claims subject to EVV, units billed vs. logged, and compliance percentage.",
    whatToLookFor: [
      "EVV compliance percentage should be at or near 100%",
      "Error 66: No EVV data found for the claim",
      "Error 67: Insufficient EVV units to match billed units",
      "Check Sandata records before the next billing cycle for any shortfalls",
    ],
  },
  {
    id: "pending-prior",
    name: "PENDING_PRIOR_CLAIM",
    flatVersion: null,
    category: "friday",
    summary: "Claims held because they matched a previously submitted claim still pending ODM adjudication.",
    availableWhen: "Friday of the processing week",
    whyItMatters: "These aren't errors — DODD intentionally holds them to avoid sending duplicates to Medicaid. Held claims auto-resubmit on the next billing cycle.",
    whatToLookFor: [
      "Don't panic — this is the system working as intended",
      "If claims keep reappearing for multiple weeks, the original may be stuck in adjudication",
      "Contact DODD Provider Support at 800-617-6733 (option 2) if claims are pending 2+ weeks",
    ],
  },
  {
    id: "reimb-approved",
    name: "REIMB_APPROVED",
    flatVersion: "REIMB_FLATAPPV",
    category: "monday",
    summary: "Claims approved for payment by ODM (Medicaid). If your claim is here, payment is on the way.",
    availableWhen: "Monday, ~13 days after the Wednesday claim pull",
    whyItMatters: "This is the confirmation you're waiting for. Medicaid approved the claim and payment follows within about a week.",
    whatToLookFor: [
      "Match against your BILLED_CLAIM report from two weeks prior",
      "Every billed claim should ideally end up here",
      "Any missing claims are either still pending or on the REIMB_DENIED report",
    ],
  },
  {
    id: "reimb-denied",
    name: "REIMB_DENIED",
    flatVersion: "REIMB_FLATDENY",
    category: "monday",
    summary: "Claims denied by ODM through the MITS system. Unlike eMBS errors, these were forwarded to Medicaid but rejected after processing.",
    availableWhen: "Monday, ~13 days after the Wednesday claim pull",
    whyItMatters: "Denial codes are four-digit MITS codes (2,000+ possible). Common reasons: duplicate billing, recipient ineligibility, HMO coverage conflicts.",
    whatToLookFor: [
      "Common denial reasons: duplicate billing, recipient not eligible on date of service, HMO conflicts",
      "Some denials require corrected resubmission",
      "Others may need coordination with county board SSA or ODM directly",
    ],
  },
  {
    id: "reimb-approved-sum",
    name: "REIMB_APPROVED_SUM",
    flatVersion: null,
    category: "monday",
    summary: "Summary of approved claims grouped by waiver program (I/O, Level 1, SELF, etc.).",
    availableWhen: "Monday, ~13 days after the Wednesday claim pull",
    whyItMatters: "Big-picture view of approved reimbursements by waiver type. Useful for tracking revenue by program and reconciling with internal records.",
    whatToLookFor: [
      "Revenue breakdown by waiver program",
      "Compare month-over-month for trends",
    ],
  },
  {
    id: "invoice",
    name: "INVOICE",
    flatVersion: "INVCFLAT",
    category: "monday",
    summary: "Claims vouchered for payment — the final step before money hits your account. Direct deposits arrive Thursday; checks mailed the same day.",
    availableWhen: "Monday, ~13 days after the Wednesday claim pull",
    whyItMatters: "Once a claim appears here, payment is authorized and being processed through the Office of Shared Services (OSS).",
    whatToLookFor: [
      "Match the total against your actual bank deposit later in the week",
      "If numbers don't match, review REIMB_APPROVED and REIMB_DENIED",
      "Rare: claims denied after initial approval or adjustments affecting final amount",
    ],
  },
  {
    id: "invcsumm",
    name: "INVCSUMM",
    flatVersion: null,
    category: "monday",
    summary: "Summary of the INVOICE report grouped by waiver program. Quick reference for total payment per program.",
    availableWhen: "Monday, ~13 days after the Wednesday claim pull",
    whyItMatters: "Quick reference for accounting and reconciliation without digging through individual claim lines.",
    whatToLookFor: [
      "Total payment amount per waiver program",
      "Use for accounting reconciliation",
    ],
  },
  {
    id: "invoice-cy",
    name: "INVOICE_CYSUMMARY",
    flatVersion: null,
    category: "annual",
    summary: "Calendar year summary of all payments made to your provider account. Published once per year in January.",
    availableWhen: "January — first billing cycle of the new year",
    whyItMatters: "Annual payment summary for tax preparation and financial reporting. Covers all payments for the previous calendar year.",
    whatToLookFor: [
      "Use for tax preparation and year-end financial reporting",
      "Access via Provider Weekly Reports for the first billing cycle of the new year",
    ],
  },
  {
    id: "third-party",
    name: "THIRD_PARTY",
    flatVersion: null,
    category: "weekly",
    summary: "Individuals you billed in the past year who have third-party insurance in ODM's records. Medicaid is the payer of last resort.",
    availableWhen: "Updated weekly",
    whyItMatters: "If an individual has other insurance, that coverage should be billed first. This report flags individuals where third-party liability may apply.",
    whatToLookFor: [
      "Identify individuals with other insurance before billing Medicaid",
      "If seeing denials related to other insurance, cross-reference here",
    ],
  },
];

// ---------- WEEKLY ROUTINE ----------

const fridayRoutine = [
  { action: "Open BILLED_CLAIM", detail: "Confirm claim count matches what you submitted. This is your baseline." },
  { action: "Check ERROR_DETAIL", detail: "Identify error codes and fix claims immediately. Don't let errors sit — every week is closer to the 350-day deadline." },
  { action: "Glance at ERROR_SUMMED", detail: "Look for duplicate or aged-out claims. Error 4 = potential lost revenue." },
  { action: "Review EVV_INFO", detail: "Ensure EVV compliance is at or near 100%. Check Sandata for error codes 66/67 before next billing cycle." },
  { action: "Check PENDING_PRIOR_CLAIM", detail: "Flag anything pending for multiple weeks. Usually nothing to worry about." },
];

const mondayRoutine = [
  { action: "Open REIMB_APPROVED", detail: "Match against BILLED_CLAIM from two weeks ago. Most billed claims should appear here." },
  { action: "Check REIMB_DENIED", detail: "Look up denial codes. Determine if resubmission, correction, or escalation is needed." },
  { action: "Review INVOICE", detail: "Confirm the payment amount being sent. Match to your bank deposit later in the week." },
];

// ---------- COMMON MISTAKES ----------

const commonMistakes = [
  { mistake: "Not checking reports at all", detail: "More common than you'd think, especially among independent providers. Billing issues don't fix themselves, and many have strict time limits for correction." },
  { mistake: "Only checking the INVOICE report", detail: "Skipping straight to payment confirmation means missing errors and denials. By the time revenue drops, multiple billing cycles have passed." },
  { mistake: "Confusing errors with denials", detail: "eMBS errors (caught by DODD before Medicaid) and ODM denials (rejected by Medicaid after processing) are two different things with different resolution paths." },
  { mistake: "Ignoring the EVV report", detail: "Since Oct 2025, EVV compliance is mandatory. Claims without matching EVV records WILL be denied. Catching discrepancies early saves significant rework." },
  { mistake: "Submitting too close to Wednesday noon", detail: "Claims submitted Wednesday morning sometimes don't get picked up. Submit Monday or Tuesday to build in a buffer." },
];

// ---------- COMPONENT ----------

export function WeeklyProviderReports() {
  const [activeTab, setActiveTab] = useState("overview");
  const [filterKeyword, setFilterKeyword] = useState("");

  const fridayReports = eMBSReports.filter(r => r.category === "friday");
  const mondayReports = eMBSReports.filter(r => r.category === "monday");
  const otherReports = eMBSReports.filter(r => r.category === "annual" || r.category === "weekly");

  const filteredReports = filterKeyword
    ? eMBSReports.filter(r =>
        r.name.toLowerCase().includes(filterKeyword.toLowerCase()) ||
        r.summary.toLowerCase().includes(filterKeyword.toLowerCase())
      )
    : eMBSReports;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardHeader>
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg sm:text-xl">eMBS Weekly Provider Reports</CardTitle>
                <CardDescription className="text-sm mt-1">
                  How to read every report and track your claims through the billing pipeline
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="text-xs">{eMBSReports.length} Reports</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-background/60 rounded-lg p-4 border border-border/50">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                DODD publishes <span className="text-foreground font-semibold">13 weekly reports</span> in eMBS plus flat-file versions for billing software import. Access via{" "}
                <span className="text-foreground font-semibold">Reports → Provider Weekly Reports</span> in eMBS. A 15-20 minute weekly review catches problems early and maintains steady revenue.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Billing Cycle Timeline */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            DODD Billing Cycle Timeline
          </CardTitle>
          <CardDescription className="text-xs">Full cycle from submission to payment: ~3 weeks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {billingCycleSteps.map((step, i) => (
              <div key={i} className="text-center p-2 rounded-lg bg-muted/30 border border-border/50">
                <div className="text-[10px] font-bold text-primary mb-1">{step.day}</div>
                <p className="text-xs font-semibold mb-0.5">{step.label}</p>
                <p className="text-[10px] text-muted-foreground leading-tight">{step.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* How to Access */}
      <Card className="border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Monitor className="w-5 h-5 text-primary" />
            How to Access Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 space-y-2">
              {[
                "Log in to eMBS through the DODD applications dashboard",
                "From the left-hand menu, click Reports",
                "Select Provider Weekly Reports",
                "Choose the billing cycle week (e.g., 'Mar26A', 'Mar26B')",
              ].map((step, i) => (
                <div key={i} className="flex gap-2 text-xs">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-primary">{i + 1}</div>
                  <span className="text-muted-foreground">{step}</span>
                </div>
              ))}
            </div>
            <a
              href="https://embs.odjfs.state.oh.us"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 border border-primary/30 text-sm text-primary hover:bg-primary/20 transition-colors self-start"
            >
              <ExternalLink className="w-4 h-4" />
              Login to eMBS
            </a>
          </div>
        </CardContent>
      </Card>

      {/* Sub-Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="flex flex-wrap h-auto gap-1 w-full">
          <TabsTrigger value="overview" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <ClipboardList className="h-3 w-3 hidden sm:inline" /> All Reports
          </TabsTrigger>
          <TabsTrigger value="friday" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <Calendar className="h-3 w-3 hidden sm:inline" /> Friday
          </TabsTrigger>
          <TabsTrigger value="monday" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <Calendar className="h-3 w-3 hidden sm:inline" /> Monday
          </TabsTrigger>
          <TabsTrigger value="routine" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <CheckCircle2 className="h-3 w-3 hidden sm:inline" /> Weekly Routine
          </TabsTrigger>
          <TabsTrigger value="pitfalls" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] gap-1">
            <AlertTriangle className="h-3 w-3 hidden sm:inline" /> Pitfalls
          </TabsTrigger>
        </TabsList>

        {/* ALL REPORTS */}
        <TabsContent value="overview" className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Filter reports by name or keyword..."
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
            {filteredReports.map((report) => (
              <AccordionItem key={report.id} value={report.id} className="border rounded-lg overflow-hidden">
                <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-muted/30">
                  <div className="flex items-center gap-3 text-left flex-1">
                    <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold font-mono">{report.name}</p>
                        {report.flatVersion && (
                          <Badge variant="outline" className="text-[9px] px-1.5 py-0">Flat: {report.flatVersion}</Badge>
                        )}
                        <Badge variant="secondary" className="text-[9px] px-1.5 py-0 capitalize">{report.category === "friday" ? "📅 Fri" : report.category === "monday" ? "📅 Mon" : report.category}</Badge>
                      </div>
                      <p className="text-[10px] text-muted-foreground font-normal line-clamp-1">{report.summary}</p>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                      <TextToSpeech
                        text={`${report.name} report. ${report.summary} Available: ${report.availableWhen}. Why it matters: ${report.whyItMatters}. What to look for: ${report.whatToLookFor.join(". ")}`}
                        className="h-7 w-7"
                      />
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <ReportDetail report={report} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </TabsContent>

        {/* FRIDAY REPORTS */}
        <TabsContent value="friday" className="space-y-4">
          <div className="bg-muted/20 p-3 rounded-lg border border-border/50 mb-2">
            <p className="text-xs text-muted-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              <span>Friday reports show which claims passed validation (<strong>BILLED_CLAIM</strong>) and which failed (<strong>ERROR</strong>). Clean claims are forwarded to Medicaid the same day.</span>
            </p>
          </div>
          {fridayReports.map((report) => (
            <Card key={report.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2 font-mono">
                  <FileText className="w-5 h-5 text-primary" />
                  {report.name}
                  {report.flatVersion && <Badge variant="outline" className="text-[9px] font-sans">Flat: {report.flatVersion}</Badge>}
                </CardTitle>
                <CardDescription className="text-xs">{report.summary}</CardDescription>
              </CardHeader>
              <CardContent>
                <ReportDetail report={report} />
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* MONDAY REPORTS */}
        <TabsContent value="monday" className="space-y-4">
          <div className="bg-muted/20 p-3 rounded-lg border border-border/50 mb-2">
            <p className="text-xs text-muted-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              <span>Monday reports arrive ~13 days after submission. Shows Medicaid's decision: <strong>REIMB_APPROVED</strong> (payment coming) or <strong>REIMB_DENIED</strong> (action needed). <strong>INVOICE</strong> confirms final payment amount.</span>
            </p>
          </div>
          {mondayReports.map((report) => (
            <Card key={report.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2 font-mono">
                  <FileText className="w-5 h-5 text-primary" />
                  {report.name}
                  {report.flatVersion && <Badge variant="outline" className="text-[9px] font-sans">Flat: {report.flatVersion}</Badge>}
                </CardTitle>
                <CardDescription className="text-xs">{report.summary}</CardDescription>
              </CardHeader>
              <CardContent>
                <ReportDetail report={report} />
              </CardContent>
            </Card>
          ))}

          {otherReports.length > 0 && (
            <>
              <div className="text-xs font-semibold text-muted-foreground mt-4 mb-2">Other Reports</div>
              {otherReports.map((report) => (
                <Card key={report.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2 font-mono">
                      <FileText className="w-5 h-5 text-primary" />
                      {report.name}
                      <Badge variant="secondary" className="text-[9px] font-sans capitalize">{report.category}</Badge>
                    </CardTitle>
                    <CardDescription className="text-xs">{report.summary}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ReportDetail report={report} />
                  </CardContent>
                </Card>
              ))}
            </>
          )}
        </TabsContent>

        {/* WEEKLY ROUTINE */}
        <TabsContent value="routine" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calendar className="w-5 h-5 text-green-400" />
                Every Friday (After Reports Post)
              </CardTitle>
              <CardDescription className="text-xs">~10 minutes — catch errors before they compound</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {fridayRoutine.map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-green-400">{i + 1}</div>
                    <div>
                      <p className="text-xs font-medium">{item.action}</p>
                      <p className="text-[11px] text-muted-foreground">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-400" />
                Every Monday (After Reimbursement Reports Post)
              </CardTitle>
              <CardDescription className="text-xs">~5-10 minutes — confirm payments and address denials</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {mondayRoutine.map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-blue-400">{i + 1}</div>
                    <div>
                      <p className="text-xs font-medium">{item.action}</p>
                      <p className="text-[11px] text-muted-foreground">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tracking Spreadsheet Suggestion */}
          <Card className="border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-400" />
                Claim Tracking Spreadsheet
              </CardTitle>
              <CardDescription className="text-xs">Track every claim from submission through payment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left py-2 pr-3 font-semibold text-muted-foreground">Column</th>
                      <th className="text-left py-2 font-semibold text-muted-foreground">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {[
                      ["Cycle Code", "e.g., Mar26C"],
                      ["Total Claims Submitted", "Your records"],
                      ["Claims Billed", "BILLED_CLAIM report"],
                      ["Claims Errored", "ERROR_DETAIL report"],
                      ["Claims Approved", "REIMB_APPROVED (2 weeks later)"],
                      ["Claims Denied", "REIMB_DENIED (2 weeks later)"],
                      ["Invoice Amount", "INVOICE report"],
                      ["Deposit Confirmed", "Bank statement"],
                    ].map(([col, src], i) => (
                      <tr key={i}>
                        <td className="py-1.5 pr-3 font-medium">{col}</td>
                        <td className="py-1.5 text-muted-foreground">{src}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PITFALLS */}
        <TabsContent value="pitfalls" className="space-y-4">
          <Card className="border-amber-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2 text-amber-400">
                <AlertTriangle className="w-5 h-5" />
                Common Mistakes Providers Make
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {commonMistakes.map((item, i) => (
                  <div key={i} className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
                    <div className="flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-semibold">{item.mistake}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{item.detail}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* When to Call */}
          <Card className="border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Phone className="w-5 h-5 text-primary" />
                When to Call DODD Provider Support
              </CardTitle>
              <CardDescription className="text-xs">800-617-6733, option 2 | dodd.support@dodd.ohio.gov</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {[
                  "Claims stuck on PENDING_PRIOR_CLAIM for 2+ consecutive cycles",
                  "Denial codes you can't find documentation for (2,000+ MITS codes exist)",
                  "Error 60 — eMBS not processing claims (system-level issue on DODD's end)",
                  "Discrepancies between INVOICE report and actual bank deposit",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <ArrowRight className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Flat Files */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Download className="w-5 h-5 text-primary" />
                Flat-File Reports
              </CardTitle>
              <CardDescription className="text-xs">Tab-delimited versions for import into billing software or Excel</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                {eMBSReports.filter(r => r.flatVersion).map((r) => (
                  <div key={r.id} className="flex items-center gap-2 text-xs">
                    <Badge variant="outline" className="font-mono text-[9px] px-1.5">{r.flatVersion}</Badge>
                    <span className="text-muted-foreground">→ Same data as {r.name} in tab-delimited format</span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground mt-3">
                If you use a billing agent, they likely download flat files automatically. For self-billing providers tracking claims in Excel, flat files eliminate manual data entry.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ---------- REPORT DETAIL ----------

function ReportDetail({ report }: { report: typeof eMBSReports[number] }) {
  return (
    <div className="space-y-4">
      {/* When Available */}
      <div className="flex items-center gap-2 text-xs">
        <Clock className="w-3.5 h-3.5 text-primary flex-shrink-0" />
        <span className="font-medium">Available:</span>
        <span className="text-muted-foreground">{report.availableWhen}</span>
      </div>

      {/* Why It Matters */}
      <div>
        <p className="text-xs font-semibold mb-1 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-primary" />
          Why It Matters
        </p>
        <p className="text-xs text-muted-foreground">{report.whyItMatters}</p>
      </div>

      {/* What to Look For */}
      <div>
        <p className="text-xs font-semibold mb-1.5 flex items-center gap-1.5">
          <Search className="w-3.5 h-3.5 text-primary" />
          What to Look For
        </p>
        <div className="space-y-1.5">
          {report.whatToLookFor.map((item, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
              <CheckCircle2 className="w-3 h-3 text-green-400 mt-0.5 flex-shrink-0" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
