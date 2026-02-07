import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, CheckCircle2, Clock, AlertTriangle, ArrowRight, Zap, Shield, DollarSign, Users, Target, Star, Quote } from "lucide-react";
import { Link } from "react-router-dom";

const pocFAQs = [
  {
    question: "What is a Plan of Correction (POC)?",
    answer: "A Plan of Correction (POC) is a formal document required by Ohio DODD after audit findings or compliance deficiencies. It outlines what went wrong, why it happened, how you'll fix it, and how you'll prevent recurrence. POCs must be submitted within specific timeframes and approved by DODD."
  },
  {
    question: "How long do I have to submit a Plan of Correction to DODD?",
    answer: "Typically, Ohio DODD requires Plan of Correction submissions within 10-30 business days of receiving audit findings, depending on the severity of deficiencies. Critical findings may require faster responses. Our POC Generator helps you create compliant plans quickly to meet deadlines."
  },
  {
    question: "What should a DODD Plan of Correction include?",
    answer: "An effective DODD Plan of Correction must include: 1) Acknowledgment of the finding, 2) Root cause analysis, 3) Immediate corrective actions taken, 4) Systemic changes to prevent recurrence, 5) Responsible parties and timelines, 6) Evidence of implementation, and 7) Monitoring plan."
  },
  {
    question: "Can I use a template for my Plan of Correction?",
    answer: "Yes, using a POC template ensures you address all required elements. However, each POC must be customized to the specific finding. Our POC Generator creates tailored plans based on your specific deficiency, root cause, and agency context—not generic boilerplate."
  },
  {
    question: "What happens if my Plan of Correction is rejected?",
    answer: "If DODD rejects your POC, you'll receive feedback on what needs revision. Common rejection reasons include: vague corrective actions, unrealistic timelines, failure to address root cause, or missing elements. You'll need to revise and resubmit within the specified timeframe."
  }
];

const pocSteps = [
  { step: 1, title: "Acknowledge the Finding", description: "Accept the deficiency without making excuses" },
  { step: 2, title: "Identify Root Cause", description: "Explain why the deficiency occurred" },
  { step: 3, title: "Immediate Actions", description: "What you've already done to address it" },
  { step: 4, title: "Systemic Changes", description: "Process improvements to prevent recurrence" },
  { step: 5, title: "Assign Responsibility", description: "Who will implement and monitor" },
  { step: 6, title: "Set Timeline", description: "Realistic dates for full implementation" }
];

export default function PlanOfCorrectionTemplatePage() {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="DODD Plan of Correction Template & Generator | Free POC Tool"
        description="Free Ohio DODD Plan of Correction template and generator. Create compliant POCs for audit findings quickly. Includes examples, best practices, and auto-generation tool."
        keywords="Plan of Correction template, DODD POC, Ohio audit response, POC generator, DODD compliance template, Plan of Correction example"
        url="/plan-of-correction-template"
      />
      <FAQSchema faqs={pocFAQs} />
      <BreadcrumbSchema items={[
        { name: "Home", url: "/" },
        { name: "Tools", url: "/resources" },
        { name: "Plan of Correction Template", url: "/plan-of-correction-template" }
      ]} />

      {/* ===== A — ATTENTION: Hero ===== */}
      <section className="relative py-10 md:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-background to-primary/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-amber-500/10 text-amber-400 text-sm font-medium mb-6">
              Free POC Generator Tool
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              DODD Plan of Correction Template
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Received audit findings? Generate a compliant Plan of Correction in minutes, not hours. Our AI-powered tool ensures you address all required elements.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/poc-generator">
                  Generate POC Now <Zap className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/poc-helper">
                  View POC Examples
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ===== I — INTEREST: POC Structure ===== */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            6 Essential Elements of a DODD Plan of Correction
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Every POC must address these components to be accepted by Ohio DODD
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {pocSteps.map((item) => (
              <Card key={item.step} className="bg-card border-border">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold">
                      {item.step}
                    </span>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ===== I — INTEREST: Common Findings ===== */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Common DODD Audit Findings Requiring POCs
          </h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[
              { finding: "Staff Training Deficiencies", examples: "Missing First Aid/CPR, late medication training" },
              { finding: "Documentation Gaps", examples: "Incomplete ISPs, missing incident reports" },
              { finding: "Health & Safety Violations", examples: "Fire drill logs, medication storage" },
              { finding: "Rights Restrictions", examples: "Undocumented restrictions, missing consents" },
              { finding: "Background Check Issues", examples: "Expired checks, incomplete records" },
              { finding: "Incident Reporting Failures", examples: "Late MUI reports, incomplete investigations" }
            ].map((item, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-500 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-semibold mb-1">{item.finding}</p>
                      <p className="text-sm text-muted-foreground">{item.examples}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ===== D — DESIRE: Tool Benefits ===== */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Use Our POC Generator?
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { icon: Clock, title: "Save Hours", description: "Generate a complete POC in under 10 minutes instead of hours" },
              { icon: CheckCircle2, title: "Meet Requirements", description: "Automatically includes all DODD-required elements" },
              { icon: FileText, title: "Professional Format", description: "Export-ready documents that pass DODD review" }
            ].map((item, index) => (
              <div key={index} className="text-center">
                <item.icon className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            ))}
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
                    "We received 4 citations and had 10 days to respond. The POC Generator helped us create compliant correction plans in under 2 hours. All 4 were accepted on first submission—that's never happened before."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map((i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-sm text-muted-foreground">— Compliance Director, Cuyahoga County</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== A — ACTION: FAQ ===== */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Frequently Asked Questions
          </h2>
          <div className="max-w-3xl mx-auto space-y-6">
            {pocFAQs.map((faq, index) => (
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
      <section className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Related DODD Compliance Resources
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            POCs are reactive—use these tools to stay proactive
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Link to="/ohio-dodd-audit-checklist" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Target className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">DODD Audit Checklist</h3>
                  <p className="text-sm text-muted-foreground">Prevent findings before they happen</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/dodd-compliance-software" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Shield className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">Compliance Software</h3>
                  <p className="text-sm text-muted-foreground">Stay audit-ready year-round</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/ohio-evv-compliance" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Clock className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">EVV Compliance</h3>
                  <p className="text-sm text-muted-foreground">Avoid EVV-related audit findings</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/dsp-wages-ohio" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Users className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">DSP Wage Data</h3>
                  <p className="text-sm text-muted-foreground">Staff retention reduces compliance risk</p>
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
            Need to Submit a Plan of Correction?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Don't stress over the format. Our generator creates DODD-compliant POCs that get approved.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link to="/poc-generator">
                Generate POC Free <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/ohio-dodd-billing-software">
                View Billing Software
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}