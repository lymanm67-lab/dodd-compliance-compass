import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Shield, BarChart3, Users, Clock, ArrowRight, Star, Heart, FileText, DollarSign, MapPin, Award } from "lucide-react";
import { Link } from "react-router-dom";

const faqs = [
  {
    question: "What is home health compliance software?",
    answer: "Home health compliance software helps agencies manage ODH licensure, EVV requirements, MCO credentialing, ODJFS compliance, billing, and staff certifications. FocusOS covers all Ohio-specific home health compliance needs in one platform."
  },
  {
    question: "How does FocusOS help with ODH licensure?",
    answer: "FocusOS tracks HEA-0411 and HEA-0412 licenses with expiration alerts, renewal reminders, and a centralized dashboard. Never miss a licensure deadline again."
  },
  {
    question: "Does FocusOS support home health EVV requirements?",
    answer: "Yes. FocusOS provides a full EVV system with mobile clock-in/out, GPS location verification, electronic signature capture, and offline sync — fully compliant with Ohio's 21st Century Cures Act requirements."
  },
  {
    question: "Can FocusOS bill all Ohio MCOs for home health services?",
    answer: "Yes. FocusOS generates 837P ANSI X12 claim files for all 6 Ohio MCOs: CareSource, Molina, UHC, Buckeye Health Plan, Aetna Better Health, and AmeriHealth Caritas. Service codes G0299, G0300, T1019, T1021, and 97110 are supported."
  },
  {
    question: "How does FocusOS compare to HHAeXchange for Ohio agencies?",
    answer: "HHAeXchange is a general home care platform. FocusOS is specifically built for Ohio with ODH licensure tracking, ODJFS compliance calendars, DODD OAC references, AI-powered automation, and all 6 Ohio MCO billing integrations — features HHAeXchange doesn't natively provide."
  }
];

const features = [
  { icon: Shield, title: "ODH Licensure Tracking", desc: "HEA-0411/0412 license management with expiration alerts" },
  { icon: FileText, title: "MCO Credentialing", desc: "Track credentialing status for all 6 Ohio MCOs" },
  { icon: Clock, title: "ODJFS Compliance Calendar", desc: "Auto-populated deadlines with recurrence handling" },
  { icon: MapPin, title: "Full EVV System", desc: "Mobile GPS, signatures, offline sync — CMS compliant" },
  { icon: DollarSign, title: "837P Claims Generation", desc: "ANSI X12 claims for all Ohio MCOs" },
  { icon: Users, title: "Staff Certification Matrix", desc: "Track training, certifications, and expirations" },
];

export default function HomeHealthCompliancePage() {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Ohio Home Health Compliance Software | EVV + MCO Billing | FocusOS"
        description="Complete compliance software for Ohio home health agencies. ODH licensure tracking, EVV, MCO credentialing, 837P billing, ODJFS compliance. Better than HHAeXchange for Ohio."
        keywords="home health compliance software Ohio, Ohio home health EVV, ODH licensure tracking, home health billing software, HHAeXchange alternative Ohio, MCO credentialing Ohio"
        url="/ohio-home-health-compliance"
      />
      <FAQSchema faqs={faqs} />
      <BreadcrumbSchema items={[
        { name: "Home", url: "/" },
        { name: "Home Health Compliance", url: "/ohio-home-health-compliance" }
      ]} />

      {/* HERO */}
      <section className="relative py-10 md:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Heart className="w-4 h-4 inline mr-1" /> Built for Ohio Home Health Agencies
            </span>
            <h1 className="text-3xl md:text-5xl font-display font-bold text-foreground mb-6 leading-tight">
              Home Health Compliance
              <span className="block text-primary">Made Simple for Ohio</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              ODH licensure, ODJFS compliance, EVV, MCO credentialing, and 837P billing — all in one platform built exclusively for Ohio home health providers.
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

      {/* FEATURES */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-display font-bold text-center text-foreground mb-8">
            Complete Home Health Compliance Suite
          </h2>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((f) => (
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

      {/* COMPARISON */}
      <section className="py-10">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-2xl font-display font-bold text-center text-foreground mb-8">
            FocusOS vs Generic Home Health Platforms
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-foreground">Feature</th>
                  <th className="text-center p-3 text-primary font-bold">FocusOS™</th>
                  <th className="text-center p-3 text-muted-foreground">HHAeXchange</th>
                  <th className="text-center p-3 text-muted-foreground">Sandata</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["ODH License Tracking", true, false, false],
                  ["ODJFS Compliance Calendar", true, false, false],
                  ["All 6 Ohio MCO Billing", true, "partial", "partial"],
                  ["AI-Powered Automation", true, false, false],
                  ["Mock Audit Tool", true, false, false],
                  ["DSP Wage Benchmarking", true, false, false],
                  ["Full EVV System", true, true, true],
                  ["837P Claims Generation", true, true, true],
                  ["Ohio-Specific OAC Rules", true, false, false],
                ].map(([feature, focusos, hha, san], i) => (
                  <tr key={i} className="border-b border-border/50">
                    <td className="p-3 text-foreground">{feature as string}</td>
                    <td className="p-3 text-center">
                      {focusos === true ? <CheckCircle2 className="w-5 h-5 text-primary mx-auto" /> : <span className="text-muted-foreground">Partial</span>}
                    </td>
                    <td className="p-3 text-center">
                      {hha === true ? <CheckCircle2 className="w-5 h-5 text-muted-foreground mx-auto" /> : hha === "partial" ? <span className="text-xs text-muted-foreground">Partial</span> : <span className="text-destructive">✗</span>}
                    </td>
                    <td className="p-3 text-center">
                      {san === true ? <CheckCircle2 className="w-5 h-5 text-muted-foreground mx-auto" /> : san === "partial" ? <span className="text-xs text-muted-foreground">Partial</span> : <span className="text-destructive">✗</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-2xl font-display font-bold text-center text-foreground mb-8">FAQ</h2>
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
            Switch to Ohio's Purpose-Built Home Health Platform
          </h2>
          <p className="text-muted-foreground mb-6">Free trial — no credit card required</p>
          <Link to="/?tab=signup">
            <Button size="lg" className="gap-2">
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
