import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { CheckCircle2, Calendar, Sparkles, Loader2, Smartphone, DollarSign, ClipboardCheck } from "lucide-react";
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

type Form = {
  name: string;
  email: string;
  phone: string;
  agencyName: string;
  agencyStage: string;
  // App
  appInterest: "" | "yes" | "exploring" | "no";
  appFeatures: string[];
  appHasSoftware: "" | "yes" | "no";
  // Funding
  financingInterest: "" | "yes" | "no" | "not_sure";
  financingAmount: string;
  financingTimeline: string;
  financingPurpose: string;
  creditScoreBand: "" | "above_680" | "below_680" | "not_sure";
  creditRebuildInterest: "" | "yes" | "no" | "tell_me_more";
  // Consultation / setup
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

export default function WebinarThankYouPage() {
  const [form, setForm] = useState<Form>(empty);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-blue-50">
      <Helmet>
        <title>Thanks for joining — Book Your Consultation | Focused Driven Compliance</title>
        <meta
          name="description"
          content="Thanks for attending today's Pause Webinar. Request your free consultation with Focused Driven Compliance."
        />
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" /> Webinar Attendees Only
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
            Thanks for joining today's Pause Webinar
          </h1>
          <p className="mt-3 text-slate-600 max-w-xl mx-auto">
            Tell us a bit about you and where you need help. Our team will reach out within one
            business day to schedule your consultation.
          </p>
        </motion.div>

        {submitted ? (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-8 text-center">
              <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-3" />
              <h2 className="text-2xl font-semibold text-slate-900 mb-2">You're all set</h2>
              <p className="text-slate-700 mb-6">
                We received your request. A confirmation is on its way to{" "}
                <span className="font-medium">{form.email}</span>. We'll follow up within one business
                day.
              </p>
              {POST_SUBMIT_BOOKING_URL ? (
                <Button asChild size="lg">
                  <a href={POST_SUBMIT_BOOKING_URL}>
                    <Calendar className="w-4 h-4 mr-2" /> Schedule your call now
                  </a>
                </Button>
              ) : (
                <p className="text-sm text-slate-500">
                  Watch your inbox — we'll send a scheduling link with your confirmation.
                </p>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Request your consultation</CardTitle>
            </CardHeader>
            <CardContent>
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
                      <Label htmlFor="name">Your name *</Label>
                      <Input
                        id="name"
                        required
                        maxLength={200}
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        maxLength={320}
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        type="tel"
                        maxLength={50}
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="agencyName">Agency / business name</Label>
                      <Input
                        id="agencyName"
                        maxLength={200}
                        value={form.agencyName}
                        onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Where are you in your journey?</Label>
                    <Select
                      value={form.agencyStage}
                      onValueChange={(v) => setForm({ ...form, agencyStage: v })}
                    >
                      <SelectTrigger className="mt-1">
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
                <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-indigo-700" />
                    <h3 className="text-base font-semibold text-slate-900">1. The FocusOS app</h3>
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
                              className="flex items-center gap-2 p-2 rounded-md border border-slate-300 bg-white cursor-pointer hover:bg-slate-100"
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
                </div>

                {/* 2. Funding */}
                <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-blue-700" />
                    <h3 className="text-base font-semibold text-slate-900">2. Funding & credit</h3>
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
                </div>

                {/* 3. Consultation / org setup & compliance */}
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="w-5 h-5 text-emerald-700" />
                    <h3 className="text-base font-semibold text-slate-900">
                      3. Consultation, org setup & compliance
                    </h3>
                  </div>
                  <Label className="text-sm font-medium text-slate-900">
                    Where do you need hands-on help? (select any)
                  </Label>
                  <div className="grid sm:grid-cols-2 gap-2 mt-1">
                    {SETUP_NEED_OPTIONS.map((t) => (
                      <label
                        key={t}
                        className="flex items-center gap-2 p-2 rounded-md border border-slate-300 bg-white cursor-pointer hover:bg-slate-100"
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
                </div>

                <div>
                  <Label htmlFor="message">Anything else we should know?</Label>
                  <Textarea
                    id="message"
                    rows={4}
                    maxLength={5000}
                    placeholder="Tell us what's on your plate…"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>

                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting…
                    </>
                  ) : (
                    "Request my consultation"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
