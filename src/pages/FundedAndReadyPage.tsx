import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight, Calendar, CheckCircle2, Sparkles, Shield, TrendingUp, AlertTriangle,
} from "lucide-react";
import { useWebinarSeries, type WebinarSession } from "@/hooks/useWebinarSeries";
import {
  FUNDED_AND_READY_SLUG, WHAT_YOU_WILL_LEARN, AUDIENCE_TYPES,
  SERIES_DISCLAIMER, GUEST_DEFAULT_COPY, FUNDING_RISK_COPY,
} from "@/config/fundedAndReadySeries";
import { FundedReadyRegistrationSheet } from "@/components/fundedAndReady/RegistrationSheet";
import { buildIcs, downloadIcs } from "@/lib/ics";
import { Link } from "react-router-dom";

const NAVY = "#0c2340";
const TEAL = "#2d8a9e";
const GOLD = "#c9a84c";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });

const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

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
    <div className="min-h-screen bg-white text-slate-900">
      <Helmet>
        <title>Funded and Ready: DODD Provider Pause Financing Series</title>
        <meta
          name="description"
          content="A rotating webinar series helping Ohio DODD providers become compliant, fundable, and ready for growth during the provider pause."
        />
        <link rel="canonical" href="https://focusosapp.com/webinars/funded-and-ready" />
      </Helmet>

      {/* HERO */}
      <section
        className="relative overflow-hidden text-white"
        style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #14365a 50%, ${TEAL} 100%)` }}
      >
        <div className="max-w-6xl mx-auto px-4 py-20 md:py-28">
          <Badge
            className="mb-5 border-0 text-slate-900"
            style={{ backgroundColor: GOLD }}
          >
            New Webinar Series — Free to Attend
          </Badge>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight max-w-4xl">
            Funded and Ready: The DODD Provider Pause Financing Series
          </h1>
          <p className="mt-5 text-lg md:text-xl text-white/90 max-w-3xl">
            {series?.subtitle ??
              "Use the DODD pause season to prepare your provider business, understand your financing options, and become compliant, fundable, and ready for growth."}
          </p>
          <p className="mt-4 text-base text-white/80 max-w-3xl">
            {series?.hero_supporting}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Button
              size="xl"
              className="text-slate-900 hover:opacity-90"
              style={{ backgroundColor: GOLD }}
              onClick={() => openRegister()}
            >
              Register for the Webinar Series <ArrowRight className="h-5 w-5" />
            </Button>
            <Button
              size="xl"
              variant="heroOutline"
              asChild
            >
              <a href="#schedule">View Upcoming Topics</a>
            </Button>
          </div>
          <p className="mt-6 text-sm text-white/70 italic">
            Use the pause to become compliant, fundable, and ready.
          </p>
        </div>
      </section>

      {/* SCHEDULE */}
      <section id="schedule" className="py-16 md:py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold" style={{ color: NAVY }}>
              Upcoming Financing Webinars
            </h2>
            <p className="mt-3 text-slate-700 max-w-3xl mx-auto">
              Attend one session or follow the full series. Each webinar focuses on a different
              funding or readiness issue providers need to understand during the DODD pause.
            </p>
          </div>

          {loading ? (
            <p className="text-center text-slate-600">Loading sessions…</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {sessions.map((s) => {
                const upcoming = new Date(s.scheduled_at).getTime() >= Date.now();
                return (
                  <Card key={s.id} className="bg-white border border-slate-200 shadow-sm hover:shadow-lg transition-shadow">
                    <CardContent className="p-6 bg-white rounded-lg">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: TEAL }}>
                          <Calendar className="h-4 w-4" />
                          <span className="text-slate-900">{fmtDate(s.scheduled_at)} • {fmtTime(s.scheduled_at)}</span>
                        </div>
                        <Badge
                          className="capitalize text-white border-0"
                          style={{ backgroundColor: s.status === "upcoming" ? NAVY : "#475569" }}
                        >
                          {s.status === "replay" ? "Replay available" : s.status}
                        </Badge>
                      </div>
                      <h3 className="text-lg font-bold leading-snug mb-1" style={{ color: NAVY }}>
                        {s.title}
                      </h3>
                      {s.focus_area && (
                        <p className="text-xs uppercase tracking-wide font-semibold text-slate-600 mb-2">
                          Focus: {s.focus_area}
                        </p>
                      )}
                      <p className="text-sm text-slate-800 leading-relaxed">{s.description}</p>
                      {s.bonus_text && (
                        <p className="mt-2 text-sm font-semibold" style={{ color: "#a07d2c" }}>
                          Bonus: {s.bonus_text}
                        </p>
                      )}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {s.status === "replay" && s.replay_url ? (
                          <Button asChild size="sm" className="text-white" style={{ backgroundColor: NAVY }}>
                            <a href={s.replay_url} target="_blank" rel="noreferrer">Watch Replay</a>
                          </Button>
                        ) : s.status === "closed" ? (
                          <Button size="sm" variant="secondary" disabled>Registration closed</Button>
                        ) : (
                          <Button size="sm" className="text-white" style={{ backgroundColor: NAVY }} onClick={() => openRegister(s.id)}>
                            Register
                          </Button>
                        )}
                        {upcoming && (
                          <Button size="sm" variant="outline" className="border-slate-300 text-slate-900 bg-white hover:bg-slate-100" onClick={() => addToCalendar(s)}>
                            Add to calendar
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

      {/* WHO IT'S FOR */}
      <section className="py-16 md:py-20">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-3" style={{ color: NAVY }}>
            Who This Series Is For
          </h2>
          <p className="text-center text-slate-700 mb-10 max-w-3xl mx-auto">
            Built for the providers using the pause to prepare instead of wait.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {AUDIENCE_TYPES.map((a) => (
              <div
                key={a}
                className="rounded-lg border border-slate-200 p-4 flex items-start gap-3 bg-white shadow-sm"
              >
                <CheckCircle2 className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: TEAL }} />
                <span className="text-sm font-medium text-slate-900">{a}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT YOU WILL LEARN */}
      <section className="py-16 md:py-20 bg-slate-50">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-10" style={{ color: NAVY }}>
            What You Will Learn
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {WHAT_YOU_WILL_LEARN.map((item) => (
              <div key={item} className="flex items-start gap-3 p-4 rounded-lg bg-white border border-slate-200 shadow-sm">
                <Sparkles className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: "#a07d2c" }} />
                <span className="text-sm text-slate-900 leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FUNDING WITHOUT READINESS = RISK */}
      <section className="py-16 md:py-20" style={{ backgroundColor: NAVY }}>
        <div className="max-w-4xl mx-auto px-4 text-white">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="h-7 w-7" style={{ color: GOLD }} />
            <h2 className="text-2xl md:text-3xl font-bold">
              Funding Without Readiness Creates Risk
            </h2>
          </div>
          <p className="text-base md:text-lg text-white/90 leading-relaxed">
            {FUNDING_RISK_COPY}
          </p>
        </div>
      </section>

      {/* FEATURED GUEST */}
      <section className="py-16 md:py-20">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-3" style={{ color: NAVY }}>
            Featured Financing Guest
          </h2>
          <p className="text-center text-slate-700 mb-8 max-w-3xl mx-auto">
            {GUEST_DEFAULT_COPY}
          </p>
          {nextSession?.guest ? (
            <Card className="max-w-3xl mx-auto bg-white border border-slate-200 shadow-sm">
              <CardContent className="p-6 flex flex-col md:flex-row gap-6 bg-white rounded-lg">
                {nextSession.guest.photo_url && (
                  <img
                    src={nextSession.guest.photo_url}
                    alt={nextSession.guest.name}
                    className="w-32 h-32 rounded-full object-cover mx-auto md:mx-0"
                  />
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-bold" style={{ color: NAVY }}>
                    {nextSession.guest.name}
                  </h3>
                  <p className="text-sm text-slate-700">
                    {[nextSession.guest.title, nextSession.guest.company].filter(Boolean).join(" • ")}
                  </p>
                  {nextSession.guest.expertise && (
                    <p className="mt-2 text-sm font-semibold" style={{ color: TEAL }}>
                      Expertise: {nextSession.guest.expertise}
                    </p>
                  )}
                  {nextSession.guest.bio && (
                    <p className="mt-3 text-sm text-slate-800 leading-relaxed">
                      {nextSession.guest.bio}
                    </p>
                  )}
                  {nextSession.guest.contact_url && (
                    <Button asChild variant="link" className="px-0" style={{ color: TEAL }}>
                      <a href={nextSession.guest.contact_url} target="_blank" rel="noreferrer">
                        Learn more →
                      </a>
                    </Button>
                  )}
                  <p className="mt-4 text-xs text-slate-600 italic">
                    {nextSession.guest.disclaimer_override ??
                      "Funding decisions, approvals, rates, and terms are determined by the funding provider, not Focused Driven Compliance."}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <p className="text-center text-slate-600 italic">
              Guest speaker for the next session will be announced soon.
            </p>
          )}
        </div>
      </section>

      {/* FOCUSOS TRIAL */}
      <section className="py-16 md:py-20 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Shield className="h-12 w-12 mx-auto mb-4" style={{ color: TEAL }} />
          <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: NAVY }}>
            Get Ready With FocusOS
          </h2>
          <p className="text-slate-700 max-w-2xl mx-auto mb-6 leading-relaxed">
            Every webinar attendee will receive access to a 15-day free trial of the FocusOS
            Compliance App. Use FocusOS to organize provider documents, track compliance tasks,
            prepare for mock audits, monitor readiness, and strengthen your operational foundation
            during the DODD pause.
          </p>
          <Button asChild size="xl" className="text-white" style={{ backgroundColor: NAVY }}>
            <Link to="/auth?mode=signup&trial=funded-ready">Start Your 15-Day Free Trial</Link>
          </Button>
          <p className="mt-3 text-sm text-slate-600">No credit card required.</p>
        </div>
      </section>

      {/* DISCLAIMER */}
      <section className="py-10 bg-white border-y border-slate-200">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong className="text-slate-900">Disclaimer:</strong> {SERIES_DISCLAIMER}
          </p>
        </div>
      </section>

      {/* FINAL CTA */}
      <section
        className="py-20 text-white"
        style={{ background: `linear-gradient(135deg, ${NAVY} 0%, ${TEAL} 100%)` }}
      >
        <div className="max-w-4xl mx-auto px-4 text-center">
          <TrendingUp className="h-12 w-12 mx-auto mb-5" style={{ color: GOLD }} />
          <h2 className="text-3xl md:text-5xl font-extrabold mb-5">
            Do Not Wait for the Window to Reopen
          </h2>
          <p className="text-lg text-white/90 max-w-2xl mx-auto mb-8 leading-relaxed">
            The providers who use this pause wisely will not just be waiting. They will be
            preparing, organizing, documenting, funding, and strengthening their business. If you
            want to be ready when the next opportunity opens, this series was built for you.
          </p>
          <Button
            size="xl"
            className="text-slate-900 hover:opacity-90"
            style={{ backgroundColor: GOLD }}
            onClick={() => openRegister()}
          >
            Reserve Your Spot <ArrowRight className="h-5 w-5" />
          </Button>
          <p className="mt-8 text-base text-white/80 italic max-w-2xl mx-auto">
            When the pause lifts, will your provider business still be trying to figure things out,
            or will you already be funded and ready?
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
