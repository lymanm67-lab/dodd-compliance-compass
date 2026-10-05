import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Check,
  X,
  Minus,
  ArrowRight,
  Rocket,
  ShieldCheck,
  Sparkles,
  Users,
  Building2,
  MapPin,
  CreditCard,
  FileCheck2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { CaseStudyProof } from "@/components/marketing/CaseStudyProof";

type Verdict = true | false | "partial";

interface Row {
  capability: string;
  detail: string;
  focusos: Verdict;
  psi: Verdict;
  xoomia: Verdict;
}

const rows: Row[] = [
  {
    capability: "Pre-launch certification & agency setup",
    detail: "Entity formation, DODD certification steps, policy library, First Client Roadmap.",
    focusos: true,
    psi: false,
    xoomia: false,
  },
  {
    capability: "Funding & credit readiness",
    detail: "Business credit building, funding simulator, lender-ready packets.",
    focusos: true,
    psi: false,
    xoomia: false,
  },
  {
    capability: "Mock audits & site-visit prep",
    detail: "Self-service mock reviews across 20+ OAC categories with scored findings.",
    focusos: true,
    psi: false,
    xoomia: false,
  },
  {
    capability: "Plan of Correction (POC) generation",
    detail: "Guided POC builder with citation-matched templates.",
    focusos: true,
    psi: "partial",
    xoomia: false,
  },
  {
    capability: "AI assistance",
    detail: "Compliance coach, receipt OCR, caregiver matching, document drafting.",
    focusos: true,
    psi: false,
    xoomia: "partial",
  },
  {
    capability: "Ohio Medicaid waiver billing",
    detail: "Claim creation, 837P export, remittance and denial tracking.",
    focusos: true,
    psi: true,
    xoomia: true,
  },
  {
    capability: "Full-service billing (done-for-you)",
    detail: "A human team submitting, scrubbing and following up on your claims.",
    focusos: false,
    psi: true,
    xoomia: false,
  },
  {
    capability: "County board system integration",
    detail: "Gatekeeper-ready county board export with a pre-check that catches rejections. Direct handshakes still need a county data agreement.",
    focusos: "partial",
    psi: true,
    xoomia: "partial",
  },
  {
    capability: "eMAR & med pass (DODD OAC 5123-6)",
    detail: "Scheduled and PRN doses, refusal/held notes, certification check, monthly MAR PDF.",
    focusos: true,
    psi: "partial",
    xoomia: true,
  },
  {
    capability: "EVV + scheduling + shift notes",
    detail: "Visit verification, staff scheduling, documentation in one place.",
    focusos: true,
    psi: "partial",
    xoomia: true,
  },
  {
    capability: "HR, payroll & DSP workforce analytics",
    detail: "Credentials, PTO, reviews, wage benchmarking, turnover tracking.",
    focusos: true,
    psi: false,
    xoomia: "partial",
  },
  {
    capability: "Independent provider (solo) pricing",
    detail: "Self-serve plan that a one-person provider can actually afford.",
    focusos: true,
    psi: false,
    xoomia: false,
  },
  {
    capability: "Multi-state coverage",
    detail: "Regulatory configs beyond Ohio.",
    focusos: true,
    psi: "partial",
    xoomia: true,
  },
  {
    capability: "Growth tools (marketing, referrals, consulting)",
    detail: "Lead capture, referral pipeline, consultant hub, affiliate program.",
    focusos: true,
    psi: false,
    xoomia: false,
  },
  {
    capability: "Decades of Ohio incumbency",
    detail: "Long-standing installed base across county boards.",
    focusos: false,
    psi: true,
    xoomia: "partial",
  },
];

const faqs = [
  {
    question: "What is Primary Solutions Advisor Anywhere?",
    answer:
      "Advisor Anywhere is Primary Solutions' web-based documentation and Medicaid billing system for Ohio I/DD provider agencies. Primary Solutions also builds Gatekeeper, the case management system used by many Ohio county boards of developmental disabilities.",
  },
  {
    question: "How is FocusOS different from Primary Solutions?",
    answer:
      "Primary Solutions is built for agencies that already exist and already bill. FocusOS covers the full lifecycle: getting certified, getting funded, becoming audit-ready, then running daily operations with AI assistance. Compliance readiness — mock audits, POC generation, site-visit prep, regulatory monitoring — is the product, not a byproduct.",
  },
  {
    question: "Can FocusOS handle Ohio Medicaid waiver billing?",
    answer:
      "Yes. FocusOS includes waiver billing with HCPCS logic, 837P export, remittance posting and denial prevention alerts. What FocusOS does not offer is a done-for-you billing service with human claim submission staff — that is where Primary Solutions' billing service still leads.",
  },
  {
    question: "Do I have to replace my current billing system to use FocusOS?",
    answer:
      "No. Many providers run FocusOS alongside an existing billing system, using it for compliance, audit readiness, HR, EVV and growth while keeping claims where they are today.",
  },
  {
    question: "Is FocusOS only for Ohio DODD providers?",
    answer:
      "Ohio DODD is the deepest configuration, but FocusOS ships regulatory configs for additional states and supports home health, adult day, vocational habilitation and non-medical transportation provider types.",
  },
];

function Cell({ v }: { v: Verdict }) {
  if (v === true) return <Check className="h-5 w-5 text-emerald-600 mx-auto" aria-label="Yes" />;
  if (v === false) return <X className="h-5 w-5 text-slate-300 mx-auto" aria-label="No" />;
  return <Minus className="h-5 w-5 text-amber-500 mx-auto" aria-label="Partial" />;
}

const highlights = [
  {
    icon: Rocket,
    title: "Built for day zero",
    body: "Certification, entity setup, policies and your first client — before you ever submit a claim.",
    tone: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    icon: ShieldCheck,
    title: "Audit readiness as a product",
    body: "Mock audits, POC generation, site-visit prep and live DODD regulatory monitoring.",
    tone: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    icon: CreditCard,
    title: "Funding and credit built in",
    body: "Business credit tracking, funding simulator and lender-ready documentation.",
    tone: "bg-violet-50 text-violet-700 border-violet-200",
  },
  {
    icon: Sparkles,
    title: "AI across the workflow",
    body: "Compliance coaching, receipt OCR, caregiver matching and document drafting.",
    tone: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    icon: Users,
    title: "Independent providers welcome",
    body: "Self-serve pricing that works for a solo provider, not just a 200-staff agency.",
    tone: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    icon: MapPin,
    title: "Beyond Ohio",
    body: "Multi-state regulatory configs so growth does not mean a system migration.",
    tone: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
];

export default function ComparePrimarySolutionsPage() {
  return (
    <div className="min-h-screen bg-white">
      <SEOHead
        title="FocusOS vs Primary Solutions vs Xoomia"
        description="An honest comparison of FocusOS and Primary Solutions' Advisor Anywhere for Ohio DODD providers: compliance readiness, billing, funding, AI tooling and where each one wins."
        keywords="FocusOS vs Primary Solutions, Advisor Anywhere alternative, Gatekeeper Ohio DODD, Xoomia alternative, DODD eMAR software, Ohio I/DD provider software comparison, DODD compliance software, Ohio waiver billing software"
        url="/compare/primary-solutions"
      />
      <FAQSchema faqs={faqs} />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Compare", url: "/compare/primary-solutions" },
        ]}
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-900 py-20 px-4">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="relative max-w-4xl mx-auto text-center">
          <Badge className="mb-4 bg-emerald-400 text-slate-900 hover:bg-emerald-400">
            Honest comparison
          </Badge>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white leading-tight">
            FocusOS vs Primary Solutions vs Xoomia
          </h1>
          <p className="mt-5 text-lg text-slate-200 max-w-2xl mx-auto">
            Primary Solutions (Advisor Anywhere and Gatekeeper) is the Ohio incumbent for I/DD
            documentation and billing; Xoomia focuses on clinical EHR, eMAR and EVV. FocusOS is the operating system for getting
            certified, funded and audit-ready — then running the agency. Here is where each one
            actually wins.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Button asChild size="lg" className="bg-emerald-400 text-slate-900 hover:bg-emerald-300">
              <Link to="/snapshot">
                Take the free compliance snapshot
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-slate-500 bg-transparent text-white hover:bg-white hover:text-slate-900"
            >
              <Link to="/pricing">See pricing</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-display font-bold text-slate-900 text-center">
            Where FocusOS pulls ahead
          </h2>
          <p className="mt-3 text-slate-600 text-center max-w-2xl mx-auto">
            Legacy I/DD systems start the day you begin billing. FocusOS starts the day you decide
            to become a provider.
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {highlights.map((h, i) => (
              <motion.div
                key={h.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
              >
                <Card className="h-full border-slate-200 hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${h.tone}`}
                    >
                      <h.icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-semibold text-slate-900">{h.title}</h3>
                    <p className="mt-2 text-sm text-slate-600">{h.body}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <CaseStudyProof />

      {/* Comparison table */}
      <section className="py-16 px-4 bg-slate-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-display font-bold text-slate-900 text-center">
            Capability-by-capability
          </h2>
          <p className="mt-3 text-slate-600 text-center">
            Green check = full support. Amber dash = partial. Grey X = not offered.
          </p>

          <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[640px] text-left">
              <thead className="bg-slate-900 text-white">
                <tr>
                  <th className="px-5 py-4 text-sm font-semibold">Capability</th>
                  <th className="px-4 py-4 text-sm font-semibold text-center w-32">FocusOS</th>
                  <th className="px-4 py-4 text-sm font-semibold text-center w-40">
                    Primary Solutions
                  </th>
                  <th className="px-4 py-4 text-sm font-semibold text-center w-32">Xoomia</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr
                    key={r.capability}
                    className={i % 2 === 0 ? "bg-white" : "bg-slate-50/60"}
                  >
                    <td className="px-5 py-4 align-top">
                      <div className="font-medium text-slate-900">{r.capability}</div>
                      <div className="text-sm text-slate-600 mt-1">{r.detail}</div>
                    </td>
                    <td className="px-4 py-4 text-center align-middle">
                      <Cell v={r.focusos} />
                    </td>
                    <td className="px-4 py-4 text-center align-middle">
                      <Cell v={r.psi} />
                    </td>
                    <td className="px-4 py-4 text-center align-middle">
                      <Cell v={r.xoomia} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Replace or add on */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-display font-bold text-slate-900 text-center">
            Replace or add on — your call
          </h2>
          <p className="mt-3 text-slate-600 text-center max-w-2xl mx-auto">
            FocusOS is the strategic layer either way: it keeps you certified, funded and audit-ready.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <Card className="border-emerald-200 bg-emerald-50">
              <CardHeader>
                <CardTitle className="text-slate-900">Switch fully</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-800">
                <p>One system for billing, county board exports, EVV, eMAR, HR and compliance.</p>
                <p>One login, one bill, and no copying data between vendors.</p>
                <p>Solo-friendly pricing that grows with you across states.</p>
              </CardContent>
            </Card>
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader>
                <CardTitle className="text-slate-900">Keep your current vendor, add FocusOS</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-800">
                <p>Keep Primary Solutions' billing service or Xoomia's charting where they are.</p>
                <p>Add mock audits, POC builder, DODD rule monitoring, funding and growth tools neither offers.</p>
                <p>Go into your next DODD review with evidence ready, not scrambling.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Where PSI wins */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto grid gap-6 md:grid-cols-2">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <Building2 className="h-5 w-5 text-slate-500" />
                Choose Primary Solutions if…
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-slate-700 text-sm">
              <p>You want a human team to submit and chase your Medicaid claims for you.</p>
              <p>
                Your workflow depends on tight data exchange with a county board running Gatekeeper.
              </p>
              <p>
                You are an established Ohio agency whose only real need is documentation plus
                billing.
              </p>
            </CardContent>
          </Card>

          <Card className="border-emerald-200 bg-emerald-50/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <FileCheck2 className="h-5 w-5 text-emerald-600" />
                Choose FocusOS if…
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-slate-700 text-sm">
              <p>
                You are starting, restarting, or scaling — and need certification, funding and
                policies handled.
              </p>
              <p>Audits and plans of correction are what keep you up at night.</p>
              <p>
                You are an independent or small provider who cannot justify enterprise pricing and
                onboarding.
              </p>
              <p>You want AI doing the paperwork instead of another form to fill out.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-slate-50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-display font-bold text-slate-900 text-center">
            Frequently asked questions
          </h2>
          <div className="mt-8 space-y-4">
            {faqs.map((f) => (
              <Card key={f.question} className="border-slate-200">
                <CardContent className="p-5">
                  <h3 className="font-semibold text-slate-900">{f.question}</h3>
                  <p className="mt-2 text-sm text-slate-600">{f.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-slate-900 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-display font-bold text-white">
            See where your agency actually stands
          </h2>
          <p className="mt-3 text-slate-300">
            The free FocusOS Snapshot scores your compliance readiness in about five minutes. No
            credit card, no sales call required.
          </p>
          <div className="mt-7 flex flex-wrap gap-3 justify-center">
            <Button asChild size="lg" className="bg-emerald-400 text-slate-900 hover:bg-emerald-300">
              <Link to="/snapshot">
                Start free snapshot
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-slate-500 bg-transparent text-white hover:bg-white hover:text-slate-900"
            >
              <Link to="/how-it-works">How FocusOS works</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
