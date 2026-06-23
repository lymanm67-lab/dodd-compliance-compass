import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight, Calendar, CheckCircle2, Sparkles, Shield, TrendingUp,
  AlertTriangle, Zap, Rocket,
} from "lucide-react";
import { useWebinarSeries, type WebinarSession } from "@/hooks/useWebinarSeries";
import {
  FUNDED_AND_READY_SLUG, WHAT_YOU_WILL_LEARN, AUDIENCE_TYPES,
  SERIES_DISCLAIMER, GUEST_DEFAULT_COPY, FUNDING_RISK_COPY,
} from "@/config/fundedAndReadySeries";
import { FundedReadyRegistrationSheet } from "@/components/fundedAndReady/RegistrationSheet";
import { buildIcs, downloadIcs } from "@/lib/ics";
import { Link } from "react-router-dom";

// Locked palette — Neon Mint on Navy
const NAVY = "#0d1b2a";
const FOREST = "#1b4332";
const MINT = "#2dd4a8";
const MINT_LIGHT = "#73ffb8";

const HEADING = { fontFamily: '"Archivo Black", sans-serif', letterSpacing: "-0.01em" };
const BODY = { fontFamily: '"Hind", sans-serif' };

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });
const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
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
    <div className="min-h-screen" style={{ backgroundColor: NAVY, color: "#f1f5f9", ...BODY }}>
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
        className="relative overflow-hidden"
        style={{
          background: `radial-gradient(1200px 600px at 10% 0%, ${FOREST} 0%, transparent 60%), radial-gradient(900px 500px at 100% 100%, ${MINT}33 0%, transparent 60%), linear-gradient(180deg, ${NAVY} 0%, #0a1622 100%)`,
        }}
      >
        {/* Animated glow orbs */}
        <motion.div
          aria-hidden
          className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-30"
          style={{ backgroundColor: MINT }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.25, 0.4, 0.25] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="absolute -bottom-40 -right-20 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: MINT_LIGHT }}
          animate={{ scale: [1.1, 1, 1.1], opacity: [0.15, 0.3, 0.15] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative max-w-6xl mx-auto px-4 py-20 md:py-28">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Badge
              className="mb-5 border-0 font-bold uppercase tracking-wider text-xs px-3 py-1.5"
              style={{ backgroundColor: MINT, color: NAVY }}
            >
              <Zap className="h-3.5 w-3.5 mr-1.5 inline" /> New Webinar Series — Free
            </Badge>
          </motion.div>

          <motion.h1
            className="text-5xl md:text-7xl leading-[0.95] max-w-4xl"
            style={{ ...HEADING, color: "#ffffff" }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Funded and{" "}
            <span style={{ background: `linear-gradient(135deg, ${MINT} 0%, ${MINT_LIGHT} 100%)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              Ready
            </span>
            : The DODD Provider Pause Financing Series
          </motion.h1>

          <motion.p
            className="mt-6 text-lg md:text-xl max-w-3xl"
            style={{ color: "#cbd5e1" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.6 }}
          >
            {series?.subtitle ??
              "Use the DODD pause season to prepare your provider business, understand your financing options, and become compliant, fundable, and ready for growth."}
          </motion.p>

          {series?.hero_supporting && (
            <p className="mt-4 text-base max-w-3xl" style={{ color: "#94a3b8" }}>
              {series.hero_supporting}
            </p>
          )}

          <motion.div
            className="mt-8 flex flex-col sm:flex-row gap-3"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.5 }}
          >
            <Button
              size="xl"
              className="font-bold border-0 shadow-lg hover:shadow-2xl transition-all hover:-translate-y-0.5"
              style={{ background: `linear-gradient(135deg, ${MINT} 0%, ${MINT_LIGHT} 100%)`, color: NAVY }}
              onClick={() => openRegister()}
            >
              Register for the Series <ArrowRight className="h-5 w-5" />
            </Button>
            <Button
              size="xl"
              asChild
              className="font-semibold border-2 bg-transparent hover:bg-white/10 transition-colors"
              style={{ borderColor: MINT, color: MINT_LIGHT }}
            >
              <a href="#schedule">View Upcoming Topics</a>
            </Button>
          </motion.div>

          <p className="mt-6 text-sm italic" style={{ color: MINT_LIGHT }}>
            Use the pause to become compliant, fundable, and ready.
          </p>
        </div>
      </section>

      {/* SCHEDULE */}
      <section id="schedule" className="py-20" style={{ backgroundColor: "#0a1622" }}>
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={fadeUp}
          >
            <h2 className="text-4xl md:text-5xl text-white" style={HEADING}>
              Upcoming{" "}
              <span style={{ color: MINT }}>Financing</span> Webinars
            </h2>
            <p className="mt-4 max-w-3xl mx-auto text-lg" style={{ color: "#cbd5e1" }}>
              Attend one session or follow the full series. Each webinar focuses on a different
              funding or readiness issue providers need to understand during the DODD pause.
            </p>
          </motion.div>

          {loading ? (
            <p className="text-center" style={{ color: "#94a3b8" }}>Loading sessions…</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {sessions.map((s, i) => {
                const upcoming = new Date(s.scheduled_at).getTime() >= Date.now();
                return (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: (i % 2) * 0.1 }}
                    whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  >
                    <Card
                      className="h-full border-0 overflow-hidden group relative"
                      style={{
                        background: `linear-gradient(160deg, #14253a 0%, #0f1d2e 100%)`,
                        boxShadow: `0 10px 30px -10px rgba(0,0,0,0.5)`,
                      }}
                    >
                      {/* Mint top accent bar */}
                      <div
                        className="h-1 w-full"
                        style={{ background: `linear-gradient(90deg, ${MINT} 0%, ${MINT_LIGHT} 100%)` }}
                      />
                      {/* Hover glow */}
                      <div
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                        style={{ background: `radial-gradient(400px 200px at 50% 0%, ${MINT}1a, transparent 70%)` }}
                      />
                      <CardContent className="p-6 relative">
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: MINT_LIGHT }}>
                            <Calendar className="h-4 w-4" />
                            <span>{fmtDate(s.scheduled_at)} • {fmtTime(s.scheduled_at)}</span>
                          </div>
                          <Badge
                            className="capitalize border-0 font-bold text-xs"
                            style={{
                              backgroundColor: s.status === "upcoming" ? `${MINT}26` : "#1e293b",
                              color: s.status === "upcoming" ? MINT_LIGHT : "#cbd5e1",
                              border: s.status === "upcoming" ? `1px solid ${MINT}66` : "1px solid #334155",
                            }}
                          >
                            {s.status === "replay" ? "Replay" : s.status}
                          </Badge>
                        </div>
                        <h3 className="text-xl leading-snug mb-2 text-white" style={HEADING}>
                          {s.title}
                        </h3>
                        {s.focus_area && (
                          <p className="text-xs uppercase tracking-wider font-bold mb-3" style={{ color: MINT }}>
                            ◆ {s.focus_area}
                          </p>
                        )}
                        <p className="text-sm leading-relaxed" style={{ color: "#cbd5e1" }}>
                          {s.description}
                        </p>
                        {s.bonus_text && (
                          <div
                            className="mt-3 px-3 py-2 rounded-md text-sm font-semibold flex items-start gap-2"
                            style={{ backgroundColor: `${MINT}14`, color: MINT_LIGHT, border: `1px solid ${MINT}33` }}
                          >
                            <Sparkles className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            <span><strong>Bonus:</strong> {s.bonus_text}</span>
                          </div>
                        )}
                        <div className="mt-5 flex flex-wrap gap-2">
                          {s.status === "replay" && s.replay_url ? (
                            <Button asChild size="sm" className="font-bold border-0" style={{ background: `linear-gradient(135deg, ${MINT} 0%, ${MINT_LIGHT} 100%)`, color: NAVY }}>
                              <a href={s.replay_url} target="_blank" rel="noreferrer">Watch Replay</a>
                            </Button>
                          ) : s.status === "closed" ? (
                            <Button size="sm" variant="secondary" disabled>Registration closed</Button>
                          ) : (
                            <Button
                              size="sm"
                              className="font-bold border-0 hover:scale-105 transition-transform"
                              style={{ background: `linear-gradient(135deg, ${MINT} 0%, ${MINT_LIGHT} 100%)`, color: NAVY }}
                              onClick={() => openRegister(s.id)}
                            >
                              Register <ArrowRight className="h-4 w-4 ml-1" />
                            </Button>
                          )}
                          {upcoming && (
                            <Button
                              size="sm"
                              className="font-semibold bg-transparent border hover:bg-white/5"
                              style={{ borderColor: `${MINT}66`, color: MINT_LIGHT }}
                              onClick={() => addToCalendar(s)}
                            >
                              <Calendar className="h-4 w-4 mr-1" /> Add to calendar
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* WHO IT'S FOR */}
      <section className="py-20" style={{ backgroundColor: NAVY }}>
        <div className="max-w-5xl mx-auto px-4">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
            <h2 className="text-4xl md:text-5xl text-center mb-3 text-white" style={HEADING}>
              Who This Series Is <span style={{ color: MINT }}>For</span>
            </h2>
            <p className="text-center mb-12 max-w-3xl mx-auto text-lg" style={{ color: "#cbd5e1" }}>
              Built for the providers using the pause to prepare instead of wait.
            </p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {AUDIENCE_TYPES.map((a, i) => (
              <motion.div
                key={a}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                whileHover={{ scale: 1.03, transition: { duration: 0.2 } }}
                className="rounded-xl p-5 flex items-start gap-3 cursor-default"
                style={{
                  background: `linear-gradient(160deg, #14253a 0%, #0f1d2e 100%)`,
                  border: `1px solid ${MINT}33`,
                }}
              >
                <div className="rounded-full p-1.5 flex-shrink-0" style={{ backgroundColor: `${MINT}26` }}>
                  <CheckCircle2 className="h-4 w-4" style={{ color: MINT_LIGHT }} />
                </div>
                <span className="text-sm font-medium text-white">{a}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT YOU WILL LEARN */}
      <section className="py-20" style={{ backgroundColor: "#0a1622" }}>
        <div className="max-w-5xl mx-auto px-4">
          <motion.h2
            initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}
            className="text-4xl md:text-5xl text-center mb-12 text-white" style={HEADING}
          >
            What You Will <span style={{ color: MINT }}>Learn</span>
          </motion.h2>
          <div className="grid md:grid-cols-2 gap-4">
            {WHAT_YOU_WILL_LEARN.map((item, i) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.4, delay: i * 0.04 }}
                whileHover={{ x: 4, transition: { duration: 0.2 } }}
                className="flex items-start gap-3 p-5 rounded-xl"
                style={{
                  background: `linear-gradient(160deg, #14253a 0%, #0f1d2e 100%)`,
                  border: `1px solid ${MINT}26`,
                }}
              >
                <Sparkles className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: MINT_LIGHT }} />
                <span className="text-sm leading-relaxed text-white">{item}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FUNDING WITHOUT READINESS */}
      <section
        className="py-20 relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${FOREST} 0%, ${NAVY} 100%)` }}
      >
        <motion.div
          aria-hidden
          className="absolute top-1/2 left-1/4 w-72 h-72 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: MINT }}
          animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="relative max-w-4xl mx-auto px-4">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
            <div className="flex items-center gap-3 mb-5">
              <div className="rounded-lg p-2.5" style={{ backgroundColor: `${MINT}26`, border: `1px solid ${MINT}66` }}>
                <AlertTriangle className="h-6 w-6" style={{ color: MINT_LIGHT }} />
              </div>
              <h2 className="text-3xl md:text-4xl text-white" style={HEADING}>
                Funding Without Readiness Creates Risk
              </h2>
            </div>
            <p className="text-lg leading-relaxed" style={{ color: "#e2e8f0" }}>
              {FUNDING_RISK_COPY}
            </p>
          </motion.div>
        </div>
      </section>

      {/* FEATURED GUEST */}
      <section className="py-20" style={{ backgroundColor: NAVY }}>
        <div className="max-w-5xl mx-auto px-4">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
            <h2 className="text-4xl md:text-5xl text-center mb-3 text-white" style={HEADING}>
              Featured <span style={{ color: MINT }}>Financing</span> Guest
            </h2>
            <p className="text-center mb-10 max-w-3xl mx-auto" style={{ color: "#cbd5e1" }}>
              {GUEST_DEFAULT_COPY}
            </p>
          </motion.div>
          {nextSession?.guest ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <Card
                className="max-w-3xl mx-auto border-0 overflow-hidden"
                style={{
                  background: `linear-gradient(160deg, #14253a 0%, #0f1d2e 100%)`,
                  border: `1px solid ${MINT}40`,
                }}
              >
                <CardContent className="p-8 flex flex-col md:flex-row gap-6">
                  {nextSession.guest.photo_url && (
                    <img
                      src={nextSession.guest.photo_url}
                      alt={nextSession.guest.name}
                      className="w-32 h-32 rounded-full object-cover mx-auto md:mx-0"
                      style={{ border: `3px solid ${MINT}` }}
                    />
                  )}
                  <div className="flex-1">
                    <h3 className="text-2xl text-white" style={HEADING}>
                      {nextSession.guest.name}
                    </h3>
                    <p className="text-sm" style={{ color: "#cbd5e1" }}>
                      {[nextSession.guest.title, nextSession.guest.company].filter(Boolean).join(" • ")}
                    </p>
                    {nextSession.guest.expertise && (
                      <p className="mt-2 text-sm font-bold" style={{ color: MINT_LIGHT }}>
                        Expertise: {nextSession.guest.expertise}
                      </p>
                    )}
                    {nextSession.guest.bio && (
                      <p className="mt-3 text-sm leading-relaxed" style={{ color: "#e2e8f0" }}>
                        {nextSession.guest.bio}
                      </p>
                    )}
                    {nextSession.guest.contact_url && (
                      <Button asChild variant="link" className="px-0 font-semibold" style={{ color: MINT }}>
                        <a href={nextSession.guest.contact_url} target="_blank" rel="noreferrer">
                          Learn more →
                        </a>
                      </Button>
                    )}
                    <p className="mt-4 text-xs italic" style={{ color: "#94a3b8" }}>
                      {nextSession.guest.disclaimer_override ??
                        "Funding decisions, approvals, rates, and terms are determined by the funding provider, not Focused Driven Compliance."}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <p className="text-center italic" style={{ color: "#94a3b8" }}>
              Guest speaker for the next session will be announced soon.
            </p>
          )}
        </div>
      </section>

      {/* FOCUSOS TRIAL */}
      <section className="py-20" style={{ backgroundColor: "#0a1622" }}>
        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}
          className="max-w-4xl mx-auto px-4 text-center"
        >
          <div className="inline-flex rounded-2xl p-4 mb-5" style={{ background: `linear-gradient(135deg, ${MINT}33 0%, ${MINT_LIGHT}1a 100%)`, border: `1px solid ${MINT}66` }}>
            <Shield className="h-10 w-10" style={{ color: MINT_LIGHT }} />
          </div>
          <h2 className="text-4xl md:text-5xl mb-4 text-white" style={HEADING}>
            Get Ready With <span style={{ color: MINT }}>FocusOS</span>
          </h2>
          <p className="max-w-2xl mx-auto mb-7 leading-relaxed text-lg" style={{ color: "#cbd5e1" }}>
            Every webinar attendee receives a 15-day free trial of the FocusOS Compliance App.
            Organize provider documents, track compliance tasks, prepare for mock audits, monitor
            readiness, and strengthen your operational foundation during the DODD pause.
          </p>
          <Button
            asChild
            size="xl"
            className="font-bold border-0 shadow-lg hover:shadow-2xl hover:-translate-y-0.5 transition-all"
            style={{ background: `linear-gradient(135deg, ${MINT} 0%, ${MINT_LIGHT} 100%)`, color: NAVY }}
          >
            <Link to="/auth?mode=signup&trial=funded-ready">
              <Rocket className="h-5 w-5 mr-1" /> Start Your 15-Day Free Trial
            </Link>
          </Button>
          <p className="mt-4 text-sm" style={{ color: "#94a3b8" }}>No credit card required.</p>
        </motion.div>
      </section>

      {/* DISCLAIMER */}
      <section className="py-10" style={{ backgroundColor: NAVY, borderTop: `1px solid #1e293b`, borderBottom: `1px solid #1e293b` }}>
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-sm leading-relaxed" style={{ color: "#cbd5e1" }}>
            <strong className="text-white">Disclaimer:</strong> {SERIES_DISCLAIMER}
          </p>
        </div>
      </section>

      {/* FINAL CTA */}
      <section
        className="py-24 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${NAVY} 0%, ${FOREST} 60%, #0d4f3a 100%)`,
        }}
      >
        <motion.div
          aria-hidden
          className="absolute -top-20 -right-20 w-96 h-96 rounded-full blur-3xl opacity-25"
          style={{ backgroundColor: MINT }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}
          className="relative max-w-4xl mx-auto px-4 text-center"
        >
          <div className="inline-flex rounded-2xl p-4 mb-5" style={{ background: `linear-gradient(135deg, ${MINT} 0%, ${MINT_LIGHT} 100%)` }}>
            <TrendingUp className="h-10 w-10" style={{ color: NAVY }} />
          </div>
          <h2 className="text-4xl md:text-6xl mb-5 text-white" style={HEADING}>
            Do Not Wait for the{" "}
            <span style={{ background: `linear-gradient(135deg, ${MINT} 0%, ${MINT_LIGHT} 100%)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              Window
            </span>{" "}
            to Reopen
          </h2>
          <p className="text-lg max-w-2xl mx-auto mb-8 leading-relaxed" style={{ color: "#e2e8f0" }}>
            The providers who use this pause wisely will not just be waiting. They will be
            preparing, organizing, documenting, funding, and strengthening their business. If you
            want to be ready when the next opportunity opens, this series was built for you.
          </p>
          <Button
            size="xl"
            className="font-bold border-0 shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all"
            style={{ background: `linear-gradient(135deg, ${MINT} 0%, ${MINT_LIGHT} 100%)`, color: NAVY }}
            onClick={() => openRegister()}
          >
            Reserve Your Spot <ArrowRight className="h-5 w-5" />
          </Button>
          <p className="mt-8 text-base italic max-w-2xl mx-auto" style={{ color: MINT_LIGHT }}>
            When the pause lifts, will your provider business still be trying to figure things out —
            or will you already be funded and ready?
          </p>
        </motion.div>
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
