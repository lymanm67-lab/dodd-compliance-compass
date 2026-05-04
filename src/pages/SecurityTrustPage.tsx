import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Shield,
  Lock,
  Server,
  FileCheck,
  CheckCircle2,
  ExternalLink,
  Building2,
  Globe,
  Eye,
  Database,
  KeyRound,
  Download,
  Layers,
  Map,
  Rocket,
  ChevronUp,
  ChevronDown,
  AlertTriangle,
  Bell,
  Clock,
  LifeBuoy,
  Users,
  Trash2,
  FileDown,
  Mail,
} from "lucide-react";
import { useState } from "react";
import { useAutoSEO } from "@/hooks/useAutoSEO";
import { SEOHead, FAQSchema, BreadcrumbSchema } from "@/components/SEOHead";
import { generateSecuritySummaryPdf } from "@/lib/security/generateSecuritySummaryPdf";
import { toast } from "sonner";

const platformCerts = [
  {
    icon: Shield,
    name: "SOC 2 Type II",
    issuer: "Lovable AB (platform provider)",
    desc: "Independently audited controls for security, availability, and confidentiality — verified over time, not a point-in-time snapshot.",
  },
  {
    icon: FileCheck,
    name: "ISO 27001",
    issuer: "Lovable AB (platform provider)",
    desc: "International standard for information security management systems (ISMS).",
  },
  {
    icon: Globe,
    name: "GDPR Compliant",
    issuer: "Lovable AB (platform provider)",
    desc: "EU data protection compliance with regional data residency (US, EU, Australia).",
  },
];

const appSafeguards = [
  {
    icon: Lock,
    title: "256-bit AES Encryption",
    desc: "All Protected Health Information encrypted in transit (TLS 1.2+) and at rest.",
  },
  {
    icon: FileCheck,
    title: "Mandatory HIPAA Acknowledgment Gate",
    desc: "Every user must review and digitally sign a HIPAA compliance agreement before accessing any client data.",
  },
  {
    icon: Database,
    title: "Row-Level Security (RLS)",
    desc: "Each agency's data is logically siloed at the database layer. Staff can never query another provider's records.",
  },
  {
    icon: Eye,
    title: "Comprehensive Audit Trails",
    desc: "Every read, edit, and deletion of sensitive data is logged with timestamp, user ID, and action type — append-only, tamper-evident.",
  },
  {
    icon: KeyRound,
    title: "Role-Based Access Control",
    desc: "Granular permissions for owner, QA lead, DSP, and admin roles — enforced server-side, not client-side.",
  },
  {
    icon: Server,
    title: "Zero Data Selling",
    desc: "Your PHI and your clients' data are never sold, shared, or used to train AI models.",
  },
];

const incidentSteps = [
  {
    icon: Eye,
    title: "Detect",
    desc: "24/7 platform monitoring, anomaly detection, and tamper-evident audit logs flag suspicious activity in real time.",
  },
  {
    icon: Bell,
    title: "Notify within 72 hours",
    desc: "Confirmed breaches involving your data are reported to your designated security contact within 72 hours — aligned with the HIPAA Breach Notification Rule (45 C.F.R. § 164.410).",
  },
  {
    icon: FileCheck,
    title: "Forensic packet",
    desc: "You receive scope, data categories involved, containment status, root-cause summary, and the audit-log evidence you need to notify clients and HHS OCR.",
  },
  {
    icon: LifeBuoy,
    title: "Remediate & report",
    desc: "Post-incident review, control changes, and a written remediation report — shareable with county boards, MCOs, and surveyors.",
  },
];

const dataControlItems = [
  {
    icon: FileDown,
    title: "Self-serve export, anytime",
    desc: "Export client records, audit logs, billing data, and training history to CSV or PDF on demand. No support ticket required.",
  },
  {
    icon: Trash2,
    title: "30-day deletion SLA",
    desc: "On written request, customer data is purged from production within 30 days. Encrypted backups age out on a rolling 90-day cycle.",
  },
  {
    icon: Users,
    title: "Sub-processor transparency",
    desc: "Lovable Cloud (hosting + database), Resend (email), Stripe (billing), Lovable AI Gateway (AI), and Zoom (coaching) — full list and DPAs available on request.",
  },
  {
    icon: Clock,
    title: "Business continuity",
    desc: "Daily encrypted backups with point-in-time recovery, 99.9% target uptime (platform SLA), and documented disaster-recovery RPO/RTO.",
  },
];


const faqs = [
  {
    q: "Is FocusOS SOC 2 certified?",
    a: "FocusOS runs on the Lovable Cloud platform, which is SOC 2 Type II certified, ISO 27001 certified, and GDPR compliant under Lovable AB. This means the underlying infrastructure — servers, databases, authentication, network, and backups — has passed an independent third-party audit covering security, availability, and confidentiality controls. FocusOS itself is not separately audited as a product (this is standard for early-stage SaaS), but it inherits and operates within the platform's audited controls.",
  },
  {
    q: "How does this protect MY company as a provider?",
    a: "It gives you third-party-verified evidence that the platform storing your client records meets recognized security standards. When a county board, MCO, DODD surveyor, or enterprise client asks how you protect data, you can point to (1) the platform's SOC 2 Type II + ISO 27001 reports, (2) FocusOS's HIPAA acknowledgment gate and audit logs, and (3) your signed BAA. This satisfies most vendor security questionnaires and reduces your liability exposure if a client ever questions your data-handling practices.",
  },
  {
    q: "How can my client get a copy of the SOC 2 report?",
    a: "The full SOC 2 Type II report is available from Lovable's Trust Center at trust.lovable.dev. Your client (or their security team) can request access there — they'll sign a standard NDA and then download the report, ISO 27001 certificate, and Data Processing Agreement directly. The report shows the audited entity name, the CPA firm, the audit period, and the Trust Services Criteria covered.",
  },
  {
    q: "Where is my data stored?",
    a: "Customer data is hosted in the United States by default. The Lovable Cloud platform supports regional data residency in the US, EU, and Australia. Data does not move across regions without explicit configuration.",
  },
  {
    q: "Is my data used to train AI models?",
    a: "No. Customer data, prompts, and workspace content are never used to train Lovable's AI models. Where third-party AI providers are used (e.g., for OCR or document processing), contractual agreements restrict training and retention.",
  },
  {
    q: "What about HIPAA — is FocusOS HIPAA compliant?",
    a: "Yes. FocusOS is built specifically for HCBS providers handling PHI. It enforces HIPAA Technical Safeguards (encryption, access controls, audit logs, automatic logoff), Administrative Safeguards (workforce training reminders, role-based access), and Physical Safeguards (via the underlying SOC 2 / ISO 27001 audited infrastructure). A signed Business Associate Agreement (BAA) is available on request.",
  },
  {
    q: "Are workspaces isolated between agencies?",
    a: "Yes. Each agency's data is logically isolated at both the application layer (Row-Level Security policies enforced by Postgres) and the platform layer (workspace and project boundaries). One agency cannot access another agency's records under any circumstance.",
  },
  {
    q: "Why doesn't FocusOS have its own SOC 2 audit yet?",
    a: "SOC 2 audits primarily evaluate infrastructure controls — data centers, encryption, key management, backups, access management, change management, incident response — and roughly 90% of those controls live at the platform layer, not the application layer. By building on Lovable Cloud (SOC 2 Type II + ISO 27001 audited under Lovable AB), FocusOS inherits and operates within those audited controls. This is the same model SaaS vendors use when they say 'hosted on AWS/GCP' and reference their cloud provider's SOC reports. Pursuing a separate FocusOS-branded SOC 2 audit today would add cost (typically $40K–$80K per audit cycle) without meaningfully improving the security posture clients actually receive — and that cost would be passed through to subscription pricing. Our priority is keeping Agency and Enterprise tier pricing competitive while delivering audited-platform security from day one.",
  },
  {
    q: "When will FocusOS be independently SOC 2 audited?",
    a: "We'll pursue an independent FocusOS-branded SOC 2 audit as enterprise demand warrants — specifically tied to a clear milestone rather than a fixed date. Following the SaaS platform release in February/March 2026, our trigger is reaching 100 paying agencies across the Agency and Enterprise tiers. At that point, the recurring revenue justifies the audit investment without forcing a price increase on existing customers, and we'll begin a formal readiness assessment followed by Type I and then Type II. Until then, customers receive the platform's audited SOC 2 Type II + ISO 27001 controls plus our application-layer HIPAA safeguards.",
  },
  {
    q: "What happens if there's a data breach?",
    a: "FocusOS follows a four-step incident response: (1) Detect — 24/7 platform monitoring, anomaly detection, and tamper-evident audit logs; (2) Notify — your designated security contact is informed within 72 hours of a confirmed breach involving your data, aligned with the HIPAA Breach Notification Rule (45 C.F.R. § 164.410); (3) Forensic packet — you receive scope, data categories involved, containment status, root-cause summary, and audit-log evidence needed to notify clients and HHS OCR; (4) Remediate — post-incident review, control changes, and a written remediation report. As the covered entity, you remain responsible for client and regulator notifications, but we provide everything you need to do that quickly and defensibly.",
  },
  {
    q: "Who else has access to my data? (Sub-processors)",
    a: "FocusOS uses a small, vetted list of sub-processors: Lovable Cloud (hosting and database, operated by Lovable AB), Resend (transactional email), Stripe (subscription billing), Lovable AI Gateway (AI features such as OCR and document assistance), and Zoom (group coaching sessions you opt into). Each sub-processor is bound by a Data Processing Agreement and contractual restrictions on training, retention, and re-disclosure. The current list and DPAs are available on request and are kept up to date in our Security Summary PDF.",
  },
  {
    q: "What happens to my data if I cancel?",
    a: "You own your data at all times. Before or after cancellation, you can self-serve export client records, audit logs, billing data, and training history to CSV or PDF — no support ticket required. On written request, customer data is purged from production systems within 30 days. Encrypted backups age out on a rolling 90-day cycle and are then unrecoverable.",
  },
  {
    q: "How do I report a security issue or vulnerability?",
    a: "Email security reports to info@focuseddriven.com with the subject line 'Security Disclosure'. We acknowledge good-faith reports within 2 business days, will not pursue legal action against researchers acting in good faith, and credit reporters in our remediation notes if requested. For platform-level infrastructure issues, you can also report directly to Lovable's security team via trust.lovable.dev.",
  },
  {
    q: "Is FocusOS HITRUST or FedRAMP certified?",
    a: "No — and we'll always be upfront about that. FocusOS is HIPAA-aligned for HCBS providers and operates on a SOC 2 Type II + ISO 27001 audited platform. We are not pursuing HITRUST or FedRAMP at this stage; if your procurement process requires either, let us know early so we can confirm fit before you invest time in onboarding.",
  },
];

export default function SecurityTrustPage() {
  useAutoSEO();
  const [faqOpen, setFaqOpen] = useState(true);

  const handleExportPdf = () => {
    try {
      generateSecuritySummaryPdf();
      toast.success("Security summary PDF downloaded");
    } catch (e) {
      toast.error("Failed to generate PDF");
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Trust & Security Center — SOC 2, ISO 27001, HIPAA"
        description="FocusOS™ Trust & Security Center: SOC 2 Type II, ISO 27001, GDPR, and HIPAA safeguards protecting Ohio HCBS providers. Download our security summary PDF."
        keywords="FocusOS security, SOC 2 Type II, ISO 27001, HIPAA compliant HCBS, Lovable AB trust center, GDPR, DODD provider data security"
        url="/trust"
        image="/og-image.png"
      />
      <FAQSchema faqs={faqs.map((f) => ({ question: f.q, answer: f.a }))} />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Trust & Security", url: "/trust" },
        ]}
      />

      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/5 to-background">
        <div className="container px-4 py-16 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <Badge variant="outline" className="mb-4 border-traffic-green/50 text-traffic-green">
              <Shield className="w-3 h-3 mr-1" />
              Trust & Security Center
            </Badge>
            <h1 className="text-3xl md:text-5xl font-bold mb-5 leading-tight">
              Audited security your{" "}
              <span className="text-primary">clients can verify</span>.
            </h1>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              FocusOS™ is built on the Lovable Cloud platform — an independently audited
              infrastructure with <strong>SOC 2 Type II</strong>, <strong>ISO 27001</strong>,
              and <strong>GDPR</strong> certifications. Combined with our HIPAA-first
              application controls, you get enterprise-grade security without enterprise
              overhead.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" onClick={handleExportPdf}>
                <Download className="mr-2 h-4 w-4" />
                Download Security Summary PDF
              </Button>
              <Button asChild variant="outline" size="lg">
                <a
                  href="https://trust.lovable.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Trust Center <ExternalLink className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button asChild variant="ghost" size="lg">
                <a href="#faq">Read FAQ</a>
              </Button>
            </div>

          </motion.div>
        </div>
      </section>

      {/* Platform Certifications */}
      <section className="py-12 md:py-16">
        <div className="container px-4 max-w-5xl">
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-3">Platform Layer</Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Independently audited certifications
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-4">
              The infrastructure that powers FocusOS is held to standards your enterprise
              clients already recognize.
            </p>
            <a
              href="#why-soc2"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("why-soc2")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Why does this count if it's not FocusOS-branded? →
            </a>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {platformCerts.map((cert, idx) => (
              <motion.div
                key={cert.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="h-full border-traffic-green/20">
                  <CardHeader>
                    <div className="w-12 h-12 rounded-xl bg-traffic-green/10 flex items-center justify-center mb-3">
                      <cert.icon className="w-6 h-6 text-traffic-green" />
                    </div>
                    <CardTitle className="text-lg">{cert.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">{cert.issuer}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{cert.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why platform SOC 2 + Roadmap */}
      <section id="why-soc2" className="py-12 md:py-16 bg-muted/30 scroll-mt-20">
        <div className="container px-4 max-w-5xl">
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-3">Our Approach</Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Why we rely on platform-level SOC 2 today
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A transparent look at how FocusOS delivers audited security now — and our
              roadmap to a FocusOS-branded SOC 2 audit as enterprise demand warrants.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <Card className="h-full">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                  <Layers className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Shared-responsibility model</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  ~90% of SOC 2 controls (data centers, encryption, key management,
                  backups, change management, incident response) live at the
                  infrastructure layer — audited by Lovable AB. FocusOS owns and
                  enforces the application-layer controls on top.
                </p>
              </CardContent>
            </Card>

            <Card className="h-full">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Inherited + app-layer protections</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Customers get SOC 2 Type II + ISO 27001 audited infrastructure today,
                  combined with FocusOS's HIPAA gate, RLS tenant isolation, audit
                  logging, and RBAC — the same model SaaS vendors use when they
                  point to their cloud provider's SOC reports.
                </p>
              </CardContent>
            </Card>

            <Card className="h-full border-primary/30">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                  <Rocket className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Roadmap to our own audit</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  We'll pursue an independent FocusOS-branded SOC 2 audit as
                  enterprise demand warrants — keeping Agency and Enterprise tier
                  pricing competitive in the meantime.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-background">
            <CardContent className="p-6 md:p-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Map className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg md:text-xl font-bold mb-2">
                    Milestone-based trigger
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Our SOC 2 timeline is tied to traction, not a fixed date — so the
                    audit investment is funded by recurring revenue rather than a
                    price increase to existing customers.
                  </p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-traffic-green shrink-0 mt-0.5" />
                      <span><strong>Today:</strong> Operating under Lovable Cloud's audited SOC 2 Type II + ISO 27001 controls.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-traffic-green shrink-0 mt-0.5" />
                      <span><strong>Feb / Mar 2026:</strong> SaaS platform release across Agency and Enterprise tiers.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-traffic-green shrink-0 mt-0.5" />
                      <span><strong>Trigger milestone:</strong> 100 paying agencies on Agency or Enterprise tier → begin formal readiness assessment, then Type I → Type II.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* App-Layer Safeguards */}
      <section className="py-12 md:py-16">
        <div className="container px-4 max-w-5xl">
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-3">Application Layer</Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              FocusOS HIPAA safeguards
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              On top of the audited platform, FocusOS adds healthcare-specific controls
              required by HIPAA and Ohio DODD.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {appSafeguards.map((s) => (
              <Card key={s.title}>
                <CardContent className="p-5 flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <s.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{s.title}</h3>
                    <p className="text-sm text-muted-foreground">{s.desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Incident Response & Breach Notification */}
      <section className="py-12 md:py-16 bg-muted/30">
        <div className="container px-4 max-w-5xl">
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-3 border-traffic-amber/40 text-traffic-amber">
              <AlertTriangle className="w-3 h-3 mr-1" />
              If something goes wrong
            </Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Incident response & breach notification
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our commitment if a security incident affects your data — clear timelines,
              clear deliverables, no surprises.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            {incidentSteps.map((s) => (
              <Card key={s.title} className="border-traffic-amber/20">
                <CardContent className="p-5 flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-traffic-amber/10 flex items-center justify-center shrink-0">
                    <s.icon className="w-5 h-5 text-traffic-amber" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{s.title}</h3>
                    <p className="text-sm text-muted-foreground">{s.desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="bg-background">
            <CardContent className="p-5 flex items-start gap-3">
              <Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Report a security issue:</strong>{" "}
                <a href="mailto:info@focuseddriven.com?subject=Security%20Disclosure" className="text-primary hover:underline">
                  info@focuseddriven.com
                </a>{" "}
                with subject "Security Disclosure". We acknowledge good-faith reports
                within 2 business days and don't pursue legal action against researchers
                acting in good faith.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Data ownership, export, sub-processors */}
      {/* Infrastructure & code ownership */}
      <section className="py-12 md:py-16">
        <div className="container px-4 max-w-5xl">
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-3">Infrastructure & code ownership</Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Built on AWS. Powered by Supabase. Owned by you.
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              FocusOS runs on enterprise-grade infrastructure you already trust — and the
              source code stays exportable so you're never locked in.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-5 flex gap-4">
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
                  <Server className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">AWS-backed cloud platform</h3>
                  <p className="text-sm text-muted-foreground">
                    The Lovable Cloud platform that hosts FocusOS runs on Amazon Web
                    Services — the same infrastructure trusted by Fortune 500 healthcare
                    and government workloads.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex gap-4">
                <div className="w-10 h-10 rounded-lg bg-sky-500/10 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5 text-sky-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Amazon ECS for backend services</h3>
                  <p className="text-sm text-muted-foreground">
                    Backend services and edge functions are orchestrated by Amazon ECS,
                    giving FocusOS automatic scaling, isolated containers, and
                    self-healing deployments.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex gap-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                  <Database className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Supabase for auth, storage & realtime</h3>
                  <p className="text-sm text-muted-foreground">
                    User authentication, file storage, and real-time data updates are
                    powered by Supabase — open-source Postgres with row-level security
                    on every record.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex gap-4">
                <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0">
                  <FileDown className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">GitHub two-way sync — you own the code</h3>
                  <p className="text-sm text-muted-foreground">
                    FocusOS source code is mirrored to GitHub via two-way synchronization.
                    Enterprise customers can export the full codebase, self-host, or
                    fork — there is no proprietary lock-in.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Platform certifications via Lovable Trust Center */}
          <div className="mt-10">
            <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
              <CardContent className="p-6 md:p-8">
                <div className="flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Shield className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2">
                      Platform certifications — SOC 2 Type II, ISO 27001, GDPR
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      The Lovable Cloud platform that powers FocusOS is independently audited
                      and certified. View the live attestations, security policies, and
                      compliance reports at the Lovable Trust Center.
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge variant="outline" className="border-emerald-500/40 text-emerald-600">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> SOC 2 Type II
                      </Badge>
                      <Badge variant="outline" className="border-emerald-500/40 text-emerald-600">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> ISO 27001
                      </Badge>
                      <Badge variant="outline" className="border-emerald-500/40 text-emerald-600">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> GDPR
                      </Badge>
                    </div>
                    <Button asChild variant="default" size="sm">
                      <a
                        href="https://trust.lovable.dev"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Visit Lovable Trust Center
                        <ExternalLink className="w-4 h-4 ml-2" />
                      </a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-muted/30">
        <div className="container px-4 max-w-5xl">
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-3">Your data, your control</Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Ownership, export & sub-processors
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              You own your data. Here's exactly who touches it, how to get it out, and
              what happens when you leave.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {dataControlItems.map((item) => (
              <Card key={item.title}>
                <CardContent className="p-5 flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="mt-6 bg-muted/30">
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3 text-sm">Current sub-processor list</h3>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs text-muted-foreground">
                <div><strong className="text-foreground">AWS</strong> — Underlying cloud infrastructure</div>
                <div><strong className="text-foreground">Amazon ECS</strong> — Backend service orchestration</div>
                <div><strong className="text-foreground">Supabase</strong> — Authentication, file storage, real-time updates</div>
                <div><strong className="text-foreground">Lovable Cloud</strong> — Application hosting platform (Lovable AB)</div>
                <div><strong className="text-foreground">GitHub</strong> — Source code repository (two-way sync)</div>
                <div><strong className="text-foreground">Resend</strong> — Transactional email</div>
                <div><strong className="text-foreground">Stripe</strong> — Subscription billing</div>
                <div><strong className="text-foreground">Lovable AI Gateway</strong> — AI / OCR features</div>
                <div><strong className="text-foreground">Zoom</strong> — Group coaching (opt-in)</div>
                <div><strong className="text-foreground">Twilio</strong> — SMS notifications (opt-in)</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How it protects YOUR company */}
      <section className="py-12 md:py-16 bg-muted/30">
        <div className="container px-4 max-w-4xl">
          <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-background">
            <CardContent className="p-6 md:p-8">
              <div className="flex items-start gap-4 mb-5">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    How this protects your agency
                  </h2>
                  <p className="text-muted-foreground">
                    When a county board, MCO, DODD surveyor, or enterprise referral source
                    asks how you protect client data, you have third-party-verified answers.
                  </p>
                </div>
              </div>

              <ul className="space-y-3">
                {[
                  "Pass vendor security questionnaires by pointing to SOC 2 Type II + ISO 27001 reports.",
                  "Reduce liability exposure — the audited platform shifts infrastructure risk off your shoulders.",
                  "Demonstrate HIPAA Technical Safeguard compliance with built-in encryption, RLS, and audit logs.",
                  "Provide a signed BAA on request to satisfy covered-entity contracting requirements.",
                  "Show enterprise clients (hospitals, MCOs) that your tech stack meets their procurement bar.",
                  "Keep your data in the US by default — no surprise cross-border transfers.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-traffic-green shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="faq" className="py-12 md:py-16 bg-muted/30">
        <div className="container px-4 max-w-3xl">
          <button
            onClick={() => setFaqOpen(!faqOpen)}
            className="w-full text-center mb-10 group"
            aria-expanded={faqOpen}
            aria-controls="faq-list"
          >
            <Badge variant="outline" className="mb-3">FAQ</Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3 flex items-center justify-center gap-2">
              Security & compliance questions
              {faqOpen ? (
                <ChevronUp className="h-6 w-6 text-muted-foreground transition-transform group-hover:text-foreground" />
              ) : (
                <ChevronDown className="h-6 w-6 text-muted-foreground transition-transform group-hover:text-foreground" />
              )}
            </h2>
            <p className="text-muted-foreground">
              {faqOpen
                ? "Share these answers with clients, surveyors, or your own legal team."
                : "Click to expand answers for clients, surveyors, and legal teams."}
            </p>
          </button>

          {faqOpen && (
            <Accordion id="faq-list" type="single" collapsible className="w-full">
              {faqs.map((f, idx) => (
                <AccordionItem key={idx} value={`item-${idx}`}>
                  <AccordionTrigger className="text-left text-foreground">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 border-t border-border">
        <div className="container px-4 max-w-2xl text-center">
          <h2 className="text-xl md:text-2xl font-bold mb-3">
            Need a BAA, DPA, or the full SOC 2 report?
          </h2>
          <p className="text-muted-foreground mb-6">
            Enterprise clients and county boards can request signed agreements and audit
            documentation directly.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center flex-wrap">
            <Button size="lg" onClick={handleExportPdf}>
              <Download className="mr-2 h-4 w-4" />
              Download Security Summary PDF
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href="mailto:info@focuseddriven.com?subject=Security%20Documentation%20Request">
                Request BAA / DPA
              </a>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link to="/security-compliance">
                Internal Compliance Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
