import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  ClipboardList, 
  CheckCircle2, 
  ArrowRight,
  Target,
  Wrench,
  ShieldCheck,
  FolderOpen,
  BookOpen,
  Search,
  Shield,
  Bell,
} from "lucide-react";
import { Link } from "react-router-dom";
import { TextToSpeech } from "@/components/TextToSpeech";
import { POCTemplatePDF } from "@/components/POCTemplatePDF";

// Content for text-to-speech
const drivenFrameworkContent = `The DRIVEN Framework for Plans of Correction has six steps. D is for Define the Issue - what citation or deficiency occurred? R is for Root Cause Analysis - why did this happen? I is for Implement Corrective Action - how will you fix it? V is for Verify Effectiveness - did the fix work? E is for Ensure Sustainability - how will you prevent recurrence? N is for Notify Completion - document and communicate closure.`;

const fiveSContent = `5S Organization for Audit Readiness. Structure - create a clear organizational framework. Systems - establish consistent processes. Strategies - develop targeted approaches. Simplicity - remove unnecessary complexity. Sustainability - maintain improvements over time. For your office setup: keep only current work visible on your desk and store completed files immediately. Label files clearly with active files within reach and archive annually. For digital files, mirror your physical folders with consistent naming and regular backups. Your audit binder should have tabbed sections for: Agency Info, Policies and Procedures, Staff Training Records, Certification Copies, Individual Plans, Incident Reports, Health and Safety Checks, and Previous Survey Results.`;

export function GenericPOCTemplate() {
  return (
    <div className="space-y-6">
      {/* DRIVEN Framework Introduction */}
      <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3">
            <CardTitle className="flex items-center gap-2 text-base sm:text-xl md:text-2xl">
              <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
              <span className="line-clamp-2 sm:line-clamp-none">The DRIVEN Framework™</span>
            </CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <CardDescription className="flex-1 min-w-0">
                A comprehensive approach to audit preparation and citation response
              </CardDescription>
              <div className="flex items-center gap-2 flex-shrink-0">
                <TextToSpeech 
                  text={drivenFrameworkContent} 
                  variant="button" 
                  label="Listen"
                />
                <Badge variant="secondary" className="whitespace-nowrap">Free Resource</Badge>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-6">
            Master the DRIVEN framework and transform how you handle citations. 
            Six essential steps to ensure compliance excellence.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <Card className="bg-card border-l-4 border-l-primary h-full min-h-[180px]">
              <CardContent className="pt-6 h-full">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">D - DEFINE</h3>
                    <p className="text-xs text-muted-foreground">Define the Issue</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Identify the citation
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Document the deficiency
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Establish scope & impact
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-card border-l-4 border-l-red-500 h-full min-h-[180px]">
              <CardContent className="pt-6 h-full">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                    <Search className="h-5 w-5 text-red-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base sm:text-lg whitespace-nowrap">R - ROOT CAUSE</h3>
                    <p className="text-xs text-muted-foreground">Analyze the Why</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Ask "5 Whys"
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Identify systemic issues
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Document contributing factors
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-card border-l-4 border-l-accent h-full min-h-[180px]">
              <CardContent className="pt-6 h-full">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                    <Wrench className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg whitespace-nowrap">I - IMPLEMENT</h3>
                    <p className="text-xs text-muted-foreground">Take Corrective Action</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Define corrective steps
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Assign responsibilities
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Set target dates
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-card border-l-4 border-l-[hsl(var(--traffic-green))] h-full min-h-[180px]">
              <CardContent className="pt-6 h-full">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-[hsl(var(--traffic-green))]/10 flex items-center justify-center">
                    <ShieldCheck className="h-5 w-5 text-[hsl(var(--traffic-green))]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">V - VERIFY</h3>
                    <p className="text-xs text-muted-foreground">Confirm Effectiveness</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Test the solution
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Collect evidence
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Document results
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-card border-l-4 border-l-purple-500 h-full min-h-[180px]">
              <CardContent className="pt-6 h-full">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-purple-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">E - ENSURE</h3>
                    <p className="text-xs text-muted-foreground">Ensure Sustainability</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Update policies
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Train staff
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Set up monitoring
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-card border-l-4 border-l-sky-500 h-full min-h-[180px]">
              <CardContent className="pt-6 h-full">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-sky-500/10 flex items-center justify-center">
                    <Bell className="h-5 w-5 text-sky-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">N - NOTIFY</h3>
                    <p className="text-xs text-muted-foreground">Notify Completion</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Document closure
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Communicate to stakeholders
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                    Archive for reference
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
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <ClipboardList className="h-5 w-5 text-primary flex-shrink-0" />
            Download DRIVEN POC Template
          </CardTitle>
          <CardDescription>
            A ready-to-use template following the DRIVEN framework
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                This template includes all required sections for an Ohio DODD Plan of Correction
                with professional branding and tips for success.
              </p>
            </div>
            <POCTemplatePDF />
          </div>
        </CardContent>
      </Card>

      {/* 5S Organization & Audit Binder Setup */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex-1 min-w-0">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <FolderOpen className="h-5 w-5 text-primary flex-shrink-0" />
                5S Organization for Audit Readiness
              </CardTitle>
              <CardDescription className="mt-1">
                Structure, Systems, Strategies, Simplicity, Sustainability
              </CardDescription>
            </div>
            <div className="flex-shrink-0">
              <TextToSpeech 
                text={fiveSContent} 
                variant="button" 
                label="Listen"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 5S Principles */}
          <div className="grid md:grid-cols-5 gap-3">
            {[
              { title: "Structure", desc: "Clear organizational framework" },
              { title: "Systems", desc: "Consistent processes" },
              { title: "Strategies", desc: "Targeted approaches" },
              { title: "Simplicity", desc: "Remove complexity" },
              { title: "Sustainability", desc: "Maintain improvements" },
            ].map((item, i) => (
              <div key={i} className="text-center p-3 rounded-lg bg-muted/50">
                <div className="font-bold text-primary">{item.title}</div>
                <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Office Organization */}
          <div>
            <h4 className="font-semibold flex items-center gap-2 mb-3">
              <BookOpen className="h-4 w-4" />
              Office & Work Area Setup
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                <span><strong>Desk:</strong> Only current work visible. Store completed files immediately.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                <span><strong>Filing:</strong> Label clearly. Active files within reach. Archive annually.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] mt-0.5 shrink-0" />
                <span><strong>Digital:</strong> Mirror physical folders. Consistent naming. Regular backups.</span>
              </li>
            </ul>
          </div>

          {/* Audit Binder Setup */}
          <div className="bg-primary/5 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Audit Binder Setup</h4>
            <p className="text-sm text-muted-foreground mb-3">
              One binder. Tabbed sections. Updated monthly.
            </p>
            <div className="grid sm:grid-cols-2 gap-2 text-sm">
              {[
                "Tab 1: Agency Info & Contacts",
                "Tab 2: Policies & Procedures",
                "Tab 3: Staff Training Records",
                "Tab 4: Certification Copies",
                "Tab 5: Individual Plans (ISPs)",
                "Tab 6: Incident Reports",
                "Tab 7: Health & Safety Checks",
                "Tab 8: Previous Survey Results",
              ].map((tab, i) => (
                <div key={i} className="flex items-center gap-2 text-muted-foreground">
                  <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                  {tab}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upgrade CTA */}
      <Card className="border-accent/30 bg-accent/5">
        <CardContent className="py-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 justify-between">
            <div>
              <h3 className="font-semibold text-foreground mb-1">
                Need a Little Extra Help with Your POC?
              </h3>
              <p className="text-sm text-muted-foreground">
                Upgrade to Agency plan for the full POC Helper with smart suggestions, 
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
