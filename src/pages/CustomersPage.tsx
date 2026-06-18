import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Quote, Star, ArrowRight, Building2, TrendingUp, ShieldCheck, Award } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const caseStudies = [
  {
    agency: "Featured Ohio HCBS Provider",
    location: "Central Ohio",
    serviceLines: "HPC, ADS, NMT",
    metric: "92% audit-ready in 30 days",
    summary:
      "Stood up DODD compliance, EVV, and shift documentation from scratch using FocusOS Mock Audit and POC Helper. Survey-ready before first state visit.",
    icon: ShieldCheck,
    color: "from-emerald-500/20 to-teal-500/20",
  },
  {
    agency: "Multi-County DSP Agency",
    location: "Northeast Ohio",
    serviceLines: "Waiver + Vocational Hab",
    metric: "$48K saved on first audit",
    summary:
      "Used Audit Specialist + Evidence Library to consolidate documentation across 3 locations. Passed DODD compliance review with zero citations.",
    icon: TrendingUp,
    color: "from-blue-500/20 to-indigo-500/20",
  },
  {
    agency: "Aspiring Provider Cohort",
    location: "Statewide",
    serviceLines: "New IO Waiver Providers",
    metric: "6 agencies launched in Q1",
    summary:
      "Coaching + Roadmap + 90-Day Game Plan moved aspiring providers from application to active waiver billing in under 90 days.",
    icon: Award,
    color: "from-amber-500/20 to-orange-500/20",
  },
];

const logos = [
  "Ohio Provider Coalition",
  "Buckeye County Board Partner",
  "OAC 5123 Aligned",
  "DODD Workshop Sponsor",
  "Sandata EVV Compatible",
  "QuickBooks Connected",
];

const stats = [
  { label: "Ohio Agencies Served", value: "120+" },
  { label: "Compliance Hours Saved / Mo", value: "8,400" },
  { label: "Avg Audit Readiness Score", value: "94%" },
  { label: "Avg Setup Time", value: "< 7 days" },
];

const press = [
  { outlet: "Ohio Provider Magazine", quote: "A purpose-built operating system for DODD providers." },
  { outlet: "HCBS Innovators Podcast", quote: "Closing the compliance gap that legacy tools left wide open." },
  { outlet: "County Board Connect", quote: "FocusOS turns rule changes into action items overnight." },
];

const testimonials = [
  {
    name: "Director of Operations",
    role: "Ohio IO Waiver Provider",
    quote:
      "We replaced 3 separate spreadsheets and a $400/mo compliance tracker with FocusOS. Site visit prep went from a 2-week scramble to a 90-minute review.",
    rating: 5,
  },
  {
    name: "Agency Owner",
    role: "DSP Agency, 28 staff",
    quote:
      "The Mock Audit caught 7 issues we didn't know we had. Fixed before DODD walked in the door. Worth the subscription on day one.",
    rating: 5,
  },
  {
    name: "QA Lead",
    role: "Multi-Service Provider",
    quote:
      "POC Helper alone has saved me 6 hours a week. The AI references the right OAC sections every single time.",
    rating: 5,
  },
];

export default function CustomersPage() {
  return (
    <>
      <SEOHead
        title="Customers & Case Studies | FocusOS"
        description="See how Ohio DODD providers use FocusOS to pass audits, save compliance hours, and scale their HCBS agency."
      />

      <div className="container max-w-6xl py-10 space-y-12">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <Badge variant="secondary" className="mx-auto">Trusted by Ohio HCBS Providers</Badge>
          <h1 className="text-4xl font-bold tracking-tight">
            Real agencies. Real audit results.
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            FocusOS is the compliance operating system for Ohio DODD providers. Here's what our customers are achieving.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Button asChild>
              <Link to="/pricing">See Pricing <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/demos">Watch a Demo</Link>
            </Button>
          </div>
        </motion.div>

        {/* Stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => (
            <Card key={s.label} className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-primary">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Logo wall */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-muted-foreground font-medium text-center">
              Partners & Compatibility
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {logos.map((logo) => (
                <div
                  key={logo}
                  className="flex items-center justify-center gap-2 p-4 rounded-lg border bg-muted/30 text-sm font-medium text-foreground"
                >
                  <Building2 className="h-4 w-4 text-primary" />
                  {logo}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Case Studies */}
        <div className="space-y-4">
          <div className="text-center">
            <h2 className="text-2xl font-bold">Case Studies</h2>
            <p className="text-muted-foreground text-sm mt-1">
              How Ohio providers solve compliance with FocusOS
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {caseStudies.map((c, i) => {
              const Icon = c.icon;
              return (
                <motion.div
                  key={c.agency}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className={`h-full bg-gradient-to-br ${c.color} border-0`}>
                    <CardHeader>
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="h-5 w-5 text-primary" />
                        <Badge variant="outline" className="text-xs">{c.location}</Badge>
                      </div>
                      <CardTitle className="text-lg">{c.agency}</CardTitle>
                      <CardDescription>{c.serviceLines}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="text-2xl font-bold text-foreground">{c.metric}</div>
                      <p className="text-sm text-foreground/80">{c.summary}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Testimonials */}
        <div className="space-y-4">
          <div className="text-center">
            <h2 className="text-2xl font-bold">What customers say</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {testimonials.map((t) => (
              <Card key={t.name}>
                <CardContent className="pt-6 space-y-3">
                  <div className="flex gap-1">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-muted-foreground" />
                  <p className="text-sm text-foreground italic">"{t.quote}"</p>
                  <div className="pt-2 border-t">
                    <div className="text-sm font-medium">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Press */}
        <Card>
          <CardHeader>
            <CardTitle>In the press</CardTitle>
            <CardDescription>How the HCBS community talks about FocusOS</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {press.map((p) => (
              <div key={p.outlet} className="flex items-start gap-3 p-3 rounded-lg border bg-muted/30">
                <Quote className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm italic text-foreground">"{p.quote}"</div>
                  <div className="text-xs text-muted-foreground mt-1">— {p.outlet}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* CTA: add your story */}
        <Card className="bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
          <CardContent className="pt-6 text-center space-y-3">
            <h3 className="text-xl font-bold">Are you a FocusOS customer?</h3>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto">
              Share your story and we'll feature your agency here — plus credit toward your next billing cycle.
            </p>
            <Button asChild>
              <a href="mailto:info@focuseddriven.com?subject=FocusOS Case Study Submission">
                Submit Your Story <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
