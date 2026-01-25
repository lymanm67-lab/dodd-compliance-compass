import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextToSpeech } from "@/components/TextToSpeech";
import { AuditBinderPDFExport } from "@/components/AuditBinderPDFExport";
import { BinderChecklistPDFExport } from "@/components/BinderChecklistPDFExport";
import { BinderCompletionReminders } from "@/components/BinderCompletionReminders";
import { BinderShareableReport } from "@/components/BinderShareableReport";
import { 
  FolderOpen, 
  FileText, 
  Building2, 
  BookOpen, 
  Users, 
  ClipboardList, 
  AlertTriangle, 
  Scale, 
  UserCheck, 
  GraduationCap, 
  DollarSign, 
  Shield, 
  History, 
  MessageSquare,
  CheckCircle2,
  Lightbulb,
  AlertCircle,
  RotateCcw,
  TrendingUp,
  Target,
  XCircle,
  Eye
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BinderTab {
  id: string;
  number: number;
  title: string;
  description: string;
  icon: React.ElementType;
  items: string[];
  tip?: string;
  warning?: string;
}

const binderTabs: BinderTab[] = [
  {
    id: "audit-notice",
    number: 1,
    title: "Audit Notice and Scope",
    description: "Documents typically received from DODD or the County Board before the audit",
    icon: FileText,
    items: [
      "Audit notification letter or email",
      "Scope of review document",
      "Review schedule and timelines",
      "List of rules being reviewed",
      "Auditor contact information"
    ],
    tip: "Highlight review dates and deadlines"
  },
  {
    id: "agency-profile",
    number: 2,
    title: "Agency Profile and Licensing",
    description: "Documents reviewers expect immediately",
    icon: Building2,
    items: [
      "Current DODD Provider Certification",
      "Provider Agreement (fully executed)",
      "Agency organizational chart",
      "Agency contact list",
      "Service locations list",
      "Current service offerings"
    ],
    tip: "Make sure names, addresses, and services match what is on file with DODD"
  },
  {
    id: "policies",
    number: 3,
    title: "Policies and Procedures",
    description: "Only include policies relevant to the audit scope",
    icon: BookOpen,
    items: [
      "Policy index or table of contents",
      "Policies aligned to reviewed rules",
      "Policy approval dates",
      "Evidence of annual review",
      "Policy acknowledgement forms"
    ],
    warning: "Common citations come from outdated or unsigned policies"
  },
  {
    id: "individual-files",
    number: 4,
    title: "Individual Files (Sampled Individuals)",
    description: "Use the exact individuals listed in the audit sample",
    icon: Users,
    items: [
      "Demographics sheet",
      "Current ISP",
      "ISP signatures and dates",
      "Service documentation aligned to ISP",
      "Rights forms",
      "Incident history if applicable"
    ],
    tip: "Use dividers for each individual"
  },
  {
    id: "isp-development",
    number: 5,
    title: "ISP Development and Implementation",
    description: "Often reviewed separately from the individual file",
    icon: ClipboardList,
    items: [
      "ISP development process description",
      "Evidence of participation",
      "Documentation showing services match ISP goals",
      "Staff awareness of ISP requirements"
    ],
    tip: "Reviewers look for consistency, not perfection"
  },
  {
    id: "incidents",
    number: 6,
    title: "Incident, MUI, and UI Documentation",
    description: "One of the most cited areas",
    icon: AlertTriangle,
    items: [
      "Incident log",
      "MUI and UI reports",
      "Timelines showing when incidents were reported",
      "Follow up documentation",
      "Corrective actions"
    ],
    tip: "Ensure narratives are objective and consistent"
  },
  {
    id: "rights",
    number: 7,
    title: "Rights and Due Process",
    description: "High risk area",
    icon: Scale,
    items: [
      "Rights restriction assessments",
      "Approved restrictions",
      "Due process documentation",
      "Monitoring records",
      "Review dates"
    ],
    warning: "If a restriction exists, documentation must fully support it"
  },
  {
    id: "staffing",
    number: 8,
    title: "Staffing and Human Resources",
    description: "Usually sampled by role or employee list",
    icon: UserCheck,
    items: [
      "Staff roster",
      "Background check documentation",
      "Training records",
      "Credentials and certifications",
      "Orientation documentation"
    ],
    tip: "Organize by employee name, not by document type"
  },
  {
    id: "training",
    number: 9,
    title: "Training and Competency",
    description: "Training must be documented, not assumed",
    icon: GraduationCap,
    items: [
      "Training matrix",
      "Required training completion records",
      "Sign in sheets or certificates",
      "Ongoing training documentation",
      "Competency evaluations"
    ],
    warning: "Missing dates and signatures are common findings"
  },
  {
    id: "billing",
    number: 10,
    title: "Billing and Service Delivery",
    description: "Not all audits include billing, but be ready",
    icon: DollarSign,
    items: [
      "Billing policies",
      "Service logs",
      "Alignment between billing and documentation",
      "Internal checks or audits",
      "Corrective actions if errors were found"
    ],
    tip: "Revenue protection depends on documentation alignment"
  },
  {
    id: "quality",
    number: 11,
    title: "Quality Assurance and Oversight",
    description: "Shows leadership involvement",
    icon: Shield,
    items: [
      "Internal monitoring tools",
      "Quality assurance reviews",
      "Corrective action plans",
      "Follow up documentation",
      "Continuous improvement efforts"
    ],
    tip: "This tab demonstrates control and awareness"
  },
  {
    id: "previous-findings",
    number: 12,
    title: "Previous Findings and Corrections",
    description: "Reviewers will look for patterns",
    icon: History,
    items: [
      "Prior audit reports",
      "Plans of correction",
      "Evidence of implementation",
      "Monitoring of corrective actions"
    ],
    tip: "Show lessons learned, not defensiveness"
  },
  {
    id: "attestations",
    number: 13,
    title: "Attestations and Explanations",
    description: "Use this section to prevent assumptions",
    icon: MessageSquare,
    items: [
      "Written explanations for missing documents",
      "Attestation statements if applicable",
      "Supporting evidence",
      "Leadership sign off"
    ],
    warning: "Silence creates risk. Explanation creates context."
  }
];

const finalChecks = [
  "All documents are current",
  "All samples match audit request",
  "No conflicting dates",
  "No blank sections without explanation",
  "Binder mirrors the audit tool order"
];

const howToUseItems = [
  "One master binder (or digital folder) per audit",
  "Clearly labeled tabs",
  "Documents in the order listed",
  "No loose papers",
  "Everything dated, signed, and current",
  "If a document does not exist, include a written explanation instead of leaving the section empty"
];

// What NOT to include in the binder
const whatToExclude = [
  "Documents NOT requested by the auditor",
  "Draft or incomplete documents",
  "Personal staff information unrelated to compliance",
  "Internal communications about the audit",
  "Documents from other agencies or unrelated sites",
  "Outdated policies that have been superseded",
  "Duplicate copies of the same document",
  "Financial records unless specifically requested",
  "Marketing materials or promotional content",
  "Personal notes or opinions about individuals"
];

// Auditor's perspective TTS content
const auditorPerspectiveTTS = `Why a Binder is Essential: From the Auditor's Point of View.

When an auditor walks into your agency, they have limited time and a specific scope to review. The binder is not just organization - it's your first impression.

Here's what auditors notice immediately:

First: Preparation signals competence. When an auditor sees a well-organized binder, they immediately perceive an agency that takes compliance seriously. This sets a positive tone for the entire review.

Second: Time is limited. Auditors typically have 4 to 8 hours on-site. Every minute spent searching for documents is a minute not spent understanding your actual practices. A disorganized file makes auditors dig deeper because they wonder what else might be missing.

Third: Context prevents citations. When you proactively explain gaps or unusual situations in Tab 13, you prevent the auditor from making assumptions. Auditors cite what they see or don't see. Your explanations become part of the record.

Fourth: Patterns matter. Auditors look for systemic issues. If your binder shows consistent organization and attention to detail, minor documentation gaps may be viewed as isolated incidents rather than systemic failures.

Fifth: The binder speaks when you can't. During file review, you won't be there to explain every document. The binder's organization tells your story for you.

What auditors look for in a good binder:
- Logical organization that matches review tools
- Current documents with proper signatures and dates  
- Explanations for anything missing or unusual
- Evidence of ongoing quality assurance
- Clear accountability and ownership

What raises red flags:
- Loose papers or documents out of order
- Missing signatures or dates
- Gaps without explanation
- Outdated or expired documents
- Evidence of last-minute preparation

Remember: The binder is not about perfection. It's about demonstrating that your agency has systems in place, takes compliance seriously, and can be trusted to serve individuals safely.

An organized binder tells the auditor: We are prepared. We take this seriously. We have nothing to hide.`;

export function AuditBinderChecklist() {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState("overview");

  // Load saved progress
  useEffect(() => {
    const saved = localStorage.getItem("auditBinderProgress");
    if (saved) {
      setCheckedItems(JSON.parse(saved));
    }
  }, []);

  // Save progress
  useEffect(() => {
    localStorage.setItem("auditBinderProgress", JSON.stringify(checkedItems));
  }, [checkedItems]);

  const toggleItem = (tabId: string, itemIndex: number) => {
    const key = `${tabId}-${itemIndex}`;
    setCheckedItems(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleFinalCheck = (index: number) => {
    const key = `final-${index}`;
    setCheckedItems(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const getTabProgress = (tabId: string, itemCount: number) => {
    let completed = 0;
    for (let i = 0; i < itemCount; i++) {
      if (checkedItems[`${tabId}-${i}`]) completed++;
    }
    return Math.round((completed / itemCount) * 100);
  };

  const getTotalProgress = () => {
    const totalItems = binderTabs.reduce((sum, tab) => sum + tab.items.length, 0) + finalChecks.length;
    const completedItems = Object.values(checkedItems).filter(Boolean).length;
    return Math.round((completedItems / totalItems) * 100);
  };

  const resetProgress = () => {
    if (confirm("Are you sure you want to reset all binder progress? This cannot be undone.")) {
      setCheckedItems({});
      localStorage.removeItem("auditBinderProgress");
    }
  };

  const getTTSContent = () => {
    let content = "DODD Audit Binder Setup Checklist. 90 Day Review Preparation Guide. ";
    content += "How to use this binder: One master binder or digital folder per audit. Clearly labeled tabs. Documents in the order listed. No loose papers. Everything dated, signed, and current. If a document does not exist, include a written explanation instead of leaving the section empty. ";
    
    binderTabs.forEach(tab => {
      content += `Tab ${tab.number}: ${tab.title}. ${tab.description}. Items needed: ${tab.items.join(". ")}. `;
      if (tab.tip) content += `Tip: ${tab.tip}. `;
      if (tab.warning) content += `Warning: ${tab.warning}. `;
    });

    content += "Final Pre-Audit Check: " + finalChecks.join(". ") + ". ";
    content += "Key Reminder: Audits are not about perfection. They are about evidence, consistency, and oversight.";
    
    return content;
  };

  // Get binder data for sharing/exporting
  const getBinderData = () => {
    return {
      binderTabs,
      checkedItems,
      totalProgress: getTotalProgress(),
      getTabProgress
    };
  };

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <FolderOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="flex items-center gap-2 flex-wrap">
                DODD Audit Binder Setup Checklist
                <Badge variant="secondary">90-Day Prep</Badge>
              </CardTitle>
              <CardDescription>Complete guide to organizing your audit documentation</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <TextToSpeech text={getTTSContent()} variant="icon" />
            <AuditBinderPDFExport />
            <BinderChecklistPDFExport binderTabs={binderTabs} checkedItems={checkedItems} />
            <BinderShareableReport binderData={getBinderData()} />
            <Button variant="ghost" size="sm" onClick={resetProgress} className="gap-1 text-muted-foreground">
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </div>
        
        {/* Overall Progress */}
        <div className="mt-4 p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Binder Completion</span>
            <span className="text-2xl font-bold text-primary">{getTotalProgress()}%</span>
          </div>
          <Progress value={getTotalProgress()} className="h-3" />
        </div>
      </CardHeader>

      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full flex-wrap h-auto gap-1 p-1 mb-4">
            <TabsTrigger value="overview" className="flex-1 min-w-[70px]">Overview</TabsTrigger>
            <TabsTrigger value="auditor-view" className="flex-1 min-w-[70px]">
              <Eye className="h-3 w-3 mr-1" />
              Why Binders
            </TabsTrigger>
            <TabsTrigger value="tabs" className="flex-1 min-w-[70px]">13 Tabs</TabsTrigger>
            <TabsTrigger value="exclude" className="flex-1 min-w-[70px]">
              <XCircle className="h-3 w-3 mr-1" />
              What to Exclude
            </TabsTrigger>
            <TabsTrigger value="tracker" className="flex-1 min-w-[70px]">Tracker</TabsTrigger>
            <TabsTrigger value="reminders" className="flex-1 min-w-[70px]">Reminders</TabsTrigger>
            <TabsTrigger value="final" className="flex-1 min-w-[70px]">Final Check</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* How to Use */}
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-primary" />
                  How to Use This Binder
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {howToUseItems.map((item, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Tab Overview Grid */}
            <div className="grid gap-3 sm:grid-cols-2">
              {binderTabs.map((tab) => {
                const Icon = tab.icon;
                const progress = getTabProgress(tab.id, tab.items.length);
                return (
                  <div
                    key={tab.id}
                    onClick={() => setActiveTab("tabs")}
                    className={cn(
                      "p-3 rounded-lg border cursor-pointer transition-all hover:border-primary/50",
                      progress === 100 ? "bg-green-500/5 border-green-500/30" : "bg-background"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "p-2 rounded-lg",
                        progress === 100 ? "bg-green-500/10" : "bg-muted"
                      )}>
                        <Icon className={cn(
                          "h-4 w-4",
                          progress === 100 ? "text-green-600" : "text-muted-foreground"
                        )} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs shrink-0">Tab {tab.number}</Badge>
                          <span className="text-sm font-medium truncate">{tab.title}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={progress} className="h-1.5 flex-1" />
                          <span className="text-xs text-muted-foreground">{progress}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Key Reminder */}
            <Card className="bg-accent/50 border-accent">
              <CardContent className="py-4">
                <p className="text-sm font-medium text-center">
                  <strong>Key Reminder:</strong> Audits are not about perfection. They are about <em>evidence</em>, <em>consistency</em>, and <em>oversight</em>.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Auditor's Perspective Tab */}
          <TabsContent value="auditor-view" className="space-y-4">
            <Card className="border-primary/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Eye className="h-5 w-5 text-primary" />
                    Why a Binder is Essential: From the Auditor's Point of View
                  </CardTitle>
                  <TextToSpeech text={auditorPerspectiveTTS} variant="icon" />
                </div>
                <CardDescription>Understanding what auditors look for helps you prepare effectively</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <Card className="bg-green-500/5 border-green-500/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2 text-green-700 dark:text-green-400">
                        <CheckCircle2 className="h-5 w-5" />
                        What Auditors Look For
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                          Logical organization matching review tools
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                          Current documents with proper signatures
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                          Explanations for missing items
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                          Evidence of ongoing quality assurance
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                          Clear accountability and ownership
                        </li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="bg-destructive/5 border-destructive/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2 text-destructive">
                        <AlertCircle className="h-5 w-5" />
                        Red Flags for Auditors
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                          Loose papers or documents out of order
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                          Missing signatures or dates
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                          Gaps without explanation
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                          Outdated or expired documents
                        </li>
                        <li className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                          Evidence of last-minute preparation
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="py-4">
                    <div className="space-y-4">
                      <h4 className="font-semibold text-primary">Key Insights from the Auditor's Perspective:</h4>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                          { title: "Preparation = Competence", desc: "A well-organized binder signals you take compliance seriously." },
                          { title: "Time is Limited", desc: "Auditors have 4-8 hours. Don't waste time searching for documents." },
                          { title: "Context Prevents Citations", desc: "Proactive explanations prevent assumptions." },
                          { title: "Patterns Matter", desc: "Consistent organization makes minor gaps look isolated, not systemic." },
                          { title: "The Binder Speaks For You", desc: "During file review, your organization tells your story." },
                        ].map((insight, i) => (
                          <div key={i} className="p-3 bg-background rounded-lg border">
                            <h5 className="font-medium text-sm text-primary">{insight.title}</h5>
                            <p className="text-xs text-muted-foreground mt-1">{insight.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-accent border-accent">
                  <CardContent className="py-4 text-center">
                    <p className="text-sm font-medium">
                      <strong>The Bottom Line:</strong> An organized binder tells the auditor: <em>"We are prepared. We take this seriously. We have nothing to hide."</em>
                    </p>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tabs">
            <Accordion type="single" collapsible className="w-full space-y-2">
              {binderTabs.map((tab) => {
                const Icon = tab.icon;
                const progress = getTabProgress(tab.id, tab.items.length);
                return (
                  <AccordionItem 
                    key={tab.id} 
                    value={tab.id}
                    className={cn(
                      "border rounded-lg px-4",
                      progress === 100 ? "bg-green-500/5 border-green-500/30" : ""
                    )}
                  >
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-3 flex-1">
                        <Badge variant={progress === 100 ? "default" : "outline"} className={cn(
                          "shrink-0",
                          progress === 100 && "bg-green-600"
                        )}>
                          Tab {tab.number}
                        </Badge>
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="font-medium text-left">{tab.title}</span>
                        <span className="ml-auto text-sm text-muted-foreground mr-2">
                          {progress}%
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pt-2 pb-4">
                      <p className="text-sm text-muted-foreground mb-4">{tab.description}</p>
                      
                      <div className="space-y-2">
                        {tab.items.map((item, index) => {
                          const isChecked = checkedItems[`${tab.id}-${index}`] || false;
                          return (
                            <div
                              key={index}
                              onClick={() => toggleItem(tab.id, index)}
                              className={cn(
                                "flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-all",
                                isChecked ? "bg-green-500/5 border-green-500/30" : "bg-background hover:bg-muted/50"
                              )}
                            >
                              <Checkbox checked={isChecked} onCheckedChange={() => toggleItem(tab.id, index)} />
                              <span className={cn("text-sm", isChecked && "line-through text-muted-foreground")}>
                                {item}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {tab.tip && (
                        <div className="mt-4 p-3 bg-primary/5 rounded-lg border border-primary/20">
                          <div className="flex items-center gap-2">
                            <Lightbulb className="h-4 w-4 text-primary shrink-0" />
                            <p className="text-sm"><strong>Tip:</strong> {tab.tip}</p>
                          </div>
                        </div>
                      )}

                      {tab.warning && (
                        <div className="mt-4 p-3 bg-destructive/5 rounded-lg border border-destructive/20">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
                            <p className="text-sm text-destructive"><strong>Warning:</strong> {tab.warning}</p>
                          </div>
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </TabsContent>

          {/* What to Exclude Tab */}
          <TabsContent value="exclude" className="space-y-4">
            <Card className="border-destructive/30 bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-destructive">
                  <XCircle className="h-5 w-5" />
                  What to Keep OUT of the Binder
                </CardTitle>
                <CardDescription>Only include what the auditor specifically requested</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2">
                  {whatToExclude.map((item, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-background rounded-lg border border-destructive/20">
                      <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                      <span className="text-sm">{item}</span>
                    </div>
                  ))}
                </div>

                <Card className="mt-6 bg-amber-500/10 border-amber-500/30">
                  <CardContent className="py-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-amber-700 dark:text-amber-400">Golden Rule</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          If the auditor didn't ask for it, don't include it. Extra documents can create confusion, 
                          raise questions you weren't prepared to answer, or reveal issues you weren't asked about.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Completion Tracker Tab */}
          <TabsContent value="tracker" className="space-y-4">
            <Card className="border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Binder Completion Tracker
                </CardTitle>
                <CardDescription>Track your progress across all 13 tabs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Summary Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-primary">{getTotalProgress()}%</div>
                    <div className="text-xs text-muted-foreground">Overall</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {binderTabs.filter(tab => getTabProgress(tab.id, tab.items.length) === 100).length}
                    </div>
                    <div className="text-xs text-muted-foreground">Complete</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-amber-600">
                      {binderTabs.filter(tab => {
                        const p = getTabProgress(tab.id, tab.items.length);
                        return p > 0 && p < 100;
                      }).length}
                    </div>
                    <div className="text-xs text-muted-foreground">In Progress</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-muted-foreground">
                      {binderTabs.filter(tab => getTabProgress(tab.id, tab.items.length) === 0).length}
                    </div>
                    <div className="text-xs text-muted-foreground">Not Started</div>
                  </div>
                </div>

                {/* Tab Progress Bars */}
                <div className="space-y-3">
                  {binderTabs.map((tab) => {
                    const Icon = tab.icon;
                    const progress = getTabProgress(tab.id, tab.items.length);
                    const completedCount = tab.items.filter((_, i) => checkedItems[`${tab.id}-${i}`]).length;
                    return (
                      <div
                        key={tab.id}
                        className={cn(
                          "p-3 rounded-lg border transition-all",
                          progress === 100 ? "bg-green-500/5 border-green-500/30" :
                          progress > 0 ? "bg-amber-500/5 border-amber-500/30" : "bg-background"
                        )}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className={cn(
                            "p-1.5 rounded",
                            progress === 100 ? "bg-green-500/10" :
                            progress > 0 ? "bg-amber-500/10" : "bg-muted"
                          )}>
                            <Icon className={cn(
                              "h-4 w-4",
                              progress === 100 ? "text-green-600" :
                              progress > 0 ? "text-amber-600" : "text-muted-foreground"
                            )} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium truncate">
                                Tab {tab.number}: {tab.title}
                              </span>
                              <span className="text-xs text-muted-foreground shrink-0 ml-2">
                                {completedCount}/{tab.items.length}
                              </span>
                            </div>
                          </div>
                          {progress === 100 && (
                            <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                          )}
                        </div>
                        <Progress 
                          value={progress} 
                          className={cn(
                            "h-2",
                            progress === 100 ? "[&>div]:bg-green-600" :
                            progress > 0 ? "[&>div]:bg-amber-500" : ""
                          )} 
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Milestones */}
                <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <Target className="h-5 w-5 text-primary" />
                    <span className="font-medium">Milestones</span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { threshold: 25, label: "Getting Started", icon: "🚀" },
                      { threshold: 50, label: "Halfway There", icon: "⭐" },
                      { threshold: 75, label: "Almost Done", icon: "🔥" },
                      { threshold: 100, label: "Binder Complete!", icon: "🏆" },
                    ].map((milestone) => {
                      const achieved = getTotalProgress() >= milestone.threshold;
                      return (
                        <div
                          key={milestone.threshold}
                          className={cn(
                            "flex items-center gap-3 p-2 rounded",
                            achieved ? "bg-green-500/10" : "bg-background"
                          )}
                        >
                          <span className="text-lg">{achieved ? milestone.icon : "⬜"}</span>
                          <span className={cn(
                            "text-sm",
                            achieved ? "font-medium" : "text-muted-foreground"
                          )}>
                            {milestone.threshold}% - {milestone.label}
                          </span>
                          {achieved && <CheckCircle2 className="h-4 w-4 text-green-600 ml-auto" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reminders Tab */}
          <TabsContent value="reminders">
            <BinderCompletionReminders 
              totalProgress={getTotalProgress()} 
              binderTabs={binderTabs}
              getTabProgress={getTabProgress}
            />
          </TabsContent>

          <TabsContent value="final" className="space-y-4">
            <Card className="border-amber-500/30 bg-amber-500/5">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-amber-600" />
                  Final Pre-Audit Check
                </CardTitle>
                <CardDescription>Before submitting or presenting the binder</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {finalChecks.map((check, index) => {
                  const isChecked = checkedItems[`final-${index}`] || false;
                  return (
                    <div
                      key={index}
                      onClick={() => toggleFinalCheck(index)}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all",
                        isChecked ? "bg-green-500/10 border-green-500/30" : "bg-background hover:bg-muted/50"
                      )}
                    >
                      <Checkbox checked={isChecked} onCheckedChange={() => toggleFinalCheck(index)} />
                      <span className={cn("text-sm font-medium", isChecked && "line-through text-muted-foreground")}>
                        {check}
                      </span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Key Reminder */}
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="py-6 text-center">
                <p className="text-lg font-medium mb-2">Key Reminder for Providers</p>
                <p className="text-muted-foreground">
                  Audits are not about perfection. They are about <strong>evidence</strong>, <strong>consistency</strong>, and <strong>oversight</strong>.
                </p>
                <p className="text-sm text-muted-foreground mt-4">
                  For more details, contact Focused Driven Compliance at{" "}
                  <a href="https://www.focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    www.focuseddrivencompliance.com
                  </a>
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

export { binderTabs };
