import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Volume2, VolumeX, Calendar, ShieldCheck, ClipboardList, TrendingUp, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import promoDocs from "@/assets/promo-docs.jpg";
import providerFuture from "@/assets/provider-future.jpg";
import providerCurrent from "@/assets/provider-current.jpg";
import providerAgency from "@/assets/provider-agency.jpg";
import providersTeam from "@/assets/providers-team.jpg";
import webinarCover from "@/assets/webinar-cover.png.asset.json";

/**
 * Self-contained promotional "video" player.
 * - Animated scenes driven by framer-motion
 * - Free narration via browser SpeechSynthesis (female voice when available)
 * - Scene duration is driven by actual narration playback (utterance.onend),
 *   with `minMs` as a fallback when muted or speech is unavailable.
 * - No external video file, no API cost
 */

type Scene = {
  id: number;
  minMs: number; // fallback duration when muted / TTS unavailable
  narration: string;
  render: () => JSX.Element;
};

const SCENES: Scene[] = [
  {
    id: 1,
    minMs: 6500,
    narration:
      "The Ohio Department of Developmental Disabilities has paused new independent provider applications. But your preparation does not have to pause.",
    render: () => (
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7 }}
          className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 px-4 py-1.5 text-sm font-semibold text-amber-300 mb-6"
        >
          <Sparkles className="h-4 w-4" /> DODD Provider Pause
        </motion.div>
        <motion.h2
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-4xl md:text-6xl font-extrabold text-white leading-tight tracking-tight"
        >
          The Pause Is Real.
        </motion.h2>
        <motion.h2
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="text-4xl md:text-6xl font-extrabold text-teal-300 leading-tight tracking-tight mt-2"
        >
          Your Prep Doesn't Have to Be.
        </motion.h2>
      </div>
    ),
  },
  {
    id: 2,
    minMs: 8000,
    narration:
      "Future providers, current Department of Developmental Disabilities providers, and small agency owners all face the same question: what do I do right now?",
    render: () => {
      const people: { label: string; img: string }[] = [
        { label: "Future Independent Providers", img: providerFuture },
        { label: "Current DODD Providers", img: providerCurrent },
        { label: "Small Agency Owners", img: providerAgency },
      ];
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 md:px-10 gap-5">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-teal-300 text-xs md:text-sm uppercase tracking-widest font-semibold"
          >
            Who this is for
          </motion.p>
          <div className="grid grid-cols-3 gap-3 md:gap-5 w-full max-w-4xl">
            {people.map((p, i) => (
              <motion.div
                key={p.label}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.35, duration: 0.5 }}
                className="flex flex-col items-center text-center"
              >
                <div className="relative w-full aspect-square overflow-hidden rounded-2xl ring-2 ring-teal-400/40 shadow-xl">
                  <img
                    src={p.img}
                    alt={p.label}
                    loading="lazy"
                    width={400}
                    height={400}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-slate-950/80 to-transparent" />
                </div>
                <div className="mt-2 md:mt-3 text-xs md:text-base font-bold text-white leading-tight">
                  {p.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      );
    },
  },
  {
    id: 3,
    minMs: 8500,
    narration:
      "Join Doctor Lyman Montgomery for a free 90-minute webinar. Prepare, Protect, and Position your provider business — plus an exclusive 3-Day Masterclass offer for attendees.",
    render: () => (
      <div className="absolute inset-0">
        <img src={promoDocs} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/80 via-slate-900/70 to-teal-900/40" />
        <div className="relative h-full flex flex-col items-center justify-center px-8 text-center">
          <div className="grid grid-cols-3 gap-6 md:gap-12">
            {[
              { icon: ClipboardList, label: "Prepare" },
              { icon: ShieldCheck, label: "Protect" },
              { icon: TrendingUp, label: "Position" },
            ].map(({ icon: Icon, label }, i) => (
              <motion.div
                key={label}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.5, duration: 0.5 }}
                className="flex flex-col items-center gap-3"
              >
                <div className="h-16 w-16 md:h-20 md:w-20 rounded-2xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center">
                  <Icon className="h-8 w-8 md:h-10 md:w-10 text-teal-300" />
                </div>
                <span className="text-lg md:text-2xl font-bold text-white">{label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 4,
    minMs: 7000,
    narration:
      "Five focused sessions. Real readiness tools. A clear action plan. All free for registered providers.",
    render: () => (
      <div className="absolute inset-0">
        <img
          src={providersTeam}
          alt=""
          loading="lazy"
          width={1280}
          height={720}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-slate-950/40" />
        <div className="relative h-full flex flex-col justify-center px-8 md:px-12">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="text-6xl md:text-8xl font-black bg-gradient-to-r from-teal-300 to-cyan-200 bg-clip-text text-transparent leading-none"
          >
            5
          </motion.div>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="text-xl md:text-3xl font-bold text-white mt-2 max-w-md"
          >
            Sessions. Tools. Templates.
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.5 }}
            className="text-sm md:text-base text-teal-200 mt-3 max-w-md"
          >
            Readiness Checklist · Compliance Vault · Action Plan Generator · Provider Readiness Score
          </motion.p>
        </div>
      </div>
    ),
  },
  {
    id: 5,
    minMs: 7000,
    narration:
      "Join us live on June 23rd, 2026 at 11 AM Eastern. Save your seat below and use the pause as your advantage.",
    render: () => (
      <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-teal-400/40 bg-teal-500/10 px-4 py-1.5 text-sm font-semibold text-teal-200 mb-6"
        >
          <Calendar className="h-4 w-4" /> Live Webinar
        </motion.div>
        <motion.h2
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-3xl md:text-5xl font-extrabold text-white"
        >
          June 23, 2026
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="text-xl md:text-3xl font-bold text-teal-300 mt-2"
        >
          11:00 AM EST
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.5 }}
          className="text-base md:text-lg text-slate-300 mt-6"
        >
          Register below to save your seat ↓
        </motion.p>
      </div>
    ),
  },
];

const TOTAL_MIN_MS = SCENES.reduce((s, x) => s + x.minMs, 0);

function pickFemaleVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const preferred = ["Samantha", "Victoria", "Karen", "Moira", "Tessa", "Google US English", "Microsoft Aria", "Microsoft Jenny", "Microsoft Zira", "Female"];
  for (const name of preferred) {
    const v = voices.find((vv) => vv.name.includes(name));
    if (v) return v;
  }
  return voices.find((v) => v.lang.startsWith("en")) || voices[0];
}

export function PromoVideoPlayer({ fill = false }: { fill?: boolean } = {}) {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [totalMs, setTotalMs] = useState(TOTAL_MIN_MS);
  const timerRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const mutedRef = useRef(false);
  const sceneStartElapsedRef = useRef(0);

  useEffect(() => { mutedRef.current = muted; }, [muted]);

  useEffect(() => {
    const load = () => { voiceRef.current = pickFemaleVoice(); };
    load();
    window.speechSynthesis?.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis?.removeEventListener("voiceschanged", load);
  }, []);

  const clearTimers = () => {
    if (timerRef.current) { window.clearTimeout(timerRef.current); timerRef.current = null; }
    if (fallbackTimerRef.current) { window.clearTimeout(fallbackTimerRef.current); fallbackTimerRef.current = null; }
  };

  const stopAll = () => {
    clearTimers();
    window.speechSynthesis?.cancel();
  };

  const advance = (idx: number) => {
    if (idx >= SCENES.length) {
      stopAll();
      setPlaying(false);
      setSceneIdx(0);
      setElapsed(0);
      return;
    }
    setSceneIdx(idx);
    const scene = SCENES[idx];
    sceneStartElapsedRef.current = Date.now() - startedAtRef.current;

    const goNext = () => {
      clearTimers();
      advance(idx + 1);
    };

    const synth = window.speechSynthesis;
    if (!mutedRef.current && synth) {
      const u = new SpeechSynthesisUtterance(scene.narration);
      if (voiceRef.current) u.voice = voiceRef.current;
      u.rate = 1;
      u.pitch = 1.05;
      u.volume = 1;
      u.onend = goNext;
      u.onerror = goNext;
      synth.speak(u);
      // Safety net: some browsers occasionally drop onend. Cap at minMs * 3.
      fallbackTimerRef.current = window.setTimeout(goNext, Math.max(scene.minMs * 3, 20000));
    } else {
      // Muted or no TTS — fall back to minMs visual timing
      timerRef.current = window.setTimeout(goNext, scene.minMs);
    }
  };

  const handlePlay = () => {
    if (playing) {
      stopAll();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    setElapsed(0);
    startedAtRef.current = Date.now();
    advance(0);
  };

  // Progress ticker — tracks wall time since start; estimates total from playback so far.
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const now = Date.now() - startedAtRef.current;
      setElapsed(now);
      // Estimate total as: completed scenes' actual time + average remaining
      const scenesLeft = SCENES.length - 1 - sceneIdx;
      const inScene = now - sceneStartElapsedRef.current;
      const projectedScene = Math.max(inScene, SCENES[sceneIdx].minMs);
      const remainingMin = SCENES.slice(sceneIdx + 1).reduce((s, x) => s + x.minMs, 0);
      setTotalMs(sceneStartElapsedRef.current + projectedScene + remainingMin + scenesLeft * 200);
    }, 100);
    return () => window.clearInterval(id);
  }, [playing, sceneIdx]);

  useEffect(() => () => stopAll(), []);

  const toggleMute = () => {
    setMuted((m) => {
      const next = !m;
      if (next) window.speechSynthesis?.cancel();
      return next;
    });
  };

  const progress = Math.min(100, (elapsed / Math.max(totalMs, 1)) * 100);

  return (
    <div className={`relative w-full ${fill ? "h-full min-h-[280px]" : "aspect-video"} rounded-2xl overflow-hidden border border-teal-500/30 shadow-2xl shadow-teal-500/10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950`}>
      {/* Animated background gradient */}
      <motion.div
        className="absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(circle at 20% 30%, rgba(20,184,166,0.25), transparent 50%), radial-gradient(circle at 80% 70%, rgba(56,189,248,0.18), transparent 50%)",
        }}
        animate={{ opacity: [0.4, 0.6, 0.4] }}
        transition={{ duration: 6, repeat: Infinity }}
      />

      {/* Scenes */}
      <AnimatePresence mode="wait">
        {playing && (
          <motion.div
            key={sceneIdx}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0"
          >
            {SCENES[sceneIdx].render()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Poster / Play overlay — uses uploaded webinar cover image */}
      {!playing && (
        <>
          <div className="absolute inset-0 overflow-hidden">
            <img
              src={webinarCover.url}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full scale-105 object-cover object-center opacity-45 blur-md"
            />
            <img
              src={webinarCover.url}
              alt="DODD Provider Pause Readiness Webinar cover"
              className="absolute inset-0 w-full h-full object-contain object-center"
            />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-3 md:bottom-4 flex justify-end px-6 md:px-8 z-10">
            <Button
              size="lg"
              onClick={handlePlay}
              className="bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold rounded-full h-14 px-8 text-base shadow-xl shadow-teal-500/30"
            >
              <Play className="h-5 w-5 mr-2 fill-current" /> Play Promo
            </Button>
          </div>
        </>
      )}

      {/* Controls */}
      {playing && (
        <div className="absolute bottom-0 inset-x-0 z-20 p-3 md:p-4 bg-gradient-to-t from-slate-950/90 to-transparent">
          <div className="h-1 w-full rounded-full bg-slate-700/60 overflow-hidden mb-3">
            <div className="h-full bg-teal-400 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePlay}
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              aria-label="Pause"
            >
              <Pause className="h-4 w-4" />
            </button>
            <button
              onClick={toggleMute}
              className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <div className="text-xs text-slate-300 font-medium">
              Scene {sceneIdx + 1} / {SCENES.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
