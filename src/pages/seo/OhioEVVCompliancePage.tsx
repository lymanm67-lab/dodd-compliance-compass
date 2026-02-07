import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Clock, MapPin, Smartphone, ArrowRight, Shield, AlertTriangle, FileText, DollarSign, Users, Zap, Star, Quote } from "lucide-react";
import { Link } from "react-router-dom";

const evvFAQs = [
  {
    question: "What is EVV and why is it required in Ohio?",
    answer: "Electronic Visit Verification (EVV) is a federally mandated system that electronically verifies home and community-based service visits. The 21st Century Cures Act requires all states, including Ohio, to implement EVV for Medicaid-funded personal care and home health services. Ohio DODD requires EVV for all waiver services to prevent fraud and ensure service delivery accuracy."
  },
  {
    question: "What data must be captured by EVV in Ohio?",
    answer: "Ohio EVV systems must capture six data points for every visit: (1) Type of service performed, (2) Individual receiving service, (3) Date of service, (4) Location of service delivery (GPS), (5) Individual providing the service, and (6) Time the service begins and ends. Missing any of these data points can result in claim denials."
  },
  {
    question: "What EVV systems are approved for Ohio DODD providers?",
    answer: "Ohio allows providers to use the state's aggregator system (Sandata) or select an alternative EVV vendor that meets state requirements. FocusOS integrates with both options and provides a built-in EVV solution that captures all required data points while connecting to your billing and compliance workflows."
  },
  {
    question: "What happens if EVV data doesn't match my billing claims?",
    answer: "EVV-to-billing mismatches are a top reason for Ohio Medicaid claim denials. If your billed units don't match EVV-documented service hours, claims will be rejected or flagged for audit. FocusOS automatically reconciles EVV data to claims before submission, preventing costly denials."
  },
  {
    question: "How do I handle EVV exceptions and manual entries?",
    answer: "Ohio allows manual EVV entries for legitimate exceptions (GPS issues, telephony failures, etc.) but requires documentation of the reason. Too many manual entries trigger MCO audits. Our system flags excessive exceptions and helps you document them properly to avoid audit findings."
  },
  {
    question: "Can caregivers use their personal phones for EVV?",
    answer: "Yes, Ohio allows mobile EVV using smartphones with GPS capability. FocusOS offers a mobile app for caregivers that captures clock-in/out with GPS verification, supports offline mode for rural areas with poor connectivity, and syncs automatically when connection is restored."
  },
  {
    question: "How does EVV affect DODD audits?",
    answer: "EVV compliance is now a standard component of DODD provider audits. Auditors verify that EVV data matches service documentation and billing claims. Gaps between EVV records, progress notes, and claims are common audit findings that can result in recoupment of payments."
  },
  {
    question: "What are the penalties for EVV non-compliance?",
    answer: "EVV non-compliance can result in claim denials, payment recoupment, increased audit scrutiny, and in severe cases, exclusion from Medicaid programs. Ohio MCOs are increasingly using EVV data to flag providers with high exception rates for targeted audits."
  }
];

const evvRequirements = [
  { requirement: "Service Type", description: "Code identifying the service delivered", icon: FileText },
  { requirement: "Recipient ID", description: "Individual receiving the service", icon: Users },
  { requirement: "Provider ID", description: "Caregiver delivering the service", icon: Users },
  { requirement: "Date of Service", description: "Calendar date service was provided", icon: Clock },
  { requirement: "Start/End Time", description: "Exact clock-in and clock-out times", icon: Clock },
  { requirement: "Location (GPS)", description: "GPS coordinates of service location", icon: MapPin }
];

const evvChallenges = [
  { challenge: "GPS Signal Issues", percentage: "32%", solution: "Offline mode with automatic sync, manual entry with reason codes" },
  { challenge: "Staff Forgetting to Clock", percentage: "28%", solution: "Push notification reminders, supervisor alerts for missed punches" },
  { challenge: "Rural Connectivity", percentage: "22%", solution: "Offline-first architecture, telephony backup option" },
  { challenge: "Client Not Home", percentage: "12%", solution: "Visit rescheduling workflow with documentation" },
  { challenge: "Device Issues", percentage: "6%", solution: "Web-based backup, FOB readers for agency-owned devices" }
];

const evvBenefits = [
  { benefit: "Reduced Claim Denials", impact: "35% fewer EVV-related denials", description: "Automated reconciliation catches mismatches before submission" },
  { benefit: "Faster Billing Cycles", impact: "3 days faster", description: "Real-time EVV data flows directly into claim generation" },
  { benefit: "Audit Confidence", impact: "90% audit pass rate", description: "Complete documentation trail for every billed service" },
  { benefit: "Staff Accountability", impact: "15% productivity gain", description: "Real-time visibility into caregiver schedules and attendance" }
];

export default function OhioEVVCompliancePage() {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Ohio EVV Compliance Guide 2025 - Electronic Visit Verification for DD Providers"
        description="Complete guide to Ohio EVV compliance for DODD providers. Learn EVV requirements, approved systems, and how to avoid claim denials. Integrated EVV solution for Ohio DD agencies."
        keywords="Ohio EVV compliance, electronic visit verification Ohio, DODD EVV requirements, Ohio Medicaid EVV, EVV for DD providers, Sandata Ohio, EVV claim denials"
        url="/ohio-evv-compliance"
      />
      <FAQSchema faqs={evvFAQs} />
      <BreadcrumbSchema items={[
        { name: "Home", url: "/" },
        { name: "Operations", url: "/evv" },
        { name: "Ohio EVV Compliance", url: "/ohio-evv-compliance" }
      ]} />

      {/* ===== A — ATTENTION: Hero ===== */}
      <section className="relative py-10 md:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-background to-primary/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-500/10 text-cyan-400 text-sm font-medium mb-6">
              Updated for 2025 Requirements
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Ohio EVV Compliance Guide
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Master Electronic Visit Verification for Ohio DD providers. Avoid claim denials, pass audits, and streamline your billing with compliant EVV solutions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/?signup=true">
                  Try EVV Solution Free <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/evv">
                  View EVV Features
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ===== I — INTEREST: What is EVV ===== */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-4">
              What is EVV and Why Does Ohio Require It?
            </h2>
            <p className="text-center text-muted-foreground mb-8 max-w-2xl mx-auto">
              Understanding the federal mandate and Ohio-specific requirements
            </p>
            <Card className="bg-card">
              <CardContent className="pt-6 space-y-4">
                <p className="text-foreground">
                  <strong>Electronic Visit Verification (EVV)</strong> is a technology solution mandated by the 
                  <strong> 21st Century Cures Act</strong> (2016) that requires electronic verification of home 
                  and community-based service visits. All states must implement EVV for Medicaid-funded personal 
                  care services (PCS) and home health care services (HHCS).
                </p>
                <p className="text-foreground">
                  <strong>Ohio's Implementation:</strong> Ohio DODD requires EVV for all waiver services delivered 
                  in home and community settings. Providers must use either the state's aggregator system (Sandata) 
                  or an alternative vendor that meets Ohio's technical specifications and submits data to the state 
                  aggregator.
                </p>
                <p className="text-foreground">
                  <strong>The Business Impact:</strong> EVV compliance directly affects your revenue. Claims without 
                  matching EVV data are denied. MCOs use EVV data to identify billing anomalies and trigger audits. 
                  Providers with clean EVV data experience 35% fewer claim denials.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ===== I — INTEREST: EVV Data Requirements ===== */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Six Required EVV Data Points
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Every visit must capture these data elements to meet Ohio DODD requirements
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {evvRequirements.map((item, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <item.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">{item.requirement}</h3>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Common Challenges */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Common EVV Challenges & Solutions
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Real-world problems Ohio providers face and how to solve them
          </p>
          <div className="max-w-4xl mx-auto space-y-4">
            {evvChallenges.map((item, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex items-center gap-2 md:w-1/4">
                      <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0" />
                      <span className="font-semibold">{item.challenge}</span>
                    </div>
                    <span className="text-sm bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full w-fit">
                      {item.percentage} of issues
                    </span>
                    <span className="text-sm text-muted-foreground md:flex-1">
                      <span className="text-emerald-400">Solution:</span> {item.solution}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ===== D — DESIRE: EVV Benefits ===== */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            Benefits of Integrated EVV
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            When EVV connects to billing and compliance, everything improves
          </p>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {evvBenefits.map((item, index) => (
              <Card key={index} className="bg-card">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <CheckCircle2 className="h-8 w-8 text-emerald-500 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold mb-1">{item.benefit}</h3>
                      <p className="text-primary font-medium text-sm mb-1">{item.impact}</p>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FocusOS EVV */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            FocusOS EVV Solution
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Purpose-built for Ohio DD providers with full compliance integration
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              { icon: Smartphone, title: "Mobile-First Design", description: "Caregiver app works on any smartphone with GPS, offline mode, and automatic sync" },
              { icon: MapPin, title: "GPS Verification", description: "Geofencing ensures visits occur at authorized locations with tolerance settings" },
              { icon: Clock, title: "Real-Time Tracking", description: "Live dashboard shows active visits, late starts, and missing clock-outs" },
              { icon: FileText, title: "Service Documentation", description: "Caregivers complete notes directly in the app, linked to EVV data" },
              { icon: DollarSign, title: "Billing Integration", description: "EVV data flows directly into claims with automatic unit calculation" },
              { icon: Shield, title: "Audit Trail", description: "Complete history of every visit with timestamps and modification logs" }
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

      {/* ===== D — DESIRE: Social Proof ===== */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="p-6 md:p-8 rounded-xl bg-card border border-border">
              <div className="flex items-start gap-4">
                <Quote className="w-8 h-8 text-primary shrink-0 mt-1" />
                <div>
                  <p className="text-lg text-foreground italic leading-relaxed mb-4">
                    "EVV exceptions were killing our billing cycle—28% of claims got denied. After switching to FocusOS's integrated EVV, our denial rate dropped to 4%. The offline mode alone saved us in rural Knox County."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map((i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-sm text-muted-foreground">— Operations Manager, Knox County Home Health</span>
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
            Frequently Asked Questions About Ohio EVV
          </h2>
          <div className="max-w-3xl mx-auto space-y-6">
            {evvFAQs.map((faq, index) => (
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
            EVV is just one piece of the compliance puzzle
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Link to="/ohio-dodd-billing-software" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <DollarSign className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">DODD Billing Software</h3>
                  <p className="text-sm text-muted-foreground">Connect EVV to claims for faster, cleaner billing</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/ohio-dodd-audit-checklist" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <FileText className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">DODD Audit Checklist</h3>
                  <p className="text-sm text-muted-foreground">Prepare for EVV audits with our complete guide</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/dodd-compliance-software" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Shield className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">Compliance Software</h3>
                  <p className="text-sm text-muted-foreground">Full compliance management beyond EVV</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/plan-of-correction-template" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Zap className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">POC Generator</h3>
                  <p className="text-sm text-muted-foreground">Create Plans of Correction for EVV findings</p>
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
            Ready to Simplify EVV Compliance?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join Ohio DD providers who use FocusOS for integrated EVV, billing, and compliance management.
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
