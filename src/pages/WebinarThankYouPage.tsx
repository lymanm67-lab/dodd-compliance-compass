import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CheckCircle2,
  Calendar,
  Sparkles,
  Loader2,
  Smartphone,
  DollarSign,
  ClipboardCheck,
  Clock,
  TrendingUp,
  ShieldCheck,
  Rocket,
  AlertTriangle,
  Flame,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const APP_FEATURE_OPTIONS = [
  "Compliance & POC tracking",
  "Billing & MCO claims",
  "Scheduling & EVV",
  "HR & DSP onboarding",
  "Training & credentials",
  "EHR / documentation",
  "AI assistant (FLO)",
];

const SETUP_NEED_OPTIONS = [
  "Entity formation (LLC, EIN)",
  "Medicaid provider enrollment",
  "County board contracting",
  "Policies & procedures",
  "Certification application",
  "Mock audit / readiness review",
  "Ongoing compliance support",
  "Site visit prep",
];

const POST_SUBMIT_BOOKING_URL: string | null = null;

const WHY_NOW = [
  {
    icon: TrendingUp,
    title: "Demand is exploding",
    body: "Ohio DODD waiver lists keep growing. Counties are actively recruiting new providers right now — this window won't stay open.",
    gradient: "from-orange-500 to-rose-500",
    bg: "from-orange-50 to-rose-50",
    ring: "ring-orange-200",
  },
  {
    icon: ShieldCheck,
    title: "Compliance is the moat",
    body: "Providers who get certified, audit-ready, and funded first lock in contracts. Late starters spend years catching up.",
    gradient: "from-emerald-500 to-teal-500",
    bg: "from-emerald-50 to-teal-50",
    ring: "ring-emerald-200",
  },
  {
    icon: Rocket,
    title: "We do it with you",
    body: "App + funding + setup + compliance under one roof. Most attendees launch 3–6 months faster than going alone.",
    gradient: "from-indigo-500 to-violet-500",
    bg: "from-indigo-50 to-violet-50",
    ring: "ring-indigo-200",
  },
];

type Form = {
  name: string;
  email: string;
  phone: string;
  agencyName: string;
  agencyStage: string;
  appInterest: "" | "yes" | "exploring" | "no";
  appFeatures: string[];
  appHasSoftware: "" | "yes" | "no";
  financingInterest: "" | "yes" | "no" | "not_sure";
  financingAmount: string;
  financingTimeline: string;
  financingPurpose: string;
  creditScoreBand: "" | "above_680" | "below_680" | "not_sure";
  creditRebuildInterest: "" | "yes" | "no" | "tell_me_more";
  setupNeeds: string[];
  consultationUrgency: "" | "asap" | "30_days" | "60_90_days" | "exploring";
  message: string;
  honeypot: string;
};

const empty: Form = {
  name: "",
  email: "",
  phone: "",
  agencyName: "",
  agencyStage: "",
  appInterest: "",
  appFeatures: [],
  appHasSoftware: "",
  financingInterest: "",
  financingAmount: "",
  financingTimeline: "",
  financingPurpose: "",
  creditScoreBand: "",
  creditRebuildInterest: "",
  setupNeeds: [],
  consultationUrgency: "",
  message: "",
  honeypot: "",
};

function useCountdown(hours: number) {
  const [target] = useState(() => Date.now() + hours * 60 * 60 * 1000);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target - now);
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  return { h, m, s };
}

export default function WebinarThankYouPage() {
  const [form, setForm] = useState<Form>(empty);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { h, m, s } = useCountdown(48);

  const today = new Date().toISOString().slice(0, 10);
  const showApp = form.appInterest === "yes" || form.appInterest === "exploring";
  const showFinancing = form.financingInterest === "yes" || form.financingInterest === "not_sure";
  const showRebuild =
    form.creditScoreBand === "below_680" || form.creditScoreBand === "not_sure";

  const toggle = (key: "appFeatures" | "setupNeeds", t: string) =>
    setForm((f) => ({
      ...f,
      [key]: f[key].includes(t) ? f[key].filter((x) => x !== t) : [...f[key], t],
    }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Please add your name and email.");
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("submit-consultation-request", {
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
          agencyName: form.agencyName.trim() || undefined,
          agencyStage: form.agencyStage || undefined,
          appInterest: form.appInterest || undefined,
          appFeatures: showApp ? form.appFeatures : [],
          appHasSoftware: showApp ? form.appHasSoftware || undefined : undefined,
          financingInterest: form.financingInterest || undefined,
          financingAmount: showFinancing ? form.financingAmount || undefined : undefined,
          financingTimeline: showFinancing ? form.financingTimeline || undefined : undefined,
          financingPurpose: showFinancing ? form.financingPurpose.trim() || undefined : undefined,
          creditScoreBand: form.creditScoreBand || undefined,
          creditRebuildInterest: showRebuild
            ? form.creditRebuildInterest || undefined
            : undefined,
          setupNeeds: form.setupNeeds,
          consultationUrgency: form.consultationUrgency || undefined,
          message: form.message.trim() || undefined,
          source: `pause-webinar-${today}`,
          honeypot: form.honeypot,
        },
      });
      if (error || (data as any)?.error) throw new Error((data as any)?.error || error?.message);
      setSubmitted(true);
      toast.success("Request received — we'll be in touch shortly.");
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-emerald-50">
      <Helmet>
        <title>Thanks for joining — Book Your Consultation | Focused Driven Compliance</title>
        <meta
          name="description"
          content="Thanks for attending today's Pause Webinar. Claim your free consultation with Focused Driven Compliance before spots close."
        />
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      {/* Animated background blobs */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-gradient-to-br from-indigo-300/40 to-violet-300/40 blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-1/3 -right-32 w-[26rem] h-[26rem] rounded-full bg-gradient-to-br from-emerald-300/40 to-teal-300/40 blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, 40, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-1/3 w-[22rem] h-[22rem] rounded-full bg-gradient-to-br from-orange-300/40 to-rose-300/40 blur-3xl"
        animate={{ x: [0, 20, 0], y: [0, -30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative max-w-4xl mx-auto px-4 py-12">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold mb-5 shadow-lg shadow-indigo-500/30"
          >
            <Sparkles className="w-4 h-4" /> Webinar Attendees Only · Today's Bonus
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            You showed up.{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 bg-clip-text text-transparent">
              Now claim your moment.
            </span>
          </h1>
          <p className="mt-4 text-lg text-slate-700 max-w-2xl mx-auto">
            Tell us where you are and where you need help. Our team will personally reach out
            within one business day to map out your launch, funding, and compliance path.
          </p>
        </motion.div>

        {/* Urgency / countdown banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-10"
        >
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-rose-600 via-orange-500 to-amber-500 text-white px-5 py-4 shadow-xl shadow-orange-500/30">
            <motion.div
              aria-hidden
              className="absolute inset-0 opacity-20"
              animate={{ backgroundPositionX: ["0%", "100%"] }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              style={{
                backgroundImage:
                  "repeating-linear-gradient(45deg, rgba(255,255,255,.6) 0 2px, transparent 2px 14px)",
                backgroundSize: "200% 100%",
              }}
            />
            <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                >
                  <Flame className="w-6 h-6" />
                </motion.div>
                <div>
                  <div className="font-bold text-base sm:text-lg leading-tight">
                    This bonus consultation closes for new requests in:
                  </div>
                  <div className="text-xs sm:text-sm text-white/90">
                    Only attendees from today get this fast-track call — no rescheduling after the window.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 font-mono">
                {[
                  { v: h, l: "HRS" },
                  { v: m, l: "MIN" },
                  { v: s, l: "SEC" },
                ].map((u, i) => (
                  <div
                    key={i}
                    className="bg-white/20 backdrop-blur rounded-lg px-3 py-1.5 text-center min-w-[58px]"
                  >
                    <div className="text-xl font-extrabold leading-none">
                      {String(u.v).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] tracking-widest text-white/80">{u.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Why this matters */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.1, delayChildren: 0.3 } },
          }}
          className="mb-12"
        >
          <div className="flex items-center justify-center gap-2 mb-5">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h2 className="text-xl font-bold text-slate-900">
              Why now matters — and why most people miss it
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {WHY_NOW.map((card) => (
              <motion.div
                key={card.title}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  show: { opacity: 1, y: 0 },
                }}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className={`relative rounded-2xl p-5 bg-gradient-to-br ${card.bg} ring-1 ${card.ring} shadow-sm hover:shadow-xl transition-shadow`}
              >
                <div
                  className={`inline-flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-lg mb-3`}
                >
                  <card.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 mb-1">{card.title}</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{card.body}</p>
              </motion.div>
            ))}
          </div>
          <p className="mt-5 text-center text-sm text-slate-600 max-w-2xl mx-auto">
            Every week you wait is a week a competing provider gets certified, contracted, and
            funded ahead of you.{" "}
            <span className="font-semibold text-slate-900">
              Use this call to shortcut 6+ months of trial and error.
            </span>
          </p>
        </motion.div>

        {/* Form */}
        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          >
            <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 shadow-xl">
              <CardContent className="p-10 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1, rotate: [0, 15, -10, 0] }}
                  transition={{ delay: 0.1, duration: 0.7 }}
                  className="inline-flex w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-white items-center justify-center mx-auto mb-4 shadow-lg"
                >
                  <CheckCircle2 className="w-9 h-9" />
                </motion.div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2">You're all set 🎉</h2>
                <p className="text-slate-700 mb-6 max-w-md mx-auto">
                  We received your request. A confirmation is on its way to{" "}
                  <span className="font-semibold">{form.email}</span>. We'll follow up within one
                  business day.
                </p>
                {POST_SUBMIT_BOOKING_URL ? (
                  <Button asChild size="lg" className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-90">
                    <a href={POST_SUBMIT_BOOKING_URL}>
                      <Calendar className="w-4 h-4 mr-2" /> Schedule your call now
                    </a>
                  </Button>
                ) : (
                  <p className="text-sm text-slate-600">
                    Watch your inbox — we'll send a scheduling link with your confirmation.
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <Card className="shadow-2xl border-slate-200/70 backdrop-blur bg-white/90 overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-500" />
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-5">
                  <ClipboardCheck className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-2xl font-bold text-slate-900">Request your consultation</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                  {/* Honeypot */}
                  <input
                    type="text"
                    name="company_website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.honeypot}
                    onChange={(e) => setForm({ ...form, honeypot: e.target.value })}
                    style={{ position: "absolute", left: "-10000px", width: 1, height: 1 }}
                    aria-hidden="true"
                  />

                  {/* Contact */}
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name" className="text-slate-900">Your name *</Label>
                        <Input
                          id="name"
                          required
                          maxLength={200}
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="bg-white text-slate-900 border-slate-300 placeholder:text-slate-400"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email" className="text-slate-900">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          required
                          maxLength={320}
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="bg-white text-slate-900 border-slate-300 placeholder:text-slate-400"
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone" className="text-slate-900">Phone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          maxLength={50}
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          className="bg-white text-slate-900 border-slate-300 placeholder:text-slate-400"
                        />
                      </div>
                      <div>
                        <Label htmlFor="agencyName" className="text-slate-900">Agency / business name</Label>
                        <Input
                          id="agencyName"
                          maxLength={200}
                          value={form.agencyName}
                          onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                          className="bg-white text-slate-900 border-slate-300 placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-slate-900">Where are you in your journey?</Label>
                      <Select
                        value={form.agencyStage}
                        onValueChange={(v) => setForm({ ...form, agencyStage: v })}
                      >
                        <SelectTrigger className="mt-1 bg-white text-slate-900 border-slate-300">
                          <SelectValue placeholder="Select a stage" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="independent_provider">Independent Provider (solo)</SelectItem>
                          <SelectItem value="aspiring">Aspiring / pre-license</SelectItem>
                          <SelectItem value="newly_licensed">Newly licensed agency (under 1 year)</SelectItem>
                          <SelectItem value="established">Established agency (1+ year)</SelectItem>
                          <SelectItem value="in_pause">In pause or sanctions</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* 1. App */}
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-3">
                      <div className="inline-flex w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white items-center justify-center shadow-md">
                        <Smartphone className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-indigo-700">Step 1</div>
                        <h3 className="text-lg font-bold text-slate-900">The FocusOS app</h3>
                      </div>
                    </div>
                    <Label className="text-sm font-medium text-slate-900">
                      Are you interested in using the FocusOS app to run your operations?
                    </Label>
                    <RadioGroup
                      value={form.appInterest}
                      onValueChange={(v) => setForm({ ...form, appInterest: v as Form["appInterest"] })}
                      className="flex flex-wrap gap-4"
                    >
                      {[
                        ["yes", "Yes"],
                        ["exploring", "Just exploring"],
                        ["no", "No"],
                      ].map(([v, l]) => (
                        <label key={v} className="flex items-center gap-2 text-sm text-slate-900">
                          <RadioGroupItem value={v} /> {l}
                        </label>
                      ))}
                    </RadioGroup>

                    {showApp && (
                      <>
                        <div className="pt-2">
                          <Label className="text-sm font-medium text-slate-900">
                            Which features matter most? (select any)
                          </Label>
                          <div className="grid sm:grid-cols-2 gap-2 mt-2">
                            {APP_FEATURE_OPTIONS.map((t) => (
                              <label
                                key={t}
                                className="flex items-center gap-2 p-2 rounded-md border border-slate-300 bg-white cursor-pointer hover:bg-indigo-50 hover:border-indigo-300 transition-colors"
                              >
                                <Checkbox
                                  checked={form.appFeatures.includes(t)}
                                  onCheckedChange={() => toggle("appFeatures", t)}
                                />
                                <span className="text-sm font-medium text-slate-900">{t}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                        <div className="pt-2">
                          <Label className="text-sm font-medium text-slate-900">
                            Are you currently using other software for this?
                          </Label>
                          <RadioGroup
                            value={form.appHasSoftware}
                            onValueChange={(v) =>
                              setForm({ ...form, appHasSoftware: v as Form["appHasSoftware"] })
                            }
                            className="flex flex-wrap gap-4 mt-2"
                          >
                            {[
                              ["yes", "Yes"],
                              ["no", "No"],
                            ].map(([v, l]) => (
                              <label key={v} className="flex items-center gap-2 text-sm text-slate-900">
                                <RadioGroupItem value={v} /> {l}
                              </label>
                            ))}
                          </RadioGroup>
                        </div>
                      </>
                    )}
                  </motion.div>

                  {/* 2. Funding */}
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 via-white to-sky-50 p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-3">
                      <div className="inline-flex w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white items-center justify-center shadow-md">
                        <DollarSign className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-blue-700">Step 2</div>
                        <h3 className="text-lg font-bold text-slate-900">Funding & credit</h3>
                      </div>
                    </div>
                    <Label className="text-sm font-medium text-slate-900">
                      Do you need financing to launch or grow?
                    </Label>
                    <RadioGroup
                      value={form.financingInterest}
                      onValueChange={(v) =>
                        setForm({ ...form, financingInterest: v as Form["financingInterest"] })
                      }
                      className="flex flex-wrap gap-4"
                    >
                      {[
                        ["yes", "Yes"],
                        ["no", "No"],
                        ["not_sure", "Not sure"],
                      ].map(([v, l]) => (
                        <label key={v} className="flex items-center gap-2 text-sm text-slate-900">
                          <RadioGroupItem value={v} /> {l}
                        </label>
                      ))}
                    </RadioGroup>

                    {showFinancing && (
                      <div className="space-y-3 pt-2">
                        <div className="grid md:grid-cols-2 gap-3">
                          <div>
                            <Label>Amount needed</Label>
                            <Select
                              value={form.financingAmount}
                              onValueChange={(v) => setForm({ ...form, financingAmount: v })}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Select an amount" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="under_10k">Under $10,000</SelectItem>
                                <SelectItem value="10k_25k">$10,000 – $25,000</SelectItem>
                                <SelectItem value="25k_50k">$25,000 – $50,000</SelectItem>
                                <SelectItem value="50k_plus">$50,000+</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Timeline</Label>
                            <Select
                              value={form.financingTimeline}
                              onValueChange={(v) => setForm({ ...form, financingTimeline: v })}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Select a timeline" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="asap">ASAP</SelectItem>
                                <SelectItem value="30_days">Within 30 days</SelectItem>
                                <SelectItem value="60_90_days">60–90 days</SelectItem>
                                <SelectItem value="exploring">Just exploring</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="financingPurpose">What will the funding be used for?</Label>
                          <Input
                            id="financingPurpose"
                            maxLength={200}
                            placeholder="e.g. payroll runway, office, vehicles, marketing"
                            value={form.financingPurpose}
                            onChange={(e) => setForm({ ...form, financingPurpose: e.target.value })}
                          />
                        </div>
                      </div>
                    )}

                    <div className="pt-3 border-t border-blue-200">
                      <Label className="text-sm font-medium text-slate-900">
                        What's your current personal credit score?
                      </Label>
                      <RadioGroup
                        value={form.creditScoreBand}
                        onValueChange={(v) =>
                          setForm({ ...form, creditScoreBand: v as Form["creditScoreBand"] })
                        }
                        className="flex flex-wrap gap-4 mt-2"
                      >
                        {[
                          ["above_680", "Above 680"],
                          ["below_680", "Below 680"],
                          ["not_sure", "Not sure"],
                        ].map(([v, l]) => (
                          <label key={v} className="flex items-center gap-2 text-sm text-slate-900">
                            <RadioGroupItem value={v} /> {l}
                          </label>
                        ))}
                      </RadioGroup>

                      {showRebuild && (
                        <div className="pt-3">
                          <Label className="text-sm font-medium text-slate-900">
                            Would you be interested in rebuilding your credit so you can qualify for
                            funding?
                          </Label>
                          <RadioGroup
                            value={form.creditRebuildInterest}
                            onValueChange={(v) =>
                              setForm({
                                ...form,
                                creditRebuildInterest: v as Form["creditRebuildInterest"],
                              })
                            }
                            className="flex flex-wrap gap-4 mt-2"
                          >
                            {[
                              ["yes", "Yes"],
                              ["no", "No"],
                              ["tell_me_more", "Tell me more"],
                            ].map(([v, l]) => (
                              <label key={v} className="flex items-center gap-2 text-sm text-slate-900">
                                <RadioGroupItem value={v} /> {l}
                              </label>
                            ))}
                          </RadioGroup>
                          {form.creditScoreBand === "below_680" &&
                            form.creditRebuildInterest === "yes" && (
                              <p className="mt-2 text-xs text-amber-900 bg-amber-100 px-3 py-2 rounded">
                                Great — we'll include credit rebuilding options in your consultation.
                              </p>
                            )}
                        </div>
                      )}
                    </div>
                  </motion.div>

                  {/* 3. Consultation */}
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-3">
                      <div className="inline-flex w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white items-center justify-center shadow-md">
                        <ClipboardCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">Step 3</div>
                        <h3 className="text-lg font-bold text-slate-900">
                          Consultation, org setup & compliance
                        </h3>
                      </div>
                    </div>
                    <Label className="text-sm font-medium text-slate-900">
                      Where do you need hands-on help? (select any)
                    </Label>
                    <div className="grid sm:grid-cols-2 gap-2 mt-1">
                      {SETUP_NEED_OPTIONS.map((t) => (
                        <label
                          key={t}
                          className="flex items-center gap-2 p-2 rounded-md border border-slate-300 bg-white cursor-pointer hover:bg-emerald-50 hover:border-emerald-300 transition-colors"
                        >
                          <Checkbox
                            checked={form.setupNeeds.includes(t)}
                            onCheckedChange={() => toggle("setupNeeds", t)}
                          />
                          <span className="text-sm font-medium text-slate-900">{t}</span>
                        </label>
                      ))}
                    </div>

                    <div className="pt-2">
                      <Label className="text-sm font-medium text-slate-900">
                        How soon do you want to start?
                      </Label>
                      <RadioGroup
                        value={form.consultationUrgency}
                        onValueChange={(v) =>
                          setForm({
                            ...form,
                            consultationUrgency: v as Form["consultationUrgency"],
                          })
                        }
                        className="flex flex-wrap gap-4 mt-2"
                      >
                        {[
                          ["asap", "ASAP"],
                          ["30_days", "Within 30 days"],
                          ["60_90_days", "60–90 days"],
                          ["exploring", "Just exploring"],
                        ].map(([v, l]) => (
                          <label key={v} className="flex items-center gap-2 text-sm text-slate-900">
                            <RadioGroupItem value={v} /> {l}
                          </label>
                        ))}
                      </RadioGroup>
                    </div>
                  </motion.div>

                  <div>
                    <Label htmlFor="message" className="text-slate-900">Anything else we should know?</Label>
                    <Textarea
                      id="message"
                      rows={4}
                      maxLength={5000}
                      placeholder="Tell us what's on your plate…"
                      className="bg-white text-slate-900 border-slate-300 placeholder:text-slate-400"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                  </div>

                  <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                    <Button
                      type="submit"
                      size="lg"
                      disabled={submitting}
                      className="w-full text-base font-bold bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 hover:opacity-95 shadow-xl shadow-indigo-500/30 h-12"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting…
                        </>
                      ) : (
                        <>
                          <Rocket className="w-4 h-4 mr-2" /> Claim my consultation
                        </>
                      )}
                    </Button>
                  </motion.div>

                  <p className="text-center text-xs text-slate-500 flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3" /> One business day response · No obligation · Webinar attendees only
                  </p>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
