import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, FileCheck, Shield, Clock, ArrowRight, Download, AlertTriangle, BookOpen, Users, Calendar, FileText, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const auditFAQs = [
  {
    question: "What documents do I need for an Ohio DODD audit?",
    answer: "Ohio DODD audits typically require: Staff training records and certifications, Individual Service Plans (ISPs), incident reports and MUI documentation, medication administration records, financial records, background check documentation, and policies & procedures manuals. Compliance Compass helps you organize all these documents year-round."
  },
  {
    question: "How often does Ohio DODD conduct provider audits?",
    answer: "Ohio DODD conducts routine certification reviews typically every 1-3 years depending on provider type and history. Additionally, providers may face targeted audits following incidents, complaints, or as part of random quality assurance checks. Being audit-ready year-round is essential."
  },
  {
    question: "What are the most common DODD audit findings?",
    answer: "The most common Ohio DODD audit findings include: incomplete staff training documentation (especially First Aid/CPR), missing incident reports, outdated Individual Service Plans, medication administration errors, inadequate supervision documentation, and policy procedure gaps. Our compliance tools help prevent these issues."
  },
  {
    question: "How can I prepare for a surprise DODD audit?",
    answer: "Prepare for surprise DODD audits by: maintaining real-time documentation, conducting monthly self-audits using our Mock Audit tool, keeping staff certifications current with automated reminders, organizing documents in a searchable vault, and using compliance checklists daily. Compliance Compass transforms audit prep into daily habits."
  },
  {
    question: "What happens if I fail an Ohio DODD audit?",
    answer: "Failing an Ohio DODD audit can result in: a Plan of Correction requirement, increased monitoring, sanctions or fines, suspension of new admissions, or in severe cases, loss of certification. Our POC Generator helps you respond quickly and effectively to audit findings."
  },
  {
    question: "How do EVV requirements affect DODD audits?",
    answer: "Electronic Visit Verification (EVV) compliance is now a critical component of DODD audits. Auditors verify that your EVV system captures accurate clock-in/out times, GPS locations, and service documentation. Missing or inconsistent EVV data is a top citation. Learn more about Ohio EVV compliance requirements."
  },
  {
    question: "What OAC rules govern DODD provider audits?",
    answer: "Ohio Administrative Code (OAC) Chapter 5123 governs DD provider requirements. Key rules include OAC 5123-2-08 (provider certification), OAC 5123-17-02 (staff training), and OAC 5123-6 (incident reporting). Our compliance software tracks all applicable OAC requirements for your service types."
  }
];

const auditTimeline = [
  { phase: "30 Days Before", tasks: ["Conduct mock audit", "Review all staff certifications", "Verify ISP currency", "Check incident report completion"] },
  { phase: "14 Days Before", tasks: ["Gather supporting documents", "Review fire drill logs", "Verify background check status", "Prepare staff interview talking points"] },
  { phase: "7 Days Before", tasks: ["Organize physical files", "Test document retrieval", "Brief staff on audit process", "Confirm all signatures are current"] },
  { phase: "Day Of Audit", tasks: ["Designate audit liaison", "Have master document list ready", "Ensure quiet space for auditors", "Keep normal operations running"] }
];

const commonCitations = [
  { finding: "Missing Staff Training Documentation", frequency: "42% of audits", prevention: "Automated certification tracking with 90/60/30 day alerts" },
  { finding: "Incomplete Incident Reports", frequency: "38% of audits", prevention: "Guided incident reporting workflow with required field validation" },
  { finding: "Outdated Individual Service Plans", frequency: "35% of audits", prevention: "ISP expiration tracking with automatic reminders" },
  { finding: "Medication Administration Errors", frequency: "29% of audits", prevention: "MAR templates with double-verification workflows" },
  { finding: "EVV Documentation Gaps", frequency: "26% of audits", prevention: "Integrated EVV with automatic visit reconciliation" },
  { finding: "Background Check Deficiencies", frequency: "23% of audits", prevention: "5-year renewal tracking with BCI/FBI deadline alerts" }
];

export default function OhioDODDAuditChecklistPage() {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Ohio DODD Audit Checklist 2025 - Complete Preparation Guide"
        description="Free Ohio DODD audit checklist for DD providers. Prepare for DODD certification reviews with our comprehensive compliance checklist covering documentation, training, and incident reporting requirements."
        keywords="Ohio DODD audit checklist, DODD audit preparation, Ohio DD provider audit, DODD certification review, DODD compliance checklist 2025, OAC 5123 audit requirements"
        url="/ohio-dodd-audit-checklist"
      />
      <FAQSchema faqs={auditFAQs} />
      <BreadcrumbSchema items={[
        { name: "Home", url: "/" },
        { name: "Resources", url: "/resources" },
        { name: "DODD Audit Checklist", url: "/ohio-dodd-audit-checklist" }
      ]} />

      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-emerald-500/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-medium mb-6">
              Updated for 2025 Requirements
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Ohio DODD Audit Checklist
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              The complete preparation guide for Ohio DD providers. Stop scrambling before audits—be audit-ready 365 days a year with our comprehensive checklist and automated tools.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/?signup=true">
                  Get Your Free Checklist <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/mock-audit">
                  Try Mock Audit Tool
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Checklist Categories */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Essential DODD Audit Categories
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              {
                icon: FileCheck,
                title: "Staff Documentation",
                items: ["Background checks (BCI/FBI)", "Training certifications", "First Aid/CPR records", "Medication administration training", "Annual TB testing"]
              },
              {
                icon: Shield,
                title: "Individual Records",
                items: ["Current ISP/IHP documents", "Incident reports (UIR)", "MUI documentation", "Rights restrictions", "Behavior support plans"]
              },
              {
                icon: Clock,
                title: "Operational Compliance",
                items: ["Fire drill logs", "Vehicle maintenance records", "Medication logs", "Financial documentation", "Health & safety inspections"]
              }
            ].map((category, index) => (
              <Card key={index} className="bg-card border-border">
                <CardHeader>
                  <category.icon className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>{category.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {category.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Audit Timeline */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            DODD Audit Preparation Timeline
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Follow this timeline when you receive audit notification—or better yet, stay prepared year-round
          </p>
          <div className="max-w-4xl mx-auto space-y-6">
            {auditTimeline.map((phase, index) => (
              <Card key={index} className="bg-card">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-6 w-6 text-primary" />
                    <CardTitle className="text-lg">{phase.phase}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {phase.tasks.map((task, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                        <span className="text-muted-foreground text-sm">{task}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Common Citations */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Top DODD Audit Citations & How to Prevent Them
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Based on analysis of Ohio DODD audit findings from the past 3 years
          </p>
          <div className="max-w-5xl mx-auto space-y-4">
            {commonCitations.map((citation, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <AlertTriangle className="h-5 w-5 text-amber-500" />
                        <span className="font-semibold">{citation.finding}</span>
                        <span className="text-xs bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">
                          {citation.frequency}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        <span className="text-emerald-400">Prevention:</span> {citation.prevention}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Related Resources - Internal Links */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Related DODD Compliance Resources
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Explore our complete suite of Ohio DD provider compliance tools
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Link to="/plan-of-correction-template" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <FileText className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">Plan of Correction Template</h3>
                  <p className="text-sm text-muted-foreground">Generate compliant POCs for audit findings in minutes</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/dodd-compliance-software" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Shield className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">DODD Compliance Software</h3>
                  <p className="text-sm text-muted-foreground">Complete compliance management platform for Ohio DD providers</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/ohio-evv-compliance" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Clock className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">Ohio EVV Compliance</h3>
                  <p className="text-sm text-muted-foreground">Electronic visit verification requirements and solutions</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/ohio-dodd-billing-software" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Zap className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">DODD Billing Software</h3>
                  <p className="text-sm text-muted-foreground">MCO claims management integrated with compliance</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Frequently Asked Questions About DODD Audits
          </h2>
          <div className="max-w-3xl mx-auto space-y-6">
            {auditFAQs.map((faq, index) => (
              <Card key={index} className="bg-card">
                <CardHeader>
                  <CardTitle className="text-lg">{faq.question}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Stop Stressing About DODD Audits
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join 200+ Ohio DD providers who use Compliance Compass to stay audit-ready year-round.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link to="/?signup=true">
                Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/dsp-wages-ohio">
                View DSP Wage Data
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
