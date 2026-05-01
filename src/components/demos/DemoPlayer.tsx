import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Pause, SkipForward, SkipBack, RotateCcw, Volume2, VolumeX,
  ArrowRight, Eye, EyeOff, Maximize2, Sparkles,
  Sunrise, Users, GraduationCap, AlertTriangle, ClipboardCheck,
  Receipt, UserPlus, TrendingUp, ShieldCheck, Moon,
  LayoutDashboard, Calendar, FileSignature, BarChart3,
  Briefcase, Target, MessageSquare, Search, BadgeCheck, FileCheck,
  HeartHandshake, Award, Rocket, Building2, Lightbulb,
  Scale,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { speakWithElevenLabs, type TTSPlayback } from "@/lib/elevenlabsTTS";
import { Helmet } from "react-helmet-async";
import { setDemoReturn } from "@/components/demos/DemoReturnBanner";
import { useLocation } from "react-router-dom";

export interface PolicyRef {
  code: string;
  title: string;
  url?: string;
}

export interface DemoStep {
  id: string;
  time: string;
  title: string;
  subtitle: string;
  narration: string;
  presenterNotes: string;
  route: string;
  icon: string;
  gradient: string;
  image?: string;
  accent?: string;
  policyRefs?: PolicyRef[];
}

const ICONS: Record<string, any> = {
  Sunrise, Users, GraduationCap, AlertTriangle, ClipboardCheck,
  Receipt, UserPlus, TrendingUp, ShieldCheck, Moon,
  LayoutDashboard, Calendar, FileSignature, BarChart3,
  Briefcase, Target, MessageSquare, Search, BadgeCheck, FileCheck,
  HeartHandshake, Award, Rocket, Building2, Lightbulb,
};

const MUTED_STEP_DURATION_MS = 12000;
const POST_NARRATION_BUFFER_MS = 1500;
const EXTEND_MS = 10000;

const FEATURE_ROUTE_ALIASES: Record<string, string> = {
  "/dashboard": "/",
  "/care-plans": "/ehr",
  "/incident-tracking": "/incident-reporting",
  "/applicant-sourcing": "/staffing-tools/applicant-sourcing",
  "/financial-reports": "/expenses",
};

function getPreviewFeatureRoute(route: string) {
  const target = FEATURE_ROUTE_ALIASES[route] ?? route;
  return `${target}${target.includes("?") ? "&" : "?"}preview=1`;
}

export interface DemoPlayerProps {
  steps: DemoStep[];
  title: string;
  badgeLabel: string;
  metaTitle: string;
  metaDescription: string;
  ctaLabel?: string;
}

export default function DemoPlayer({
  steps,
  title,
  badgeLabel,
  metaTitle,
  metaDescription,
  ctaLabel = "Open this feature live",
}: DemoPlayerProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const stepParam = parseInt(searchParams.get("step") || "1", 10);
  const presenterMode = searchParams.get("presenter") === "1";

  const [currentStep, setCurrentStep] = useState(
    Math.max(0, Math.min(stepParam - 1, steps.length - 1))
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showNotes, setShowNotes] = useState(presenterMode);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [narrationDone, setNarrationDone] = useState(false);
  const [extendCount, setExtendCount] = useState(0);

  const ttsRef = useRef<TTSPlayback | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const advanceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const extendRef = useRef<number>(0);

  const step = steps[currentStep];
  const Icon = ICONS[step.icon] ?? Sparkles;
  const accent = step.accent ?? "#f97316";
  const liveFeatureRoute = getPreviewFeatureRoute(step.route);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    params.set("step", String(currentStep + 1));
    setSearchParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  const stopAudio = useCallback(() => { ttsRef.current?.stop(); ttsRef.current = null; }, []);
  const clearTimer = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    if (advanceTimeoutRef.current) { clearTimeout(advanceTimeoutRef.current); advanceTimeoutRef.current = null; }
  }, []);

  const goToStep = useCallback((idx: number) => {
    stopAudio(); clearTimer(); setProgress(0); setNarrationDone(false);
    setExtendCount(0); extendRef.current = 0;
    setCurrentStep(Math.max(0, Math.min(idx, steps.length - 1)));
  }, [stopAudio, clearTimer, steps.length]);

  const next = useCallback(() => {
    if (currentStep < steps.length - 1) goToStep(currentStep + 1);
    else setIsPlaying(false);
  }, [currentStep, goToStep, steps.length]);
  const prev = useCallback(() => goToStep(currentStep - 1), [currentStep, goToStep]);
  const restart = useCallback(() => { goToStep(0); setIsPlaying(false); }, [goToStep]);

  const extendSlide = useCallback(() => {
    extendRef.current += EXTEND_MS;
    setExtendCount((c) => c + 1);
    setNarrationDone(false);
    if (advanceTimeoutRef.current) { clearTimeout(advanceTimeoutRef.current); advanceTimeoutRef.current = null; }
    startTimeRef.current = Date.now();
    setProgress(0);
  }, []);

  const scheduleAdvance = useCallback(() => {
    if (!autoAdvance) return;
    if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
    advanceTimeoutRef.current = setTimeout(() => { next(); }, POST_NARRATION_BUFFER_MS + extendRef.current);
  }, [autoAdvance, next]);

  useEffect(() => {
    if (!isPlaying) { stopAudio(); clearTimer(); return; }

    setNarrationDone(false);
    extendRef.current = 0;
    setExtendCount(0);

    if (!muted) {
      speakWithElevenLabs(step.narration, {
        onEnd: () => { setNarrationDone(true); setProgress(100); scheduleAdvance(); },
        onError: () => { setNarrationDone(true); scheduleAdvance(); },
      }).then((playback) => { ttsRef.current = playback; });

      startTimeRef.current = Date.now();
      setProgress(0);
      intervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        const estDuration = Math.max(6000, (step.narration.split(" ").length / 150) * 60000);
        const pct = Math.min(90, (elapsed / estDuration) * 90);
        setProgress(pct);
      }, 200);
    } else {
      startTimeRef.current = Date.now();
      setProgress(0);
      intervalRef.current = setInterval(() => {
        const total = MUTED_STEP_DURATION_MS + extendRef.current;
        const elapsed = Date.now() - startTimeRef.current;
        const pct = Math.min(100, (elapsed / total) * 100);
        setProgress(pct);
        if (elapsed >= total) {
          clearTimer();
          setNarrationDone(true);
          if (autoAdvance) next();
        }
      }, 100);
    }

    return () => { stopAudio(); clearTimer(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, currentStep, muted]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === " ") { e.preventDefault(); setIsPlaying((p) => !p); }
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "n") setShowNotes((s) => !s);
      if (e.key === "m") setMuted((m) => !m);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const togglePresenter = () => {
    const params = new URLSearchParams(searchParams);
    if (presenterMode) params.delete("presenter");
    else params.set("presenter", "1");
    setSearchParams(params, { replace: true });
  };

  return (
    <>
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
      </Helmet>

      <div
        className="min-h-screen relative overflow-hidden transition-colors duration-700"
        style={{ background: `radial-gradient(1200px 600px at 20% 0%, ${accent}33, transparent 60%), radial-gradient(900px 500px at 80% 100%, ${accent}22, transparent 60%), #0b0f1a` }}
      >
        <motion.div
          className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full blur-3xl opacity-40 pointer-events-none"
          style={{ background: accent }}
          animate={{ scale: [1, 1.2, 1], x: [0, 50, 0], y: [0, 30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-32 -right-32 w-[600px] h-[600px] rounded-full blur-3xl opacity-30 pointer-events-none"
          style={{ background: accent }}
          animate={{ scale: [1.1, 1, 1.1], x: [0, -40, 0], y: [0, -20, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative z-10 px-4 py-8 md:px-8">
          <div className="mx-auto max-w-7xl">
            {!presenterMode && (
              <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <Badge className="mb-2 bg-white/10 text-white border-white/20 backdrop-blur">
                    <Sparkles className="w-3 h-3 mr-1" /> {badgeLabel}
                  </Badge>
                  <h1 className="text-2xl md:text-4xl font-bold text-white tracking-tight">{title}</h1>
                  <p className="text-sm text-white/70 mt-1">
                    Step {currentStep + 1} of {steps.length} · Space play/pause · ← → navigate · N notes · M mute
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link to="/demos">
                    <Button variant="outline" size="sm" className="bg-white/5 border-white/20 text-white hover:bg-white/10">
                      All Demos
                    </Button>
                  </Link>
                  <Button variant="outline" size="sm" onClick={togglePresenter} className="bg-white/5 border-white/20 text-white hover:bg-white/10">
                    <Maximize2 className="w-4 h-4 mr-2" /> Presenter Mode
                  </Button>
                </div>
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={step.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="relative rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10"
              >
                <div className="relative h-[420px] md:h-[600px] overflow-hidden">
                  {step.image && (
                    <motion.img
                      key={step.image}
                      src={step.image}
                      alt={`Sarah — ${step.title}`}
                      width={1280}
                      height={832}
                      className="w-full h-full object-cover"
                      initial={{ scale: 1.05 }}
                      animate={{ scale: 1.15 }}
                      transition={{ duration: 9, ease: "linear" }}
                    />
                  )}
                  <div className="absolute inset-0 mix-blend-multiply opacity-30" style={{ background: `linear-gradient(135deg, ${accent}, transparent)` }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />

                  <motion.div
                    initial={{ x: -30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="absolute top-6 left-6 flex items-center gap-3"
                  >
                    <div className="p-3 rounded-2xl backdrop-blur-md ring-1 ring-white/20 shadow-xl" style={{ background: `${accent}cc` }}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <Badge className="text-base px-4 py-1.5 bg-white/15 text-white border-white/30 backdrop-blur-md">
                      {step.time}
                    </Badge>
                  </motion.div>

                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
                    <motion.h2
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.15, duration: 0.5 }}
                      className="text-3xl md:text-6xl font-bold text-white tracking-tight leading-tight drop-shadow-lg"
                    >
                      {step.title}
                    </motion.h2>
                    <motion.p
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.25, duration: 0.5 }}
                      className="mt-3 text-lg md:text-2xl text-white/85 max-w-3xl"
                    >
                      {step.subtitle}
                    </motion.p>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-950 to-slate-900 p-6 md:p-10 border-t" style={{ borderColor: `${accent}40` }}>
                  <div className="flex items-start gap-4">
                    <div className="hidden md:block w-1 self-stretch rounded-full" style={{ background: accent }} />
                    <p className="text-base md:text-xl text-white/90 leading-relaxed font-light flex-1">{step.narration}</p>
                  </div>
                  {step.policyRefs && step.policyRefs.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-white/10">
                      <div className="flex items-start gap-2">
                        <Scale className="w-4 h-4 mt-0.5 shrink-0" style={{ color: accent }} />
                        <div className="flex-1">
                          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/50 mb-1.5">
                            Applicable Policies
                          </p>
                          <ul className="text-xs text-white/70 space-y-1 leading-relaxed">
                            {step.policyRefs.map((p) => (
                              <li key={p.code}>
                                {p.url ? (
                                  <a
                                    href={p.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-white underline-offset-2 hover:underline"
                                    style={{ color: `${accent}dd` }}
                                  >
                                    <span className="font-mono font-semibold">{p.code}</span>
                                  </a>
                                ) : (
                                  <span className="font-mono font-semibold" style={{ color: `${accent}dd` }}>{p.code}</span>
                                )}
                                <span className="text-white/60"> — {p.title}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      to={liveFeatureRoute}
                      onClick={() => {
                        stopAudio();
                        clearTimer();
                        setDemoReturn({
                          demoPath: location.pathname,
                          demoTitle: title,
                          step: currentStep + 1,
                        });
                      }}
                    >
                      <Button
                        size="lg"
                        className="text-white border-0 shadow-lg hover:shadow-xl transition-shadow"
                        style={{ background: `linear-gradient(135deg, ${accent}, ${accent}cc)` }}
                      >
                        {ctaLabel} <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                    <Link to="/demos">
                      <Button
                        size="lg"
                        variant="outline"
                        className="bg-white/5 border-white/20 text-white hover:bg-white/10"
                      >
                        ← Back to Demos
                      </Button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <AnimatePresence>
              {showNotes && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-400/30 backdrop-blur"
                >
                  <div className="flex items-start gap-3">
                    <Eye className="w-5 h-5 text-amber-300 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-amber-200 uppercase tracking-widest mb-1">Speaker Notes</p>
                      <p className="text-sm text-amber-50">{step.presenterNotes}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-6 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <motion.div className="h-full rounded-full" style={{ background: accent, width: `${progress}%` }} />
            </div>

            {isPlaying && (
              <div className="mt-3 text-center text-xs text-white/70 min-h-[1.25rem]">
                {narrationDone
                  ? autoAdvance
                    ? `Narration complete — auto-advancing in a moment${extendCount > 0 ? ` (extended +${extendCount * 10}s)` : ""}…`
                    : "Narration complete — click Next when ready."
                  : muted
                  ? "Muted — slide will advance on timer."
                  : "Narrating… auto-advance waits until narration finishes."}
              </div>
            )}

            <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
              <Button variant="outline" size="icon" onClick={restart} title="Restart" className="bg-white/5 border-white/20 text-white hover:bg-white/10">
                <RotateCcw className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={prev} disabled={currentStep === 0} title="Previous" className="bg-white/5 border-white/20 text-white hover:bg-white/10 disabled:opacity-30">
                <SkipBack className="w-4 h-4" />
              </Button>
              <Button
                size="lg"
                onClick={() => setIsPlaying((p) => !p)}
                className="px-10 text-white border-0 shadow-xl"
                style={{ background: `linear-gradient(135deg, ${accent}, ${accent}aa)` }}
              >
                {isPlaying ? (<><Pause className="w-5 h-5 mr-2" /> Pause</>) : (<><Play className="w-5 h-5 mr-2" /> Play</>)}
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={next}
                disabled={currentStep === steps.length - 1}
                title="Next slide"
                className="bg-white/5 border-white/20 text-white hover:bg-white/10 disabled:opacity-30 px-5"
              >
                Next <SkipForward className="w-4 h-4 ml-2" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={extendSlide}
                title="Add 10 more seconds before auto-advancing"
                className="bg-white/5 border-white/20 text-white hover:bg-white/10"
              >
                +10s
              </Button>
              <Button variant="outline" size="icon" onClick={() => setMuted((m) => !m)} title={muted ? "Unmute" : "Mute"} className="bg-white/5 border-white/20 text-white hover:bg-white/10">
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </Button>
              <Button variant="outline" size="icon" onClick={() => setShowNotes((s) => !s)} title="Speaker notes" className="bg-white/5 border-white/20 text-white hover:bg-white/10">
                {showNotes ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAutoAdvance((a) => !a)}
                title="Toggle auto-advance"
                className={`border-white/20 text-white hover:bg-white/10 ${autoAdvance ? "bg-white/15" : "bg-white/5"}`}
              >
                Auto-advance: {autoAdvance ? "On" : "Off"}
              </Button>
            </div>

            {!presenterMode && (
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-5 md:grid-cols-10 gap-2">
                {steps.map((s, i) => {
                  const StepIcon = ICONS[s.icon] ?? Sparkles;
                  const active = i === currentStep;
                  return (
                    <motion.button
                      key={s.id}
                      onClick={() => goToStep(i)}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      className={`relative aspect-[4/5] rounded-xl overflow-hidden ring-2 transition-all ${
                        active ? "ring-white shadow-2xl" : "ring-white/10 opacity-70 hover:opacity-100"
                      }`}
                      style={active ? { boxShadow: `0 0 0 3px ${s.accent}, 0 20px 40px -10px ${s.accent}80` } : {}}
                      title={`${s.time} — ${s.title}`}
                    >
                      {s.image && (
                        <img src={s.image} alt={s.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                      <div className="absolute top-1.5 right-1.5 p-1 rounded-md backdrop-blur-md" style={{ background: `${s.accent}cc` }}>
                        <StepIcon className="w-3 h-3 text-white" />
                      </div>
                      <div className="absolute bottom-1 left-1.5 right-1.5">
                        <p className="text-[10px] font-bold text-white/90 truncate">{s.time}</p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
