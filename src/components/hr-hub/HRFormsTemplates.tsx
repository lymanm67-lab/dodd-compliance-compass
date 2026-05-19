import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { 
  Copy, 
  Download, 
  ChevronDown, 
  ChevronRight,
  UserPlus,
  TrendingUp,
  BookOpen,
  FileText,
  CheckCircle,
  Lightbulb,
  ClipboardList,
  ExternalLink,
  Shield,
  Eye
} from "lucide-react";
import { toast } from "sonner";
import { HR_FORM_TEMPLATES, type HRFormTemplate } from "@/data/hrHubData";
import { openPrintableContent } from "@/lib/pdfExportUtils";

const RELATED_EXTERNAL_FORMS = [
  {
    id: "bci-fbi",
    title: "BCI/FBI Request Form",
    description: "Ohio Bureau of Criminal Investigation fingerprint and background check request",
    url: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck/Webcheck-Community-Listing",
    icon: Shield
  },
  {
    id: "rapback",
    title: "Rapback Enrollment Form",
    description: "Continuous criminal record monitoring enrollment for care providers",
    url: "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/RAPBACK",
    icon: Shield
  },
  {
    id: "arcs",
    title: "ARCS Registry Check",
    description: "Abuser Registry Check System for Ohio DD providers",
    url: "https://dodd.ohio.gov/providers/initial-renewal-certification/Background-Check-ARCS",
    icon: Shield
  }
];

const CATEGORY_INFO = {
  hiring: {
    label: "Hiring & Onboarding",
    icon: UserPlus,
    color: "text-emerald-500",
    description: "Application, interview, reference check, and onboarding forms"
  },
  performance: {
    label: "Performance Management",
    icon: TrendingUp,
    color: "text-blue-500",
    description: "Reviews, PIPs, warnings, and coaching documentation"
  },
  policy: {
    label: "Policies & Procedures",
    icon: BookOpen,
    color: "text-purple-500",
    description: "Policy templates, acknowledgments, and review checklists"
  }
};

// Demo data for populated form examples - ALL 17 FORMS
const DEMO_FORM_DATA: Record<string, Record<string, string>> = {
  // ===== HIRING & ONBOARDING FORMS =====
  "form-job-application": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Full Legal Name: _________________________________________________": "Full Legal Name: Johnson____________Marcus____________Anthony___________",
    "Address: ________________________________________________________": "Address: 1425 Maple Grove Drive___Columbus_____OH____43215",
    "Phone: (Primary) ___________________ (Alternate) _________________": "Phone: (Primary) (614) 555-0198___ (Alternate) (614) 555-0199",
    "Email Address: __________________________________________________": "Email Address: marcus.johnson@email.com_________________________",
    "Position(s) Applied For: ________________________________________": "Position(s) Applied For: Direct Support Professional____________",
    "Date Available to Start: ________________________________________": "Date Available to Start: February 15, 2026_______________________",
    "Desired Pay Rate: $____________": "Desired Pay Rate: $18.50_______",
    "□ Full-time  □ Part-time  □ Either": "☑ Full-time  □ Part-time  □ Either"
  },
  "form-interview-scorecard": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Candidate Name: _________________________________________________": "Candidate Name: Marcus Anthony Johnson____________________________",
    "Position: _______________________________________________________": "Position: Direct Support Professional____________________________",
    "Interviewer(s): _________________________________________________": "Interviewer(s): Sarah Williams, HR Director_______________________",
    "Date: _________________ Time: ____________ Location: ____________": "Date: January 28, 2026 Time: 2:00 PM Location: Main Office",
    "COMPASSION & EMPATHY                                        [ ]/5": "COMPASSION & EMPATHY                                        [4]/5",
    "COMMUNICATION SKILLS                                        [ ]/5": "COMMUNICATION SKILLS                                        [4]/5",
    "RELIABILITY & COMMITMENT                                    [ ]/5": "RELIABILITY & COMMITMENT                                    [5]/5",
    "PROBLEM-SOLVING                                             [ ]/5": "PROBLEM-SOLVING                                             [4]/5",
    "CULTURAL COMPETENCE                                         [ ]/5": "CULTURAL COMPETENCE                                         [4]/5",
    "PROFESSIONALISM                                             [ ]/5": "PROFESSIONALISM                                             [5]/5",
    "TEAMWORK                                                    [ ]/5": "TEAMWORK                                                    [4]/5",
    "TOTAL SCORE: [ ]/35": "TOTAL SCORE: [30]/35"
  },
  "form-new-hire-checklist": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Employee Name: _________________________________________________": "Employee Name: Marcus Anthony Johnson____________________________",
    "Position: ____________________ Department: ______________________": "Position: DSP_________________ Department: Residential Services__",
    "Start Date: ___________________ Supervisor: _____________________": "Start Date: February 15, 2026____ Supervisor: Sarah Williams_____",
    "HR Representative: _____________________________________________": "HR Representative: Amanda Foster_________________________________",
    "□ Conditional offer letter signed                    Date: ________": "☑ Conditional offer letter signed                    Date: Feb 1, 2026",
    "□ BCI fingerprint submission completed              Date: ________": "☑ BCI fingerprint submission completed              Date: Feb 3, 2026",
    "□ FBI fingerprint submission completed              Date: ________": "☑ FBI fingerprint submission completed              Date: Feb 3, 2026",
    "□ Background check results received - CLEARED       Date: ________": "☑ Background check results received - CLEARED       Date: Feb 10, 2026"
  },
  "form-reference-check": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Candidate Name: ________________________________________________": "Candidate Name: Marcus Anthony Johnson____________________________",
    "Position Applied For: __________________________________________": "Position Applied For: Direct Support Professional________________",
    "Reference Check Conducted By: __________________________________": "Reference Check Conducted By: Amanda Foster, HR Coordinator______",
    "Date: _________________ Time: ____________": "Date: February 5, 2026 Time: 10:30 AM",
    "Reference Name: ________________________________________________": "Reference Name: Patricia Henderson________________________________",
    "Title/Position: ________________________________________________": "Title/Position: Program Director__________________________________",
    "Organization: _________________________________________________": "Organization: Community Care Services____________________________",
    "Relationship to Candidate: ____________________________________": "Relationship to Candidate: Former Direct Supervisor______________",
    "How long have you known the candidate? _________________________": "How long have you known the candidate? 3 years___________________"
  },
  
  // ===== PERFORMANCE MANAGEMENT FORMS =====
  "form-dsp-performance-review": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Employee Name: _________________________________________________": "Employee Name: Jennifer Adams_____________________________________",
    "Job Title: _____________________________________________________": "Job Title: Direct Support Professional___________________________",
    "Department/Program: ____________________________________________": "Department/Program: Day Services__________________________________",
    "Supervisor: ____________________________________________________": "Supervisor: Michael Torres________________________________________",
    "Review Period: ____________ to ____________": "Review Period: Jan 1, 2025____ to Dec 31, 2025____",
    "Date of Review: ________________________________________________": "Date of Review: January 20, 2026__________________________________",
    "PERSON-CENTERED SUPPORT                                    [ ]/5": "PERSON-CENTERED SUPPORT                                    [4]/5",
    "COMMUNICATION                                              [ ]/5": "COMMUNICATION                                              [4]/5",
    "DOCUMENTATION                                              [ ]/5": "DOCUMENTATION                                              [3]/5",
    "RELIABILITY                                                [ ]/5": "RELIABILITY                                                [5]/5",
    "TOTAL SCORE: [ ]/65": "TOTAL SCORE: [52]/65"
  },
  "form-pip": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "[Agency Name]": "Sunrise Care Services LLC",
    "Employee Name: _________________________________________________": "Employee Name: Jennifer Adams_____________________________________",
    "Job Title: _____________________________________________________": "Job Title: Program Coordinator____________________________________",
    "Department/Program: ____________________________________________": "Department/Program: Day Services__________________________________",
    "Supervisor: ____________________________________________________": "Supervisor: Michael Torres________________________________________",
    "Date PIP Issued: _______________________________________________": "Date PIP Issued: January 20, 2026_________________________________",
    "PIP Duration: _____________ weeks (typically 30, 60, or 90 days)": "PIP Duration: 60___________ weeks (typically 30, 60, or 90 days)",
    "PIP End Date: __________________________________________________": "PIP End Date: March 20, 2026______________________________________"
  },
  "form-written-warning": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "[Agency Name]": "Sunrise Care Services LLC",
    "Employee Name: _________________________________________________": "Employee Name: Marcus Johnson_____________________________________",
    "Job Title: _____________________________________________________": "Job Title: Direct Support Professional___________________________",
    "Department/Program: ____________________________________________": "Department/Program: Residential Services__________________________",
    "Supervisor: ____________________________________________________": "Supervisor: Sarah Williams________________________________________",
    "Date of Warning: _______________________________________________": "Date of Warning: January 15, 2026_________________________________",
    "□ 1st Written Warning  □ 2nd Written Warning  □ Final Written Warning": "☑ 1st Written Warning  □ 2nd Written Warning  □ Final Written Warning",
    "□ Attendance  □ Performance  □ Policy Violation  □ Conduct  □ Other": "☑ Attendance  □ Performance  □ Policy Violation  □ Conduct  □ Other"
  },
  "form-pre-disciplinary-notice": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "[Agency Name]": "Sunrise Care Services LLC",
    "Employee Name: _________________________________________________": "Employee Name: David Chen_________________________________________",
    "Job Title: _____________________________________________________": "Job Title: Residential Aide_______________________________________",
    "Department/Program: ____________________________________________": "Department/Program: Group Home A__________________________________",
    "Date of This Notice: ___________________________________________": "Date of This Notice: January 18, 2026_____________________________",
    "Date of Pre-Disciplinary Meeting: ______________________________": "Date of Pre-Disciplinary Meeting: January 22, 2026________________",
    "Time: __________________________": "Time: 2:00 PM________________",
    "Location: ______________________________________________________": "Location: Administrative Office - Conference Room B_______________"
  },
  "form-investigation-documentation": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Investigation Number: ___________________________________________": "Investigation Number: INV-2026-001________________________________",
    "Date Investigation Opened: ______________________________________": "Date Investigation Opened: January 10, 2026_______________________",
    "Investigator Name: ______________________________________________": "Investigator Name: Amanda Foster, HR Director____________________",
    "Allegation Type: ________________________________________________": "Allegation Type: Policy Violation - Documentation Falsification__",
    "Complainant Name: _______________________________________________": "Complainant Name: Shift Supervisor Report_________________________",
    "Respondent Name: ________________________________________________": "Respondent Name: David Chen_______________________________________"
  },
  "form-witness-statement": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Investigation Number: ___________________________________________": "Investigation Number: INV-2026-001________________________________",
    "Witness Name: ___________________________________________________": "Witness Name: Maria Rodriguez_____________________________________",
    "Position/Title: _________________________________________________": "Position/Title: Senior DSP________________________________________",
    "Department/Program: _____________________________________________": "Department/Program: Group Home A__________________________________",
    "Date of Statement: ______________________________________________": "Date of Statement: January 12, 2026_______________________________",
    "Statement Taken By: _____________________________________________": "Statement Taken By: Amanda Foster, HR Director____________________"
  },
  "form-investigation-findings": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Investigation Number: __________________________________________": "Investigation Number: INV-2026-001________________________________",
    "Case Title: ____________________________________________________": "Case Title: Documentation Integrity Violation - D. Chen__________",
    "Date Investigation Completed: __________________________________": "Date Investigation Completed: January 20, 2026____________________",
    "Investigator: __________________________________________________": "Investigator: Amanda Foster, HR Director__________________________",
    "Complainant Name: ______________________________________________": "Complainant Name: Internal Audit Finding__________________________",
    "Respondent Name: _______________________________________________": "Respondent Name: David Chen_______________________________________"
  },
  "form-90-day-evaluation": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Employee Name: _________________________________________________": "Employee Name: Marcus Johnson_____________________________________",
    "Job Title: _____________________________________________________": "Job Title: Direct Support Professional___________________________",
    "Department/Program: ____________________________________________": "Department/Program: Residential Services__________________________",
    "Supervisor: ____________________________________________________": "Supervisor: Sarah Williams________________________________________",
    "Date of Hire: __________________________________________________": "Date of Hire: February 15, 2026___________________________________",
    "90-Day Review Date: ____________________________________________": "90-Day Review Date: May 15, 2026__________________________________",
    "COOPERATION                                                 SCORE: [ ]": "COOPERATION                                                 SCORE: [4]",
    "ATTENDANCE & PUNCTUALITY                                    SCORE: [ ]": "ATTENDANCE & PUNCTUALITY                                    SCORE: [4]",
    "INITIATIVE                                                  SCORE: [ ]": "INITIATIVE                                                  SCORE: [3]",
    "DEPENDABILITY                                               SCORE: [ ]": "DEPENDABILITY                                               SCORE: [4]",
    "ATTITUDE                                                    SCORE: [ ]": "ATTITUDE                                                    SCORE: [4]",
    "Total Score (sum of 10 competencies): _________ / 40": "Total Score (sum of 10 competencies): ____36____ / 40"
  },
  "form-annual-evaluation": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Employee Name: _________________________________________________": "Employee Name: Jennifer Adams_____________________________________",
    "Job Title: _____________________________________________________": "Job Title: Program Coordinator____________________________________",
    "Department: ____________________________________________________": "Department: Day Services__________________________________________",
    "Supervisor: ____________________________________________________": "Supervisor: Michael Torres________________________________________",
    "Review Period: ___________________ to ___________________": "Review Period: Jan 1, 2025_________ to Dec 31, 2025____________",
    "Date of Evaluation: ____________________________________________": "Date of Evaluation: January 25, 2026______________________________",
    "Years in Position: _____________ Years with Agency: _____________": "Years in Position: 3______________ Years with Agency: 5__________",
    "JOB KNOWLEDGE                                               SCORE: [ ]": "JOB KNOWLEDGE                                               SCORE: [4]",
    "QUALITY OF WORK                                             SCORE: [ ]": "QUALITY OF WORK                                             SCORE: [4]",
    "PRODUCTIVITY                                                SCORE: [ ]": "PRODUCTIVITY                                                SCORE: [4]",
    "COMMUNICATION                                               SCORE: [ ]": "COMMUNICATION                                               SCORE: [4]",
    "Total Score (sum of 10 core competencies): _________ / 50": "Total Score (sum of 10 core competencies): ____42____ / 50"
  },
  
  // ===== POLICY & PROCEDURES FORMS =====
  "form-policy-acknowledgment": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Employee Name: _________________________________________________": "Employee Name: Marcus Johnson_____________________________________",
    "Job Title: _____________________________________________________": "Job Title: Direct Support Professional___________________________",
    "Department: ____________________________________________________": "Department: Residential Services__________________________________",
    "Date of Hire: __________________________________________________": "Date of Hire: February 15, 2026___________________________________",
    "Date of Acknowledgment: ________________________________________": "Date of Acknowledgment: February 15, 2026_________________________"
  },
  "form-policy-template": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Policy Title: __________________________________________________": "Policy Title: Attendance and Punctuality Policy___________________",
    "Policy Number: _________________ Effective Date: ________________": "Policy Number: HR-ATT-001_______ Effective Date: January 1, 2026__",
    "Department: □ Agency-Wide  □ Specific: _________________________": "Department: ☑ Agency-Wide  □ Specific: _________________________",
    "Approval Authority: ____________________________________________": "Approval Authority: Executive Director____________________________"
  },
  "form-policy-review-checklist": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Reviewer Name: _________________________________________________": "Reviewer Name: Amanda Foster, HR Director_________________________",
    "Review Period: _________________________________________________": "Review Period: Annual Policy Review - January 2026________________",
    "Date of Review: ________________________________________________": "Date of Review: January 15, 2026__________________________________"
  },
  "form-policy-exception-request": {
    "[AGENCY NAME]": "Sunrise Care Services LLC",
    "Date of Request: _______________________________________________": "Date of Request: January 20, 2026_________________________________",
    "Requestor Name: ________________________________________________": "Requestor Name: Michael Torres____________________________________",
    "Position/Title: ________________________________________________": "Position/Title: Day Services Manager______________________________",
    "Department/Program: ____________________________________________": "Department/Program: Day Services__________________________________",
    "Supervisor Name: _______________________________________________": "Supervisor Name: Sarah Williams, Director of Operations__________",
    "Policy Name/Number: ____________________________________________": "Policy Name/Number: Overtime Policy - HR-OT-002___________________"
  }
};

function populateFormWithDemoData(template: string, formId: string): string {
  const demoData = DEMO_FORM_DATA[formId];
  if (!demoData) return template;
  
  let populated = template;
  Object.entries(demoData).forEach(([placeholder, value]) => {
    populated = populated.replace(new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), value);
  });
  return populated;
}

function generatePdfHtml(content: string, title: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title}</title>
      <style>
        @page { margin: 0.75in; size: letter; }
        body { 
          font-family: 'Times New Roman', Times, serif; 
          font-size: 12pt; 
          line-height: 1.5; 
          color: #000;
          max-width: 8.5in;
          margin: 0 auto;
          padding: 20px;
        }
        pre { 
          white-space: pre-wrap; 
          word-wrap: break-word; 
          font-family: 'Times New Roman', Times, serif;
          font-size: 12pt;
          margin: 0;
        }
        @media print {
          body { padding: 0; }
        }
      </style>
    </head>
    <body>
      <pre>${content}</pre>
    </body>
    </html>
  `;
}

interface FormCardProps {
  form: HRFormTemplate;
  isDemo?: boolean;
}

function FormCard({ form, isDemo = false }: FormCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  const displayContent = isDemo 
    ? populateFormWithDemoData(form.formTemplate, form.id)
    : form.formTemplate;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(displayContent);
      toast.success("Form copied to clipboard");
    } catch (err) {
      toast.error("Failed to copy form");
    }
  };

  const downloadAsPdf = () => {
    const htmlContent = generatePdfHtml(displayContent, form.title);
    openPrintableContent(htmlContent, { 
      title: form.title,
      onError: (error) => toast.error(error)
    });
    toast.success("Opening PDF for download - use Print > Save as PDF");
  };

  const categoryInfo = CATEGORY_INFO[form.category];

  return (
    <Card className="border-border/50 hover:border-border transition-colors">
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <FileText className={`w-4 h-4 ${categoryInfo.color}`} />
                  <CardTitle className="text-base font-semibold">{form.title}</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  {form.description}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="outline" className="text-xs">
                  {categoryInfo.label}
                </Badge>
                {isExpanded ? (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                )}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="pt-0 space-y-4">
            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={copyToClipboard} className="gap-2">
                <Copy className="w-4 h-4" />
                Copy to Clipboard
              </Button>
              <Button variant="outline" size="sm" onClick={downloadAsPdf} className="gap-2">
                <Download className="w-4 h-4" />
                Download Editable PDF
              </Button>
            </div>

            {/* Form Preview */}
            <div className="rounded-lg border bg-muted/20">
              <div className="p-3 border-b bg-muted/30 flex items-center justify-between">
                <span className="text-sm font-medium">Form Preview</span>
                {isDemo && (
                  <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                    Demo Data
                  </Badge>
                )}
              </div>
              <ScrollArea className="h-[400px]">
                <pre className="p-4 text-xs font-mono whitespace-pre-wrap text-foreground/80">
                  {displayContent}
                </pre>
              </ScrollArea>
            </div>

            {/* Instructions & Tips Toggle */}
            <Collapsible open={showInstructions} onOpenChange={setShowInstructions}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 w-full justify-start">
                  {showInstructions ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                  <ClipboardList className="w-4 h-4" />
                  View Instructions & Tips
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3 space-y-4">
                {/* Instructions */}
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    <span className="font-medium text-emerald-700 dark:text-emerald-400">Instructions</span>
                  </div>
                  <ul className="space-y-2">
                    {form.instructions.map((instruction, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <span className="text-emerald-500 mt-1">•</span>
                        <span>{instruction}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tips */}
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <span className="font-medium text-amber-700 dark:text-amber-400">Pro Tips</span>
                  </div>
                  <ul className="space-y-2">
                    {form.tips.map((tip, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <span className="text-amber-500 mt-1">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

export function HRFormsTemplates() {
  const [activeCategory, setActiveCategory] = useState<"all" | "hiring" | "performance" | "policy">("all");
  const [isDemoMode, setIsDemoMode] = useState(false);

  const filteredForms = activeCategory === "all" 
    ? HR_FORM_TEMPLATES 
    : HR_FORM_TEMPLATES.filter(form => form.category === activeCategory);

  const categoryCounts = {
    all: HR_FORM_TEMPLATES.length,
    hiring: HR_FORM_TEMPLATES.filter(f => f.category === "hiring").length,
    performance: HR_FORM_TEMPLATES.filter(f => f.category === "performance").length,
    policy: HR_FORM_TEMPLATES.filter(f => f.category === "policy").length,
  };

  return (
    <div className="space-y-6">
      {/* Header with Demo Toggle */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">HR Forms & Templates</h3>
          <p className="text-sm text-foreground">
            Ready-to-use forms for hiring, performance management, and policy documentation. 
            Copy or download templates and customize for your agency.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border">
            <Eye className="w-4 h-4 text-emerald-500" />
            <span className="text-sm font-medium">Demo Mode</span>
            <Switch 
              checked={isDemoMode} 
              onCheckedChange={setIsDemoMode}
              className="data-[state=checked]:bg-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Demo Mode Banner */}
      {isDemoMode && (
        <Card className="border-emerald-500/50 bg-emerald-500/10">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Eye className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-emerald-600 dark:text-emerald-400 mb-1">
                  Demo Mode Active - Sample Data Displayed
                </p>
                <p className="text-muted-foreground">
                  Forms marked with "Demo Data" show realistic examples with populated fields. 
                  Toggle off to see blank templates ready for your own information.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Related External Forms */}
      <Card className="border-l-4 border-blue-500 bg-blue-500/5">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-400" />
            <CardTitle className="text-base">Related Forms & Templates</CardTitle>
          </div>
          <CardDescription>
            External Ohio background check and registry forms
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid sm:grid-cols-3 gap-3">
            {RELATED_EXTERNAL_FORMS.map((form) => (
              <a
                key={form.id}
                href={form.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3 rounded-lg border border-border/50 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all group"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center shrink-0">
                  <form.icon className="w-4 h-4 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="font-medium text-sm group-hover:text-blue-300 transition-colors">
                      {form.title}
                    </span>
                    <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-blue-400" />
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                    {form.description}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Category Tabs */}
      <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as typeof activeCategory)}>
        <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-4">
          <TabsTrigger value="all" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
            All
            <Badge variant="secondary" className="ml-1 text-[9px] sm:text-xs">{categoryCounts.all}</Badge>
          </TabsTrigger>
          <TabsTrigger value="hiring" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
            <UserPlus className="w-3 h-3 sm:w-4 sm:h-4 hidden sm:inline" />
            <span>Hiring</span>
            <Badge variant="secondary" className="ml-1 text-[9px] sm:text-xs">{categoryCounts.hiring}</Badge>
          </TabsTrigger>
          <TabsTrigger value="performance" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
            <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 hidden sm:inline" />
            <span>Perf</span>
            <Badge variant="secondary" className="ml-1 text-[9px] sm:text-xs">{categoryCounts.performance}</Badge>
          </TabsTrigger>
          <TabsTrigger value="policy" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1">
            <BookOpen className="w-3 h-3 sm:w-4 sm:h-4 hidden sm:inline" />
            <span>Policy</span>
            <Badge variant="secondary" className="ml-1 text-[9px] sm:text-xs">{categoryCounts.policy}</Badge>
          </TabsTrigger>
        </TabsList>

        {/* Category Description */}
        {activeCategory !== "all" && (
          <div className="mt-4 p-3 rounded-lg bg-muted/30 border">
            <div className="flex items-center gap-2">
              {(() => {
                const Icon = CATEGORY_INFO[activeCategory].icon;
                return <Icon className={`w-5 h-5 ${CATEGORY_INFO[activeCategory].color}`} />;
              })()}
              <span className="font-medium">{CATEGORY_INFO[activeCategory].label}</span>
            </div>
            <p className="text-sm text-foreground mt-1">
              {CATEGORY_INFO[activeCategory].description}
            </p>
          </div>
        )}

        {/* Forms Grid */}
        <TabsContent value={activeCategory} className="mt-4">
          <div className="grid gap-4">
            {filteredForms.map((form) => (
              <FormCard key={form.id} form={form} isDemo={isDemoMode} />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Usage Note */}
      <Card className="bg-muted/20 border-dashed">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium mb-1">How to Use These Templates</p>
              <ul className="text-muted-foreground space-y-1">
                <li>• Click any form to expand and view the full template</li>
                <li>• Use "Copy to Clipboard" to paste into Word or Google Docs</li>
                <li>• Download as editable PDF and customize in your preferred PDF editor</li>
                <li>• Customize bracketed sections [like this] with your agency information</li>
                <li>• Toggle "Demo Mode" to see sample populated forms as examples</li>
                <li>• Review instructions and tips for best practices</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
