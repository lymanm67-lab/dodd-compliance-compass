import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Pause, SkipForward, SkipBack, RotateCcw, Volume2, VolumeX,
  Sunrise, Users, GraduationCap, AlertTriangle, ClipboardCheck,
  Receipt, UserPlus, TrendingUp, ShieldCheck, Moon, ExternalLink,
  Eye, EyeOff, Maximize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { dayInTheLifeSteps } from "@/data/dayInTheLifeSteps";
import { speakWithElevenLabs, type TTSPlayback } from "@/lib/elevenlabsTTS";
import { Helmet } from "react-helmet-async";

const ICONS: Record<string, any> = {
  Sunrise, Users, GraduationCap, AlertTriangle, ClipboardCheck,
  Receipt, UserPlus, TrendingUp, ShieldCheck, Moon,
};

const STEP_DURATION_MS = 8000;

export default function DayInTheLifeDemoPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const stepParam = parseInt(searchParams.get("step") || "1", 10);
  const presenterMode = searchParams.get("presenter") === "1";

  const [currentStep, setCurrentStep] = useState(
    Math.max(0, Math.min(stepParam - 1, dayInTheLifeSteps.length - 1))
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showNotes, setShowNotes] = useState(presenterMode);

  const ttsRef = useRef<TTSPlayback | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  const step = dayInTheLifeSteps[currentStep];
  const Icon = ICONS[step.icon] ?? Sunrise;

  // Sync URL ?step= when currentStep changes
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    params.set("step", String(currentStep + 1));
    setSearchParams(params, { replace: true });
  }, [currentStep]);

  const stopAudio = useCallback(() => {
    ttsRef.current?.stop();
    ttsRef.current = null;
  }, []);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const goToStep = useCallback((idx: number) => {
    stopAudio();
    clearTimer();
    setProgress(0);
    setCurrentStep(Math.max(0, Math.min(idx, dayInTheLifeSteps.length - 1)));
  }, [stopAudio, clearTimer]);

  const next = useCallback(() => {
    if (currentStep < dayInTheLifeSteps.length - 1) goToStep(currentStep + 1);
    else setIsPlaying(false);
  }, [currentStep, goToStep]);

  const prev = useCallback(() => goToStep(currentStep - 1), [currentStep, goToStep]);

  const restart = useCallback(() => {
    goToStep(0);
    setIsPlaying(false);
  }, [goToStep]);

  // Auto-advance + TTS when playing
  useEffect(() => {
    if (!isPlaying) {
      stopAudio();
      clearTimer();
      return;
    }

    if (!muted) {
      speakWithElevenLabs(step.narration, {}).then((playback) => {
        ttsRef.current = playback;
      });
    }

    startTimeRef.current = Date.now();
    setProgress(0);
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min(100, (elapsed / STEP_DURATION_MS) * 100);
      setProgress(pct);
      if (elapsed >= STEP_DURATION_MS) {
        clearTimer();
        next();
      }
    }, 100);

    return () => {
      stopAudio();
      clearTimer();
    };
  }, [isPlaying, currentStep, muted]);

  // Keyboard shortcuts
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
        <title>A Day in the Life of a DODD Agency Owner | FocusOS Demo</title>
        <meta name="description" content="Interactive 10-step walkthrough showing how FocusOS powers a DODD agency owner's day from morning compliance to end-of-day wrap-up." />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-4 py-8 md:px-8">
        <div className="mx-auto max-w-6xl">
          {/* Header — hidden in presenter mode */}
          {!presenterMode && (
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                  A Day in the Life of a DODD Agency Owner
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Step {currentStep + 1} of {dayInTheLifeSteps.length} · Press Space to play/pause, ← → to navigate, N for notes, M to mute
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={togglePresenter}>
                <Maximize2 className="w-4 h-4 mr-2" /> Presenter Mode
              </Button>
            </div>
          )}

          {/* Main Stage */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <Card className="overflow-hidden border-0 shadow-2xl">
                <div className={`bg-gradient-to-r ${step.gradient} p-8 md:p-12 text-white`}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-white/20 backdrop-blur p-4 rounded-2xl">
                      <Icon className="w-8 h-8 md:w-10 md:h-10" />
                    </div>
                    <Badge className="bg-white/30 text-white border-0 text-base px-4 py-1">
                      {step.time}
                    </Badge>
                  </div>
                  <h2 className="text-3xl md:text-5xl font-bold mb-3">{step.title}</h2>
                  <p className="text-lg md:text-xl text-white/90">{step.subtitle}</p>
                </div>

                <div className="p-6 md:p-8 bg-white">
                  <p className="text-base md:text-lg text-slate-700 leading-relaxed">
                    {step.narration}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link to={step.route}>
                      <Button variant="outline" size="sm">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Open this feature live
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>

          {/* Presenter notes overlay */}
          <AnimatePresence>
            {showNotes && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mt-4"
              >
                <Card className="p-4 bg-amber-50 border-amber-200">
                  <div className="flex items-start gap-3">
                    <Eye className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-amber-900 uppercase tracking-wide mb-1">
                        Speaker Notes
                      </p>
                      <p className="text-sm text-amber-900">{step.presenterNotes}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Progress bar */}
          <div className="mt-6">
            <Progress value={progress} className="h-1" />
          </div>

          {/* Controls */}
          <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
            <Button variant="outline" size="icon" onClick={restart} title="Restart">
              <RotateCcw className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={prev} disabled={currentStep === 0} title="Previous">
              <SkipBack className="w-4 h-4" />
            </Button>
            <Button
              size="lg"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-8"
            >
              {isPlaying ? (
                <><Pause className="w-5 h-5 mr-2" /> Pause</>
              ) : (
                <><Play className="w-5 h-5 mr-2" /> Play</>
              )}
            </Button>
            <Button variant="outline" size="icon" onClick={next} disabled={currentStep === dayInTheLifeSteps.length - 1} title="Next">
              <SkipForward className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => setMuted((m) => !m)} title="Mute">
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
            <Button variant="outline" size="icon" onClick={() => setShowNotes((s) => !s)} title="Notes">
              {showNotes ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
          </div>

          {/* Step strip */}
          {!presenterMode && (
            <div className="mt-8 grid grid-cols-5 md:grid-cols-10 gap-2">
              {dayInTheLifeSteps.map((s, i) => {
                const StepIcon = ICONS[s.icon] ?? Sunrise;
                return (
                  <button
                    key={s.id}
                    onClick={() => goToStep(i)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      i === currentStep
                        ? "border-primary bg-primary/5 scale-105"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                    title={`${s.time} — ${s.title}`}
                  >
                    <StepIcon className={`w-5 h-5 mx-auto ${i === currentStep ? "text-primary" : "text-slate-500"}`} />
                    <p className="text-xs text-slate-600 mt-1 truncate">{s.time}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
