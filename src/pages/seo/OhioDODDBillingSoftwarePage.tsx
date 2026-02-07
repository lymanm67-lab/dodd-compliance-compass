import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, DollarSign, Zap, Shield, Clock, ArrowRight, FileText, Building2, TrendingUp, AlertTriangle, Users, BarChart3, Target, BookOpen, Calculator, Settings, RefreshCw, Star, Quote } from "lucide-react";
import { Link } from "react-router-dom";
import { QuickJumpTOC } from "@/components/seo/QuickJumpTOC";

const billingTOCSections = [
  { id: "comparison", label: "Why FocusOS" },
  { id: "workflow", label: "Billing Workflow" },
  { id: "features", label: "Billing Features" },
  { id: "service-codes", label: "Service Codes" },
  { id: "modifier-guide", label: "Modifier Guide" },
  { id: "denial-prevention", label: "Denial Prevention" },
  { id: "clean-claim", label: "Clean Claim Checklist" },
  { id: "mcos", label: "Supported MCOs" },
  { id: "related-resources", label: "Related Resources" },
  { id: "faqs", label: "FAQs" },
];

const billingFAQs = [
  {
    question: "What is DODD billing software?",
    answer: "DODD billing software helps Ohio developmental disabilities providers submit claims, track reimbursements, and manage MCO contracts. It supports Ohio Medicaid billing codes like T1019, T1021, and generates 837P ANSI X12 claim files for electronic submission to MCOs like Buckeye, CareSource, Molina, and UHC."
  },
  {
    question: "How does FocusOS compare to Brittco for DODD billing?",
    answer: "While Brittco focuses primarily on billing, FocusOS integrates billing with compliance—giving you claims tracking, 837P file generation, AND audit preparation, staff certification tracking, and mock audits in one platform. We're the only solution combining billing with complete compliance management."
  },
  {
    question: "What MCOs does your billing software support?",
    answer: "Our billing software supports all major Ohio Medicaid MCOs: Buckeye Health Plan, CareSource, Molina Healthcare, UnitedHealthcare Community Plan, Aetna Better Health, and AmeriHealth Caritas. We provide portal quick-links, claim templates, and denial pattern analysis for each MCO."
  },
  {
    question: "Can I generate 837P claim files for Ohio Medicaid?",
    answer: "Yes. FocusOS generates ANSI X12 837P claim files compliant with Ohio Medicaid requirements. Our automation tool supports batch claim creation, service code validation, and direct submission to MCO portals or clearinghouses."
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
    answer: "Every claim in FocusOS links to supporting documentation—EVV records, service notes, and staff credentials. When DODD audits your billing, you can instantly pull the compliance trail for any claim. This is what sets us apart from billing-only software."
  },
  {
    question: "What is the timely filing deadline for Ohio Medicaid claims?",
    answer: "Ohio Medicaid requires claims to be submitted within 365 days of the date of service (or 180 days for some MCOs). Our aging report flags claims approaching deadlines so you never lose revenue to timely filing denials."
  },
  {
    question: "How do I handle claim adjustments and voids?",
    answer: "Our system supports claim adjustments (correcting errors), voids (canceling claims), and replacements (resubmitting denied claims). Each adjustment is tracked with audit trail documentation showing original claim, reason for change, and corrective action."
  }
];

const mcoList = [
  { name: "Buckeye Health Plan", specialty: "HCBS & Home Health", portalTip: "Use Provider Portal for real-time eligibility", submitMethod: "Direct 837P or Availity" },
  { name: "CareSource Ohio", specialty: "DD Waivers", portalTip: "Enhanced Prior Auth portal available", submitMethod: "CareSource Provider Portal" },
  { name: "Molina Healthcare", specialty: "MyCare Ohio", portalTip: "Direct 837P submission supported", submitMethod: "Molina Provider Portal" },
  { name: "UnitedHealthcare", specialty: "Community Plan", portalTip: "Link+ provider portal for claims", submitMethod: "Optum Pay or UHC Portal" },
  { name: "Aetna Better Health", specialty: "Ohio Medicaid", portalTip: "Availity clearinghouse integration", submitMethod: "Availity EDI" },
  { name: "AmeriHealth Caritas", specialty: "Ohio Medicaid", portalTip: "NaviNet provider portal", submitMethod: "NaviNet or direct EDI" }
];

const serviceCodes = [
  { code: "T1019", description: "Personal Care Services", rate: "$4.26/15min", unit: "15 min", notes: "Most common DD waiver code. U1-U9 modifiers for service levels." },
  { code: "T1020", description: "Personal Care (Live-in)", rate: "$3.84/15min", unit: "15 min", notes: "For live-in arrangements. Lower rate reflects shared living." },
  { code: "T1021", description: "Home Health Aide", rate: "$4.50/15min", unit: "15 min", notes: "Requires HHA certification. HQ modifier for group services." },
  { code: "G0299", description: "Skilled Nursing (RN)", rate: "$35.00/visit", unit: "Visit", notes: "Home health RN visits. TD modifier for RN-specific services." },
  { code: "G0300", description: "Skilled Nursing (LPN)", rate: "$35.00/visit", unit: "Visit", notes: "Home health LPN visits. TE modifier for LPN services." },
  { code: "97110", description: "Therapeutic Exercises", rate: "$22.50/15min", unit: "15 min", notes: "PT/OT services. GP modifier for physical therapy." },
  { code: "97530", description: "Therapeutic Activities", rate: "$24.00/15min", unit: "15 min", notes: "Functional training. GO modifier for occupational therapy." },
  { code: "S5125", description: "Attendant Care (Waiver)", rate: "$4.00/15min", unit: "15 min", notes: "Community attendant services. HQ for group settings." },
  { code: "S5130", description: "Homemaker Services", rate: "$3.75/15min", unit: "15 min", notes: "Non-medical home support. Meal prep, cleaning, laundry." },
  { code: "S5150", description: "Respite Care (In-Home)", rate: "$4.50/15min", unit: "15 min", notes: "Caregiver relief. Daily maximums may apply." },
  { code: "H2015", description: "Community Support", rate: "$12.50/15min", unit: "15 min", notes: "Skill-building in community. Individual support focus." },
  { code: "H2016", description: "Community Support (Group)", rate: "$4.50/15min", unit: "15 min", notes: "Group community activities. Max 1:4 ratio typically." },
  { code: "T1005", description: "Respite Care", rate: "$4.50/15min", unit: "15 min", notes: "General respite services. HQ for group respite." }
];

const modifierGuide = [
  { modifier: "U1-U9", purpose: "Service Level Differentiation", usage: "Indicates service intensity level. U1 = Level 1 (basic), U9 = Level 9 (intensive).", codes: "T1019, T1020, S5125" },
  { modifier: "HQ", purpose: "Group Setting", usage: "Required when services provided in group setting (2+ individuals). Affects reimbursement rate.", codes: "T1021, S5125, H2016, T1005" },
  { modifier: "GT", purpose: "Telehealth", usage: "Services delivered via interactive telecommunications. Limited applicability for hands-on DD services.", codes: "T1021, H2015" },
  { modifier: "TD", purpose: "RN Services", usage: "Identifies services provided by Registered Nurse specifically.", codes: "G0299" },
  { modifier: "TE", purpose: "LPN Services", usage: "Identifies services provided by Licensed Practical Nurse.", codes: "G0300" },
  { modifier: "GP", purpose: "Physical Therapy", usage: "Therapy services delivered under a physical therapy plan of care.", codes: "97110, 97530" },
  { modifier: "GO", purpose: "Occupational Therapy", usage: "Therapy services delivered under an occupational therapy plan of care.", codes: "97110, 97530" },
  { modifier: "59", purpose: "Distinct Procedure", usage: "Indicates procedure was distinct from other services same day. Prevents bundling.", codes: "Multiple" },
  { modifier: "76", purpose: "Repeat Procedure", usage: "Same procedure repeated by same provider same day. Use sparingly.", codes: "Multiple" },
  { modifier: "SE", purpose: "State Emergency", usage: "Services provided during declared state emergency. COVID-related flexibilities.", codes: "Multiple" }
];

const denialPatterns = [
  { reason: "Service Not Authorized", percentage: "28%", fix: "Verify prior authorization dates before service delivery. Check PA portal 24hrs before every scheduled service.", root: "Authorization expired, wrong dates, or never obtained" },
  { reason: "EVV Mismatch", percentage: "22%", fix: "Reconcile EVV to billed units daily. Use automated exception reports to catch discrepancies before submission.", root: "Clock times don't match billed units, GPS outside service location" },
  { reason: "Invalid Modifier", percentage: "18%", fix: "Use modifier reference in claim builder. System validates modifier combinations before submission.", root: "Wrong modifier for service type, missing required modifier, modifier/code mismatch" },
  { reason: "Duplicate Claim", percentage: "15%", fix: "Check claim history before submission. System prevents duplicate billing for same DOS/service.", root: "Claim already paid, submitted twice, or overlapping service windows" },
  { reason: "Member Not Eligible", percentage: "12%", fix: "Verify eligibility 24hrs before service using MCO portal or 270/271 transaction.", root: "Coverage lapsed, wrong MCO, individual not enrolled in waiver" },
  { reason: "Documentation Missing", percentage: "5%", fix: "Link service notes to each claim. System won't allow billing without required documentation attached.", root: "No service note, incomplete EVV record, missing signatures" }
];

const billingWorkflow = [
  { step: 1, title: "Service Delivery & EVV", description: "Staff clocks in via mobile app. GPS location, time, and service type captured automatically. Offline mode ensures no data loss.", detail: "EVV data flows to billing automatically—no double entry" },
  { step: 2, title: "Documentation Completion", description: "Staff completes service notes linked to the visit. Required fields ensure completeness. Supervisor review workflow available.", detail: "Notes link to ISP goals for audit compliance" },
  { step: 3, title: "Claim Generation", description: "System creates claims from verified EVV data. Automatic unit calculation based on service times. Batch processing for efficiency.", detail: "Claims pre-validated against authorization and eligibility" },
  { step: 4, title: "Pre-Submission Validation", description: "AI checks for common denial triggers before submission. Authorization verification, modifier validation, duplicate detection.", detail: "Catch errors before they become denials" },
  { step: 5, title: "837P Generation & Submission", description: "ANSI X12 compliant files generated for each MCO. Submit via portal or clearinghouse integration. Submission confirmation tracked.", detail: "Real-time status updates from MCO acknowledgments" },
  { step: 6, title: "Payment Reconciliation", description: "ERA/835 files imported automatically. Payments matched to claims. Denials flagged for immediate action.", detail: "Variance reporting shows underpayments and adjustments" }
];

const cleanClaimChecklist = [
  { item: "Authorization verified current", critical: true },
  { item: "Member eligibility confirmed", critical: true },
  { item: "Service code matches authorization", critical: true },
  { item: "Correct modifier(s) applied", critical: false },
  { item: "Units match EVV documentation", critical: true },
  { item: "Service note completed and signed", critical: true },
  { item: "Rendering provider NPI valid", critical: true },
  { item: "Billing provider NPI matches contract", critical: true },
  { item: "Diagnosis code(s) appropriate", critical: false },
  { item: "Place of service code correct", critical: false },
  { item: "No duplicate claim exists", critical: true },
  { item: "Within timely filing window", critical: true }
];

export default function OhioDODDBillingSoftwarePage() {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Ohio DODD Billing Software - MCO Claims & 837P Generation | FocusOS"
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
      <section className="relative py-10 md:py-16 overflow-hidden">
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
              Stop switching between billing and compliance tools. FocusOS combines MCO claims management, 837P generation, and audit-readiness in one integrated platform built specifically for Ohio DD providers.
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

      {/* Quick Stats */}
      <section className="py-10 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">28%</p>
              <p className="text-sm text-muted-foreground">Denials from auth issues</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">22%</p>
              <p className="text-sm text-muted-foreground">Denials from EVV mismatch</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">365 Days</p>
              <p className="text-sm text-muted-foreground">Timely filing window</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">6 MCOs</p>
              <p className="text-sm text-muted-foreground">Supported in Ohio</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Jump TOC */}
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-xs">
          <QuickJumpTOC sections={billingTOCSections} title="Quick Jump" />
        </div>
      </div>

      {/* Why Different Section */}
      <section id="comparison" className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Why FocusOS vs. Billing-Only Software?
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Most billing software stops at claims. We connect your billing to compliance documentation for audit-proof revenue cycle management.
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
                  "Reactive denial management",
                  "Documentation stored elsewhere",
                  "Hope auditors don't check claims"
                ].map((item, i) => (
                  <p key={i} className="flex items-center gap-2 text-muted-foreground">
                    <span className="text-destructive">✗</span> {item}
                  </p>
                ))}
              </CardContent>
            </Card>
            <Card className="bg-primary/5 border-primary/30">
              <CardHeader>
                <CardTitle className="text-primary">FocusOS</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  "Billing connected to documentation",
                  "Staff certs tied to service delivery",
                  "Always audit-ready, claims included",
                  "EVV flows directly into billing",
                  "Real-time compliance dashboard",
                  "AI-powered denial prevention",
                  "Complete audit trail per claim",
                  "Pull documentation instantly for any claim"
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

      {/* Billing Workflow - Expanded */}
      <section id="workflow" className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            End-to-End Billing Workflow
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            From service delivery to payment reconciliation—a seamless, integrated system that eliminates double-entry and catches errors before they become denials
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
                        <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                        <p className="text-xs text-primary/70">{item.detail}</p>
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
      <section id="features" className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Complete Ohio DODD Billing Features
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              { icon: FileText, title: "837P Claim Generation", description: "ANSI X12 compliant files for Ohio Medicaid MCOs with real-time validation before submission" },
              { icon: Building2, title: "MCO Contract Manager", description: "Track rates, contacts, portal credentials, and reimbursement trends by payer" },
              { icon: TrendingUp, title: "Revenue Dashboard", description: "Real-time visibility into claims, collections, AR aging, and denial rates" },
              { icon: Zap, title: "AI Denial Analysis", description: "Pattern detection and proactive recommendations to prevent rejections before they happen" },
              { icon: Clock, title: "Remittance Tracking", description: "ERA/835 import with automatic payment matching and variance flagging" },
              { icon: Shield, title: "Compliance Integration", description: "Every claim links to EVV, notes, and credentials—pull documentation for any claim instantly" },
              { icon: Calculator, title: "Unit Calculator", description: "Automatic unit calculation from EVV times with rounding rules per MCO" },
              { icon: RefreshCw, title: "Claim Lifecycle Management", description: "Track claims from submission through payment with full adjustment/void capability" },
              { icon: Settings, title: "Rules Engine", description: "Configurable billing rules per MCO, service type, and authorization requirements" }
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

      {/* Service Code Reference - Expanded */}
      <section id="service-codes" className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Ohio DD Service Code Reference
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Pre-loaded billing codes with Ohio Medicaid FFS rates and modifier guidance. MCO contracted rates may vary.
          </p>
          <div className="max-w-6xl mx-auto overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold">Code</th>
                  <th className="text-left py-3 px-4 font-semibold">Service</th>
                  <th className="text-center py-3 px-4 font-semibold">Rate</th>
                  <th className="text-center py-3 px-4 font-semibold">Unit</th>
                  <th className="text-left py-3 px-4 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody>
                {serviceCodes.map((service, index) => (
                  <tr key={index} className="border-b border-border/50 hover:bg-muted/50">
                    <td className="py-3 px-4 font-mono text-primary font-semibold">{service.code}</td>
                    <td className="py-3 px-4">{service.description}</td>
                    <td className="py-3 px-4 text-center">{service.rate}</td>
                    <td className="py-3 px-4 text-center text-sm">{service.unit}</td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">{service.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted-foreground mt-4 text-center max-w-2xl mx-auto">
            * Rates shown are Ohio Medicaid FFS estimates. MCO contracted rates vary. Updated quarterly from Ohio Medicaid fee schedules.
          </p>
        </div>
      </section>

      {/* Modifier Guide - NEW SECTION */}
      <section id="modifier-guide" className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Ohio DD Billing Modifier Guide
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Incorrect modifiers cause 18% of claim denials. Use this reference to ensure proper modifier application.
          </p>
          <div className="max-w-5xl mx-auto space-y-4">
            {modifierGuide.map((mod, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="md:w-1/6">
                      <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded font-mono text-lg font-bold">
                        {mod.modifier}
                      </span>
                    </div>
                    <div className="md:w-1/4">
                      <p className="font-semibold">{mod.purpose}</p>
                      <p className="text-xs text-muted-foreground mt-1">Codes: {mod.codes}</p>
                    </div>
                    <div className="md:w-7/12">
                      <p className="text-sm text-muted-foreground">{mod.usage}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Denial Prevention - Expanded */}
      <section id="denial-prevention" className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Top Claim Denial Reasons & Prevention Strategies
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Our AI analyzes your denial patterns and provides specific fixes. Here are the most common issues and how to prevent them.
          </p>
          <div className="max-w-5xl mx-auto space-y-4">
            {denialPatterns.map((denial, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0" />
                      <span className="font-semibold">{denial.reason}</span>
                      <span className="text-xs bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">
                        {denial.percentage} of denials
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Root Cause: </span>
                      {denial.root}
                    </p>
                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-3">
                      <p className="text-sm">
                        <span className="text-emerald-400 font-medium">Prevention: </span>
                        <span className="text-muted-foreground">{denial.fix}</span>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Claim Checklist - NEW SECTION */}
      <section id="clean-claim" className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Clean Claim Submission Checklist
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Use this checklist before every claim submission. Our system validates these automatically.
          </p>
          <div className="max-w-2xl mx-auto">
            <Card className="bg-card">
              <CardContent className="pt-6">
                <div className="grid sm:grid-cols-2 gap-3">
                  {cleanClaimChecklist.map((check, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <CheckCircle2 className={`h-5 w-5 mt-0.5 flex-shrink-0 ${check.critical ? 'text-amber-500' : 'text-emerald-500'}`} />
                      <span className="text-sm">
                        {check.item}
                        {check.critical && <span className="text-amber-500 text-xs ml-1">*</span>}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-4">
                  <span className="text-amber-500">*</span> = Critical items that cause immediate denials if missing
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* MCO Support - Expanded */}
      <section id="mcos" className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            All Ohio MCOs Supported
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Pre-configured for every Ohio Medicaid managed care organization with portal integration and submission method guidance
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {mcoList.map((mco, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <Building2 className="h-8 w-8 text-primary mb-2" />
                  <p className="font-semibold">{mco.name}</p>
                  <p className="text-xs text-muted-foreground mb-2">{mco.specialty}</p>
                  <p className="text-xs text-primary/70 mb-1">{mco.portalTip}</p>
                  <p className="text-xs text-muted-foreground">Submit via: {mco.submitMethod}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Billing-Audit Connection */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Why Billing + Compliance Integration Matters
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            DODD auditors cross-reference your billing claims against documentation. Separate systems create gaps.
          </p>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="bg-card">
              <CardContent className="pt-6">
                <Shield className="h-8 w-8 text-primary mb-3" />
                <h3 className="font-semibold mb-2">Claim-Level Audit Trail</h3>
                <p className="text-sm text-muted-foreground">
                  Every claim links to: EVV record, service note, staff credentials, and authorization. Pull complete documentation for any claim in seconds during an audit.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card">
              <CardContent className="pt-6">
                <Target className="h-8 w-8 text-primary mb-3" />
                <h3 className="font-semibold mb-2">Staff Credential Verification</h3>
                <p className="text-sm text-muted-foreground">
                  System verifies rendering staff has current certifications before allowing billing. Prevents claims for services by untrained/uncertified staff.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card">
              <CardContent className="pt-6">
                <BookOpen className="h-8 w-8 text-primary mb-3" />
                <h3 className="font-semibold mb-2">ISP Goal Linkage</h3>
                <p className="text-sm text-muted-foreground">
                  Service notes tie to ISP goals, which tie to billed services. Auditors can see the complete care-to-claim connection for every dollar billed.
                </p>
              </CardContent>
            </Card>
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
                    "We were losing $8,000/month to preventable denials. After switching to FocusOS, our clean claim rate went from 72% to 96%. The AI denial analysis paid for itself in the first week."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map((i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-sm text-muted-foreground">— Billing Manager, Hamilton County HCBS Agency</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== A — ACTION: FAQ ===== */}
      <section id="faqs" className="py-10">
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

      {/* ===== A — ACTION: Related Resources ===== */}
      <section id="related-resources" className="py-10 bg-muted/30">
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
                  <p className="text-sm text-muted-foreground">EVV requirements that affect billing accuracy</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/ohio-dodd-audit-checklist" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Target className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">DODD Audit Checklist</h3>
                  <p className="text-sm text-muted-foreground">Prepare for billing audits</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/dodd-compliance-software" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Shield className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">Compliance Software</h3>
                  <p className="text-sm text-muted-foreground">Full compliance management</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/dsp-wages-ohio" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Users className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">DSP Wage Benchmarks</h3>
                  <p className="text-sm text-muted-foreground">Staff compensation data</p>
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
            Ready to Simplify DODD Billing?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join Ohio DD providers who use FocusOS for integrated billing and compliance management.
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
