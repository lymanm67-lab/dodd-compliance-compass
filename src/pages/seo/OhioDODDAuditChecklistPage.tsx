import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, FileCheck, Shield, Clock, ArrowRight, AlertTriangle, BookOpen, Calendar, FileText, Zap, Scale, Eye, Users, Clipboard, Star, Quote } from "lucide-react";
import { Link } from "react-router-dom";
import { QuickJumpTOC } from "@/components/seo/QuickJumpTOC";

const auditTOCSections = [
  { id: "checklist-categories", label: "Audit Categories" },
  { id: "oac-reference", label: "OAC Rules Guide" },
  { id: "auditor-focus", label: "What Auditors Look For" },
  { id: "audit-timeline", label: "Preparation Timeline" },
  { id: "common-citations", label: "Common Citations" },
  { id: "survival-guide", label: "Day-of Survival Guide" },
  { id: "related-resources", label: "Related Resources" },
  { id: "faqs", label: "FAQs" },
];

const auditFAQs = [
  {
    question: "What documents do I need for an Ohio DODD audit?",
    answer: "Ohio DODD audits typically require: Staff training records and certifications, Individual Service Plans (ISPs), incident reports and MUI documentation, medication administration records, financial records, background check documentation, and policies & procedures manuals. FocusOS helps you organize all these documents year-round."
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
    answer: "Prepare for surprise DODD audits by: maintaining real-time documentation, conducting monthly self-audits using our Mock Audit tool, keeping staff certifications current with automated reminders, organizing documents in a searchable vault, and using compliance checklists daily. FocusOS transforms audit prep into daily habits."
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
  },
  {
    question: "How long should I retain records for DODD audits?",
    answer: "Ohio requires DD providers to retain records for at least 6 years from the date of service, or until all audits are complete—whichever is longer. For individuals who are minors, retain records until 6 years after they turn 18. Our document vault ensures you never lose critical compliance records."
  },
  {
    question: "Can DODD audit my billing claims?",
    answer: "Yes. DODD audits often include billing verification, especially for Waiver services. Auditors cross-reference billed units against EVV records, service notes, and staff schedules. Mismatches between documentation and claims are a major citation area. FocusOS links every claim to supporting documentation."
  }
];

const auditTimeline = [
  { 
    phase: "90 Days Before (Ongoing)", 
    tasks: [
      "Run monthly self-audit using Mock Audit tool",
      "Review expiring staff certifications",
      "Verify all ISPs are current (annual updates)",
      "Audit incident report completion rates",
      "Check medication administration logs for gaps",
      "Review fire drill documentation (monthly required)"
    ] 
  },
  { 
    phase: "30 Days Before Scheduled Audit", 
    tasks: [
      "Conduct comprehensive mock audit",
      "Review all staff certifications expiring within 60 days",
      "Verify ISP signatures are current",
      "Check incident report completion and timeliness",
      "Audit background check status (5-year renewals)",
      "Review financial documentation organization"
    ] 
  },
  { 
    phase: "14 Days Before", 
    tasks: [
      "Gather all supporting documents in one location",
      "Review fire drill logs (must show monthly drills)",
      "Verify all background checks are current",
      "Prepare staff interview talking points",
      "Test your document retrieval speed",
      "Review vehicle maintenance and inspection records"
    ] 
  },
  { 
    phase: "7 Days Before", 
    tasks: [
      "Organize physical files by individual",
      "Print master document checklist",
      "Brief all staff on audit process and expectations",
      "Confirm all signatures and dates are present",
      "Prepare quiet workspace for auditors",
      "Identify backup staff for day-of coverage"
    ] 
  },
  { 
    phase: "Day Of Audit", 
    tasks: [
      "Designate single point-of-contact for auditors",
      "Have master document index ready",
      "Ensure private space is available",
      "Keep normal operations running smoothly",
      "Document any auditor requests in real-time",
      "Avoid volunteering information not requested"
    ] 
  }
];

const commonCitations = [
  { 
    finding: "Missing or Incomplete Staff Training Documentation", 
    frequency: "42% of audits", 
    oacReference: "OAC 5123-2-08(B), OAC 5123-17-02",
    details: "Auditors verify First Aid/CPR, medication administration training, rights training, and abuse prevention. Expired certifications or missing documentation are immediate findings.",
    prevention: "Set up automated certification tracking with 90/60/30 day expiration alerts. Our system tracks all required trainings per OAC 5123-17-02 and sends reminders to both staff and administrators."
  },
  { 
    finding: "Incomplete or Late Incident Reports", 
    frequency: "38% of audits",
    oacReference: "OAC 5123-17-02, 5123-6",
    details: "MUI (Major Unusual Incident) reports must be filed within specific timeframes. Missing investigation documentation, late reporting, or incomplete follow-up are common citations.",
    prevention: "Use guided incident reporting workflows with required field validation. Our system enforces OAC timelines and won't close reports until all required documentation is complete."
  },
  { 
    finding: "Outdated Individual Service Plans", 
    frequency: "35% of audits",
    oacReference: "OAC 5123-4-02",
    details: "ISPs must be reviewed annually and updated within 30 days of significant changes. Missing signatures, expired plans, or plans not reflecting current services trigger citations.",
    prevention: "ISP expiration tracking with automatic reminders 60 days before annual review. Dashboard shows all individuals with plans expiring in the next 90 days."
  },
  { 
    finding: "Medication Administration Errors", 
    frequency: "29% of audits",
    oacReference: "OAC 5123-2-08(E)",
    details: "Missing MAR entries, unsigned medication logs, incorrect medication counts, and untrained staff administering medications are frequent findings.",
    prevention: "Digital MAR templates with double-verification workflows. System requires staff certification verification before allowing medication documentation access."
  },
  { 
    finding: "EVV Documentation Gaps", 
    frequency: "26% of audits",
    oacReference: "OAC 5160-31-07, 5160-46-04",
    details: "Missing clock-in/out times, GPS location failures, manual overrides without justification, and mismatches between EVV and billed units.",
    prevention: "Integrated EVV with automatic visit reconciliation. System flags exceptions daily so you can correct before billing submission."
  },
  { 
    finding: "Background Check Deficiencies", 
    frequency: "23% of audits",
    oacReference: "OAC 5123-2-02",
    details: "Expired background checks (must renew every 5 years), missing BCI/FBI results, or staff working before check completion.",
    prevention: "5-year renewal tracking with 90-day advance alerts. Dashboard shows all staff with checks expiring in next 6 months. System prevents scheduling staff with expired checks."
  },
  { 
    finding: "Rights Restriction Documentation", 
    frequency: "19% of audits",
    oacReference: "OAC 5123-2-08(D)",
    details: "Any restriction of individual rights requires documented justification, Human Rights Committee review, and regular reassessment. Missing any element is a citation.",
    prevention: "Rights restriction tracking with automatic HRC review scheduling. System ensures all required documentation is complete before implementing any restriction."
  },
  { 
    finding: "Fire Safety and Emergency Drills", 
    frequency: "17% of audits",
    oacReference: "OAC 5123-4-07",
    details: "Monthly fire drills required with documented participation, evacuation times, and corrective actions for any issues. Missing months or incomplete documentation are common findings.",
    prevention: "Monthly drill reminders with structured documentation templates. System tracks participation by individual and flags anyone who missed drills."
  }
];

const oacReferenceGuide = [
  { chapter: "OAC 5123-2-02", title: "Criminal Records Checks", requirement: "All staff must have BCI/FBI checks before direct contact. Renewals every 5 years.", auditFocus: "Verify hire dates align with check completion dates" },
  { chapter: "OAC 5123-2-08", title: "Provider Certification", requirement: "Core certification requirements for all DD providers including training, staffing, and documentation.", auditFocus: "Primary rule auditors use—know it thoroughly" },
  { chapter: "OAC 5123-4-02", title: "Individual Service Plans", requirement: "ISPs must be person-centered, annually reviewed, and reflect current services.", auditFocus: "Signatures, dates, and service alignment" },
  { chapter: "OAC 5123-17-02", title: "Staff Training", requirement: "Required training topics, frequencies, and documentation standards for all DD staff.", auditFocus: "First Aid/CPR, rights, medication admin certification" },
  { chapter: "OAC 5123-6", title: "Incident Reporting (MUI)", requirement: "Reporting timelines, investigation requirements, and documentation standards for Major Unusual Incidents.", auditFocus: "Timeliness of reporting and investigation completion" },
  { chapter: "OAC 5160-31-07", title: "EVV Requirements", requirement: "Electronic Visit Verification requirements for home and community-based services.", auditFocus: "Clock in/out accuracy and service documentation match" }
];

const auditorFocusAreas = [
  { area: "Staff Files", lookFor: "Complete training records, current certifications, signed job descriptions, performance evaluations", redFlags: "Gaps in training dates, expired certifications, missing orientation documentation" },
  { area: "Individual Records", lookFor: "Current ISPs, signed consents, incident reports with follow-up, rights restriction documentation", redFlags: "Unsigned plans, missing assessments, incomplete incident investigations" },
  { area: "Medication Systems", lookFor: "MAR accuracy, staff certification for medication admin, secure storage, proper disposal documentation", redFlags: "Missing entries, count discrepancies, untrained staff signatures" },
  { area: "Billing Documentation", lookFor: "Service notes matching billed units, EVV records, staff schedules aligning with claims", redFlags: "Unit mismatches, missing service notes, EVV exceptions without resolution" },
  { area: "Safety Compliance", lookFor: "Monthly fire drills, vehicle inspections, emergency plans, safety equipment checks", redFlags: "Missing drill documentation, expired fire extinguishers, incomplete emergency plans" }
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

      {/* ===== A — ATTENTION: Hero ===== */}
      <section className="relative py-10 md:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-emerald-500/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-medium mb-6">
              Updated for 2025 OAC Requirements
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Ohio DODD Audit Checklist
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              The complete preparation guide for Ohio DD providers. Stop scrambling before audits—be audit-ready 365 days a year with our comprehensive checklist and automated compliance tools.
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

      {/* Quick Stats */}
      <section className="py-10 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">42%</p>
              <p className="text-sm text-muted-foreground">Audits cite training gaps</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">38%</p>
              <p className="text-sm text-muted-foreground">Cite incident report issues</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">6 Years</p>
              <p className="text-sm text-muted-foreground">Record retention required</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">1-3 Years</p>
              <p className="text-sm text-muted-foreground">Typical audit cycle</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Jump TOC */}
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-xs">
          <QuickJumpTOC sections={auditTOCSections} title="Quick Jump" />
        </div>
      </div>

      {/* Checklist Categories */}
      <section id="checklist-categories" className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Essential DODD Audit Categories
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Ohio DODD auditors evaluate providers across multiple compliance domains. Understanding each category helps you prioritize preparation efforts.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              {
                icon: FileCheck,
                title: "Staff Documentation",
                oacRef: "OAC 5123-2-02, 5123-17-02",
                items: ["Background checks (BCI/FBI) - 5 year renewal", "Training certifications with dates", "First Aid/CPR (biennial renewal)", "Medication administration training", "Annual TB testing documentation", "Signed job descriptions", "Orientation completion records"]
              },
              {
                icon: Shield,
                title: "Individual Records",
                oacRef: "OAC 5123-4-02, 5123-6",
                items: ["Current ISP/IHP documents", "Incident reports (UIR/MUI)", "Complete investigation files", "Rights restrictions with HRC approval", "Behavior support plans", "Signed consents and authorizations", "Assessment documentation"]
              },
              {
                icon: Clock,
                title: "Operational Compliance",
                oacRef: "OAC 5123-4-07, 5123-2-08",
                items: ["Monthly fire drill logs", "Vehicle maintenance records", "Medication administration logs", "Financial documentation", "Health & safety inspections", "Emergency preparedness plans", "Environmental safety checklists"]
              }
            ].map((category, index) => (
              <Card key={index} className="bg-card border-border">
                <CardHeader>
                  <category.icon className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>{category.title}</CardTitle>
                  <p className="text-xs text-muted-foreground">Reference: {category.oacRef}</p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {category.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground text-sm">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* OAC Reference Guide */}
      <section id="oac-reference" className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Key OAC Rules for DODD Audits
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Know these Ohio Administrative Code chapters—auditors use them as their primary reference
          </p>
          <div className="max-w-5xl mx-auto space-y-4">
            {oacReferenceGuide.map((rule, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="md:w-1/4">
                      <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded font-mono text-sm font-semibold">
                        {rule.chapter}
                      </span>
                      <p className="font-semibold mt-2">{rule.title}</p>
                    </div>
                    <div className="md:w-1/2">
                      <p className="text-sm text-muted-foreground">{rule.requirement}</p>
                    </div>
                    <div className="md:w-1/4">
                      <p className="text-xs">
                        <span className="text-amber-400 font-medium">Audit Focus: </span>
                        <span className="text-muted-foreground">{rule.auditFocus}</span>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="text-center text-sm text-muted-foreground mt-6">
            <a href="https://codes.ohio.gov/ohio-administrative-code/chapter-5123" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              View complete OAC Chapter 5123 →
            </a>
          </p>
        </div>
      </section>

      {/* What Auditors Look For */}
      <section id="auditor-focus" className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            What Auditors Look For (And What Triggers Citations)
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Understanding auditor focus areas helps you prepare strategically
          </p>
          <div className="max-w-5xl mx-auto space-y-6">
            {auditorFocusAreas.map((item, index) => (
              <Card key={index} className="bg-card">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <Eye className="h-6 w-6 text-primary" />
                    <CardTitle className="text-lg">{item.area}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-emerald-400 mb-1">What They Look For:</p>
                      <p className="text-sm text-muted-foreground">{item.lookFor}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-amber-400 mb-1">Red Flags:</p>
                      <p className="text-sm text-muted-foreground">{item.redFlags}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Audit Timeline */}
      <section id="audit-timeline" className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            DODD Audit Preparation Timeline
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Follow this timeline when you receive audit notification—or better yet, stay prepared year-round with ongoing compliance habits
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
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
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

      {/* Common Citations - Expanded */}
      <section id="common-citations" className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Top DODD Audit Citations & How to Prevent Them
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Based on analysis of Ohio DODD audit findings from the past 3 years. Each citation includes the OAC reference and specific prevention strategies.
          </p>
          <div className="max-w-5xl mx-auto space-y-6">
            {commonCitations.map((citation, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-amber-500" />
                      <span className="font-semibold">{citation.finding}</span>
                      <span className="text-xs bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">
                        {citation.frequency}
                      </span>
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-mono">
                        {citation.oacReference}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{citation.details}</p>
                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-3">
                      <p className="text-sm">
                        <span className="text-emerald-400 font-medium">Prevention Strategy: </span>
                        <span className="text-muted-foreground">{citation.prevention}</span>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Day-of-Audit Tips */}
      <section id="survival-guide" className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Day-of-Audit Survival Guide
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            How to handle yourself during the actual audit to minimize stress and maximize success
          </p>
          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            <Card className="bg-emerald-500/5 border-emerald-500/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" /> DO
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  "Designate ONE staff member as auditor liaison",
                  "Answer questions directly and honestly",
                  "Provide exactly what is requested—no more, no less",
                  "Take notes on everything auditors request",
                  "Ask for clarification if a question is unclear",
                  "Maintain normal operations during the audit",
                  "Offer water/coffee and a comfortable workspace",
                  "Request a list of any missing documents"
                ].map((item, i) => (
                  <p key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                    {item}
                  </p>
                ))}
              </CardContent>
            </Card>
            <Card className="bg-destructive/5 border-destructive/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-5 w-5" /> DON'T
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  "Volunteer information that wasn't requested",
                  "Make excuses or blame staff for issues",
                  "Argue with auditor interpretations",
                  "Leave auditors unattended with files",
                  "Rush to 'fix' things during the audit",
                  "Allow multiple staff to answer questions",
                  "Promise to provide documents you can't locate",
                  "Discuss the audit on social media"
                ].map((item, i) => (
                  <p key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                    {item}
                  </p>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* After the Audit */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            After the Audit: Next Steps
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            What to do when the audit is complete and you receive findings
          </p>
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="bg-card">
                <CardContent className="pt-6">
                  <Clipboard className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2">Review Findings Carefully</h3>
                  <p className="text-sm text-muted-foreground">
                    Read each citation thoroughly. Understand the specific OAC reference and what corrective action is required. Don't panic—most findings are fixable.
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-card">
                <CardContent className="pt-6">
                  <FileText className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2">Submit Plan of Correction</h3>
                  <p className="text-sm text-muted-foreground">
                    You typically have 10 business days to submit a POC. Use our <Link to="/plan-of-correction-template" className="text-primary hover:underline">POC Generator</Link> to create compliant correction plans quickly.
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-card">
                <CardContent className="pt-6">
                  <Scale className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2">Implement & Document</h3>
                  <p className="text-sm text-muted-foreground">
                    Complete corrective actions by the deadline. Document everything. Auditors may conduct follow-up visits to verify implementation.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* ===== D — DESIRE: Social Proof ===== */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="p-6 md:p-8 rounded-xl bg-card border border-border">
              <div className="flex items-start gap-4">
                <Quote className="w-8 h-8 text-primary shrink-0 mt-1" />
                <div>
                  <p className="text-lg text-foreground italic leading-relaxed mb-4">
                    "Our last DODD audit was citation-free for the first time in 5 years. The audit checklist and mock audit tool helped us catch gaps we never would have found on our own. It's like having a compliance consultant on staff."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map((i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-sm text-muted-foreground">— Agency Director, Montgomery County</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== A — ACTION: FAQ ===== */}
      <section id="faqs" className="py-10 bg-muted/30">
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

      {/* ===== A — ACTION: Related Resources ===== */}
      <section id="related-resources" className="py-10">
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
                  <p className="text-sm text-muted-foreground">Complete compliance management platform</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/ohio-evv-compliance" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Clock className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">Ohio EVV Compliance</h3>
                  <p className="text-sm text-muted-foreground">Electronic visit verification requirements</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/ohio-dodd-billing-software" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Zap className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">DODD Billing Software</h3>
                  <p className="text-sm text-muted-foreground">MCO claims integrated with compliance</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== A — ACTION: Final CTA ===== */}
      <section className="py-10 bg-primary/5">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Stop Stressing About DODD Audits
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join 200+ Ohio DD providers who use FocusOS to stay audit-ready year-round.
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
