import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, Link } from "react-router-dom";
import { format, addDays, isWeekend } from "date-fns";
import { toast } from "sonner";
import { Calendar as CalendarIcon, Phone, ShieldCheck, ArrowLeft, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { ComplianceDisclaimer } from "@/components/pauseWebinar/ComplianceDisclaimer";

const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00",
];

const TOPICS = [
  "Understanding the Provider Pause",
  "Readiness checklist review",
  "Compliance file organization",
  "Protect my current certification",
  "Business preparation and growth",
  "Other",
];

function formatTime12h(t24: string) {
  const [h, m] = t24.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

export default function WebinarPauseBookCallPage() {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState<Date | undefined>();
  const [time, setTime] = useState<string>("");
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);

  const minDate = useMemo(() => addDays(new Date(), 1), []);
  const maxDate = useMemo(() => addDays(new Date(), 45), []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email) {
      toast.error("Please fill in your name and email.");
      return;
    }
    if (!date || !time) {
      toast.error("Please pick a date and time.");
      return;
    }
    const [hh, mm] = time.split(":").map(Number);
    const appt = new Date(date);
    appt.setHours(hh, mm, 0, 0);

    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke(
        "webinar-pause-book-call",
        {
          body: {
            first_name: firstName,
            last_name: lastName,
            email,
            phone: phone || undefined,
            appointment_at: appt.toISOString(),
            appointment_topic: topic,
            appointment_notes: notes || undefined,
            website,
          },
        },
      );
      if (error || !(data as { success?: boolean })?.success) {
        throw new Error((data as { error?: string })?.error || error?.message || "Could not book call");
      }
      toast.success("Your call request was sent. We'll confirm by email.");
      navigate("/webinars/dodd-pause-readiness/call-booked", {
        state: {
          when: appt.toISOString(),
          firstName,
          topic,
        },
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not book call");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-slate-100">
      <Helmet>
        <title>Book a Provider Pause Readiness Call | FocusOS</title>
        <meta name="description" content="Schedule a free Provider Pause Readiness Call with the FocusOS team. Get personal guidance on compliance, documentation, and provider preparation." />
        <link rel="canonical" href="https://focusosapp.com/webinars/dodd-pause-readiness/book-call" />
      </Helmet>

      <section className="max-w-4xl mx-auto px-4 pt-14 pb-10">
        <Button variant="ghost" size="sm" asChild className="text-teal-300 hover:text-teal-200 hover:bg-slate-800/60 mb-4">
          <Link to="/webinars/dodd-pause-readiness"><ArrowLeft className="h-4 w-4 mr-1" /> Back to webinar</Link>
        </Button>
        <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-4">
          <Phone className="h-3.5 w-3.5" /> Free 30-minute consultation
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Book a Provider Pause Readiness Call</h1>
        <p className="mt-3 text-lg text-slate-300 max-w-2xl">
          Pick a date and time that works for you. We'll review your provider situation and map out a personal preparation plan during the pause.
        </p>
        <p className="mt-4 text-sm text-teal-300 inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4" /> Your appointment details are saved securely and reviewed by our team.
        </p>
      </section>

      <section className="max-w-4xl mx-auto px-4 pb-14">
        <Card className="bg-slate-900/80 border-teal-500/20 backdrop-blur">
          <CardContent className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Honeypot */}
              <input
                type="text" name="website" tabIndex={-1} autoComplete="off"
                value={website} onChange={(e) => setWebsite(e.target.value)}
                className="hidden" aria-hidden
              />

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fn" className="text-slate-200">First name *</Label>
                  <Input id="fn" value={firstName} onChange={(e) => setFirstName(e.target.value)} required className="bg-slate-800/60 border-slate-700 text-slate-100 mt-1" />
                </div>
                <div>
                  <Label htmlFor="ln" className="text-slate-200">Last name *</Label>
                  <Input id="ln" value={lastName} onChange={(e) => setLastName(e.target.value)} required className="bg-slate-800/60 border-slate-700 text-slate-100 mt-1" />
                </div>
                <div>
                  <Label htmlFor="email" className="text-slate-200">Email *</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="bg-slate-800/60 border-slate-700 text-slate-100 mt-1" />
                </div>
                <div>
                  <Label htmlFor="phone" className="text-slate-200">Phone</Label>
                  <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="bg-slate-800/60 border-slate-700 text-slate-100 mt-1" />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-200">Preferred date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal mt-1 bg-slate-800/60 border-slate-700 hover:bg-slate-800 text-slate-100",
                          !date && "text-slate-400"
                        )}
                      >
                        <CalendarIcon className="h-4 w-4 mr-2 text-teal-300" />
                        {date ? format(date, "EEEE, MMMM d, yyyy") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(d) => setDate(d ?? undefined)}
                        disabled={(d) => d < minDate || d > maxDate || isWeekend(d)}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                  <p className="text-xs text-slate-400 mt-1">Weekdays only. Up to 45 days out.</p>
                </div>
                <div>
                  <Label className="text-slate-200">Preferred time *</Label>
                  <div className="mt-1 grid grid-cols-3 gap-2">
                    {TIME_SLOTS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTime(t)}
                        className={cn(
                          "h-9 rounded-md text-xs font-medium border transition-colors inline-flex items-center justify-center gap-1",
                          time === t
                            ? "bg-teal-500 border-teal-400 text-slate-950"
                            : "bg-slate-800/60 border-slate-700 text-slate-200 hover:border-teal-400 hover:text-teal-200",
                        )}
                      >
                        <Clock className="h-3 w-3" /> {formatTime12h(t)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="topic" className="text-slate-200">What would you like to focus on?</Label>
                <select
                  id="topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1 w-full h-10 rounded-md bg-slate-800/60 border border-slate-700 text-slate-100 px-3"
                >
                  {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <Label htmlFor="notes" className="text-slate-200">Anything we should know? (optional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  placeholder="Briefly share your current situation, county, or specific questions…"
                  className="bg-slate-800/60 border-slate-700 text-slate-100 mt-1"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold"
              >
                {submitting ? "Booking…" : "Request My Readiness Call"}
              </Button>
              <p className="text-xs text-slate-400 text-center">
                We'll email you to confirm the final time within 1 business day.
              </p>
            </form>
          </CardContent>
        </Card>

        <div className="mt-8">
          <ComplianceDisclaimer />
        </div>
      </section>
    </div>
  );
}
