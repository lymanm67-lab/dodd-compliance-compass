import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Heart,
  FileText,
  Calendar,
  Clock,
  DollarSign,
  Users,
  Building,
  TrendingUp,
  Lightbulb,
  Target,
  Shield,
  Stethoscope,
  ClipboardCheck,
  Activity,
  Timer,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  ChevronRight
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { toast } from "sonner";

// ==================== PITFALLS DATA ====================
interface Pitfall {
  id: string;
  title: string;
  severity: "critical" | "high" | "moderate";
  category: string;
  description: string;
  consequence: string;
  prevention: string[];
  realExample: string;
}

const PITFALLS: Pitfall[] = [
  {
    id: "poc-gaps",
    title: "Plan of Care (POC) Documentation Gaps",
    severity: "critical",
    category: "Documentation",
    description: "Providing services without a signed, current Plan of Care or with an expired POC. MCOs require a valid POC before authorizing visits.",
    consequence: "100% claim denial. MCOs will recoup payments for services rendered without valid POC. ODH citations during surveys.",
    prevention: [
      "Implement 60/30/7-day POC expiration alerts",
      "Never start services without signed POC in hand",
      "Track POC recertification dates for all clients",
      "Require POC verification before each visit clock-in"
    ],
    realExample: "Agency billed $45,000 over 3 months for skilled nursing visits. MCO audit revealed POC had expired after month 1. Full recoupment demanded plus 10% penalty."
  },
  {
    id: "evv-failures",
    title: "EVV Compliance Failures",
    severity: "critical",
    category: "Operations",
    description: "Missing or incomplete EVV records, clock-in/out outside acceptable range, or manual entries without justification.",
    consequence: "Claims flagged for audit, payment delays, MCO corrective action plans, potential contract termination.",
    prevention: [
      "Train all staff on EVV requirements before first visit",
      "Set geofencing with 0.5-mile tolerance",
      "Document ALL manual entries with supervisor approval",
      "Run daily EVV exception reports"
    ],
    realExample: "Home health aide had 47% manual EVV entries over 6 months. MCO audit resulted in $22,000 claim denial and mandatory retraining requirement."
  },
  {
    id: "auth-lapses",
    title: "Prior Authorization Lapses",
    severity: "critical",
    category: "Billing",
    description: "Providing services without current authorization, exceeding authorized units, or wrong service code on authorization.",
    consequence: "Automatic claim denials. Services rendered without auth are typically not recoverable.",
    prevention: [
      "Track authorization start/end dates and units in real-time",
      "Set alerts at 75% and 90% of authorized units",
      "Submit auth extensions 2 weeks before expiration",
      "Verify auth before scheduling each visit"
    ],
    realExample: "PT provided 24 visits when only 12 were authorized. MCO denied 12 visits ($1,800). Auth extension request submitted too late."
  },
  {
    id: "supervision-gaps",
    title: "RN Supervision Deficiencies",
    severity: "high",
    category: "Clinical",
    description: "Home health aide visits without required RN supervisory visits, missing supervision documentation, or unqualified supervisors.",
    consequence: "ODH citations, Medicare Conditions of Participation violations, claim denials for unsupervised aide services.",
    prevention: [
      "Schedule RN supervisory visits every 14 days (or per state requirement)",
      "Document supervision in both aide and RN notes",
      "Track supervision compliance by aide and client",
      "Use supervision checklist during each visit"
    ],
    realExample: "Medicare audit found 3 months of aide visits without documented RN supervision. $67,000 recoupment plus 2-year heightened scrutiny."
  },
  {
    id: "credential-expiry",
    title: "Staff Credential Expiration",
    severity: "high",
    category: "Compliance",
    description: "Allowing staff to provide services with expired licenses, certifications, or background checks.",
    consequence: "Services provided by unqualified staff are non-billable. Potential fraud allegations. ODH immediate jeopardy findings.",
    prevention: [
      "Implement credential tracking system with 90/60/30-day alerts",
      "Block scheduling for staff with expired credentials",
      "Include credential verification in pre-visit checklist",
      "Conduct monthly credential audits"
    ],
    realExample: "LPN's license lapsed for 45 days unnoticed. All visits during period denied ($8,500). ODH issued deficiency requiring corrective action."
  },
  {
    id: "billing-mismatches",
    title: "Service Code / Documentation Mismatches",
    severity: "high",
    category: "Billing",
    description: "Billing codes that don't match documentation, visit duration discrepancies, or billing for services not rendered.",
    consequence: "Audit triggers, claim denials, fraud investigations, MCO contract termination.",
    prevention: [
      "Train billers on documentation requirements for each code",
      "Implement pre-bill documentation review",
      "Use templated notes that align with service codes",
      "Conduct monthly billing-documentation audits"
    ],
    realExample: "Agency billed G0299 (skilled nursing) but documentation showed only vital signs check (aide-level). Fraud investigation initiated."
  },
  {
    id: "timely-filing",
    title: "Missed Timely Filing Deadlines",
    severity: "moderate",
    category: "Billing",
    description: "Submitting claims after MCO or Medicare timely filing limits (typically 90-180 days from date of service).",
    consequence: "Automatic denial with no appeal rights. Lost revenue with no recourse.",
    prevention: [
      "Bill within 7 days of service completion",
      "Set hard deadline alerts at 60 and 30 days",
      "Track unbilled visits daily",
      "Identify and resolve claim holds weekly"
    ],
    realExample: "Buckeye claim for $3,200 denied at day 182. Two-day overage, no exceptions. Agency absorbed full loss."
  },
  {
    id: "hipaa-breaches",
    title: "HIPAA and Privacy Violations",
    severity: "moderate",
    category: "Compliance",
    description: "Unencrypted PHI transmission, improper disposal of records, unauthorized disclosures, or inadequate access controls.",
    consequence: "OCR fines ($100-$50,000 per violation), civil lawsuits, reputation damage, MCO contract issues.",
    prevention: [
      "Use only HIPAA-compliant messaging and email",
      "Train all staff on PHI handling annually",
      "Implement role-based access controls",
      "Conduct annual HIPAA risk assessments"
    ],
    realExample: "Aide texted patient info to personal phone. Patient filed complaint. OCR investigation resulted in $15,000 settlement."
  }
];

// ==================== SCENARIOS DATA ====================
interface ScenarioChoice {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
}

interface Scenario {
  id: string;
  title: string;
  category: "billing" | "clinical" | "operations" | "compliance";
  difficulty: "beginner" | "intermediate" | "advanced";
  situation: string;
  context: string;
  choices: ScenarioChoice[];
  lesson: string;
  regulatoryRef?: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: "denied-claim-appeal",
    title: "MCO Denies Skilled Nursing Claim",
    category: "billing",
    difficulty: "intermediate",
    situation: "You receive a denial for G0299 (skilled nursing visit) from Buckeye Health Plan. The denial code states 'Service not medically necessary.' The patient has chronic wound care needs documented in their POC.",
    context: "This claim is for $125 and is one of 15 similar denials you've received this month. Total at risk: $1,875.",
    choices: [
      {
        id: "a",
        text: "Write off the denials as cost of doing business",
        isCorrect: false,
        feedback: "Never accept mass denials without investigation. This pattern suggests a systemic issue that could affect future claims."
      },
      {
        id: "b",
        text: "Submit appeals with wound measurements, photos, and physician orders within 60 days",
        isCorrect: true,
        feedback: "Correct! Medical necessity appeals require clinical documentation. Include wound measurements, photos showing healing progress, and physician's standing orders. Buckeye's appeal deadline is 60 days."
      },
      {
        id: "c",
        text: "Call Buckeye provider services to complain about the denials",
        isCorrect: false,
        feedback: "Phone calls don't create a formal appeal record. You must submit written appeals with documentation to preserve your appeal rights."
      },
      {
        id: "d",
        text: "Re-bill the claims with a different diagnosis code",
        isCorrect: false,
        feedback: "This is considered fraud. Never change diagnosis codes to avoid denials. Address the root cause through proper appeals."
      }
    ],
    lesson: "When appealing medical necessity denials, always include: (1) Clinical documentation supporting the service, (2) Physician orders, (3) Progress notes showing patient response, (4) Reference to MCO coverage guidelines.",
    regulatoryRef: "42 CFR 438.402 - Managed Care Appeal Rights"
  },
  {
    id: "evv-exception",
    title: "Caregiver Reports EVV System Down",
    category: "operations",
    difficulty: "beginner",
    situation: "Your home health aide calls at 8:15 AM saying the EVV app won't load. She's at the client's home ready to start a 4-hour personal care visit. The client has dementia and the family is waiting.",
    context: "This is a Medicaid-funded visit through CareSource. Missing EVV data can result in claim denial.",
    choices: [
      {
        id: "a",
        text: "Tell her to skip the visit and reschedule",
        isCorrect: false,
        feedback: "Abandoning a visit affects patient care and your relationship with the MCO. EVV issues have workarround procedures."
      },
      {
        id: "b",
        text: "Instruct her to document the issue, provide the visit, and enter a manual attestation with supervisor approval within 24 hours",
        isCorrect: true,
        feedback: "Correct! Ohio EVV requirements allow manual attestations for system failures. Document the technical issue, provide care, and enter manual data with supervisor approval and written justification within 24 hours."
      },
      {
        id: "c",
        text: "Have her call the client to verify the visit by phone",
        isCorrect: false,
        feedback: "Phone verification doesn't meet Ohio EVV requirements. Manual attestation with proper documentation is the correct procedure."
      },
      {
        id: "d",
        text: "Wait until the app is working before starting the visit",
        isCorrect: false,
        feedback: "Delaying care for technical issues is inappropriate. EVV workarounds exist for this exact situation."
      }
    ],
    lesson: "EVV contingency plan: (1) Document the system issue with timestamp, (2) Provide scheduled care, (3) Enter manual attestation within 24 hours, (4) Supervisor reviews and approves, (5) Keep documentation of technical issue for audit purposes.",
    regulatoryRef: "OAC 5160-1-40 - Electronic Visit Verification"
  },
  {
    id: "poc-expiring",
    title: "Plan of Care Expiring Mid-Service",
    category: "compliance",
    difficulty: "intermediate",
    situation: "It's Friday at 4 PM. You notice a patient's POC expires Monday. The patient needs daily wound care visits next week. The physician's office is closed until Monday.",
    context: "The patient has 5 scheduled visits next week totaling $625 in potential revenue. No POC = no billable services.",
    choices: [
      {
        id: "a",
        text: "Provide the visits anyway and get the POC signed retroactively",
        isCorrect: false,
        feedback: "MCOs do not accept retroactive POC signatures. Services without valid POC at time of service are non-billable."
      },
      {
        id: "b",
        text: "Cancel all visits until the new POC is obtained",
        isCorrect: false,
        feedback: "While technically compliant, this interrupts patient care. Better planning could have prevented this situation."
      },
      {
        id: "c",
        text: "Use physician's emergency contact to request verbal order for POC extension, document it, and follow up with written signature Monday",
        isCorrect: true,
        feedback: "Correct! A verbal order from the physician can authorize continued services. Document the verbal order with date, time, and physician name. Obtain written signature within 48 hours per Medicare/MCO requirements."
      },
      {
        id: "d",
        text: "Extend the POC yourself since you know the patient needs the services",
        isCorrect: false,
        feedback: "Only a physician can authorize or extend a Plan of Care. Forging or extending without physician order is fraud."
      }
    ],
    lesson: "POC management best practices: (1) Track expiration dates with 30/14/7-day alerts, (2) Submit recertification requests 2 weeks early, (3) Maintain physician emergency contacts, (4) Document all verbal orders immediately.",
    regulatoryRef: "42 CFR 484.60 - Condition of Participation: Plan of Care"
  },
  {
    id: "staff-license-expired",
    title: "Discover LPN License Expired Last Week",
    category: "compliance",
    difficulty: "advanced",
    situation: "During a routine audit, you discover your LPN's license expired 8 days ago. She has provided 12 skilled nursing visits during this period across 6 patients.",
    context: "Each visit was billed at $95. Total exposure: $1,140 plus potential fraud investigation.",
    choices: [
      {
        id: "a",
        text: "Immediately suspend the LPN, self-report to ODH, and initiate claim corrections",
        isCorrect: true,
        feedback: "Correct! Self-disclosure demonstrates good faith. Immediately: (1) Suspend the nurse from patient care, (2) Report to ODH licensing board, (3) Initiate voluntary refunds to MCOs, (4) Conduct root cause analysis, (5) Implement credential tracking system."
      },
      {
        id: "b",
        text: "Have the LPN renew immediately and backdate the visits",
        isCorrect: false,
        feedback: "This is fraud. License lapses cannot be cured retroactively. Services provided without valid license are non-billable."
      },
      {
        id: "c",
        text: "Transfer the visits to your RN's documentation",
        isCorrect: false,
        feedback: "Falsifying clinical documentation is fraud with criminal penalties. The RN didn't provide those services."
      },
      {
        id: "d",
        text: "Wait to see if anyone notices during an audit",
        isCorrect: false,
        feedback: "Concealing compliance issues exponentially increases penalties. Self-disclosure typically results in reduced penalties."
      }
    ],
    lesson: "License lapse response: Self-disclosure is always better than discovery. Implement: (1) Automated credential tracking, (2) 90/60/30-day renewal alerts, (3) Scheduling blocks for expired credentials, (4) Monthly compliance audits.",
    regulatoryRef: "ORC 4723 - Nursing Practice Act; 42 CFR 424.535 - Revocation of Medicare Billing Privileges"
  },
  {
    id: "mco-audit-notice",
    title: "MCO Announces Retrospective Audit",
    category: "compliance",
    difficulty: "advanced",
    situation: "Molina Healthcare sends notice of a retrospective audit covering 18 months of claims totaling $287,000. They request all documentation for 50 randomly selected visits within 30 days.",
    context: "Your agency has been operational for 2 years. Documentation practices were inconsistent in Year 1 but improved in Year 2.",
    choices: [
      {
        id: "a",
        text: "Compile documentation, identify gaps proactively, and prepare a voluntary disclosure for problematic claims",
        isCorrect: true,
        feedback: "Correct! Proactive approach: (1) Pull all requested records, (2) Conduct internal pre-audit review, (3) Identify documentation gaps, (4) Prepare voluntary refund for clearly non-compliant claims, (5) Organize remaining documentation professionally, (6) Consider engaging compliance consultant."
      },
      {
        id: "b",
        text: "Send only the documentation you have and hope for the best",
        isCorrect: false,
        feedback: "Passive responses to audits result in maximum extrapolation and penalties. Proactive management reduces exposure."
      },
      {
        id: "c",
        text: "Create missing documentation now to fill the gaps",
        isCorrect: false,
        feedback: "Creating documentation after an audit notice is fraud. Timestamps and metadata reveal backdating."
      },
      {
        id: "d",
        text: "Ignore the notice and claim you never received it",
        isCorrect: false,
        feedback: "Failure to respond to audit requests results in 100% extrapolation and potential contract termination."
      }
    ],
    lesson: "Audit response strategy: (1) Acknowledge receipt immediately, (2) Request extension if needed (usually granted), (3) Conduct internal review first, (4) Organize documentation with cover sheets, (5) Prepare explanation letters for unusual circumstances, (6) Consider voluntary disclosure for clear issues.",
    regulatoryRef: "42 CFR 438.608 - Program Integrity Requirements"
  }
];

// ==================== TOOLS DATA ====================
interface ToolChecklist {
  id: string;
  title: string;
  items: { id: string; label: string; critical?: boolean }[];
}

const TOOLS: ToolChecklist[] = [
  {
    id: "pre-visit",
    title: "Pre-Visit Compliance Checklist",
    items: [
      { id: "poc-valid", label: "Plan of Care is current and signed", critical: true },
      { id: "auth-valid", label: "Prior authorization verified and has remaining units", critical: true },
      { id: "staff-cred", label: "Assigned staff credentials are current", critical: true },
      { id: "evv-ready", label: "EVV system accessible and functional" },
      { id: "supplies", label: "Required supplies and equipment available" },
      { id: "contact-verified", label: "Patient/family contact information verified" },
      { id: "emergency-plan", label: "Emergency contact and backup plan documented" }
    ]
  },
  {
    id: "post-visit",
    title: "Post-Visit Documentation Checklist",
    items: [
      { id: "evv-complete", label: "EVV clock-in/out completed with GPS verification", critical: true },
      { id: "note-complete", label: "Visit note completed same day", critical: true },
      { id: "services-match", label: "Documented services match authorization" },
      { id: "vitals-recorded", label: "Vital signs recorded (if applicable)" },
      { id: "patient-response", label: "Patient response to care documented" },
      { id: "next-visit", label: "Next visit scheduled and patient informed" },
      { id: "supervisor-review", label: "Supervisor review completed (if required)" }
    ]
  },
  {
    id: "weekly-compliance",
    title: "Weekly Compliance Review",
    items: [
      { id: "poc-expiring", label: "POCs expiring within 30 days identified", critical: true },
      { id: "auth-expiring", label: "Authorizations at 75%+ utilization flagged", critical: true },
      { id: "cred-expiring", label: "Staff credentials expiring within 90 days addressed" },
      { id: "evv-exceptions", label: "EVV manual entries reviewed and justified" },
      { id: "unbilled-visits", label: "Unbilled visits identified and resolved" },
      { id: "denial-review", label: "Claim denials reviewed and appealed" },
      { id: "supervision-current", label: "RN supervisory visits on schedule" }
    ]
  },
  {
    id: "mco-audit-prep",
    title: "MCO Audit Preparation Checklist",
    items: [
      { id: "poc-organized", label: "Plans of Care organized by patient and date range", critical: true },
      { id: "auth-logs", label: "Authorization logs complete with units tracking", critical: true },
      { id: "visit-notes", label: "Visit notes complete, signed, and dated", critical: true },
      { id: "evv-records", label: "EVV records exported and matched to claims" },
      { id: "credential-files", label: "Staff credential files current and organized" },
      { id: "supervision-logs", label: "RN supervision documentation complete" },
      { id: "billing-reconciled", label: "Claims reconciled with documentation" },
      { id: "policies-current", label: "Policy and procedure manual current" }
    ]
  }
];

// ==================== COMPONENT ====================
export function HomeHealthScenarios() {
  const [activeTab, setActiveTab] = useState("pitfalls");
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [scenarioAnswers, setScenarioAnswers] = useState<Record<string, string>>({});
  const [showFeedback, setShowFeedback] = useState<Record<string, boolean>>({});
  const [completedScenarios, setCompletedScenarios] = useState<string[]>([]);
  const [checklistProgress, setChecklistProgress] = useState<Record<string, string[]>>({});

  const handleScenarioAnswer = (scenarioId: string, choiceId: string) => {
    setScenarioAnswers(prev => ({ ...prev, [scenarioId]: choiceId }));
    setShowFeedback(prev => ({ ...prev, [scenarioId]: true }));
    
    const scenario = SCENARIOS.find(s => s.id === scenarioId);
    const choice = scenario?.choices.find(c => c.id === choiceId);
    
    if (choice?.isCorrect && !completedScenarios.includes(scenarioId)) {
      setCompletedScenarios(prev => [...prev, scenarioId]);
      toast.success("Correct! Scenario completed.");
    }
  };

  const handleChecklistToggle = (toolId: string, itemId: string) => {
    setChecklistProgress(prev => {
      const current = prev[toolId] || [];
      if (current.includes(itemId)) {
        return { ...prev, [toolId]: current.filter(id => id !== itemId) };
      }
      return { ...prev, [toolId]: [...current, itemId] };
    });
  };

  const getChecklistProgress = (toolId: string) => {
    const tool = TOOLS.find(t => t.id === toolId);
    if (!tool) return 0;
    const completed = checklistProgress[toolId]?.length || 0;
    return Math.round((completed / tool.items.length) * 100);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-destructive text-destructive-foreground";
      case "high": return "bg-orange-500 text-white";
      case "moderate": return "bg-yellow-500 text-black";
      default: return "bg-muted";
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner": return "bg-green-500/20 text-green-600";
      case "intermediate": return "bg-yellow-500/20 text-yellow-600";
      case "advanced": return "bg-red-500/20 text-red-600";
      default: return "bg-muted";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "billing": return DollarSign;
      case "clinical": return Stethoscope;
      case "operations": return Activity;
      case "compliance": return Shield;
      default: return FileText;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Heart className="h-7 w-7 text-[hsl(350,80%,50%)]" />
          <h2 className="text-2xl font-bold">Home Health Training Hub</h2>
        </div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Pitfalls, scenarios, and compliance tools for Ohio home health and home care providers
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pitfalls" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            <span className="hidden sm:inline">Common Pitfalls</span>
            <span className="sm:hidden">Pitfalls</span>
          </TabsTrigger>
          <TabsTrigger value="scenarios" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            <span className="hidden sm:inline">Interactive Scenarios</span>
            <span className="sm:hidden">Scenarios</span>
            {completedScenarios.length > 0 && (
              <Badge variant="secondary" className="ml-1">{completedScenarios.length}/{SCENARIOS.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="tools" className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4" />
            <span className="hidden sm:inline">Compliance Tools</span>
            <span className="sm:hidden">Tools</span>
          </TabsTrigger>
        </TabsList>

        {/* PITFALLS TAB */}
        <TabsContent value="pitfalls" className="mt-6">
          <div className="grid gap-4">
            {PITFALLS.map((pitfall) => (
              <Card key={pitfall.id} className="border-l-4" style={{ borderLeftColor: pitfall.severity === "critical" ? "hsl(var(--destructive))" : pitfall.severity === "high" ? "hsl(25, 95%, 53%)" : "hsl(45, 93%, 47%)" }}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <Badge className={getSeverityColor(pitfall.severity)}>
                          {pitfall.severity === "critical" ? <XCircle className="h-3 w-3 mr-1" /> : <AlertTriangle className="h-3 w-3 mr-1" />}
                          {pitfall.severity.toUpperCase()}
                        </Badge>
                        <Badge variant="outline">{pitfall.category}</Badge>
                      </div>
                      <CardTitle className="text-lg">{pitfall.title}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-foreground">{pitfall.description}</p>
                  </div>
                  
                  <div className="p-3 bg-destructive/10 rounded-lg">
                    <p className="text-sm font-medium text-destructive flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" />
                      Consequence
                    </p>
                    <p className="text-sm text-foreground mt-1">{pitfall.consequence}</p>
                  </div>

                  <div>
                    <p className="text-sm font-medium mb-2 flex items-center gap-2">
                      <Shield className="h-4 w-4 text-primary" />
                      Prevention Strategies
                    </p>
                    <ul className="space-y-1">
                      {pitfall.prevention.map((item, idx) => (
                        <li key={idx} className="text-sm text-foreground flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm font-medium flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Real Example
                    </p>
                    <p className="text-sm text-foreground mt-1 italic">"{pitfall.realExample}"</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* SCENARIOS TAB */}
        <TabsContent value="scenarios" className="mt-6">
          <div className="grid gap-4">
            {SCENARIOS.map((scenario) => {
              const CategoryIcon = getCategoryIcon(scenario.category);
              const isAnswered = showFeedback[scenario.id];
              const selectedChoice = scenario.choices.find(c => c.id === scenarioAnswers[scenario.id]);
              const isCorrect = selectedChoice?.isCorrect;

              return (
                <Card key={scenario.id} className={completedScenarios.includes(scenario.id) ? "border-green-500/50 bg-green-500/5" : ""}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[hsl(350,80%,50%)]/10 flex items-center justify-center">
                          <CategoryIcon className="h-5 w-5 text-[hsl(350,80%,50%)]" />
                        </div>
                        <div>
                          <CardTitle className="text-base">{scenario.title}</CardTitle>
                          <div className="flex gap-2 mt-1">
                            <Badge variant="outline" className="capitalize">{scenario.category}</Badge>
                            <Badge className={getDifficultyColor(scenario.difficulty)}>{scenario.difficulty}</Badge>
                            {completedScenarios.includes(scenario.id) && (
                              <Badge className="bg-green-500 text-white">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Completed
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm font-medium mb-2">Situation:</p>
                      <p className="text-foreground">{scenario.situation}</p>
                      <p className="text-sm text-muted-foreground mt-2 italic">{scenario.context}</p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">What do you do?</p>
                      {scenario.choices.map((choice) => {
                        const isSelected = scenarioAnswers[scenario.id] === choice.id;
                        const showResult = isAnswered && isSelected;
                        
                        return (
                          <button
                            key={choice.id}
                            onClick={() => !isAnswered && handleScenarioAnswer(scenario.id, choice.id)}
                            disabled={isAnswered}
                            className={`w-full p-3 text-left rounded-lg border transition-all ${
                              showResult 
                                ? choice.isCorrect 
                                  ? "border-green-500 bg-green-500/10" 
                                  : "border-red-500 bg-red-500/10"
                                : isAnswered && choice.isCorrect
                                  ? "border-green-500 bg-green-500/10"
                                  : "border-border hover:border-primary/50 hover:bg-muted/50"
                            } ${isAnswered ? "cursor-default" : "cursor-pointer"}`}
                          >
                            <div className="flex items-start gap-3">
                              <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium shrink-0">
                                {choice.id.toUpperCase()}
                              </span>
                              <span className="text-sm text-foreground">{choice.text}</span>
                              {showResult && (
                                choice.isCorrect 
                                  ? <ThumbsUp className="h-4 w-4 text-green-500 ml-auto shrink-0" />
                                  : <ThumbsDown className="h-4 w-4 text-red-500 ml-auto shrink-0" />
                              )}
                              {isAnswered && !isSelected && choice.isCorrect && (
                                <Badge className="bg-green-500 text-white ml-auto">Correct Answer</Badge>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div className={`p-4 rounded-lg ${isCorrect ? "bg-green-500/10 border border-green-500/30" : "bg-amber-500/10 border border-amber-500/30"}`}>
                        <p className="text-sm font-medium mb-2">{isCorrect ? "✓ Correct!" : "Feedback:"}</p>
                        <p className="text-sm text-foreground">{selectedChoice?.feedback}</p>
                        
                        <div className="mt-4 p-3 bg-background rounded border">
                          <p className="text-sm font-medium flex items-center gap-2">
                            <Lightbulb className="h-4 w-4 text-yellow-500" />
                            Key Lesson
                          </p>
                          <p className="text-sm text-foreground mt-1">{scenario.lesson}</p>
                          {scenario.regulatoryRef && (
                            <p className="text-xs text-muted-foreground mt-2">📋 Reference: {scenario.regulatoryRef}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {completedScenarios.length === SCENARIOS.length && (
            <Card className="mt-6 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/30">
              <CardContent className="pt-6 text-center">
                <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-3" />
                <h3 className="text-lg font-semibold">All Scenarios Completed!</h3>
                <p className="text-muted-foreground">You've demonstrated strong Home Health compliance knowledge.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* TOOLS TAB */}
        <TabsContent value="tools" className="mt-6">
          <div className="grid md:grid-cols-2 gap-4">
            {TOOLS.map((tool) => {
              const progress = getChecklistProgress(tool.id);
              const completedItems = checklistProgress[tool.id] || [];
              
              return (
                <Card key={tool.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2">
                        <ClipboardCheck className="h-5 w-5 text-[hsl(350,80%,50%)]" />
                        {tool.title}
                      </CardTitle>
                      <Badge variant={progress === 100 ? "default" : "secondary"}>
                        {progress}%
                      </Badge>
                    </div>
                    <Progress value={progress} className="h-2 mt-2" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {tool.items.map((item) => {
                        const isChecked = completedItems.includes(item.id);
                        return (
                          <div 
                            key={item.id}
                            className={`flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors ${item.critical ? "bg-red-500/5" : ""}`}
                          >
                            <Checkbox
                              id={`${tool.id}-${item.id}`}
                              checked={isChecked}
                              onCheckedChange={() => handleChecklistToggle(tool.id, item.id)}
                            />
                            <label 
                              htmlFor={`${tool.id}-${item.id}`}
                              className={`text-sm cursor-pointer flex-1 ${isChecked ? "line-through text-muted-foreground" : "text-foreground"}`}
                            >
                              {item.label}
                              {item.critical && (
                                <Badge variant="outline" className="ml-2 text-xs text-red-500 border-red-500/30">Critical</Badge>
                              )}
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Quick Reference */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Timer className="h-5 w-5 text-amber-500" />
                Key Deadlines & Timeframes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground">Timely Filing (Buckeye)</p>
                  <p className="text-lg font-bold text-foreground">180 Days</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground">Appeal Deadline (MCO)</p>
                  <p className="text-lg font-bold text-foreground">60 Days</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground">EVV Manual Entry</p>
                  <p className="text-lg font-bold text-foreground">24 Hours</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground">Verbal Order Written Signature</p>
                  <p className="text-lg font-bold text-foreground">48 Hours</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground">RN Supervision Frequency</p>
                  <p className="text-lg font-bold text-foreground">Every 14 Days</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs text-muted-foreground">POC Recertification Request</p>
                  <p className="text-lg font-bold text-foreground">2 Weeks Early</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
