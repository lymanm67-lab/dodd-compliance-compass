import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Zap, Shield, BarChart3, Users, Clock, ArrowRight, Star, FileText, DollarSign, Target, Quote } from "lucide-react";
import { Link } from "react-router-dom";

const softwareFAQs = [
  {
    question: "What is DODD compliance software?",
    answer: "DODD compliance software helps Ohio developmental disabilities providers manage regulatory requirements, track staff certifications, document incidents, and prepare for audits. FocusOS is purpose-built for Ohio DODD providers with features like automated reminders, mock audits, and Plan of Correction generators."
  },
  {
    question: "How much does DODD compliance software cost?",
    answer: "DODD compliance software is typically billed quarterly or annually. FocusOS offers a free tier with essential tools, Growth plans at $627/quarter (or $2,006/year — save 20%), and Professional plans with full features at $1,047/quarter (or $3,350/year). Enterprise pricing for multi-location agencies is available — contact Sales."
  },
  {
    question: "What features should I look for in DD compliance software?",
    answer: "Essential features for DD compliance software include: certification tracking with expiration alerts, incident reporting workflows, document management, mock audit tools, staff training tracking, EVV integration, and Plan of Correction generation. Ohio-specific features like OAC rule references are crucial."
  },
  {
    question: "Is FocusOS better than spreadsheets for tracking compliance?",
    answer: "Yes. While spreadsheets work for small agencies, they lack automated reminders, audit trails, real-time dashboards, and collaboration features. FocusOS provides automatic expiration alerts, generates audit-ready reports instantly, and eliminates the risk of human error in manual tracking."
  },
  {
    question: "Can FocusOS integrate with our existing systems?",
    answer: "FocusOS integrates with common DD provider systems including EVV platforms, HR systems, and document storage. Our API allows custom integrations, and we support data import from spreadsheets. Contact us for specific integration requirements."
  }
];

const features = [
  { icon: Shield, title: "Mock Audit Tool", description: "Simulate DODD audits before they happen" },
  { icon: Clock, title: "Certification Tracking", description: "Never miss an expiration date again" },
  { icon: BarChart3, title: "Compliance Dashboard", description: "Real-time compliance score visibility" },
  { icon: Users, title: "Staff Training Matrix", description: "Track all training requirements" },
  { icon: Zap, title: "POC Generator", description: "Create Plans of Correction in minutes" },
  { icon: Star, title: "Industry Benchmarks", description: "Compare your agency to peers" }
];

export default function DODDComplianceSoftwarePage() {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="DODD Compliance Software for Ohio DD Providers | FocusOS"
        description="Purpose-built compliance software for Ohio DODD providers. Track certifications, manage incidents, prepare for audits, and stay compliant year-round. Free trial available."
        keywords="DODD compliance software, Ohio DD compliance, developmental disabilities software, DODD provider software, Ohio compliance management"
        url="/dodd-compliance-software"
      />
      <FAQSchema faqs={softwareFAQs} />
      <BreadcrumbSchema items={[
        { name: "Home", url: "/" },
        { name: "DODD Compliance Software", url: "/dodd-compliance-software" }
      ]} />

      {/* ===== A — ATTENTION: Hero ===== */}
      <section className="relative py-10 md:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-cyan-500/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              #1 Rated for Ohio DODD Providers
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              DODD Compliance Software That Actually Works
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Stop juggling spreadsheets. FocusOS is the audit-readiness operating system built specifically for Ohio developmental disabilities providers.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/?signup=true">
                  Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/pricing">
                  View Pricing
                </Link>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              No credit card required • Free tier available forever
            </p>
          </div>
        </div>
      </section>

      {/* ===== I — INTEREST: Features ===== */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Everything You Need for DODD Compliance
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Built by compliance experts who understand Ohio DD provider challenges
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <Card key={index} className="bg-card border-border hover:border-primary/50 transition-colors">
                <CardHeader>
                  <feature.icon className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ===== D — DESIRE: With/Without Comparison ===== */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Choose FocusOS?
          </h2>
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="bg-muted/50 border-destructive/30">
                <CardHeader>
                  <CardTitle className="text-destructive">Without Compliance Software</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    "Scrambling before every audit",
                    "Missing certification expirations",
                    "Hours spent on manual documentation",
                    "No visibility into compliance gaps",
                    "Reactive incident management"
                  ].map((item, i) => (
                    <p key={i} className="flex items-center gap-2 text-muted-foreground">
                      <span className="text-destructive">✗</span> {item}
                    </p>
                  ))}
                </CardContent>
              </Card>
              <Card className="bg-primary/5 border-primary/30">
                <CardHeader>
                  <CardTitle className="text-primary">With FocusOS</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    "Audit-ready 365 days a year",
                    "Automated expiration reminders",
                    "Generate reports in seconds",
                    "Real-time compliance dashboard",
                    "Proactive incident workflows"
                  ].map((item, i) => (
                    <p key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" /> {item}
                    </p>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* ===== D — DESIRE: Social Proof ===== */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="p-6 md:p-8 rounded-xl bg-card border border-border">
              <div className="flex items-start gap-4">
                <Quote className="w-8 h-8 text-primary shrink-0 mt-1" />
                <div>
                  <p className="text-lg text-foreground italic leading-relaxed mb-4">
                    "We used to spend an entire week scrambling before audits. With FocusOS, we're audit-ready every single day. Our last DODD review was citation-free for the first time in 5 years."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map((i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-sm text-muted-foreground">— Agency Director, Franklin County</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== A — ACTION: Objection-Handling FAQ ===== */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Frequently Asked Questions
          </h2>
          <div className="max-w-3xl mx-auto space-y-4">
            {softwareFAQs.map((faq, index) => (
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

      {/* ===== A — ACTION: Related Resources (internal linking) ===== */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Explore Our Compliance Tools
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            FocusOS offers a complete suite of tools for Ohio DD providers
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Link to="/ohio-dodd-audit-checklist" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Target className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">DODD Audit Checklist</h3>
                  <p className="text-sm text-muted-foreground">Complete preparation guide for Ohio DD provider audits</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/plan-of-correction-template" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <FileText className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">POC Generator</h3>
                  <p className="text-sm text-muted-foreground">Create compliant Plans of Correction in minutes</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/ohio-evv-compliance" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Clock className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">EVV Compliance</h3>
                  <p className="text-sm text-muted-foreground">Electronic visit verification for Ohio providers</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/ohio-dodd-billing-software" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <DollarSign className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">Billing Software</h3>
                  <p className="text-sm text-muted-foreground">MCO claims integrated with compliance tracking</p>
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
            Ready to Simplify DODD Compliance?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join hundreds of Ohio DD providers who trust FocusOS for their compliance needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link to="/?signup=true">
                Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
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