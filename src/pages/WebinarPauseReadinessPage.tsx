import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Calendar, ShieldCheck, ClipboardList, BarChart3, Sparkles,
  ArrowRight, CheckCircle2, AlertTriangle, Building2, BookOpen,
  TrendingUp, FolderLock, Target, Phone, Clock, User, Users,
  Award, Linkedin, XCircle, Gift, Star, HelpCircle, Zap,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { WebinarRegistrationForm } from "@/components/pauseWebinar/WebinarRegistrationForm";
import { ComplianceDisclaimer } from "@/components/pauseWebinar/ComplianceDisclaimer";
import { PromoVideoPlayer } from "@/components/pauseWebinar/PromoVideoPlayer";
import { CountdownTimer } from "@/components/pauseWebinar/CountdownTimer";
import { StickyRegisterBar } from "@/components/pauseWebinar/StickyRegisterBar";
import { LazyImage } from "@/components/LazyImage";
import lymanPhoto from "@/assets/lyman-montgomery.png.asset.json";
import caregiverHero from "@/assets/webinar-caregiver-hero.jpg";
import familySupport from "@/assets/webinar-family-support.jpg";
import preparedProvider from "@/assets/webinar-prepared-provider.jpg";
import hopefulWalk from "@/assets/webinar-hopeful-walk.jpg";
import doctorVisit from "@/assets/webinar-doctor-visit.jpg";
import {
  WEBINAR_SERIES, PAIN_POINTS, OPPORTUNITY_PILLARS, WEBINAR_MODULES, MASTERCLASS_OFFER,
  FREE_TRIAL_OFFER, TRUST_STATS, OUTCOMES, WHO_FOR, TESTIMONIALS, FAQS, MASTERCLASS_BONUSES,
  LEGISLATION_ALERT, LEGISLATION_WHY_NOW, WEBINAR_COVERAGE, BONUS_SESSION, URGENCY_BLOCK, LEGISLATION_FAQS,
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

const ALL_FAQS = [...LEGISLATION_FAQS, ...FAQS];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: ALL_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const seatsClaimed = WEBINAR_SERIES.seatsClaimedBase;
const seatsLeft = Math.max(0, WEBINAR_SERIES.seatCap - seatsClaimed);

export default function WebinarPauseReadinessPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-slate-100 pb-20">
      <Helmet>
        <title>DODD Provider Pause Readiness Webinar (90 Min) | FocusOS</title>
        <meta name="description" content="Free 90-min DODD Provider Pause webinar June 23. Get a 15-day FocusOS Compliance App trial, readiness checklist, and 90-day action plan." />
        <link rel="canonical" href="https://focusosapp.com/webinars/dodd-pause-readiness" />
        <meta property="og:title" content="DODD Provider Pause Readiness 90-Minute Webinar" />
        <meta property="og:description" content="Use the pause to prepare, protect, and position your provider business. Includes 15-day FocusOS trial." />
        <meta property="og:url" content="https://focusosapp.com/webinars/dodd-pause-readiness" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
      </Helmet>

      {/* COUNTDOWN BAR */}
      <section className="bg-slate-950/80 border-b border-teal-500/20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5">
          <span className="text-xs uppercase tracking-widest text-teal-300 font-bold">Webinar starts in</span>
          <CountdownTimer targetIso={WEBINAR_SERIES.startsAtIso} />
        </div>
      </section>

      {/* HERO */}
      <section className="max-w-7xl mx-auto px-4 pt-10 pb-10 md:pt-16 md:pb-14">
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
            <p className="mt-4 text-base text-slate-300">
              Walk away in 90 minutes with a clear provider readiness plan, a compliance checklist, and your next 3 priorities.
            </p>

            <div className="mt-5 flex flex-wrap gap-3 text-sm">
              <span className="inline-flex items-center gap-2 rounded-lg bg-slate-800/80 border border-teal-500/30 px-3 py-1.5 text-teal-100 font-semibold">
                <Calendar className="h-4 w-4 text-teal-300" /> {WEBINAR_SERIES.date}
              </span>
              <span className="inline-flex items-center gap-2 rounded-lg bg-slate-800/80 border border-teal-500/30 px-3 py-1.5 text-teal-100 font-semibold">
                <Clock className="h-4 w-4 text-teal-300" /> {WEBINAR_SERIES.time}
              </span>
              <span className="inline-flex items-center gap-2 rounded-lg bg-amber-500/15 border border-amber-400/40 px-3 py-1.5 text-amber-200 font-semibold">
                <Users className="h-4 w-4" /> Only {seatsLeft} of {WEBINAR_SERIES.seatCap} seats left
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" asChild className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold">
                <a href="#register"><Calendar className="h-4 w-4 mr-2" /> Register Now — Free</a>
              </Button>
              <Button size="lg" variant="outline" asChild className="border-teal-400 text-teal-200 hover:bg-slate-800 hover:text-teal-100">
                <Link to={WEBINAR_SERIES.bookCallUrl}><Phone className="h-4 w-4 mr-2" /> Book a Readiness Call</Link>
              </Button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
              {TRUST_STATS.map((s, i) => (
                <span key={s.label} className="inline-flex items-center gap-1.5">
                  <span className="font-bold text-teal-300">{s.value}</span>
                  <span>{s.label}</span>
                  {i < TRUST_STATS.length - 1 && <span className="text-slate-600 ml-1">·</span>}
                </span>
              ))}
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
              Every attendee gets a {FREE_TRIAL_OFFER.days}-day free trial of the {FREE_TRIAL_OFFER.product}
            </h3>
            <p className="text-sm text-slate-300 mt-1">
              No credit card required. Full access to readiness tools, file vault, mock audits, and compliance monitoring.
            </p>
          </div>
          <Button asChild className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold whitespace-nowrap">
            <a href="#register">Claim Free Trial</a>
          </Button>
        </div>
      </section>

      {/* HUMAN MOMENT — caregiver imagery */}
      <section className="max-w-6xl mx-auto px-4 pt-10">
        <div className="relative overflow-hidden rounded-2xl border border-teal-500/20 shadow-xl">
          <LazyImage
            src={caregiverHero}
            alt="A Black direct support professional sharing a tablet and a warm laugh with a young adult with Down syndrome at a sunlit kitchen table"
            className="w-full h-64 md:h-80 object-cover"
            width={1280}
            height={960}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 md:p-7">
            <p className="text-sm md:text-base text-teal-100 font-medium max-w-2xl">
              Behind every audit, every billing claim, every policy — is a real person being served.
              This pause is your chance to build something worthy of them.
            </p>
          </div>
        </div>
      </section>

      {/* LEGISLATION ALERT */}
      <section className="py-14 bg-gradient-to-br from-amber-950/30 via-slate-950/60 to-slate-900 border-y border-amber-500/30">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300 mb-3">
              <AlertTriangle className="h-3.5 w-3.5" /> Provider awareness
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">{LEGISLATION_ALERT.sectionTitle}</h2>
            <p className="mt-3 text-amber-200 font-semibold">{LEGISLATION_ALERT.subtitle}</p>
          </div>
          <div className="space-y-4 text-slate-200 max-w-3xl mx-auto">
            <p className="leading-relaxed">{LEGISLATION_ALERT.body}</p>
            <p className="leading-relaxed font-semibold text-teal-200">{LEGISLATION_ALERT.importance}</p>
            <p className="leading-relaxed">{LEGISLATION_ALERT.promise}</p>
          </div>

          <Card className="mt-8 bg-amber-500/10 border-amber-400/50">
            <CardContent className="p-5 md:p-6 flex gap-4">
              <AlertTriangle className="h-6 w-6 text-amber-300 shrink-0 mt-1" />
              <div>
                <div className="text-sm font-bold uppercase tracking-wider text-amber-300 mb-1">
                  {LEGISLATION_ALERT.alertTitle}
                </div>
                <p className="text-sm text-slate-100 leading-relaxed">{LEGISLATION_ALERT.alertBody}</p>
              </div>
            </CardContent>
          </Card>

          <div className="mt-6 text-center">
            <Button size="lg" asChild className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold">
              <a href="#register">{LEGISLATION_ALERT.cta}</a>
            </Button>
          </div>
        </div>
      </section>

      {/* WHY THIS MATTERS NOW */}
      <section className="py-14">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">Why This Matters Now</h2>
            <p className="mt-3 text-slate-300 max-w-2xl mx-auto">
              Do not panic. Get informed. Get compliant. Get ready.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {LEGISLATION_WHY_NOW.map((c) => (
              <Card key={c.title} className="bg-slate-900/70 border-slate-800">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck className="h-5 w-5 text-teal-400" />
                    <h3 className="text-lg font-bold text-slate-100">{c.title}</h3>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">{c.body}</p>
                </CardContent>
              </Card>
            ))}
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

      {/* IMAGERY: Doctor visit — the human cost of the pause */}
      <section className="max-w-6xl mx-auto px-4 pt-10">
        <div className="grid md:grid-cols-5 gap-6 items-center">
          <div className="md:col-span-3 order-2 md:order-1">
            <p className="text-sm uppercase tracking-widest text-amber-300 font-semibold mb-2">What's actually at stake</p>
            <p className="text-lg md:text-xl text-slate-200 leading-relaxed">
              While the pause plays out in policy memos, your individuals still have doctor visits, medication refills, and rides that have to happen. The families counting on you can't wait for clarity — they need a provider who is ready when it lifts.
            </p>
          </div>
          <div className="md:col-span-2 order-1 md:order-2 rounded-2xl overflow-hidden border border-amber-500/20 shadow-lg">
            <LazyImage
              src={doctorVisit}
              alt="Older Black son gently supporting his elderly mother using a walker at a doctor's office waiting room"
              className="w-full h-full object-cover aspect-square"
            />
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

      {/* OUTCOMES */}
      <section className="py-12 md:py-14 bg-slate-950/60 border-y border-slate-800">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-3">
              <Target className="h-3.5 w-3.5" /> What you walk away with
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">By the End of 90 Minutes You Will…</h2>
          </div>
          <Card className="bg-slate-900/70 border-teal-500/20">
            <CardContent className="p-6 md:p-8">
              <ul className="grid sm:grid-cols-2 gap-3">
                {OUTCOMES.map((o, i) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* IMAGERY: Prepared provider */}
      <section className="max-w-6xl mx-auto px-4 pt-10">
        <div className="grid md:grid-cols-5 gap-6 items-center">
          <div className="md:col-span-2 rounded-2xl overflow-hidden border border-teal-500/20 shadow-lg">
            <LazyImage
              src={preparedProvider}
              alt="Independent HCBS provider reviewing compliance documents at a home office, calm and prepared"
              className="w-full h-full object-cover aspect-square"
            />
          </div>
          <div className="md:col-span-3">
            <p className="text-sm uppercase tracking-widest text-teal-300 font-semibold mb-2">From overwhelmed to organized</p>
            <p className="text-lg md:text-xl text-slate-200 leading-relaxed">
              You don't need a bigger team or a fancier system. You need clear next steps — and a quiet hour to put them in place. The pause gives you that hour. We'll show you exactly how to use it.
            </p>
          </div>
        </div>
      </section>

      {/* MODULES (agenda + topics merged) */}
      <section className="py-14">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">What You Will Learn in 90 Minutes</h2>
            <p className="mt-3 text-slate-300">Five focused segments designed to move you from confusion to clarity.</p>
          </div>

          <Card className="bg-slate-900/70 border-teal-500/20 mb-6">
            <CardContent className="p-6 md:p-7">
              <div className="text-xs font-semibold uppercase tracking-widest text-teal-300 mb-3">Topics covered</div>
              <ul className="grid sm:grid-cols-2 gap-2.5">
                {WEBINAR_COVERAGE.map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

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

      {/* BONUS SESSION */}
      <section className="py-14 bg-slate-950/60 border-y border-slate-800">
        <div className="max-w-4xl mx-auto px-4">
          <Card className="bg-gradient-to-br from-teal-900/40 via-slate-900 to-amber-900/30 border-amber-400/40">
            <CardContent className="p-6 md:p-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-200 mb-3">
                <Sparkles className="h-3.5 w-3.5" /> Bonus session included
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-slate-100">{BONUS_SESSION.title}</h3>
              <p className="mt-3 text-slate-200 leading-relaxed">{BONUS_SESSION.description}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* PRESENTER */}
      <section className="py-12 md:py-16">
        <div className="max-w-4xl mx-auto px-4">
          <Card className="bg-slate-900/80 border-teal-500/20">
            <CardContent className="p-6 md:p-8">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-teal-300 mb-4">
                Your Presenter
              </h2>
              <div className="flex flex-col sm:flex-row items-start gap-6 mb-4">
                <div className="h-32 w-32 rounded-full overflow-hidden ring-2 ring-teal-400/60 bg-slate-800 shrink-0 mx-auto sm:mx-0">
                  <img
                    src={lymanPhoto.url}
                    alt={`Portrait of ${WEBINAR_SERIES.presenter.name}, ${WEBINAR_SERIES.presenter.title}`}
                    className="h-full w-full object-cover object-top"
                    loading="lazy"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-slate-100">{WEBINAR_SERIES.presenter.name}</h3>
                  <p className="text-sm text-teal-200 mt-1">{WEBINAR_SERIES.presenter.title}</p>
                  <p className="text-base text-slate-200 mt-3 font-medium italic">
                    "{WEBINAR_SERIES.presenter.headline}"
                  </p>
                  <a
                    href={WEBINAR_SERIES.presenter.linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm text-teal-300 hover:text-teal-200"
                  >
                    <Linkedin className="h-4 w-4" /> Connect on LinkedIn
                  </a>
                </div>
              </div>

              {/* Credentials grid */}
              <div className="grid sm:grid-cols-2 gap-2 mb-5">
                {WEBINAR_SERIES.presenter.credentials.map((c) => (
                  <div key={c} className="flex items-center gap-2 rounded-lg bg-slate-800/60 border border-slate-700 px-3 py-2">
                    <Award className="h-4 w-4 text-teal-400 shrink-0" />
                    <span className="text-sm text-slate-200">{c}</span>
                  </div>
                ))}
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                {WEBINAR_SERIES.presenter.bio}
              </p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2 text-slate-200">
                  <Calendar className="h-4 w-4 text-teal-400" />
                  <span className="font-semibold">{WEBINAR_SERIES.date}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200">
                  <Clock className="h-4 w-4 text-teal-400" />
                  <span className="font-semibold">{WEBINAR_SERIES.time}</span>
                </div>
              </div>
              <Button asChild className="w-full sm:w-auto mt-5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold">
                <a href="#register">Save My Seat</a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-14 bg-slate-950/60 border-y border-slate-800">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-3">
              <Star className="h-3.5 w-3.5" /> What providers are saying
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">Trusted by Ohio DODD Providers</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <Card key={i} className="bg-slate-900/70 border-slate-800">
                <CardContent className="p-6">
                  <div className="flex gap-0.5 mb-3">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">"{t.quote}"</p>
                  <div className="mt-4 pt-4 border-t border-slate-800">
                    <div className="font-bold text-slate-100 text-sm">{t.name}</div>
                    <div className="text-xs text-teal-300">{t.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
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

      {/* TOOLS */}
      <section className="py-14">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-3">
              <Zap className="h-3.5 w-3.5" /> Included with your 15-day free trial
            </div>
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

      {/* WHO IT'S FOR */}
      <section className="py-14 bg-slate-950/60 border-y border-slate-800">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 items-center mb-10">
            <div className="overflow-hidden rounded-2xl border border-teal-500/20 shadow-lg">
              <LazyImage
                src={familySupport}
                alt="A multi-ethnic family — a Latina mother, an older Asian grandfather, and a teenage boy who uses a wheelchair — laughing together over a board game in their living room"
                className="w-full h-64 md:h-80 object-cover"
                width={1280}
                height={800}
              />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-100">Is This Webinar Right for You?</h2>
              <p className="mt-3 text-slate-300">Be honest — we built this for a specific kind of provider. The families counting on you deserve a clear answer.</p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            <Card className="bg-slate-900/70 border-teal-500/30">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 className="h-6 w-6 text-teal-400" />
                  <h3 className="text-xl font-bold text-slate-100">This is for you if…</h3>
                </div>
                <ul className="space-y-2.5">
                  {WHO_FOR.forYou.map((x) => (
                    <li key={x} className="flex gap-2 text-sm text-slate-200">
                      <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card className="bg-slate-900/70 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <XCircle className="h-6 w-6 text-rose-400" />
                  <h3 className="text-xl font-bold text-slate-100">This is not for you if…</h3>
                </div>
                <ul className="space-y-2.5">
                  {WHO_FOR.notForYou.map((x) => (
                    <li key={x} className="flex gap-2 text-sm text-slate-300">
                      <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* URGENCY BLOCK */}
      <section className="py-12 bg-teal-500/5 border-y border-teal-500/20">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-100">{URGENCY_BLOCK.headline}</h2>
          <p className="mt-3 text-slate-200 leading-relaxed">{URGENCY_BLOCK.body}</p>
          <div className="mt-6 flex flex-wrap gap-3 justify-center">
            <Button size="lg" asChild className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold">
              <a href="#register">Register Now — Free</a>
            </Button>
            <Button size="lg" variant="outline" asChild className="border-teal-400 text-teal-200 hover:bg-slate-800 hover:text-teal-100">
              <Link to={WEBINAR_SERIES.bookCallUrl}><Phone className="h-4 w-4 mr-2" /> Book a Provider Pause Readiness Call</Link>
            </Button>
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

      {/* MASTERCLASS OFFER — hidden pre-registration; presented as a $97 bump on the confirmation page */}


      {/* IMAGERY: Hopeful walk — pre-register band */}
      <section className="relative">
        <div className="max-w-6xl mx-auto px-4 pt-10 pb-4">
          <div className="relative rounded-2xl overflow-hidden border border-teal-500/20 shadow-xl">
            <LazyImage
              src={hopefulWalk}
              alt="Family caregiver walking hand-in-hand with her mother who has a developmental disability, in a sunny park"
              className="w-full h-[280px] md:h-[360px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/40 to-transparent" />
            <div className="absolute inset-0 flex items-center">
              <div className="max-w-md px-6 md:px-10">
                <p className="text-xs uppercase tracking-widest text-teal-300 font-semibold mb-2">Why we do this</p>
                <p className="text-xl md:text-2xl font-semibold text-slate-100 leading-snug">
                  Behind every compliance form is a real person counting on you to show up tomorrow.
                </p>
              </div>
            </div>
          </div>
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
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal-500/15 border border-teal-500/40 px-4 py-2 text-sm font-semibold text-teal-200">
              <Gift className="h-4 w-4" /> Includes a 15-day free trial of the FocusOS Compliance App
            </div>
            <div className="mt-3 text-xs text-amber-300 font-semibold">
              Only {seatsLeft} of {WEBINAR_SERIES.seatCap} Zoom seats remaining
            </div>
          </div>
          <Card className="bg-slate-900/80 shadow-xl border-teal-500/20 backdrop-blur">
            <CardContent className="p-6 md:p-8">
              <WebinarRegistrationForm />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ — top 5, redesigned */}
      <section className="py-16 bg-gradient-to-b from-slate-950 via-slate-900/80 to-slate-950 border-y border-teal-500/20">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 mb-3">
              <HelpCircle className="h-3.5 w-3.5" /> Top 5 questions
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-100">Before You Register</h2>
            <p className="mt-3 text-slate-300">The five things providers ask us most.</p>
          </div>

          <div className="space-y-3">
            {ALL_FAQS.slice(0, 5).map((f, i) => (
              <Accordion key={i} type="single" collapsible>
                <AccordionItem
                  value={`faq-${i}`}
                  className="rounded-xl border border-teal-500/20 bg-slate-900/70 px-5 hover:border-teal-400/50 transition-colors data-[state=open]:border-teal-400/60 data-[state=open]:bg-slate-900"
                >
                  <AccordionTrigger className="text-left text-slate-100 hover:no-underline hover:text-teal-200 py-4 [&[data-state=open]]:text-teal-200">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-semibold">{f.q}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-slate-300 leading-relaxed pl-10 pb-5">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            ))}
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-slate-400 mb-3">Still have a question?</p>
            <Button asChild variant="outline" className="border-teal-400 text-teal-200 hover:bg-slate-800 hover:text-teal-100">
              <Link to={WEBINAR_SERIES.bookCallUrl}>
                <Phone className="h-4 w-4 mr-2" /> Book a Readiness Call
              </Link>
            </Button>
          </div>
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

      <StickyRegisterBar />
    </div>
  );
}
