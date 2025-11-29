import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  FileText, 
  Download, 
  ClipboardList, 
  CheckCircle2, 
  ArrowRight,
  Target,
  Wrench,
  ShieldCheck
} from "lucide-react";
import { Link } from "react-router-dom";

export function GenericPOCTemplate() {
  const downloadTemplate = () => {
    const template = `
PLAN OF CORRECTION (POC) TEMPLATE
Ohio DODD Provider Compliance
===================================

Using the P.I.P. Framework:
• PLAN - What will you do?
• IMPLEMENTATION - How will you do it?
• PROOF/VALIDATION - How will you verify it worked?

---

SECTION 1: CITATION IDENTIFICATION
-----------------------------------
Citation Number: [Enter citation number]
Date of Survey: [MM/DD/YYYY]
Surveyor: [Name]
Citation Category: [Select: Documentation, Training, Health & Safety, Rights, etc.]

Citation Description:
[Copy the exact citation language from the survey report]


SECTION 2: PLAN (What will you do?)
------------------------------------
Root Cause Analysis:
[Identify WHY the deficiency occurred. Be specific and honest.]

Example root causes:
- Inadequate training on documentation requirements
- System gaps in tracking/monitoring
- Unclear policies or procedures
- Staffing challenges
- Communication breakdowns


Corrective Action Plan:
[List specific actions to address the root cause]

1. Immediate Action (within 24-48 hours):
   • [Action item]
   
2. Short-term Correction (within 30 days):
   • [Action item]
   • [Action item]
   
3. Long-term Prevention (ongoing):
   • [Action item]
   • [Action item]


SECTION 3: IMPLEMENTATION (How will you do it?)
------------------------------------------------
Responsible Party: [Name and Title]
Target Completion Date: [MM/DD/YYYY]

Implementation Steps:
☐ Step 1: [Describe action] - Due: [Date]
☐ Step 2: [Describe action] - Due: [Date]
☐ Step 3: [Describe action] - Due: [Date]
☐ Step 4: [Describe action] - Due: [Date]

Resources Needed:
- [Staff time, training materials, system updates, etc.]

Training Requirements:
- Who needs training: [Specify staff/roles]
- Training content: [What they need to learn]
- Training date: [When]


SECTION 4: PROOF/VALIDATION (How will you verify?)
---------------------------------------------------
Verification Method:
[How will you prove the correction is working?]

Examples:
- Weekly documentation audits by supervisor
- Monthly compliance reports
- Quarterly staff competency assessments
- Annual policy reviews

Ongoing Monitoring Plan:
- Frequency: [Daily/Weekly/Monthly]
- Responsible party: [Name/Title]
- Documentation method: [How you'll track]

Evidence to Collect:
☐ Updated policies/procedures (dated)
☐ Training sign-in sheets
☐ Audit results/checklists
☐ Staff competency assessments
☐ Corrected documentation samples


SECTION 5: SIGNATURES
----------------------
Prepared by: _________________________ Date: _________
Title: _________________________

Reviewed by: _________________________ Date: _________
Title: _________________________

Agency Administrator: _________________________ Date: _________


---
TIPS FOR SUCCESS:
1. Be specific - vague responses get rejected
2. Address the root cause, not just the symptom
3. Include realistic timelines
4. Name specific responsible parties
5. Describe measurable outcomes
6. Keep copies of all evidence

Need help creating a comprehensive POC?
Upgrade to Agency plan for AI-powered POC assistance.
===================================
`.trim();

    const blob = new Blob([template], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "POC_Template_PIP_Framework.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* P.I.P. Framework Introduction */}
      <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                The P.I.P. Framework for Plans of Correction
              </CardTitle>
              <CardDescription className="mt-1">
                A simple, effective approach to audit preparation and citation response
              </CardDescription>
            </div>
            <Badge variant="secondary">Free Resource</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-6">
            Every successful Plan of Correction follows three essential steps. 
            Master this framework and you'll never struggle with POCs again.
          </p>
          
          <div className="grid md:grid-cols-3 gap-4">
            <Card className="bg-card">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">PLAN</h3>
                    <p className="text-xs text-muted-foreground">What will you do?</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Identify the root cause
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Define corrective actions
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Set clear goals
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                    <Wrench className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">IMPLEMENTATION</h3>
                    <p className="text-xs text-muted-foreground">How will you do it?</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Assign responsible parties
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Set target dates
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Execute the steps
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-[hsl(var(--traffic-green))]/10 flex items-center justify-center">
                    <ShieldCheck className="h-5 w-5 text-[hsl(var(--traffic-green))]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">PROOF</h3>
                    <p className="text-xs text-muted-foreground">How will you verify?</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Define verification method
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Collect evidence
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Ongoing monitoring
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Download Template */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            Download Generic POC Template
          </CardTitle>
          <CardDescription>
            A ready-to-use template following the P.I.P. framework
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                This template includes all required sections for an Ohio DODD Plan of Correction
                with examples and tips for success.
              </p>
            </div>
            <Button onClick={downloadTemplate} className="gap-2 shrink-0">
              <Download className="h-4 w-4" />
              Download Template
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Upgrade CTA */}
      <Card className="border-accent/30 bg-accent/5">
        <CardContent className="py-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 justify-between">
            <div>
              <h3 className="font-semibold text-foreground mb-1">
                Need AI-Powered POC Assistance?
              </h3>
              <p className="text-sm text-muted-foreground">
                Upgrade to Agency plan for the full POC Helper with AI suggestions, 
                custom templates, save/edit functionality, and PDF export.
              </p>
            </div>
            <Button asChild className="gap-2 shrink-0">
              <Link to="/pricing">
                View Plans
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
