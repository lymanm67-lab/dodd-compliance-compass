import { useState, useCallback, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Play, Pause, RotateCcw, Volume2, VolumeX, SkipForward,
  Rocket, Compass, Shield, DollarSign, BarChart3, Heart, ChevronRight,
  type LucideIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { motion, AnimatePresence } from "framer-motion";

// ─── Script scenes with visual cues ───────────────────────────
interface Scene {
  id: string;
  title: string;
  narration: string;
  icon: LucideIcon;
  iconColor: string;
  bgGradient: string;
  bullets?: string[];
  phase?: string;
}

const WELCOME_SCENES: Scene[] = [
  {
    id: "intro",
    title: "Welcome to FocusOS",
    narration: "Welcome to FocusOS, your all-in-one compliance and operations platform for I-D-D service providers in Ohio. In the next 60 seconds, we'll walk you through everything this platform can do for your agency.",
    icon: Play,
    iconColor: "text-primary",
    bgGradient: "from-primary/20 via-purple-500/10 to-accent/5",
  },
  {
    id: "lifecycle",
    title: "The 4-Phase Lifecycle",
    narration: "FocusOS is built around 4 phases of your agency's lifecycle. Start, Learn, Sustain, and Exit. Whether you're launching a brand new agency or running one for 20 years, every tool maps to where you are right now.",
    icon: Compass,
    iconColor: "text-sky-500",
    bgGradient: "from-sky-500/15 via-blue-500/5 to-transparent",
    bullets: ["Start — Setup & launch your agency", "Learn — Master compliance & operations", "Sustain — Grow revenue & scale", "Exit — Plan your succession"],
    phase: "lifecycle",
  },
  {
    id: "start",
    title: "Phase 1: Start",
    narration: "In the Start phase, you'll use the Agency Setup Wizard to configure your provider type, run a Readiness Snapshot, and follow a First 30 Days roadmap that tells you exactly what to do each week.",
    icon: Rocket,
    iconColor: "text-pink-500",
    bgGradient: "from-pink-500/15 via-rose-500/5 to-transparent",
    bullets: ["Agency Setup Wizard", "Readiness Snapshot", "First 30 Days Roadmap"],
  },
  {
    id: "learn",
    title: "Phase 2: Learn",
    narration: "In the Learn phase, the Compliance Hub, Calendar, and Certification Tracker keep you survey-ready. The Audit Specialist uses A-I to scan your records and flag gaps before a surveyor finds them.",
    icon: Shield,
    iconColor: "text-rose-500",
    bgGradient: "from-rose-500/15 via-red-500/5 to-transparent",
    bullets: ["Compliance Hub & Calendar", "Certification Tracker", "AI Audit Specialist"],
  },
  {
    id: "sustain",
    title: "Phase 3: Sustain",
    narration: "In the Sustain phase, Finance and Billing handles your M-C-O claims across all six Ohio managed care organizations. The HR Hub tracks staff, and the Growth Playbook helps you scale from 1 client to 20 and beyond.",
    icon: DollarSign,
    iconColor: "text-emerald-500",
    bgGradient: "from-emerald-500/15 via-green-500/5 to-transparent",
    bullets: ["Finance & MCO Billing", "HR Hub & Staffing", "Growth Playbook"],
  },
  {
    id: "exit",
    title: "Phase 4: Exit",
    narration: "Finally, the Exit phase covers succession planning, business valuation, and leadership transitions. It's never too early to start planning. Your clients and legacy deserve it.",
    icon: Heart,
    iconColor: "text-rose-400",
    bgGradient: "from-rose-400/15 via-pink-500/5 to-transparent",
    bullets: ["Succession Planning", "Business Valuation", "Leadership Transition"],
  },
  {
    id: "cta",
    title: "Let's Get Started",
    narration: "That's FocusOS in 60 seconds. Follow the 7 steps below to learn each feature in detail. When you're ready, jump into Step 1: Welcome and Agency Setup. Let's build something great.",
    icon: ChevronRight,
    iconColor: "text-primary",
    bgGradient: "from-primary/20 via-purple-500/10 to-accent/5",
  },
];

interface WelcomeOverviewProps {
  onComplete?: () => void;
  defaultExpanded?: boolean;
}

export function WelcomeOverview({ onComplete, defaultExpanded = true }: WelcomeOverviewProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [currentScene, setCurrentScene] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const scene = WELCOME_SCENES[currentScene];
  const progress = ((currentScene + (isPlaying ? 0.5 : 0)) / WELCOME_SCENES.length) * 100;

  // Stop TTS on unmount
  useEffect(() => {
    return () => { window.speechSynthesis?.cancel(); };
  }, []);

  const speakScene = useCallback(async (index: number) => {
    window.speechSynthesis?.cancel();
    await waitForVoices();

    const s = WELCOME_SCENES[index];
    const utterance = createNaturalUtterance(s.narration);
    utteranceRef.current = utterance;

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => {
      setIsPlaying(false);
      // Auto-advance to next scene
      if (index < WELCOME_SCENES.length - 1) {
        const next = index + 1;
        setCurrentScene(next);
        // small pause between scenes
        setTimeout(() => speakScene(next), 600);
      } else {
        setHasCompleted(true);
        onComplete?.();
      }
    };
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
  }, [onComplete]);

  const handlePlay = useCallback(async () => {
    if (isPlaying) {
      window.speechSynthesis?.cancel();
      setIsPlaying(false);
      return;
    }
    setHasStarted(true);
    speakScene(currentScene);
  }, [isPlaying, currentScene, speakScene]);

  const handleRestart = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsPlaying(false);
    setCurrentScene(0);
    setHasCompleted(false);
    setHasStarted(false);
  }, []);

  const handleSkip = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsPlaying(false);
    if (currentScene < WELCOME_SCENES.length - 1) {
      const next = currentScene + 1;
      setCurrentScene(next);
      if (hasStarted) setTimeout(() => speakScene(next), 300);
    } else {
      setHasCompleted(true);
      onComplete?.();
    }
  }, [currentScene, hasStarted, speakScene, onComplete]);

  const SceneIcon = scene.icon;

  return (
    <Card
      className={cn(
        "transition-all duration-300 border-2 overflow-hidden",
        isExpanded
          ? "border-primary/40 shadow-lg bg-gradient-to-br from-primary/5 via-purple-500/5 to-accent/5"
          : "border-primary/20 hover:border-primary/30 hover:shadow-sm cursor-pointer"
      )}
      onClick={() => !isExpanded && setIsExpanded(true)}
    >
      <CardHeader className="pb-2 px-3 sm:px-6">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg shrink-0 font-bold text-sm mt-0.5 bg-primary text-primary-foreground">
              ▶
            </div>
            <div className="min-w-0 flex-1">
              <CardTitle className="flex items-center gap-1.5 text-sm sm:text-base leading-tight">
                <Play className="h-4 w-4 shrink-0 text-primary" />
                <span>Welcome to FocusOS</span>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-1">~60s</Badge>
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-0.5">
                Watch a quick narrated overview of the entire platform before diving in
              </CardDescription>
            </div>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
            className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
          >
            <ChevronRight className={cn("h-4 w-4 transition-transform", isExpanded && "rotate-90")} />
          </button>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-2 pb-5" onClick={(e) => e.stopPropagation()}>
          {/* Scene display */}
          <div className={cn(
            "relative rounded-xl p-6 mb-4 min-h-[220px] flex flex-col justify-center overflow-hidden bg-gradient-to-br border border-border/30",
            scene.bgGradient
          )}>
            {/* Background decorative shapes */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <motion.div
                key={`circle-${currentScene}`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.08 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="absolute -right-20 -top-20 w-60 h-60 rounded-full bg-foreground"
              />
              <motion.div
                key={`circle2-${currentScene}`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.05 }}
                transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                className="absolute -left-10 -bottom-10 w-40 h-40 rounded-full bg-foreground"
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentScene}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="relative z-10"
              >
                <div className="flex items-center gap-3 mb-3">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 15, delay: 0.1 }}
                    className="p-2.5 rounded-xl bg-background/80 shadow-sm"
                  >
                    <SceneIcon className={cn("h-6 w-6", scene.iconColor)} />
                  </motion.div>
                  <div>
                    <Badge variant="outline" className="text-[10px] mb-1">
                      {currentScene + 1} / {WELCOME_SCENES.length}
                    </Badge>
                    <h3 className="text-lg font-bold">{scene.title}</h3>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                  {scene.narration}
                </p>

                {scene.bullets && (
                  <motion.ul
                    initial="hidden"
                    animate="visible"
                    variants={{
                      visible: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
                      hidden: {},
                    }}
                    className="space-y-1.5"
                  >
                    {scene.bullets.map((b, i) => (
                      <motion.li
                        key={i}
                        variants={{
                          hidden: { opacity: 0, x: -10 },
                          visible: { opacity: 1, x: 0 },
                        }}
                        className="flex items-center gap-2 text-sm font-medium"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                        {b}
                      </motion.li>
                    ))}
                  </motion.ul>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Progress bar */}
          <Progress value={hasCompleted ? 100 : progress} className="h-1.5 mb-3" />

          {/* Controls */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {!hasStarted ? (
                <Button onClick={handlePlay} size="sm" className="gap-1.5">
                  <Play className="h-4 w-4" />
                  Start Overview
                </Button>
              ) : (
                <>
                  <Button onClick={handlePlay} size="sm" variant={isPlaying ? "destructive" : "default"} className="gap-1.5">
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {isPlaying ? "Pause" : "Resume"}
                  </Button>
                  <Button onClick={handleSkip} size="sm" variant="outline" className="gap-1">
                    <SkipForward className="h-3.5 w-3.5" />
                    Next
                  </Button>
                  <Button onClick={handleRestart} size="sm" variant="ghost" className="gap-1">
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                </>
              )}
            </div>

            {hasCompleted && (
              <Badge variant="default" className="bg-emerald-500">
                ✓ Overview Complete
              </Badge>
            )}

            {!hasStarted && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setIsExpanded(false); onComplete?.(); }}
                className="text-muted-foreground"
              >
                Skip Intro
              </Button>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
