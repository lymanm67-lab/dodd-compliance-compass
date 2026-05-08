import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  ClipboardCheck,
  FileText,
  Users,
  AlertTriangle,
  LayoutDashboard,
  CheckCircle2,
  XCircle,
  Calendar,
  Award,
  ArrowRight,
  Loader2,
  Sparkles,
  Search,
  GraduationCap,
  Wrench,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// ────────────────────────────────────────────────────────────────────────────
// Static content
// ────────────────────────────────────────────────────────────────────────────

const DISCLAIMER_TEXT =
  "Focused Driven Compliance, LLC provides agency-paid training, consulting, and compliance readiness support. We do not represent ourselves as DODD, a county board, legal counsel, or a Medicaid billing authority. Provider agencies remain responsible for confirming whether any training meets applicable Ohio DODD, county board, Medicaid, payer, and internal policy requirements.";

const SERVICES = [
  {
    icon: ShieldCheck,
    title: "DODD Review Readiness Bootcamp",
    description:
      "A practical training experience for agency owners, Directors of Operations, and leadership teams preparing for certification reviews, compliance reviews, or internal readiness checks.",
    topics: [
      "What reviewers look for",
      "How to organize files and evidence",
      "Common documentation gaps",
      "Staff training record readiness",
      "Leadership review preparation",
      "Corrective action planning",
    ],
    cta: "Request Bootcamp Details",
    accent: "text-emerald-600",
    bg: "bg-emerald-500/10",
  },
  {
    icon: FileText,
    title: "Documentation That Defends Your Agency",
    description:
      "Training focused on helping staff and supervisors understand how daily documentation supports service delivery, billing, compliance, and quality care.",
    topics: [
      "Daily documentation habits",
      "Service delivery proof",
      "Progress notes and outcomes",
      "Billing support documentation",
      "Supervisor review process",
      "Avoiding vague or copy-paste notes",
    ],
    cta: "Schedule Documentation Training",
    accent: "text-amber-600",
    bg: "bg-amber-500/10",
  },
  {
    icon: ClipboardCheck,
    title: "Internal Compliance Program Builder",
    description:
      "A leadership training and consulting service that helps agencies build an internal compliance monitoring system aligned with provider expectations.",
    topics: [
      "Monthly compliance checks",
      "Training file audits",
      "Background check monitoring",
      "Billing and documentation review",
      "Incident follow-up tracking",
      "Corrective action logs",
      "Leadership accountability meetings",
    ],
    cta: "Build My Compliance System",
    accent: "text-sky-600",
    bg: "bg-sky-500/10",
  },
  {
    icon: Users,
    title: "Staff Training File Readiness",
    description:
      "Training and support to help agencies organize, track, and verify employee training records before review season.",
    topics: [
      "Required training documentation",
      "Certificate organization",
      "Training logs",
      "Competency verification",
      "Missing training alerts",
      "Supervisor follow-up",
    ],
    cta: "Clean Up My Training Files",
    accent: "text-violet-600",
    bg: "bg-violet-500/10",
  },
  {
    icon: AlertTriangle,
    title: "MUI/UI Awareness and Reporting Readiness",
    description:
      "A practical awareness training that helps teams recognize incidents, understand escalation expectations, and improve internal documentation habits.",
    topics: [
      "Recognizing incidents",
      "Internal reporting expectations",
      "Documentation timelines",
      "Supervisor notification",
      "Follow-up responsibilities",
      "Staff accountability",
    ],
    cta: "Request Incident Awareness Training",
    accent: "text-rose-600",
    bg: "bg-rose-500/10",
  },
  {
    icon: LayoutDashboard,
    title: "FocusOS Compliance System Onboarding",
    description:
      "Hands-on onboarding and training that helps agencies use FocusOS to track compliance tasks, documents, training records, deadlines, corrective actions, and leadership responsibilities.",
    topics: [
      "Dashboard setup",
      "Agency profile setup",
      "Staff training tracking",
      "Document vault organization",
      "Compliance task assignment",
      "Review readiness tracking",
      "Leadership reporting",
    ],
    cta: "Start FocusOS Onboarding",
    accent: "text-indigo-600",
    bg: "bg-indigo-500/10",
  },
] as const;

const PAINS = [
  "Staff documentation is incomplete, inconsistent, or hard to verify.",
  "Training records are scattered across folders, binders, emails, and spreadsheets.",
  "Supervisors are unsure what to monitor weekly or monthly.",
  "Owners do not know if billing is properly supported by service documentation.",
  "Policies exist, but staff are not consistently trained on how to follow them.",
  "Review preparation starts too late.",
  "Leadership feels overwhelmed trying to manage compliance, staffing, and service quality at the same time.",
];

const PROCESS = [
  {
    icon: Search,
    step: "Step 1",
    title: "Assess",
    description:
      "We identify where your agency is exposed by reviewing your documentation habits, training records, internal monitoring process, and review readiness needs.",
  },
  {
    icon: GraduationCap,
    step: "Step 2",
    title: "Train",
    description:
      "We train your leadership team and staff using plain-language, practical compliance education that connects the rule to daily agency behavior.",
  },
  {
    icon: Wrench,
    step: "Step 3",
    title: "Implement",
    description:
      "We help you put the training into action through checklists, workflows, FocusOS tools, accountability meetings, and follow-up support.",
  },
];

const FOR_LIST = [
  "New DODD provider agencies",
  "Growing agencies with scattered systems",
  "Agencies preparing for certification or compliance reviews",
  "Agencies with documentation concerns",
  "Agencies with staff training gaps",
  "Agencies that need stronger internal monitoring",
  "Agencies that want FocusOS onboarding",
  "Agencies that want leadership and compliance support without hiring a full-time compliance officer",
];

const NOT_FOR_LIST = [
  "You are looking for someone to guarantee a DODD review outcome.",
  "You want to bill Medicaid for general coaching.",
  "You are looking for legal advice instead of compliance training support.",
  "You do not want to document, monitor, or hold staff accountable.",
  "You want a quick fix without building internal systems.",
];

const DELIVERABLES = [
  "Live or virtual training sessions",
  "Training attendance records",
  "Certificate of completion template",
  "Learning objectives",
  "Compliance checklists",
  "Internal monitoring templates",
  "Training file review checklist",
  "Documentation quality checklist",
  "Corrective action tracker",
  "FocusOS setup support when included",
  "Leadership follow-up recommendations",
  "Optional monthly support package",
];

const PRICING = [
  {
    name: "Single Training Session",
    bestFor: "Agencies that need one focused staff or leadership training.",
    includes: [
      "One 60 to 90 minute training",
      "Attendance record",
      "Certificate template",
      "Topic handout",
      "Basic follow-up recommendations",
    ],
    cta: "Request Single Training",
  },
  {
    name: "Compliance Readiness Intensive",
    bestFor: "Agencies preparing for review or cleaning up internal systems.",
    includes: [
      "Readiness assessment",
      "Leadership training",
      "Staff training",
      "Documentation checklist",
      "Training file checklist",
      "Corrective action tracker",
      "FocusOS recommendation plan",
    ],
    cta: "Request Intensive",
    featured: true,
  },
  {
    name: "Monthly Compliance Support",
    bestFor: "Agencies that want ongoing accountability.",
    includes: [
      "Monthly leadership call",
      "Internal monitoring review",
      "Staff training topic of the month",
      "Documentation review support",
      "FocusOS tracking support",
      "Compliance action plan",
    ],
    cta: "Apply for Monthly Support",
  },
];

const SERVICE_OPTIONS = SERVICES.map((s) => s.title);

// ────────────────────────────────────────────────────────────────────────────
// Disclaimer banner
// ────────────────────────────────────────────────────────────────────────────

function DisclaimerBanner({ tone = "muted" }: { tone?: "muted" | "warning" }) {
  return (
    <div
      className={
        tone === "warning"
          ? "rounded-lg border-2 border-amber-500/40 bg-amber-50 p-4 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100"
          : "rounded-lg border border-border bg-muted/40 p-4 text-xs text-muted-foreground"
      }
    >
      <p className="font-medium mb-1 text-foreground">Compliance disclaimer</p>
      <p>{DISCLAIMER_TEXT}</p>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// Lead capture form
// ────────────────────────────────────────────────────────────────────────────

function LeadCaptureForm({ initialService }: { initialService?: string }) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    agencyName: "",
    email: "",
    phone: "",
    county: "",
    staffCount: "",
    individualsCount: "",
    preparingForReview: "",
    biggestConcern: "",
    serviceInterest: initialService ?? "",
    usesFocusOS: "",
    preferredDate: "",
    message: "",
    honeypot: "",
  });

  useEffect(() => {
    if (initialService) {
      setForm((f) => ({ ...f, serviceInterest: initialService }));
    }
  }, [initialService]);

  const update = (k: keyof typeof form) => (v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.email) {
      toast.error("Please provide your name and email.");
      return;
    }
    setSubmitting(true);
    try {
      // Build a structured description so the admin email captures every field
      const description = [
        form.agencyName && `Agency: ${form.agencyName}`,
        form.county && `County served: ${form.county}`,
        form.staffCount && `Staff count: ${form.staffCount}`,
        form.individualsCount && `Individuals served: ${form.individualsCount}`,
        form.preparingForReview &&
          `Preparing for DODD review: ${form.preparingForReview}`,
        form.biggestConcern && `Biggest concern: ${form.biggestConcern}`,
        form.serviceInterest && `Service interest: ${form.serviceInterest}`,
        form.usesFocusOS && `Uses FocusOS: ${form.usesFocusOS}`,
        form.preferredDate && `Preferred consultation date: ${form.preferredDate}`,
        form.message && `Message: ${form.message}`,
      ]
        .filter(Boolean)
        .join("\n");

      const { error } = await supabase.functions.invoke("consultation-request", {
        body: {
          name: form.name,
          email: form.email,
          phone: form.phone || undefined,
          agencyName: form.agencyName || undefined,
          primaryNeed: `DODD Compliance Training — ${form.serviceInterest || "General"}`,
          message: form.message || undefined,
          description,
          honeypot: form.honeypot,
        },
      });
      if (error) throw error;
      setSubmitted(true);
      toast.success("Request received. We'll be in touch shortly.");
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again or email info@focuseddriven.com.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <Card className="border-emerald-500/40 bg-emerald-500/5">
        <CardContent className="p-8 text-center space-y-3">
          <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
          <h3 className="text-2xl font-bold text-foreground">Thank you</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Your request has been received. Focused Driven Compliance will review your agency
            needs and follow up with next steps.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="text-2xl">Schedule a Compliance Training Consultation</CardTitle>
        <p className="text-sm text-muted-foreground">
          Tell us about your agency. We'll follow up within 1–2 business days.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* honeypot */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={form.honeypot}
            onChange={(e) => update("honeypot")(e.target.value)}
            className="hidden"
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="lc-name">Name *</Label>
              <Input
                id="lc-name"
                required
                value={form.name}
                onChange={(e) => update("name")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lc-agency">Agency name</Label>
              <Input
                id="lc-agency"
                value={form.agencyName}
                onChange={(e) => update("agencyName")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lc-email">Email *</Label>
              <Input
                id="lc-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => update("email")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lc-phone">Phone</Label>
              <Input
                id="lc-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => update("phone")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lc-county">County served</Label>
              <Input
                id="lc-county"
                value={form.county}
                onChange={(e) => update("county")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lc-staff">Number of staff</Label>
              <Input
                id="lc-staff"
                type="number"
                min={0}
                value={form.staffCount}
                onChange={(e) => update("staffCount")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lc-individuals">Number of individuals served</Label>
              <Input
                id="lc-individuals"
                type="number"
                min={0}
                value={form.individualsCount}
                onChange={(e) => update("individualsCount")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lc-date">Preferred consultation date</Label>
              <Input
                id="lc-date"
                type="date"
                value={form.preferredDate}
                onChange={(e) => update("preferredDate")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Are you currently preparing for a DODD review?</Label>
              <Select
                value={form.preparingForReview}
                onValueChange={update("preparingForReview")}
              >
                <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Yes — review scheduled">Yes — review scheduled</SelectItem>
                  <SelectItem value="Yes — anticipated soon">Yes — anticipated soon</SelectItem>
                  <SelectItem value="No — proactive readiness">No — proactive readiness</SelectItem>
                  <SelectItem value="Not sure">Not sure</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Do you currently use FocusOS?</Label>
              <Select value={form.usesFocusOS} onValueChange={update("usesFocusOS")}>
                <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Yes">Yes</SelectItem>
                  <SelectItem value="No">No</SelectItem>
                  <SelectItem value="Interested in onboarding">Interested in onboarding</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Which service are you interested in?</Label>
              <Select value={form.serviceInterest} onValueChange={update("serviceInterest")}>
                <SelectTrigger><SelectValue placeholder="Select a service…" /></SelectTrigger>
                <SelectContent>
                  {SERVICE_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                  <SelectItem value="Not sure yet">Not sure yet</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="lc-concern">What is your biggest compliance concern?</Label>
            <Textarea
              id="lc-concern"
              rows={2}
              maxLength={1000}
              value={form.biggestConcern}
              onChange={(e) => update("biggestConcern")(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lc-message">Anything else we should know?</Label>
            <Textarea
              id="lc-message"
              rows={3}
              maxLength={2000}
              value={form.message}
              onChange={(e) => update("message")(e.target.value)}
            />
          </div>

          <Button type="submit" size="lg" disabled={submitting} className="w-full gap-2">
            {submitting ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</>
            ) : (
              <>Submit Request <ArrowRight className="h-4 w-4" /></>
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            By submitting, you agree to be contacted about your inquiry. We respect your privacy.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// Page
// ────────────────────────────────────────────────────────────────────────────

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-50px" },
  transition: { duration: 0.4 },
};

export default function DODDComplianceTrainingPage() {
  const formRef = useRef<HTMLDivElement>(null);
  const [selectedService, setSelectedService] = useState<string | undefined>();

  useEffect(() => {
    const title =
      "Agency-Paid DODD Compliance Training for Ohio Provider Agencies | FocusOS™";
    const desc =
      "Focused Driven Compliance helps Ohio DODD provider agencies build review-ready documentation, staff training, internal monitoring, and leadership accountability systems.";
    document.title = title;
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", desc);

    let metaKeys = document.querySelector('meta[name="keywords"]');
    if (!metaKeys) {
      metaKeys = document.createElement("meta");
      metaKeys.setAttribute("name", "keywords");
      document.head.appendChild(metaKeys);
    }
    metaKeys.setAttribute(
      "content",
      "Ohio DODD compliance training, DODD provider training, DODD review readiness, Ohio provider agency compliance, DODD documentation training, DODD staff training records, DODD internal compliance program, DODD agency consulting, Ohio developmental disabilities provider training, FocusOS compliance system",
    );

    // JSON-LD Service schema
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Agency-Paid DODD Compliance Training and Provider Readiness Services",
      provider: {
        "@type": "Organization",
        name: "Focused Driven Compliance, LLC",
        url: "https://focusosapp.com",
      },
      areaServed: { "@type": "State", name: "Ohio" },
      serviceType: "DODD Compliance Training and Consulting",
      description: desc,
    });
    document.head.appendChild(ld);
    return () => {
      document.head.removeChild(ld);
    };
  }, []);

  const scrollToForm = (service?: string) => {
    if (service) setSelectedService(service);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent" />
        <div className="container mx-auto px-4 py-16 md:py-24 relative">
          <div className="max-w-4xl">
            <Badge className="mb-4 bg-amber-500/20 text-amber-200 border-amber-400/30 hover:bg-amber-500/20">
              <Sparkles className="h-3 w-3 mr-1" /> Focused Driven Compliance, LLC
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-5">
              Agency-Paid DODD Compliance Training for{" "}
              <span className="text-amber-400">Ohio Provider Agencies</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-200 mb-4 font-medium">
              Stop waiting until review season to discover your documentation, staff training,
              and internal monitoring systems are not ready.
            </p>
            <p className="text-base md:text-lg text-slate-300 mb-8 max-w-3xl">
              Focused Driven Compliance helps Ohio DODD provider agencies build practical,
              review-ready systems for documentation, staff training, compliance monitoring,
              billing support, and leadership accountability.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                onClick={() => scrollToForm()}
                className="bg-amber-500 text-slate-900 hover:bg-amber-400 font-semibold"
              >
                Schedule a Compliance Training Consultation
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" })}
                className="border-white/40 text-white hover:bg-white/10 hover:text-white"
              >
                View Training Services
              </Button>
            </div>
            <p className="mt-6 text-sm text-slate-300">
              Led by <strong className="text-white">Dr. Lyman Montgomery</strong>, DODD Compliance
              Advisor, Executive Coach, and Six Sigma Black Belt.
            </p>
          </div>
        </div>
      </section>

      {/* Disclaimer strip directly under hero */}
      <section className="container mx-auto px-4 -mt-2 pt-6">
        <DisclaimerBanner tone="warning" />
      </section>

      {/* Problem */}
      <motion.section {...fadeUp} className="container mx-auto px-4 py-16 md:py-20">
        <div className="max-w-3xl mx-auto text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Most agencies do not fail because they do not care.
          </h2>
          <p className="text-2xl md:text-3xl font-semibold text-amber-600 mt-2">
            They struggle because their systems are not clear.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-4 max-w-4xl mx-auto">
          {PAINS.map((p) => (
            <div key={p} className="flex items-start gap-3 p-4 rounded-lg border bg-card">
              <XCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
              <p className="text-foreground">{p}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Solution */}
      <motion.section {...fadeUp} className="bg-slate-50 dark:bg-slate-900/40 py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">
            Compliance training that helps your agency move from{" "}
            <span className="text-rose-600">panic</span> to{" "}
            <span className="text-emerald-600">preparation</span>.
          </h2>
          <p className="text-lg text-muted-foreground mb-4">
            Our training is built for agency owners and leadership teams who want practical
            support, plain-language guidance, and systems that help staff understand what to do
            before a reviewer asks for proof.
          </p>
          <p className="text-lg text-muted-foreground">
            We do not just teach rules. We help agencies build habits, checklists, workflows, and
            internal accountability systems that support long-term readiness.
          </p>
        </div>
      </motion.section>

      {/* Services */}
      <motion.section {...fadeUp} id="services" className="container mx-auto px-4 py-16 md:py-20">
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-3">Our Services</Badge>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Six training tracks built for Ohio DODD providers
          </h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.title} className="flex flex-col hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${s.bg} mb-3`}>
                    <Icon className={`h-6 w-6 ${s.accent}`} />
                  </div>
                  <CardTitle className="text-xl leading-snug">{s.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <p className="text-sm text-muted-foreground mb-4">{s.description}</p>
                  <ul className="space-y-1.5 mb-6 flex-1">
                    {s.topics.map((t) => (
                      <li key={t} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className={`h-4 w-4 ${s.accent} shrink-0 mt-0.5`} />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    onClick={() => scrollToForm(s.title)}
                    variant="outline"
                    className="w-full gap-2"
                  >
                    {s.cta} <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </motion.section>

      {/* Disclaimer mid-page */}
      <section className="container mx-auto px-4 pb-12">
        <div className="max-w-4xl mx-auto">
          <DisclaimerBanner />
        </div>
      </section>

      {/* Process */}
      <motion.section {...fadeUp} className="bg-slate-900 text-white py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              A simple path to a stronger agency system
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {PROCESS.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="bg-slate-800/60 backdrop-blur rounded-2xl p-6 border border-slate-700">
                  <div className="h-12 w-12 rounded-xl bg-amber-500/20 flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6 text-amber-400" />
                  </div>
                  <Badge className="bg-amber-500/20 text-amber-200 border-amber-400/30 mb-2">
                    {p.step}
                  </Badge>
                  <h3 className="text-2xl font-bold mb-2">{p.title}</h3>
                  <p className="text-slate-300">{p.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Who this IS / IS NOT for */}
      <motion.section {...fadeUp} className="container mx-auto px-4 py-16 md:py-20">
        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="border-emerald-500/30">
            <CardHeader>
              <Badge className="w-fit bg-emerald-500/10 text-emerald-700 border-emerald-500/30 mb-2">
                Who this is for
              </Badge>
              <CardTitle className="text-2xl">
                Agencies that want to be ready before the review notice arrives.
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5">
                {FOR_LIST.map((i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="border-rose-500/30">
            <CardHeader>
              <Badge className="w-fit bg-rose-500/10 text-rose-700 border-rose-500/30 mb-2">
                Who this is not for
              </Badge>
              <CardTitle className="text-2xl">This may not be the right fit if…</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5">
                {NOT_FOR_LIST.map((i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <XCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </motion.section>

      {/* Deliverables */}
      <motion.section {...fadeUp} className="bg-slate-50 dark:bg-slate-900/40 py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              What agencies receive
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {DELIVERABLES.map((d) => (
              <div key={d} className="flex items-start gap-2.5 p-4 rounded-lg bg-card border">
                <Award className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <span className="text-sm">{d}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Certificate disclaimer */}
      <motion.section {...fadeUp} className="container mx-auto px-4 py-16 md:py-20">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight mb-4">
            Training documentation that supports your internal records
          </h2>
          <p className="text-muted-foreground mb-6">
            Each training may include a certificate of completion, attendance record, learning
            objectives, and topic summary. Provider agencies are responsible for maintaining
            training records and confirming whether a specific training satisfies DODD, county
            board, Medicaid, payer, or internal policy requirements.
          </p>
          <Card className="border-amber-500/30 bg-amber-50/40 dark:bg-amber-950/20">
            <CardContent className="p-6">
              <p className="text-xs uppercase tracking-wide text-amber-700 dark:text-amber-300 font-semibold mb-2">
                Suggested certificate language
              </p>
              <p className="italic text-foreground">
                "This certificate verifies that the participant completed training provided by
                Focused Driven Compliance, LLC on the listed topic. This training is designed to
                support agency compliance readiness and internal staff development. Provider
                agencies remain responsible for determining whether the training meets applicable
                Ohio DODD, county board, Medicaid, payer, and internal policy requirements."
              </p>
            </CardContent>
          </Card>
        </div>
      </motion.section>

      {/* Pricing */}
      <motion.section {...fadeUp} className="bg-slate-50 dark:bg-slate-900/40 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-3">Engagement Options</Badge>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
              Flexible options for every stage
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {PRICING.map((p) => (
              <Card
                key={p.name}
                className={
                  p.featured
                    ? "border-amber-500 border-2 shadow-xl relative"
                    : "border-border"
                }
              >
                {p.featured && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-slate-900 hover:bg-amber-500">
                    Most Popular
                  </Badge>
                )}
                <CardHeader>
                  <CardTitle className="text-xl">{p.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{p.bestFor}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {p.includes.map((i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{i}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    onClick={() => scrollToForm(p.name)}
                    className="w-full gap-2"
                    variant={p.featured ? "default" : "outline"}
                  >
                    {p.cta} <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground mt-6">
            Custom pricing available based on agency size, training scope, and travel needs.
          </p>
        </div>
      </motion.section>

      {/* Lead form */}
      <motion.section {...fadeUp} ref={formRef} className="container mx-auto px-4 py-16 md:py-20" id="lead-form">
        <div className="max-w-3xl mx-auto space-y-6">
          <DisclaimerBanner />
          <LeadCaptureForm initialService={selectedService} />
        </div>
      </motion.section>

      {/* Final CTA */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <Calendar className="h-12 w-12 text-amber-400 mx-auto mb-4" />
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Do not wait until your agency is under pressure to find out your systems are not ready.
          </h2>
          <p className="text-lg text-slate-300 mb-8 max-w-2xl mx-auto">
            Focused Driven Compliance helps Ohio DODD provider agencies strengthen documentation,
            staff training, internal monitoring, leadership accountability, and review readiness.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              size="lg"
              onClick={() => scrollToForm()}
              className="bg-amber-500 text-slate-900 hover:bg-amber-400 font-semibold"
            >
              Schedule Your Compliance Training Consultation
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/40 text-white hover:bg-white/10 hover:text-white"
            >
              <a href="/">Learn About FocusOS</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Page-footer disclaimer */}
      <section className="container mx-auto px-4 py-10">
        <div className="max-w-4xl mx-auto">
          <DisclaimerBanner />
          <p className="text-center text-xs text-muted-foreground mt-4">
            © {new Date().getFullYear()} Focused Driven Compliance, LLC. All rights reserved.
          </p>
        </div>
      </section>
    </div>
  );
}
