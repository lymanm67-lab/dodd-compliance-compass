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
import { CheckCircle2, Calendar, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const TOPIC_OPTIONS = [
  "Independent Provider setup / certification",
  "Agency compliance & POC support",
  "Site visit / audit prep",
  "Policies & documentation",
  "Billing & MCO",
  "Hiring & DSP onboarding (agency)",
  "Credit repair / rebuilding help",
  "Business funding & financing",
  "Other",
];

// Booking destination after submission — update to your business card user id
// Falls back to a generic CTA if not set.
const POST_SUBMIT_BOOKING_URL: string | null = null;

type Form = {
  name: string;
  email: string;
  phone: string;
  agencyName: string;
  agencyStage: string;
  topics: string[];
  financingInterest: "" | "yes" | "no" | "not_sure";
  financingAmount: string;
  financingTimeline: string;
  creditScoreBand: "" | "above_680" | "below_680" | "not_sure";
  creditRebuildInterest: "" | "yes" | "no" | "tell_me_more";
  message: string;
  honeypot: string;
};

const empty: Form = {
  name: "",
  email: "",
  phone: "",
  agencyName: "",
  agencyStage: "",
  topics: [],
  financingInterest: "",
  financingAmount: "",
  financingTimeline: "",
  creditScoreBand: "",
  creditRebuildInterest: "",
  message: "",
  honeypot: "",
};

export default function WebinarThankYouPage() {
  const [form, setForm] = useState<Form>(empty);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const showFinancing = form.financingInterest === "yes" || form.financingInterest === "not_sure";
  const showRebuild =
    form.creditScoreBand === "below_680" || form.creditScoreBand === "not_sure";

  const toggleTopic = (t: string) =>
    setForm((f) => ({
      ...f,
      topics: f.topics.includes(t) ? f.topics.filter((x) => x !== t) : [...f.topics, t],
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
          topics: form.topics,
          financingInterest: form.financingInterest || undefined,
          financingAmount: showFinancing ? form.financingAmount || undefined : undefined,
          financingTimeline: showFinancing ? form.financingTimeline || undefined : undefined,
          creditScoreBand: form.creditScoreBand || undefined,
          creditRebuildInterest: showRebuild
            ? form.creditRebuildInterest || undefined
            : undefined,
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
            Tell us a bit about your agency and where you need help. Our team will reach out within one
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
              <form onSubmit={handleSubmit} className="space-y-6">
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
                    <Label htmlFor="agencyName">Agency name</Label>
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

                <div>
                  <Label>What do you want help with? (select any)</Label>
                  <div className="grid sm:grid-cols-2 gap-2 mt-2">
                    {TOPIC_OPTIONS.map((t) => (
                      <label
                        key={t}
                        className="flex items-center gap-2 p-2 rounded-md border border-slate-300 bg-white cursor-pointer hover:bg-slate-100"
                      >
                        <Checkbox
                          checked={form.topics.includes(t)}
                          onCheckedChange={() => toggleTopic(t)}
                        />
                        <span className="text-sm font-medium text-slate-900">{t}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Financing block */}
                <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4 space-y-3">
                  <Label className="text-base font-semibold text-slate-900">
                    Do you need financing to launch or grow?
                  </Label>
                  <RadioGroup
                    value={form.financingInterest}
                    onValueChange={(v) => setForm({ ...form, financingInterest: v as any })}
                    className="flex flex-wrap gap-4"
                  >
                    {[
                      ["yes", "Yes"],
                      ["no", "No"],
                      ["not_sure", "Not sure"],
                    ].map(([v, l]) => (
                      <label key={v} className="flex items-center gap-2 text-sm">
                        <RadioGroupItem value={v} /> {l}
                      </label>
                    ))}
                  </RadioGroup>

                  {showFinancing && (
                    <div className="grid md:grid-cols-2 gap-3 pt-2">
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
                  )}
                </div>

                {/* Credit block */}
                <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4 space-y-3">
                  <Label className="text-base font-semibold text-slate-900">
                    What's your current personal credit score?
                  </Label>
                  <RadioGroup
                    value={form.creditScoreBand}
                    onValueChange={(v) => setForm({ ...form, creditScoreBand: v as any })}
                    className="flex flex-wrap gap-4"
                  >
                    {[
                      ["above_680", "Above 680"],
                      ["below_680", "Below 680"],
                      ["not_sure", "Not sure"],
                    ].map(([v, l]) => (
                      <label key={v} className="flex items-center gap-2 text-sm">
                        <RadioGroupItem value={v} /> {l}
                      </label>
                    ))}
                  </RadioGroup>

                  {showRebuild && (
                    <div className="pt-2">
                      <Label className="text-sm font-medium text-slate-900">
                        Would you be interested in rebuilding your credit so you can qualify for
                        funding?
                      </Label>
                      <RadioGroup
                        value={form.creditRebuildInterest}
                        onValueChange={(v) =>
                          setForm({ ...form, creditRebuildInterest: v as any })
                        }
                        className="flex flex-wrap gap-4 mt-2"
                      >
                        {[
                          ["yes", "Yes"],
                          ["no", "No"],
                          ["tell_me_more", "Tell me more"],
                        ].map(([v, l]) => (
                          <label key={v} className="flex items-center gap-2 text-sm">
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

                <div>
                  <Label htmlFor="message">Biggest thing you want help with</Label>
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
