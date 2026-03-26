import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Zap, Shield, BarChart3, Users, Clock, ArrowRight, Star, Brain, Cpu, XCircle, CheckCircle, TrendingUp, Award } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const faqs = [
  {
    question: "What is IDD provider management software?",
    answer: "IDD (Intellectual and Developmental Disabilities) provider management software helps agencies manage compliance, billing, staff certifications, incident reporting, and service documentation. FocusOS is purpose-built for Ohio IDD/DD providers with DODD-specific compliance workflows, MUI reporting, and MCO billing."
  },
  {
    question: "How does FocusOS compare to Therap Services?",
    answer: "While Therap is a general IDD documentation platform used across 50 states, FocusOS is purpose-built for Ohio with deep DODD OAC rule references, all 6 Ohio MCO billing integrations, AI-powered automation, and a modern interface. FocusOS scores higher on AI capabilities, Ohio specialization, and user experience."
  },
  {
    question: "How does FocusOS compare to iCare Manager?",
    answer: "iCare Manager offers generic IDD management features. FocusOS provides Ohio-specific compliance (DODD, ODH, ODJFS), full EVV with GPS/signatures/offline sync, AI-powered receipt scanning and coaching, DSP compensation benchmarking, and mock audit tools — features iCare lacks."
  },
  {
    question: "Does FocusOS support MUI incident reporting?",
    answer: "Yes. FocusOS includes a comprehensive 6-step MUI (Major Unusual Incident) reporting workflow specifically designed for Ohio DODD requirements, with automatic escalation tracking and compliance documentation."
  },
  {
    question: "Can FocusOS handle billing for all Ohio MCOs?",
    answer: "Yes. FocusOS generates 837P ANSI X12 claim files and supports billing for all 6 major Ohio MCOs: CareSource, Molina Healthcare, UnitedHealthcare, Buckeye Health Plan, Aetna Better Health, and AmeriHealth Caritas."
  }
];

const competitors = [
  { name: "Therap", score: 69, weakness: "No AI features, dated UI, not Ohio-specific" },
  { name: "HHAeXchange", score: 72, weakness: "Home care focused, no IDD workflows" },
  { name: "Sandata", score: 67, weakness: "EVV-only, no compliance engine" },
  { name: "iCare Manager", score: 57, weakness: "No AI, no Ohio MCO billing" },
  { name: "Relias", score: 49, weakness: "Training only — no EVV, billing, or compliance" },
];

const withWithout = [
  { without: "Manual spreadsheet tracking", with: "AI-powered compliance dashboard" },
  { without: "Generic multi-state platforms", with: "Ohio DODD-specific OAC rules built in" },
  { without: "Separate tools for EVV, billing, HR", with: "All-in-one: EVV + Billing + HR + Compliance" },
  { without: "No audit preparation tools", with: "Mock audits + POC generator + audit trail" },
  { without: "Paper-based incident reports", with: "Digital 6-step MUI workflow" },
  { without: "Manual payroll calculations", with: "Integrated payroll (QuickBooks, Gusto, ADP)" },
];

export default function OhioIDDSoftwarePage() {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Ohio IDD Provider Software | #1 Rated DD Compliance Platform | FocusOS"
        description="Purpose-built software for Ohio IDD/DD providers. AI-powered compliance, EVV, MCO billing, MUI reporting & staff management. Outscores Therap, iCare & HHAeXchange. Free trial."
        keywords="Ohio IDD software, IDD provider management, DD compliance software, developmental disabilities software Ohio, DODD provider software, Therap alternative, iCare alternative"
        url="/ohio-idd-software"
      />
      <FAQSchema faqs={faqs} />
      <BreadcrumbSchema items={[
        { name: "Home", url: "/" },
        { name: "Ohio IDD Software", url: "/ohio-idd-software" }
      ]} />

      {/* HERO */}
      <section className="relative py-10 md:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
              🏆 Scored 85/100 — Highest in Ohio HCBS Market
            </span>
            <h1 className="text-3xl md:text-5xl font-display font-bold text-foreground mb-6 leading-tight">
              The Only IDD Software
              <span className="block text-primary"> Built Exclusively for Ohio</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Stop forcing generic platforms to fit Ohio's unique DODD regulations. FocusOS is purpose-built with OAC rule references, all 6 MCO integrations, and AI-powered automation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/?tab=signup">
                <Button size="lg" className="gap-2 w-full sm:w-auto">
                  Start Free Trial <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/consultation">
                <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto">
                  Book a Demo
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* COMPETITIVE SCORECARD */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-center text-foreground mb-2">
            How We Stack Up Against the Competition
          </h2>
          <p className="text-center text-muted-foreground mb-8">Independent analysis across 10 compliance categories</p>
          <div className="max-w-3xl mx-auto space-y-3">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-primary/5 border-2 border-primary">
              <Award className="w-6 h-6 text-primary shrink-0" />
              <span className="font-bold text-foreground min-w-[120px]">FocusOS™</span>
              <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: "85%" }} />
              </div>
              <span className="font-bold text-primary min-w-[50px] text-right">85/100</span>
            </div>
            {competitors.map((c) => (
              <div key={c.name} className="flex items-center gap-4 p-3 rounded-lg bg-card border border-border">
                <div className="w-6 h-6 shrink-0" />
                <span className="text-muted-foreground min-w-[120px]">{c.name}</span>
                <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-muted-foreground/30 rounded-full" style={{ width: `${c.score}%` }} />
                </div>
                <span className="text-muted-foreground min-w-[50px] text-right">{c.score}/100</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WITH vs WITHOUT */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-center text-foreground mb-8">
            With FocusOS vs. Without
          </h2>
          <div className="max-w-3xl mx-auto grid gap-3">
            {withWithout.map((item, i) => (
              <div key={i} className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                  <XCircle className="w-4 h-4 text-destructive shrink-0" />
                  <span className="text-sm text-muted-foreground">{item.without}</span>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-sm text-foreground font-medium">{item.with}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KEY FEATURES */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-center text-foreground mb-2">
            Everything Ohio IDD Providers Need
          </h2>
          <p className="text-center text-muted-foreground mb-8">One platform replaces 5+ tools</p>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { icon: Shield, title: "DODD Compliance Engine", desc: "OAC rule references, mock audits, POC generator, compliance calendar" },
              { icon: Zap, title: "Full EVV System", desc: "Mobile clock-in, GPS verification, signatures, offline sync" },
              { icon: BarChart3, title: "MCO Billing (All 6)", desc: "837P claims for CareSource, Molina, UHC, Buckeye, Aetna, AmeriHealth" },
              { icon: Users, title: "Staff & HR Management", desc: "Certifications, onboarding, DSP wage benchmarking, training matrix" },
              { icon: Brain, title: "AI-Powered Automation", desc: "Receipt scanning, AI Coach, digital labor, smart recommendations" },
              { icon: Cpu, title: "MUI Incident Reporting", desc: "6-step workflow, escalation tracking, compliance documentation" },
            ].map((f) => (
              <Card key={f.title} className="text-center">
                <CardContent className="pt-6">
                  <f.icon className="w-8 h-8 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-10">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-2xl font-display font-bold text-center text-foreground mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <details key={i} className="group border border-border rounded-lg">
                <summary className="flex items-center justify-between p-4 cursor-pointer font-medium text-foreground">
                  {faq.question}
                  <ArrowRight className="w-4 h-4 transition-transform group-open:rotate-90" />
                </summary>
                <p className="px-4 pb-4 text-sm text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-10 bg-primary/5">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-display font-bold text-foreground mb-4">
            Ready to Switch to Ohio's #1 IDD Platform?
          </h2>
          <p className="text-muted-foreground mb-6">Join agencies who've upgraded from generic tools to purpose-built compliance.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/?tab=signup">
              <Button size="lg" className="gap-2 w-full sm:w-auto">
                Start Free Trial <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/pricing">
              <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto">
                <TrendingUp className="w-4 h-4" /> View Pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
