import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEOHead } from "@/components/seo/PageSEO";
import {
  ShieldCheck,
  ClipboardList,
  GraduationCap,
  Users,
  AlertTriangle,
  TrendingDown,
  UserX,
  ArrowRight,
  CheckCircle2,
  Star,
  Briefcase,
  FileSearch,
  RotateCcw,
  Compass,
  CalendarCheck,
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const CONSULTATION_URL = "#book"; // Placeholder — swap for Calendly or contact form

const painPoints = [
  {
    icon: AlertTriangle,
    title: "Citation Risk",
    description:
      "Agencies struggle to stay ahead of evolving HCBS regulations. One missed update can result in citations, corrective action plans, or loss of certification.",
  },
  {
    icon: TrendingDown,
    title: "Audit Anxiety",
    description:
      "Without a structured compliance program, providers live in constant fear of unannounced surveys and reviews — reacting instead of preparing.",
  },
  {
    icon: UserX,
    title: "Staff Turnover",
    description:
      "High DSP turnover creates compliance gaps in training, documentation, and service delivery. Agencies need systems that survive staff changes.",
  },
];

const services = [
  {
    icon: ShieldCheck,
    title: "Mock Surveys",
    description:
      "Simulated state reviews that identify gaps before regulators do. Walk away with a prioritized action plan.",
  },
  {
    icon: FileSearch,
    title: "Policy & Procedure Audits",
    description:
      "Comprehensive review of your documentation against current federal and state HCBS requirements.",
  },
  {
    icon: GraduationCap,
    title: "Staff Training Programs",
    description:
      "Customized compliance training for DSPs, supervisors, and administrators — delivered on-site or virtually.",
  },
  {
    icon: RotateCcw,
    title: "Corrective Action Plans",
    description:
      "Expert-drafted POCs with realistic timelines, measurable outcomes, and implementation support.",
  },
  {
    icon: Briefcase,
    title: "Startup Consulting",
    description:
      "End-to-end guidance for new agencies — from certification applications to operational readiness.",
  },
  {
    icon: CalendarCheck,
    title: "Ongoing Compliance Coaching",
    description:
      "Monthly or quarterly engagements to maintain readiness, monitor regulatory changes, and prevent drift.",
  },
];

const differentiators = [
  "Built by a former HCBS provider who lived the compliance reality",
  "Proprietary FocusOS™ toolkit for real-time compliance monitoring",
  "Mock audit methodology refined across hundreds of agency reviews",
  "Actionable deliverables — not just reports, but implementation plans",
  "National reach with deep expertise in state-specific regulations",
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

export default function ConsultingLandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="HCBS Compliance Consulting | FocusOS™ — Protect Your Agency"
        description="National HCBS compliance consulting: mock surveys, policy audits, staff training, and corrective action plans. Built by a former provider who understands your challenges."
        keywords="HCBS compliance consulting, DD provider consultant, mock survey, compliance audit, corrective action plan, DSP training, waiver compliance"
        url="/consulting"
      />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 z-0"
          style={{
            background:
              "linear-gradient(135deg, hsl(218 56% 6%) 0%, hsl(218 56% 12%) 40%, hsl(225 60% 18%) 100%)",
          }}
        />
        {/* Subtle grid overlay */}
        <div
          className="absolute inset-0 z-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(210 40% 96% / .15) 1px, transparent 1px), linear-gradient(90deg, hsl(210 40% 96% / .15) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-32 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge
              variant="outline"
              className="mb-6 border-primary/40 text-primary bg-primary/10 text-sm px-4 py-1"
            >
              National HCBS Consulting
            </Badge>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight">
              Compliance Consulting That{" "}
              <span className="text-primary">Protects Your Agency</span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Stop reacting to citations. Start building a compliance culture
              that survives staff turnover, regulatory changes, and unannounced
              reviews.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 py-6 rounded-xl shadow-lg"
                asChild
              >
                <a href={CONSULTATION_URL}>
                  Book a Consultation
                  <ArrowRight className="ml-2 h-5 w-5" />
                </a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-border text-foreground hover:bg-muted text-base px-8 py-6 rounded-xl"
                asChild
              >
                <Link to="/pricing">View Platform Plans</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Pain Points ── */}
      <section className="py-16 sm:py-24 bg-card/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold">
              The Challenges You're Facing
            </h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              Every HCBS agency faces these risks. The question is whether you
              address them proactively — or after a citation.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {painPoints.map((item, i) => (
              <motion.div
                key={item.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
              >
                <Card className="h-full border-destructive/20 bg-destructive/5">
                  <CardContent className="pt-6 space-y-4">
                    <div className="p-3 bg-destructive/10 rounded-lg w-fit">
                      <item.icon className="h-6 w-6 text-destructive" />
                    </div>
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Services ── */}
      <section className="py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Consulting Services
            </h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              Comprehensive compliance support tailored to your agency's size,
              stage, and service model.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((svc, i) => (
              <motion.div
                key={svc.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
              >
                <Card className="h-full hover:border-primary/30 transition-colors">
                  <CardContent className="pt-6 space-y-4">
                    <div className="p-3 bg-primary/10 rounded-lg w-fit">
                      <svc.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold">{svc.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {svc.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Methodology / Differentiator ── */}
      <section className="py-16 sm:py-24 bg-card/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge
                variant="outline"
                className="mb-4 border-primary/40 text-primary bg-primary/10"
              >
                <Compass className="h-3 w-3 mr-1" />
                The FocusOS™ Advantage
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-bold">
                Not Just Advice —{" "}
                <span className="text-primary">A System</span>
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Most consultants hand you a report and walk away. We equip you
                with the same proprietary compliance operating system we built
                from years of hands-on provider experience — so your team can
                sustain compliance long after the engagement ends.
              </p>
            </div>

            <div className="space-y-4">
              {differentiators.map((item, i) => (
                <motion.div
                  key={i}
                  custom={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  className="flex items-start gap-3"
                >
                  <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <p className="text-sm leading-relaxed">{item}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Credibility ── */}
      <section className="py-16 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="p-3 bg-primary/10 rounded-full w-fit mx-auto mb-6">
            <Star className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold">
            Built by a Former HCBS Provider
          </h2>
          <p className="mt-6 text-muted-foreground max-w-2xl mx-auto leading-relaxed text-base">
            We didn't learn compliance from textbooks. We built it from the
            trenches — managing agencies, surviving surveys, and turning
            citations into systems. Every tool, template, and training we offer
            comes from real operational experience, not theory.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {[
              "Waiver Services",
              "ICF/IDD",
              "Group Homes",
              "Home Health",
              "Adult Day",
              "Transportation",
            ].map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-sm px-3 py-1"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-16 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <Card className="border-primary/20 overflow-hidden">
            <div
              className="p-8 sm:p-12 text-center"
              style={{
                background:
                  "linear-gradient(135deg, hsl(218 56% 8%) 0%, hsl(225 60% 15%) 100%)",
              }}
            >
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Ready to Protect Your Agency?
              </h2>
              <p className="mt-4 text-muted-foreground max-w-lg mx-auto">
                Schedule a free 30-minute consultation to discuss your
                compliance challenges and explore how we can help.
              </p>
              <Button
                size="lg"
                className="mt-8 bg-primary text-primary-foreground hover:bg-primary/90 text-base px-10 py-6 rounded-xl shadow-lg"
                asChild
              >
                <a href={CONSULTATION_URL}>
                  <Users className="mr-2 h-5 w-5" />
                  Book a Consultation
                </a>
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} FocusOS™ — Focused Driven Compliance Operating System</p>
          <div className="flex gap-6">
            <Link to="/pricing" className="hover:text-foreground transition-colors">
              Platform Plans
            </Link>
            <Link to="/auth" className="hover:text-foreground transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
