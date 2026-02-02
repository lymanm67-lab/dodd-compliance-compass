import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, DollarSign, Zap, Shield, Clock, ArrowRight, FileText, Building2, TrendingUp, AlertTriangle, Users, BarChart3, Target } from "lucide-react";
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
  },
  {
    question: "What service codes are supported for Ohio DD billing?",
    answer: "We support all Ohio DD Waiver service codes including T1019 (Personal Care), T1021 (Home Health Aide), G0299/G0300 (Skilled Nursing), and specialized codes for homemaker, respite, and adult day services. Rate tables are pre-loaded and updated when Ohio Medicaid publishes changes."
  },
  {
    question: "How does billing connect to audit compliance?",
    answer: "Every claim in Compliance Compass links to supporting documentation—EVV records, service notes, and staff credentials. When DODD audits your billing, you can instantly pull the compliance trail for any claim. This is what sets us apart from billing-only software."
  }
];

const mcoList = [
  { name: "Buckeye Health Plan", specialty: "HCBS & Home Health", portalTip: "Use Provider Portal for real-time eligibility" },
  { name: "CareSource Ohio", specialty: "DD Waivers", portalTip: "Enhanced Prior Auth portal available" },
  { name: "Molina Healthcare", specialty: "MyCare Ohio", portalTip: "Direct 837P submission supported" },
  { name: "UnitedHealthcare", specialty: "Community Plan", portalTip: "Link+ provider portal for claims" },
  { name: "Aetna Better Health", specialty: "Ohio Medicaid", portalTip: "Availity clearinghouse integration" },
  { name: "AmeriHealth Caritas", specialty: "Ohio Medicaid", portalTip: "NaviNet provider portal" }
];

const serviceCodes = [
  { code: "T1019", description: "Personal Care Services", rate: "$18-24/unit", modifier: "U1-U9 for service levels" },
  { code: "T1021", description: "Home Health Aide", rate: "$20-28/unit", modifier: "HQ for group, GT for telehealth" },
  { code: "G0299", description: "Skilled Nursing (RN)", rate: "$45-65/unit", modifier: "TD for RN services" },
  { code: "G0300", description: "Skilled Nursing (LPN)", rate: "$35-50/unit", modifier: "TE for LPN services" },
  { code: "97110", description: "Therapeutic Exercises", rate: "$40-55/unit", modifier: "GP for PT, GO for OT" },
  { code: "S5125", description: "Attendant Care", rate: "$16-22/unit", modifier: "HQ for shared, U1-U9 for levels" },
  { code: "T1005", description: "Respite Care", rate: "$20-30/unit", modifier: "HQ for group respite" }
];

const denialPatterns = [
  { reason: "Service Not Authorized", percentage: "28%", fix: "Verify PA dates before service delivery" },
  { reason: "EVV Mismatch", percentage: "22%", fix: "Reconcile EVV to billed units daily" },
  { reason: "Invalid Modifier", percentage: "18%", fix: "Use modifier reference in claim builder" },
  { reason: "Duplicate Claim", percentage: "15%", fix: "Check claim history before submission" },
  { reason: "Member Not Eligible", percentage: "12%", fix: "Verify eligibility 24hrs before service" },
  { reason: "Documentation Missing", percentage: "5%", fix: "Link service notes to each claim" }
];

const billingWorkflow = [
  { step: 1, title: "Service Delivery", description: "EVV captures clock-in, GPS, and service details automatically" },
  { step: 2, title: "Documentation", description: "Staff completes service notes linked to the visit" },
  { step: 3, title: "Claim Generation", description: "System creates claims from verified EVV data" },
  { step: 4, title: "Validation", description: "AI checks for common denial triggers before submission" },
  { step: 5, title: "Submission", description: "837P files sent to MCO portals or clearinghouse" },
  { step: 6, title: "Reconciliation", description: "Remittance matched to claims, denials flagged for action" }
];

export default function OhioDODDBillingSoftwarePage() {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Ohio DODD Billing Software - MCO Claims & 837P Generation | Compliance Compass"
        description="Ohio DODD billing software with MCO claim tracking, 837P file generation, and AI denial analysis. Supports Buckeye, CareSource, Molina, UHC. Integrated with EVV and compliance tools."
        keywords="Ohio DODD billing software, DODD claims management, Ohio Medicaid billing, 837P claim files, MCO billing Ohio, Buckeye billing, CareSource claims, DD provider billing software, T1019 billing Ohio"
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
              Stop switching between billing and compliance tools. Compliance Compass combines MCO claims management, 837P generation, and audit-readiness in one integrated platform for Ohio DD providers.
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
                <CardTitle className="text-muted-foreground">Billing-Only Software (Brittco, etc.)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  "Claims tracking in isolation",
                  "No link to staff certifications",
                  "Manual audit prep when reviews come",
                  "Separate systems for EVV and billing",
                  "No compliance monitoring",
                  "Reactive denial management"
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
                  "Real-time compliance dashboard",
                  "AI-powered denial prevention"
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

      {/* Billing Workflow */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            End-to-End Billing Workflow
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            From service delivery to payment reconciliation—all in one integrated system
          </p>
          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {billingWorkflow.map((item) => (
                <Card key={item.step} className="bg-card">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm flex-shrink-0">
                        {item.step}
                      </span>
                      <div>
                        <h3 className="font-semibold mb-1">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Complete Ohio DODD Billing Features
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              { icon: FileText, title: "837P Claim Generation", description: "ANSI X12 compliant files for Ohio Medicaid MCOs with validation" },
              { icon: Building2, title: "MCO Contract Manager", description: "Track rates, contacts, portal credentials, and reimbursement trends" },
              { icon: TrendingUp, title: "Revenue Dashboard", description: "Real-time visibility into claims, collections, and aging AR" },
              { icon: Zap, title: "AI Denial Analysis", description: "Pattern detection and proactive recommendations to prevent rejections" },
              { icon: Clock, title: "Remittance Tracking", description: "Match payments to claims automatically with variance flagging" },
              { icon: Shield, title: "Compliance Integration", description: "Every claim links to EVV, notes, and staff credentials for audits" }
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

      {/* Denial Prevention */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Top Claim Denial Reasons & Prevention
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Our AI analyzes your denial patterns and provides specific fixes
          </p>
          <div className="max-w-4xl mx-auto space-y-4">
            {denialPatterns.map((denial, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex items-center gap-2 sm:w-1/3">
                      <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0" />
                      <span className="font-semibold">{denial.reason}</span>
                    </div>
                    <span className="text-sm bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full w-fit">
                      {denial.percentage} of denials
                    </span>
                    <span className="text-sm text-muted-foreground sm:flex-1">
                      <span className="text-emerald-400">Fix:</span> {denial.fix}
                    </span>
                  </div>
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
            Pre-configured for every Ohio Medicaid managed care organization with portal integration tips
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {mcoList.map((mco, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <Building2 className="h-8 w-8 text-primary mb-2" />
                  <p className="font-semibold">{mco.name}</p>
                  <p className="text-xs text-muted-foreground mb-2">{mco.specialty}</p>
                  <p className="text-xs text-primary/70">{mco.portalTip}</p>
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
            Ohio DD Service Code Reference
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Pre-loaded billing codes with typical rates and modifier guidance
          </p>
          <div className="max-w-4xl mx-auto overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold">Code</th>
                  <th className="text-left py-3 px-4 font-semibold">Service</th>
                  <th className="text-center py-3 px-4 font-semibold">Rate Range</th>
                  <th className="text-left py-3 px-4 font-semibold">Modifier Notes</th>
                </tr>
              </thead>
              <tbody>
                {serviceCodes.map((service, index) => (
                  <tr key={index} className="border-b border-border/50 hover:bg-muted/50">
                    <td className="py-3 px-4 font-mono text-primary">{service.code}</td>
                    <td className="py-3 px-4">{service.description}</td>
                    <td className="py-3 px-4 text-center">{service.rate}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{service.modifier}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted-foreground mt-4 text-center max-w-2xl mx-auto">
            * Rates vary by MCO and service authorization. Updated quarterly from Ohio Medicaid fee schedules.
          </p>
        </div>
      </section>

      {/* Related Resources - Internal Links */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Related DODD Provider Resources
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Complete your compliance and operations toolkit
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Link to="/ohio-evv-compliance" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Clock className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">Ohio EVV Compliance</h3>
                  <p className="text-sm text-muted-foreground">EVV requirements that affect your billing accuracy</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/ohio-dodd-audit-checklist" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Target className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">DODD Audit Checklist</h3>
                  <p className="text-sm text-muted-foreground">Prepare for billing audits with our complete guide</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/dodd-compliance-software" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Shield className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">Compliance Software</h3>
                  <p className="text-sm text-muted-foreground">Full compliance management beyond billing</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/dsp-wages-ohio" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Users className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">DSP Wage Benchmarks</h3>
                  <p className="text-sm text-muted-foreground">Staff compensation data affecting your margins</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16">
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
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Simplify DODD Billing?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join Ohio DD providers who use Compliance Compass for integrated billing and compliance management.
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
