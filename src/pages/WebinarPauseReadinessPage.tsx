import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Calendar, ShieldCheck, ClipboardList, BarChart3, Sparkles,
  ArrowRight, CheckCircle2, AlertTriangle, Building2, BookOpen,
  TrendingUp, FolderLock, Target, Phone, Clock, User,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { WebinarRegistrationForm } from "@/components/pauseWebinar/WebinarRegistrationForm";
import { ComplianceDisclaimer } from "@/components/pauseWebinar/ComplianceDisclaimer";
import { PromoVideoPlayer } from "@/components/pauseWebinar/PromoVideoPlayer";
import lymanPhoto from "@/assets/lyman-montgomery.png.asset.json";
import {
  WEBINAR_SERIES, PAIN_POINTS, OPPORTUNITY_PILLARS, WEBINAR_MODULES, MASTERCLASS_OFFER,
} from "@/config/pauseWebinar";

const TOOL_CARDS = [
  { icon: ClipboardList, title: "Provider Pause Readiness Checklist", body: "Track preparation steps across 9 categories, from training to billing to business foundation.", to: "/pause-readiness/checklist" },
  { icon: FolderLock, title: "Compliance File Organizer", body: "Securely upload and categorize training, background check, policy, and certification documents.", to: "/pause-readiness/vault" },
  { icon: BarChart3, title: "Provider Readiness Score", body: "Get a 0-100 readiness percentage with category-level breakdown and a confidence level.", to: "/pause-readiness/checklist" },
  { icon: Target, title: "Action Plan Generator", body: "Auto-generate your top 3 priorities, documents to gather, and trainings to complete.", to: "/pause-readiness/checklist" },
];

const COPY_BLOCKS = [
  "The pause is temporary. Your preparation should start now.",
  "Do not wait until applications reopen to get organized. Use this time to build your provider readiness file.",
  "Current providers have something valuable to protect. Future providers have time to prepare. Both need a plan.",
  "A stronger provider business starts with better documentation, clearer systems, and consistent compliance habits.",
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: WEBINAR_MODULES.map((m) => ({
    "@type": "Question",
    name: `Session ${m.n}: ${m.title}`,
    acceptedAnswer: { "@type": "Answer", text: m.description },
  })),
};

export default function WebinarPauseReadinessPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-slate-100">
      <Helmet>
        <title>DODD Provider Pause Readiness Webinar (90 Min) | FocusOS</title>
        <meta name="description" content="Prepare for the DODD Provider Pause with compliance readiness tools, documentation checklists, provider education, and business preparation support from FocusOS." />
        <link rel="canonical" href="https://focusosapp.com/webinars/dodd-pause-readiness" />
        <meta property="og:title" content="DODD Provider Pause Readiness 90-Minute Webinar" />
        <meta property="og:description" content="Use the pause to prepare, protect, and position your provider business." />
        <meta property="og:url" content="https://focusosapp.com/webinars/dodd-pause-readiness" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
      </Helmet>

      {/* HERO */}
      <section className="max-w-7xl mx-auto px-4 pt-12 pb-12 md:pt-20 md:pb-16">
        <div className="grid lg:grid-cols-2 gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-4">
              <AlertTriangle className="h-3.5 w-3.5" /> Live 90-minute webinar
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-100">
              {WEBINAR_SERIES.title}
            </h1>
            <p className="mt-3 text-lg md:text-xl text-teal-200">
              {WEBINAR_SERIES.subtitle}
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm">
              <span className="inline-flex items-center gap-2 rounded-lg bg-slate-800/80 border border-teal-500/30 px-3 py-1.5 text-teal-100 font-semibold">
                <Calendar className="h-4 w-4 text-teal-300" /> {WEBINAR_SERIES.date}
              </span>
              <span className="inline-flex items-center gap-2 rounded-lg bg-slate-800/80 border border-teal-500/30 px-3 py-1.5 text-teal-100 font-semibold">
                <Clock className="h-4 w-4 text-teal-300" /> {WEBINAR_SERIES.time}
              </span>
              <span className="inline-flex items-center gap-2 rounded-lg bg-slate-800/80 border border-teal-500/30 px-3 py-1.5 text-teal-100 font-semibold">
                <User className="h-4 w-4 text-teal-300" /> {WEBINAR_SERIES.presenter.name}
              </span>
            </div>
            <p className="mt-4 text-base text-slate-300">
              The pause may delay applications, but it should not delay preparation. Learn how to protect your provider business, organize your compliance files, and prepare for what comes next.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" asChild className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold">
                <a href="#register"><Calendar className="h-4 w-4 mr-2" /> Register Now</a>
              </Button>
              <Button size="lg" variant="outline" asChild className="border-teal-400 text-teal-200 hover:bg-slate-800 hover:text-teal-100">
                <Link to={WEBINAR_SERIES.bookCallUrl}><Phone className="h-4 w-4 mr-2" /> Book a Readiness Call</Link>
              </Button>
            </div>
            <p className="mt-5 text-sm text-slate-400 inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-teal-400" />
              Hosted by Focused Driven Compliance, LLC
            </p>
          </motion.div>

          {/* Hero right: promo video — matches left column height */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col h-full min-h-[420px]"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-3 self-start">
              <Sparkles className="h-3.5 w-3.5" /> Watch the 30-second promo
            </div>
            <div className="flex-1 min-h-0">
              <PromoVideoPlayer fill />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Narration plays via your browser. Click the speaker icon to mute.
            </p>
          </motion.div>
        </div>
      </section>

      {/* PRESENTER */}
      <section className="py-12 md:py-16 bg-slate-950/60 border-y border-slate-800">
        <div className="max-w-3xl mx-auto px-4">
          <div>

            <Card className="bg-slate-900/80 border-teal-500/20">
              <CardContent className="p-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-teal-300 mb-3">
                  Your Presenter
                </div>
                <div className="flex items-center gap-5 mb-4">
                  <div className="h-28 w-28 rounded-full overflow-hidden ring-2 ring-teal-400/60 bg-slate-800 shrink-0">
                    <img
                      src={lymanPhoto.url}
                      alt="Dr. Lyman Montgomery"
                      className="h-full w-full object-cover object-top"
                      loading="lazy"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-100">{WEBINAR_SERIES.presenter.name}</h3>
                    <p className="text-sm text-teal-200">{WEBINAR_SERIES.presenter.title}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {WEBINAR_SERIES.presenter.bio}
                </p>
                <div className="mt-5 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-200">
                    <Calendar className="h-4 w-4 text-teal-400" />
                    <span className="font-semibold">{WEBINAR_SERIES.date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-200">
                    <Clock className="h-4 w-4 text-teal-400" />
                    <span className="font-semibold">{WEBINAR_SERIES.time}</span>
                  </div>
                </div>
                <Button asChild className="w-full mt-5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold">
                  <a href="#register">Save My Seat</a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section className="bg-slate-950/60 py-14 border-y border-slate-800">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">The Provider Pause Has Created Confusion</h2>
            <p className="mt-3 text-slate-300 max-w-2xl mx-auto">
              Many providers are unsure what the pause means, whether they can still operate, how to prepare, and what steps they should take now.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PAIN_POINTS.map((p, i) => (
              <Card key={i} className="bg-slate-900/60 border-slate-800">
                <CardContent className="p-5 flex gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-200">{p}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* OPPORTUNITY */}
      <section className="py-14">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">This Is Not Just a Pause. It Is a Preparation Window.</h2>
            <p className="mt-3 text-slate-300 max-w-3xl mx-auto">
              The providers who use this time wisely can come out stronger, more organized, and better prepared. FocusOS will help you turn confusion into a clear action plan.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {OPPORTUNITY_PILLARS.map((p, i) => {
              const Icon = [Building2, ShieldCheck, TrendingUp][i];
              return (
                <Card key={p.title} className="bg-slate-900/60 border-slate-800">
                  <CardContent className="p-6">
                    <div className="h-10 w-10 rounded-lg bg-teal-500/15 text-teal-300 flex items-center justify-center mb-3">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-100 mb-1">{p.title}</h3>
                    <p className="text-sm text-slate-300">{p.body}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* PULL QUOTE */}
      <section className="bg-slate-950 text-slate-100 py-10 border-y border-slate-800">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Sparkles className="h-6 w-6 text-teal-400 mx-auto mb-3" />
          <p className="text-xl md:text-2xl font-medium">"{COPY_BLOCKS[0]}"</p>
        </div>
      </section>

      {/* MODULES */}
      <section className="py-14">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">What You Will Learn in 90 Minutes</h2>
            <p className="mt-3 text-slate-300">Five focused segments packed into one live webinar — designed to move you from confusion to clarity.</p>
          </div>
          <div className="space-y-4">
            {WEBINAR_MODULES.map((m) => (
              <Card key={m.n} className="bg-slate-900/60 border-slate-800">
                <CardContent className="p-5 flex gap-4">
                  <div className="h-12 w-12 rounded-lg bg-teal-500/15 text-teal-300 flex items-center justify-center font-bold text-lg shrink-0">
                    {m.n}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-100">{m.title}</h3>
                    <p className="text-sm text-slate-300 mt-1">{m.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* TOOLS */}
      <section className="py-14 bg-slate-950/60 border-y border-slate-800">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">Built-In Readiness Tools</h2>
            <p className="mt-3 text-slate-300 max-w-2xl mx-auto">Every registrant gets access to FocusOS readiness tools to put what you learn into action.</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {TOOL_CARDS.map((t) => (
              <Card key={t.title} className="bg-slate-900/60 border-slate-800 hover:border-teal-500/40 transition-colors">
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-lg bg-teal-500/15 text-teal-300 flex items-center justify-center mb-3">
                    <t.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-100">{t.title}</h3>
                  <p className="text-sm text-slate-300 mt-2">{t.body}</p>
                  <Button asChild variant="link" className="px-0 mt-2 text-teal-300 hover:text-teal-200">
                    <Link to={t.to}>Open tool <ArrowRight className="h-4 w-4 ml-1" /></Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* MID COPY BLOCK */}
      <section className="bg-teal-500/5 py-12 border-y border-teal-500/20">
        <div className="max-w-4xl mx-auto px-4 grid sm:grid-cols-2 gap-6">
          {COPY_BLOCKS.slice(1).map((c, i) => (
            <p key={i} className="text-base text-slate-200 leading-relaxed">
              <CheckCircle2 className="h-5 w-5 text-teal-400 inline mr-2" />
              {c}
            </p>
          ))}
        </div>
      </section>

      {/* MASTERCLASS OFFER */}
      <section className="py-16 bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950/40 border-y border-teal-500/30">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-3">
              <Sparkles className="h-3.5 w-3.5" /> Exclusive offer for webinar attendees
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">{MASTERCLASS_OFFER.title}</h2>
            <p className="mt-2 text-teal-200 font-semibold">{MASTERCLASS_OFFER.length}</p>
            <p className="mt-4 text-slate-300 max-w-2xl mx-auto">{MASTERCLASS_OFFER.promise}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {MASTERCLASS_OFFER.days.map((d) => (
              <Card key={d.n} className="bg-slate-900/70 border-teal-500/30">
                <CardContent className="p-6">
                  <div className="text-xs uppercase tracking-widest text-teal-300 font-bold mb-2">Day {d.n}</div>
                  <h3 className="text-xl font-bold text-slate-100">{d.title}</h3>
                  <p className="text-sm text-slate-300 mt-2">{d.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="text-center text-sm text-slate-400 mt-6">
            Masterclass details and enrollment shared live during the webinar.
          </p>
        </div>
      </section>

      {/* REGISTRATION FORM */}
      <section id="register" className="py-16 bg-slate-950 border-y border-teal-500/20 scroll-mt-20">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-3">
              <Calendar className="h-3.5 w-3.5" /> Register for the live webinar
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">Save Your Seat</h2>
            <p className="mt-3 text-slate-300">
              Free 90-minute webinar on Zoom · {WEBINAR_SERIES.date} · {WEBINAR_SERIES.time}. Replay included. After you register, the Zoom room opens automatically.
            </p>
          </div>
          <Card className="bg-slate-900/80 shadow-xl border-teal-500/20 backdrop-blur">
            <CardContent className="p-6 md:p-8">
              <WebinarRegistrationForm />
            </CardContent>
          </Card>
        </div>
      </section>


      {/* FINAL CTA */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <BookOpen className="h-10 w-10 text-teal-400 mx-auto mb-4" />
          <h2 className="text-3xl md:text-4xl font-bold text-slate-100">Use the Pause Wisely</h2>
          <p className="mt-4 text-slate-300 text-lg">
            Whether you are already certified or preparing for the next opportunity to apply, this 90-minute webinar will help you move with clarity, confidence, and compliance awareness.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 justify-center">
            <Button size="lg" asChild className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold">
              <a href="#register">Register for the Webinar</a>
            </Button>
            <Button size="lg" variant="outline" asChild className="border-teal-400 text-teal-200 hover:bg-slate-800 hover:text-teal-100">
              <Link to={WEBINAR_SERIES.bookCallUrl}><Phone className="h-4 w-4 mr-2" /> Book a Provider Pause Readiness Call</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="pb-14">
        <div className="max-w-4xl mx-auto px-4">
          <ComplianceDisclaimer />
        </div>
      </section>
    </div>
  );
}
