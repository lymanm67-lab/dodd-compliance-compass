import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, DollarSign, Zap, Shield, Clock, ArrowRight, FileText, Building2, TrendingUp, AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";

const billingFAQs = [
  {
    question: "What is DODD billing software?",
    answer: "DODD billing software helps Ohio developmental disabilities providers submit claims, track reimbursements, and manage MCO contracts. It supports Ohio Medicaid billing codes like T1019, T1021, and generates 837P ANSI X12 claim files for electronic submission to MCOs like Buckeye, CareSource, Molina, and UHC."
  },
  {
    question: "How does Compliance Compass compare to Brittco for DODD billing?",
    answer: "While Brittco focuses primarily on billing, Compliance Compass integrates billing with compliance—giving you claims tracking, 837P file generation, AND audit preparation, staff certification tracking, and mock audits in one platform. We're the only solution combining billing with complete compliance management."
  },
  {
    question: "What MCOs does your billing software support?",
    answer: "Our billing software supports all major Ohio Medicaid MCOs: Buckeye Health Plan, CareSource, Molina Healthcare, UnitedHealthcare Community Plan, Aetna Better Health, and AmeriHealth Caritas. We provide portal quick-links, claim templates, and denial pattern analysis for each MCO."
  },
  {
    question: "Can I generate 837P claim files for Ohio Medicaid?",
    answer: "Yes. Compliance Compass generates ANSI X12 837P claim files compliant with Ohio Medicaid requirements. Our automation tool supports batch claim creation, service code validation, and direct submission to MCO portals or clearinghouses."
  },
  {
    question: "How do you help reduce claim denials?",
    answer: "Our AI-powered denial analysis identifies patterns in your rejected claims—whether documentation gaps, coding errors, or authorization issues. We provide specific corrective actions and link you to relevant DODD resources to improve your clean claim rate."
  },
  {
    question: "Does your billing integrate with EVV?",
    answer: "Yes. Our EVV system captures visit data (clock in/out, GPS verification, signatures) and flows directly into billing claims. This ensures your billed units match documented service hours—a top reason for Ohio Medicaid claim denials."
  }
];

const mcoList = [
  { name: "Buckeye Health Plan", specialty: "HCBS & Home Health" },
  { name: "CareSource Ohio", specialty: "DD Waivers" },
  { name: "Molina Healthcare", specialty: "MyCare Ohio" },
  { name: "UnitedHealthcare", specialty: "Community Plan" },
  { name: "Aetna Better Health", specialty: "Ohio Medicaid" },
  { name: "AmeriHealth Caritas", specialty: "Ohio Medicaid" }
];

const serviceCodes = [
  { code: "T1019", description: "Personal Care Services", rate: "$18-24/unit" },
  { code: "T1021", description: "Home Health Aide", rate: "$20-28/unit" },
  { code: "G0299", description: "Skilled Nursing (RN)", rate: "$45-65/unit" },
  { code: "G0300", description: "Skilled Nursing (LPN)", rate: "$35-50/unit" },
  { code: "97110", description: "Therapeutic Exercises", rate: "$40-55/unit" }
];

export default function OhioDODDBillingSoftwarePage() {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Ohio DODD Billing Software - MCO Claims & 837P Generation | Compliance Compass"
        description="Ohio DODD billing software with MCO claim tracking, 837P file generation, and AI denial analysis. Supports Buckeye, CareSource, Molina, UHC. Integrated with EVV and compliance tools."
        keywords="Ohio DODD billing software, DODD claims management, Ohio Medicaid billing, 837P claim files, MCO billing Ohio, Buckeye billing, CareSource claims, DD provider billing software"
        url="/ohio-dodd-billing-software"
      />
      <FAQSchema faqs={billingFAQs} />
      <BreadcrumbSchema items={[
        { name: "Home", url: "/" },
        { name: "Operations", url: "/billing" },
        { name: "DODD Billing Software", url: "/ohio-dodd-billing-software" }
      ]} />

      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-background to-primary/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-medium mb-6">
              Billing + Compliance in One Platform
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Ohio DODD Billing Software
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Stop switching between billing and compliance tools. Compliance Compass combines MCO claims management, 837P generation, and audit-readiness in one integrated platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/?signup=true">
                  Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/billing">
                  View Billing Features
                </Link>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              No credit card required • Free tier available
            </p>
          </div>
        </div>
      </section>

      {/* Why Different Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Why Compliance Compass vs. Billing-Only Software?
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Most billing software stops at claims. We connect your billing to compliance for a complete picture.
          </p>
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card className="bg-muted/50 border-muted">
              <CardHeader>
                <CardTitle className="text-muted-foreground">Billing-Only Software</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  "Claims tracking in isolation",
                  "No link to staff certifications",
                  "Manual audit prep when reviews come",
                  "Separate systems for EVV and billing",
                  "No compliance monitoring"
                ].map((item, i) => (
                  <p key={i} className="flex items-center gap-2 text-muted-foreground">
                    <span className="text-destructive">✗</span> {item}
                  </p>
                ))}
              </CardContent>
            </Card>
            <Card className="bg-primary/5 border-primary/30">
              <CardHeader>
                <CardTitle className="text-primary">Compliance Compass</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  "Billing connected to documentation",
                  "Staff certs tied to service delivery",
                  "Always audit-ready, claims included",
                  "EVV flows directly into billing",
                  "Real-time compliance dashboard"
                ].map((item, i) => (
                  <p key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" /> {item}
                  </p>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Complete Ohio DODD Billing Features
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              { icon: FileText, title: "837P Claim Generation", description: "ANSI X12 compliant files for Ohio Medicaid MCOs" },
              { icon: Building2, title: "MCO Contract Manager", description: "Track rates, contacts, and portal credentials" },
              { icon: TrendingUp, title: "Revenue Dashboard", description: "Real-time visibility into claims and collections" },
              { icon: Zap, title: "AI Denial Analysis", description: "Pattern detection and corrective recommendations" },
              { icon: Clock, title: "Remittance Tracking", description: "Match payments to claims automatically" },
              { icon: Shield, title: "Compliance Integration", description: "Documentation backs up every claim" }
            ].map((feature, index) => (
              <Card key={index} className="bg-card hover:border-primary/50 transition-colors">
                <CardHeader>
                  <feature.icon className="h-10 w-10 text-primary mb-2" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* MCO Support */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            All Ohio MCOs Supported
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Pre-configured for every Ohio Medicaid managed care organization
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {mcoList.map((mco, index) => (
              <Card key={index} className="bg-card text-center">
                <CardContent className="pt-6">
                  <Building2 className="h-8 w-8 text-primary mx-auto mb-2" />
                  <p className="font-semibold">{mco.name}</p>
                  <p className="text-xs text-muted-foreground">{mco.specialty}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Service Codes */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Ohio DD Service Code Support
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Pre-loaded with Ohio Medicaid billing codes and typical reimbursement rates
          </p>
          <div className="max-w-3xl mx-auto overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold">Code</th>
                  <th className="text-left py-3 px-4 font-semibold">Service</th>
                  <th className="text-right py-3 px-4 font-semibold">Typical Rate</th>
                </tr>
              </thead>
              <tbody>
                {serviceCodes.map((service, index) => (
                  <tr key={index} className="border-b border-border/50 hover:bg-muted/50">
                    <td className="py-3 px-4 font-mono text-primary">{service.code}</td>
                    <td className="py-3 px-4">{service.description}</td>
                    <td className="py-3 px-4 text-right text-muted-foreground">{service.rate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Frequently Asked Questions
          </h2>
          <div className="max-w-3xl mx-auto space-y-6">
            {billingFAQs.map((faq, index) => (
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
      <section className="py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Simplify DODD Billing?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join Ohio DD providers who use Compliance Compass for integrated billing and compliance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link to="/?signup=true">
                Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/consultation">
                Schedule Demo
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
