import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, Users, MapPin, ArrowRight, BarChart3, Shield, Clock, FileText, Target, Star, Quote } from "lucide-react";
import { Link } from "react-router-dom";

const wageFAQs = [
  {
    question: "What is the average DSP wage in Ohio in 2025?",
    answer: "The average Direct Support Professional (DSP) wage in Ohio ranges from $14.50-$18.50/hour depending on region, experience, and agency type. Central Ohio averages $16.25/hour, while rural areas may see $14-$15/hour. Our DSP Compensation Survey provides real-time benchmarks from Ohio providers."
  },
  {
    question: "How do I know if I'm paying DSPs competitively?",
    answer: "Compare your wages against regional benchmarks using our free DSP Compensation Survey tool. Factors include: geographic location (urban vs rural), benefits offered, agency size, and service types. Agencies paying below the 25th percentile often struggle with recruitment and turnover."
  },
  {
    question: "What benefits do Ohio DSPs typically receive?",
    answer: "According to our survey data: 68% of Ohio DSPs receive health insurance, 54% get paid time off, and 32% have access to retirement plans. Agencies offering comprehensive benefits packages report 40% lower turnover rates than those offering wages alone."
  },
  {
    question: "How can I reduce DSP turnover at my agency?",
    answer: "Reduce DSP turnover by: paying competitive wages (check our benchmarks), offering meaningful benefits, providing clear career advancement paths, investing in training, and creating a supportive work culture. Our Industry Analytics show agencies with turnover below 30% share these characteristics."
  },
  {
    question: "Where does DSP wage data come from?",
    answer: "Our DSP wage benchmarks come from voluntary submissions by Ohio DD providers through our anonymous Compensation Survey. Data is aggregated by region and agency size to provide accurate benchmarks while protecting individual agency information."
  }
];

const regionData = [
  { region: "Central Ohio", avgWage: "$16.25", range: "$14.50 - $18.50" },
  { region: "Northeast Ohio", avgWage: "$15.75", range: "$14.00 - $17.50" },
  { region: "Northwest Ohio", avgWage: "$15.25", range: "$13.50 - $17.00" },
  { region: "Southeast Ohio", avgWage: "$14.50", range: "$13.00 - $16.00" },
  { region: "Southwest Ohio", avgWage: "$15.50", range: "$14.00 - $17.25" }
];

export default function DSPWageBenchmarksPage() {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="DSP Wages Ohio 2025 - Direct Support Professional Compensation Benchmarks"
        description="Free DSP wage benchmarks for Ohio DD providers. Compare Direct Support Professional salaries by region, see benefits data, and access compensation survey results. Updated for 2025."
        keywords="DSP wages Ohio, Direct Support Professional salary, Ohio DSP compensation, DD provider wages, DSP pay rates Ohio 2025"
        url="/dsp-wages-ohio"
      />
      <FAQSchema faqs={wageFAQs} />
      <BreadcrumbSchema items={[
        { name: "Home", url: "/" },
        { name: "DSP Analytics", url: "/dsp-analytics" },
        { name: "DSP Wage Benchmarks", url: "/dsp-wages-ohio" }
      ]} />

      {/* ===== A — ATTENTION: Hero ===== */}
      <section className="relative py-10 md:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-background to-primary/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-medium mb-6">
              2025 Compensation Data
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Ohio DSP Wage Benchmarks
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Real compensation data from Ohio DD providers. Know if you're paying competitively and reduce turnover with data-driven decisions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/dsp-analytics?tab=survey">
                  View Full Benchmarks <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/dsp-analytics?tab=survey">
                  Submit Your Data
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { label: "Ohio Average", value: "$15.65/hr", icon: DollarSign },
              { label: "YoY Increase", value: "+4.2%", icon: TrendingUp },
              { label: "Providers Surveyed", value: "150+", icon: Users },
              { label: "Regions Covered", value: "88 Counties", icon: MapPin }
            ].map((stat, index) => (
              <Card key={index} className="bg-card text-center">
                <CardContent className="pt-6">
                  <stat.icon className="h-8 w-8 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ===== I — INTEREST: Regional Data ===== */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            DSP Wages by Ohio Region
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Based on our 2025 DSP Compensation Survey submissions
          </p>
          <div className="max-w-4xl mx-auto">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-4 px-4 font-semibold">Region</th>
                    <th className="text-center py-4 px-4 font-semibold">Average Wage</th>
                    <th className="text-center py-4 px-4 font-semibold">Range</th>
                  </tr>
                </thead>
                <tbody>
                  {regionData.map((row, index) => (
                    <tr key={index} className="border-b border-border/50 hover:bg-muted/50">
                      <td className="py-4 px-4">{row.region}</td>
                      <td className="py-4 px-4 text-center font-semibold text-primary">{row.avgWage}</td>
                      <td className="py-4 px-4 text-center text-muted-foreground">{row.range}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted-foreground mt-4 text-center">
              * Data from anonymous provider submissions. Updated quarterly.
            </p>
          </div>
        </div>
      </section>

      {/* ===== I — INTEREST: Benefits ===== */}
      <section className="py-10 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Benefits Offered by Ohio DD Providers
          </h2>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { benefit: "Health Insurance", percentage: "68%", description: "Offer health coverage" },
              { benefit: "Paid Time Off", percentage: "54%", description: "Provide PTO benefits" },
              { benefit: "Retirement Plans", percentage: "32%", description: "Offer 401k or similar" }
            ].map((item, index) => (
              <Card key={index} className="bg-card text-center">
                <CardContent className="pt-6">
                  <p className="text-4xl font-bold text-primary mb-2">{item.percentage}</p>
                  <p className="font-semibold mb-1">{item.benefit}</p>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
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
                    "We were losing DSPs to a competitor across town. The wage benchmark data showed we were paying in the 20th percentile. After adjusting to the 60th, our turnover dropped from 65% to 28% in one year."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map((i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-sm text-muted-foreground">— HR Director, Summit County DD Agency</span>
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
            {wageFAQs.map((faq, index) => (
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
            Related DODD Provider Resources
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Staffing is just one piece of running a successful DD agency
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Link to="/ohio-dodd-billing-software" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <DollarSign className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">Billing Software</h3>
                  <p className="text-sm text-muted-foreground">Staff costs affect margins—optimize your billing</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/ohio-dodd-audit-checklist" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Target className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">Audit Checklist</h3>
                  <p className="text-sm text-muted-foreground">Staff training is a top audit finding</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/dodd-compliance-software" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Shield className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">Compliance Software</h3>
                  <p className="text-sm text-muted-foreground">Track staff certifications automatically</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/ohio-evv-compliance" className="group">
              <Card className="bg-card h-full hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <Clock className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">EVV Compliance</h3>
                  <p className="text-sm text-muted-foreground">Time tracking that feeds into billing</p>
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
            Contribute to Ohio's DSP Wage Data
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Submit your anonymous compensation data and get access to detailed benchmarks for your region.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link to="/dsp-analytics?tab=survey">
                Take the Survey <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/plan-of-correction-template">
                POC Generator
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}