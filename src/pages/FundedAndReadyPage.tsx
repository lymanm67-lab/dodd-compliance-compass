import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Calendar, ShieldCheck, Sparkles, ArrowRight, CheckCircle2, AlertTriangle,
  TrendingUp, Target, Clock, Users, Award, Linkedin, Gift, Star,
  HelpCircle, Zap, Rocket, DollarSign, BarChart3, FileText, Phone,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { PromoVideoPlayer } from "@/components/pauseWebinar/PromoVideoPlayer";
import { CountdownTimer } from "@/components/pauseWebinar/CountdownTimer";
import { useWebinarSeries, type WebinarSession } from "@/hooks/useWebinarSeries";
import {
  FUNDED_AND_READY_SLUG, WHAT_YOU_WILL_LEARN, AUDIENCE_TYPES,
  SERIES_DISCLAIMER, GUEST_DEFAULT_COPY, FUNDING_RISK_COPY,
} from "@/config/fundedAndReadySeries";
import { FundedReadyRegistrationSheet } from "@/components/fundedAndReady/RegistrationSheet";
import { buildIcs, downloadIcs } from "@/lib/ics";
import { WEBINAR_SERIES as PAUSE_SERIES } from "@/config/pauseWebinar";
import lymanPhoto from "@/assets/lyman-montgomery.png.asset.json";
import { EditableImage } from "@/components/editor/EditableImage";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });
const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

const FAQS = [
  {
    q: "Do I have to attend every session?",
    a: "No. Each session is standalone — register for one, several, or the full series. Replays are sent to all registrants.",
  },
  {
    q: "Is this free?",
    a: "Yes. Every live session is free to attend, and every registrant gets a 15-day FocusOS free trial. Select deep-dive add-ons may be offered separately.",
  },
  {
    q: "Will I get the funding source contacts?",
    a: "Yes. When a session includes a guest lender or funding partner, their contact and offer details are shared with attendees. Funding decisions are made by the funder, not Focused Driven Compliance.",
  },
  {
    q: "What if I'm not currently certified?",
    a: "This series is built for current providers, future providers, independent providers, and business owners. You don't need to be certified to benefit.",
  },
  {
    q: "Will the sessions be recorded?",
    a: "Yes. Replays are emailed within 48 hours and remain available for 30 days.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function FundedAndReadyPage() {
  const { series, sessions, loading } = useWebinarSeries(FUNDED_AND_READY_SLUG);
  const [open, setOpen] = useState(false);
  const [defaultSession, setDefaultSession] = useState<string | null>(null);

  const nextSession = useMemo<WebinarSession | null>(() => {
    const now = Date.now();
    return sessions.find((s) => new Date(s.scheduled_at).getTime() >= now) ?? sessions[0] ?? null;
  }, [sessions]);

  const openRegister = (sessionId?: string) => {
    setDefaultSession(sessionId ?? null);
    setOpen(true);
  };

  const addToCalendar = (s: WebinarSession) => {
    const ics = buildIcs({
      uid: `funded-ready-${s.id}@focusosapp.com`,
      title: s.title,
      description: `${s.focus_area ?? ""}\n\n${s.description ?? ""}\n\n${s.zoom_url ?? "Zoom link will be emailed."}`,
      start: new Date(s.scheduled_at),
      durationMinutes: 60,
      url: s.zoom_url ?? "https://focusosapp.com/webinars/funded-and-ready",
    });
    downloadIcs(`funded-ready-session-${s.session_number}`, ics);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-slate-100 pb-20">
      <Helmet>
        <title>Funded and Ready: DODD Provider Pause Financing Series | FocusOS</title>
        <meta
          name="description"
          content="A rotating Lunch & Learn webinar series helping Ohio DODD providers become compliant, fundable, and ready during the provider pause. Free to attend."
        />
        <link rel="canonical" href="https://focusosapp.com/webinars/funded-and-ready" />
        <meta property="og:title" content="Funded and Ready: DODD Provider Pause Financing Series" />
        <meta property="og:description" content="Use the pause to become compliant, fundable, and ready. Free rotating Lunch & Learn webinars." />
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
      </Helmet>

      {/* COUNTDOWN BAR — next session */}
      {nextSession && (
        <section className="bg-slate-950/80 border-b border-teal-500/20">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5">
            <span className="text-xs uppercase tracking-widest text-teal-300 font-bold">
              Next session in
            </span>
            <CountdownTimer targetIso={nextSession.scheduled_at} />
            <span className="text-xs text-slate-400 hidden md:inline">
              · {fmtDate(nextSession.scheduled_at)} · {fmtTime(nextSession.scheduled_at)}
            </span>
          </div>
        </section>
      )}

      {/* HERO */}
      <section className="max-w-7xl mx-auto px-4 pt-10 pb-10 md:pt-16 md:pb-14">
        <div className="grid lg:grid-cols-2 gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-4">
              <Zap className="h-3.5 w-3.5" /> Rotating Lunch &amp; Learn series — Free
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-100">
              Funded and Ready: The DODD Provider Pause Financing Series
            </h1>
            <p className="mt-3 text-lg md:text-xl text-teal-200">
              {series?.subtitle ??
                "Use the pause to become compliant, fundable, and ready for growth."}
            </p>
            <p className="mt-4 text-base text-slate-300">
              Each Lunch &amp; Learn focuses on a different funding or readiness issue current providers, future providers, and independent providers need to understand right now.
            </p>

            {nextSession && (
              <div className="mt-5 flex flex-wrap gap-3 text-sm">
                <span className="inline-flex items-center gap-2 rounded-lg bg-slate-800/80 border border-teal-500/30 px-3 py-1.5 text-teal-100 font-semibold">
                  <Calendar className="h-4 w-4 text-teal-300" /> {fmtDate(nextSession.scheduled_at)}
                </span>
                <span className="inline-flex items-center gap-2 rounded-lg bg-slate-800/80 border border-teal-500/30 px-3 py-1.5 text-teal-100 font-semibold">
                  <Clock className="h-4 w-4 text-teal-300" /> {fmtTime(nextSession.scheduled_at)} ET
                </span>
                <span className="inline-flex items-center gap-2 rounded-lg bg-amber-500/15 border border-amber-400/40 px-3 py-1.5 text-amber-200 font-semibold">
                  <Users className="h-4 w-4" /> {sessions.length} sessions in the series
                </span>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                size="lg"
                onClick={() => openRegister()}
                className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold"
              >
                <Calendar className="h-4 w-4 mr-2" /> Register for the Series — Free
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="border-teal-400 text-teal-200 hover:bg-slate-800 hover:text-teal-100"
              >
                <a href="#schedule">View Upcoming Sessions</a>
              </Button>
            </div>

            <p className="mt-4 text-xs text-slate-500 inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />
              Hosted by Focused Driven Compliance, LLC
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="h-full w-full"
          >
            <PromoVideoPlayer fill />
          </motion.div>
        </div>
      </section>

      {/* FREE TRIAL BANNER */}
      <section className="bg-gradient-to-r from-teal-500/15 via-teal-500/10 to-teal-500/15 border-y border-teal-500/30 py-6">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center gap-4 md:gap-6">
          <div className="h-12 w-12 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
            <Gift className="h-6 w-6" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-lg md:text-xl font-bold text-slate-100">
              Every attendee gets a 15-day free trial of the FocusOS Compliance App
            </h3>
            <p className="text-sm text-slate-300 mt-1">
              No credit card required. Organize documents, track compliance, run mock audits, and monitor readiness.
            </p>
          </div>
          <Button
            onClick={() => openRegister()}
            className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold whitespace-nowrap"
          >
            Claim Free Trial
          </Button>
        </div>
      </section>

      {/* SCHEDULE — 9 rotating sessions */}
      <section id="schedule" className="py-14 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-3">
              <Calendar className="h-3.5 w-3.5" /> 9-session rotating series
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">Upcoming Financing Webinars</h2>
            <p className="mt-3 text-slate-300 max-w-2xl mx-auto">
              Attend one Lunch &amp; Learn or follow the full series. Each session focuses on a different funding or readiness topic.
            </p>
          </div>

          {loading ? (
            <p className="text-center text-slate-400">Loading sessions…</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {sessions.map((s) => {
                const upcoming = new Date(s.scheduled_at).getTime() >= Date.now();
                return (
                  <Card key={s.id} className="bg-slate-900/70 border-slate-800 hover:border-teal-500/40 transition-colors">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2 text-sm font-semibold text-teal-300">
                          <Calendar className="h-4 w-4" />
                          <span>{fmtDate(s.scheduled_at)} · {fmtTime(s.scheduled_at)} ET</span>
                        </div>
                        <Badge
                          className="capitalize border-0 font-bold text-xs"
                          style={{
                            backgroundColor: s.status === "upcoming" ? "rgba(20,184,166,0.15)" : "rgba(30,41,59,0.8)",
                            color: s.status === "upcoming" ? "#5eead4" : "#cbd5e1",
                            border: s.status === "upcoming" ? "1px solid rgba(20,184,166,0.4)" : "1px solid #334155",
                          }}
                        >
                          {s.status === "replay" ? "Replay" : s.status}
                        </Badge>
                      </div>
                      <h3 className="text-lg font-bold text-slate-100 leading-snug mb-1">
                        Session {s.session_number}: {s.title}
                      </h3>
                      {s.focus_area && (
                        <p className="text-xs uppercase tracking-widest font-semibold text-teal-300 mb-3">
                          Focus: {s.focus_area}
                        </p>
                      )}
                      <p className="text-sm text-slate-300 leading-relaxed">{s.description}</p>
                      {s.bonus_text && (
                        <div className="mt-3 px-3 py-2 rounded-md text-sm flex items-start gap-2 bg-amber-500/10 border border-amber-400/30 text-amber-200">
                          <Sparkles className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          <span><strong>Bonus:</strong> {s.bonus_text}</span>
                        </div>
                      )}
                      <div className="mt-5 flex flex-wrap gap-2">
                        {s.status === "replay" && s.replay_url ? (
                          <Button asChild size="sm" className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold">
                            <a href={s.replay_url} target="_blank" rel="noreferrer">Watch Replay</a>
                          </Button>
                        ) : s.status === "closed" ? (
                          <Button size="sm" variant="secondary" disabled>Registration closed</Button>
                        ) : (
                          <Button
                            size="sm"
                            className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold"
                            onClick={() => openRegister(s.id)}
                          >
                            Register <ArrowRight className="h-4 w-4 ml-1" />
                          </Button>
                        )}
                        {upcoming && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-teal-400/40 text-teal-200 hover:bg-slate-800 hover:text-teal-100"
                            onClick={() => addToCalendar(s)}
                          >
                            <Calendar className="h-4 w-4 mr-1" /> Add to calendar
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* WHAT YOU WILL LEARN */}
      <section className="py-14 bg-slate-950/60 border-y border-slate-800">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-3">
              <Target className="h-3.5 w-3.5" /> What you walk away with
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">What You Will Learn</h2>
          </div>
          <Card className="bg-slate-900/70 border-teal-500/20">
            <CardContent className="p-6 md:p-8">
              <ul className="grid sm:grid-cols-2 gap-3">
                {WHAT_YOU_WILL_LEARN.map((item, i) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FUNDING WITHOUT READINESS = RISK */}
      <section className="py-14 bg-gradient-to-br from-amber-950/30 via-slate-950/60 to-slate-900 border-y border-amber-500/30">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-5">
            <div className="rounded-lg p-2.5 bg-amber-500/15 border border-amber-400/40">
              <AlertTriangle className="h-6 w-6 text-amber-300" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">
              Funding Without Readiness Creates Risk
            </h2>
          </div>
          <p className="text-base md:text-lg text-slate-200 leading-relaxed">
            {FUNDING_RISK_COPY}
          </p>
        </div>
      </section>

      {/* WHO IT'S FOR */}
      <section className="py-14">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">Who This Series Is For</h2>
            <p className="mt-3 text-slate-300 max-w-2xl mx-auto">
              Built for the providers using the pause to prepare instead of wait.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {AUDIENCE_TYPES.map((a) => (
              <Card key={a} className="bg-slate-900/60 border-slate-800 hover:border-teal-500/40 transition-colors">
                <CardContent className="p-5 flex items-start gap-3">
                  <div className="rounded-full p-1.5 bg-teal-500/15 shrink-0 mt-0.5">
                    <CheckCircle2 className="h-4 w-4 text-teal-300" />
                  </div>
                  <span className="text-sm font-medium text-slate-100">{a}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED GUEST */}
      <section className="py-14 bg-slate-950/60 border-y border-slate-800">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-3">
              <DollarSign className="h-3.5 w-3.5" /> Featured financing guests
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">Real Lenders. Real Options.</h2>
            <p className="mt-3 text-slate-300 max-w-3xl mx-auto">{GUEST_DEFAULT_COPY}</p>
          </div>
          {nextSession?.guest ? (
            <Card className="max-w-3xl mx-auto bg-slate-900/80 border-teal-500/20">
              <CardContent className="p-6 md:p-8 flex flex-col md:flex-row gap-6">
                {nextSession.guest.photo_url && (
                  <img
                    src={nextSession.guest.photo_url}
                    alt={nextSession.guest.name}
                    className="w-32 h-32 rounded-full object-cover mx-auto md:mx-0 ring-2 ring-teal-400/60"
                  />
                )}
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-slate-100">{nextSession.guest.name}</h3>
                  <p className="text-sm text-teal-200 mt-1">
                    {[nextSession.guest.title, nextSession.guest.company].filter(Boolean).join(" · ")}
                  </p>
                  {nextSession.guest.expertise && (
                    <p className="mt-2 text-sm font-semibold text-teal-300">
                      Expertise: {nextSession.guest.expertise}
                    </p>
                  )}
                  {nextSession.guest.bio && (
                    <p className="mt-3 text-sm text-slate-200 leading-relaxed">{nextSession.guest.bio}</p>
                  )}
                  <p className="mt-4 text-xs text-slate-400 italic">
                    {nextSession.guest.disclaimer_override ??
                      "Funding decisions, approvals, rates, and terms are determined by the funding provider, not Focused Driven Compliance."}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <p className="text-center text-slate-400 italic">
              Guest speakers for upcoming sessions will be announced soon.
            </p>
          )}
        </div>
      </section>

      {/* HOSTS */}
      <section className="py-12 md:py-16">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-teal-300 mb-6 text-center">
            Your Hosts
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Host: Dr. Lyman Montgomery */}
            <Card className="bg-slate-900/80 border-teal-500/20">
              <CardContent className="p-6 md:p-8">
                <Badge className="mb-3 bg-teal-500/15 text-teal-200 border border-teal-500/30 hover:bg-teal-500/15">Host</Badge>
                <div className="flex flex-col items-start gap-4 mb-4">
                  <div className="h-28 w-28 rounded-full overflow-hidden ring-2 ring-teal-400/60 bg-slate-800 shrink-0">
                    <EditableImage
                      contentKey="webinar.fundedAndReady.hostPhoto"
                      src={lymanPhoto.url}
                      alt="Portrait of Dr. Lyman Montgomery"
                      className="block h-full w-full"
                      imgClassName="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-100">Dr. Lyman Montgomery</h3>
                    <p className="text-sm text-teal-200 mt-1">{PAUSE_SERIES.presenter.title}</p>
                    <p className="text-sm text-slate-200 mt-3 italic">
                      "{PAUSE_SERIES.presenter.headline}"
                    </p>
                    <a
                      href={PAUSE_SERIES.presenter.linkedInUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm text-teal-300 hover:text-teal-200"
                    >
                      <Linkedin className="h-4 w-4" /> Connect on LinkedIn
                    </a>
                  </div>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{PAUSE_SERIES.presenter.bio}</p>
              </CardContent>
            </Card>

            {/* Co-Host: Nathan Henry */}
            <Card className="bg-slate-900/80 border-amber-500/20">
              <CardContent className="p-6 md:p-8">
                <Badge className="mb-3 bg-amber-500/15 text-amber-200 border border-amber-500/30 hover:bg-amber-500/15">Co-Host</Badge>
                <div className="flex flex-col items-start gap-4 mb-4">
                  <div className="h-28 w-28 rounded-full ring-2 ring-amber-400/60 bg-gradient-to-br from-amber-500/30 to-amber-700/30 shrink-0 flex items-center justify-center">
                    <span className="text-3xl font-bold text-amber-100">NH</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-100">Mr. Nathan Henry</h3>
                    <p className="text-sm text-amber-200 mt-1">Co-Host · Funding &amp; Provider Readiness</p>
                    <p className="text-sm text-slate-200 mt-3 italic">
                      "Helping providers connect funding readiness with compliance discipline."
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Nathan partners with Dr. Montgomery throughout the series to walk providers through
                  practical funding pathways, lender introductions, and readiness conversations during
                  the DODD pause.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid sm:grid-cols-2 gap-2 mt-6 max-w-3xl mx-auto">
            {PAUSE_SERIES.presenter.credentials.map((c) => (
              <div key={c} className="flex items-center gap-2 rounded-lg bg-slate-800/60 border border-slate-700 px-3 py-2">
                <Award className="h-4 w-4 text-teal-400 shrink-0" />
                <span className="text-sm text-slate-200">{c}</span>
              </div>
            ))}
          </div>

          <div className="text-center mt-6">
            <Button
              onClick={() => openRegister()}
              className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold"
              size="lg"
            >
              Save My Seat
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-gradient-to-b from-slate-950 via-slate-900/80 to-slate-950 border-y border-teal-500/20">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-3">
              <HelpCircle className="h-3.5 w-3.5" /> Common questions
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">Frequently Asked Questions</h2>
          </div>
          <Card className="bg-slate-900/70 border-slate-800">
            <CardContent className="p-2 md:p-4">
              <Accordion type="single" collapsible className="w-full">
                {FAQS.map((f, i) => (
                  <AccordionItem key={i} value={`faq-${i}`} className="border-slate-800">
                    <AccordionTrigger className="text-left text-slate-100 hover:text-teal-200">
                      {f.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-slate-300 leading-relaxed">
                      {f.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* DISCLAIMER */}
      <section className="py-10 bg-slate-950/60 border-y border-slate-800">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            <strong className="text-slate-100">Disclaimer:</strong> {SERIES_DISCLAIMER}
          </p>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-16 bg-gradient-to-br from-teal-900/30 via-slate-900 to-slate-950">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center justify-center rounded-2xl p-4 mb-5 bg-teal-500/15 border border-teal-400/40">
            <TrendingUp className="h-10 w-10 text-teal-300" />
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-slate-100 mb-5">
            Do Not Wait for the Window to Reopen
          </h2>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-8 leading-relaxed">
            The providers who use this pause wisely will not just be waiting. They will be preparing, organizing, documenting, funding, and strengthening their business.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              size="lg"
              onClick={() => openRegister()}
              className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold"
            >
              <Rocket className="h-4 w-4 mr-2" /> Reserve Your Spot
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="border-teal-400 text-teal-200 hover:bg-slate-800 hover:text-teal-100"
            >
              <Link to="/auth?mode=signup&trial=funded-ready">
                <Gift className="h-4 w-4 mr-2" /> Start 15-Day Free Trial
              </Link>
            </Button>
          </div>
          <p className="mt-8 text-base text-teal-200 italic max-w-2xl mx-auto">
            Use the pause to become compliant, fundable, and ready.
          </p>
        </div>
      </section>

      {series && (
        <FundedReadyRegistrationSheet
          open={open}
          onOpenChange={setOpen}
          seriesId={series.id}
          sessions={sessions}
          defaultSessionId={defaultSession}
        />
      )}
    </div>
  );
}
