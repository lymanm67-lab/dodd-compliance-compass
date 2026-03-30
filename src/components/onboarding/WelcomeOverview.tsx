import { useState, useCallback, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Play, Pause, RotateCcw, SkipForward, Volume2, VolumeX,
  Rocket, Compass, Shield, DollarSign, BarChart3, Heart, ChevronRight,
  GraduationCap, FolderOpen, Settings, MapPin, Gauge, Calendar,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { speakWithElevenLabs, prefetchAudio, type TTSPlayback } from "@/lib/elevenlabsTTS";
import { motion, AnimatePresence } from "framer-motion";

// Illustrations
import imgCommandCenter from "@/assets/welcome/command-center.png";
import imgGetStarted from "@/assets/welcome/get-started.png";
import imgLearnGrow from "@/assets/welcome/learn-grow.png";
import imgCompliance from "@/assets/welcome/compliance.png";
import imgBusiness from "@/assets/welcome/business.png";
import imgGrowth from "@/assets/welcome/growth.png";
import imgEnterprise from "@/assets/welcome/enterprise.png";
import imgSuccession from "@/assets/welcome/succession.png";

// ─── Scene definitions (~2 min total) ─────────────────────────
interface Scene {
  id: string;
  title: string;
  narration: string;
  icon: LucideIcon;
  iconColor: string;
  bgGradient: string;
  image?: string;
  bullets?: string[];
}

const WELCOME_SCENES: Scene[] = [
  // 1. INTRO (~15s)
  {
    id: "intro",
    title: "Welcome to FocusOS",
    narration:
      "Welcome to FocusOS, your all-in-one compliance and operations platform for I-D-D service providers in Ohio. " +
      "In the next two minutes, we'll walk you through every menu and feature so you know exactly where to find what you need. " +
      "The platform is organized around four phases of your agency lifecycle: Start, Learn, Sustain, and Exit. Let's dive in.",
    icon: Play,
    iconColor: "text-primary",
    bgGradient: "from-primary/20 via-purple-500/10 to-accent/5",
    image: imgCommandCenter,
  },
  // 2. COMMAND CENTER (~15s)
  {
    id: "command-center",
    title: "Command Center",
    narration:
      "Your first stop is the Command Center. This is your daily home base. " +
      "It shows your compliance score, upcoming deadlines, urgent alerts, and quick actions all in one view. " +
      "Think of it as your agency's control tower. Color-coded status indicators show green for compliant, yellow for attention needed, and red for urgent. " +
      "Check this page every morning to know what needs your focus.",
    icon: Compass,
    iconColor: "text-sky-500",
    bgGradient: "from-sky-500/15 via-blue-500/5 to-transparent",
    image: imgCommandCenter,
    bullets: ["Compliance score overview", "Upcoming deadlines & alerts", "Quick-action shortcuts"],
  },
  // 3. GET STARTED (~15s)
  {
    id: "get-started",
    title: "Get Started",
    narration:
      "Under Get Started, you'll find two key tools. First, the Agency Setup Wizard walks you through selecting your provider type, " +
      "like group home, home health, or agency provider, and collects your agency name, county, and key details. " +
      "Second, the FocusOS Snapshot is a quick 5-minute self-assessment that rates your agency's readiness across domains like Rights, " +
      "Health and Safety, and Administration using a traffic-light system.",
    icon: Rocket,
    iconColor: "text-emerald-400",
    bgGradient: "from-emerald-500/15 via-green-500/5 to-transparent",
    image: imgGetStarted,
    bullets: ["Agency Setup Wizard", "FocusOS™ Snapshot assessment"],
  },
  // 4. LEARN & GROW (~15s)
  {
    id: "learn-grow",
    title: "Learn & Grow",
    narration:
      "The Learn and Grow section is where you are right now. It includes the Onboarding walkthrough you're listening to, " +
      "plus Training Courses covering D-O-D-D rules, M-U-I reporting, First Aid, C-P-R, and more. " +
      "Each course tracks completion and certification status. This section is your knowledge hub for staying current on regulations and best practices.",
    icon: GraduationCap,
    iconColor: "text-violet-400",
    bgGradient: "from-violet-500/15 via-purple-500/5 to-transparent",
    image: imgLearnGrow,
    bullets: ["Onboarding (this walkthrough)", "Training Courses & certifications"],
  },
  // 5. OPERATIONS — COMPLIANCE (~15s)
  {
    id: "ops-compliance",
    title: "Operations → Compliance",
    narration:
      "Now we enter Operations, the largest section. Under the Compliance group, you'll find three tools. " +
      "The Compliance Hub centralizes all regulatory requirements with color-coded status tracking. " +
      "The Audit Specialist uses A-I to scan your records and flag gaps before a surveyor finds them. " +
      "And Site Prep gives you a comprehensive checklist to prepare for your D-O-D-D survey visit.",
    icon: Shield,
    iconColor: "text-rose-500",
    bgGradient: "from-rose-500/15 via-red-500/5 to-transparent",
    image: imgCompliance,
    bullets: ["Compliance Hub", "Audit Specialist (AI-powered)", "Site Prep checklist"],
  },
  // 6. OPERATIONS — BUSINESS (~15s)
  {
    id: "ops-business",
    title: "Operations → Business",
    narration:
      "The Business group handles your money and people. Finance covers claims, M-C-O contracts, remittances, and service code tracking " +
      "across all six Ohio managed care organizations. The Expense Tracker lets you scan receipts with A-I, build budgets from templates, " +
      "and generate P-and-L and cash flow reports that update in real time. The HR Hub consolidates staffing, onboarding, certifications, and team management. " +
      "FocusOS-HR is our dedicated human resources platform for deeper workforce management. " +
      "And the Workspace gives you a document vault and file storage all in one place.",
    icon: DollarSign,
    iconColor: "text-emerald-500",
    bgGradient: "from-emerald-500/15 via-green-500/5 to-transparent",
    image: imgBusiness,
    bullets: ["Finance & MCO Billing", "Expense Tracker (AI receipts + budgets)", "HR Hub & staffing", "FocusOSHR™", "Workspace & documents"],
  },
  // 7. OPERATIONS — GROWTH (~15s)
  {
    id: "ops-growth",
    title: "Operations → Growth",
    narration:
      "The Growth group helps you scale. The Growth Playbook teaches you how to grow from 1 to 5 to 20 clients. " +
      "Client Acquisition helps you find and onboard new individuals. The Outreach Pipeline automates lead follow-up with email, SMS, and voice sequences. " +
      "The Referral C-R-M tracks referral sources and relationships. And the Leadership module develops your management skills.",
    icon: BarChart3,
    iconColor: "text-teal-500",
    bgGradient: "from-teal-500/15 via-cyan-500/5 to-transparent",
    image: imgGrowth,
    bullets: ["Growth Playbook", "Client Acquisition", "Outreach Pipeline", "Referral CRM", "Leadership"],
  },
  // 8. OPERATIONS — ENTERPRISE (~15s)
  {
    id: "ops-enterprise",
    title: "Operations → Enterprise",
    narration:
      "For larger agencies, the Enterprise group offers advanced tools. The Executive Dashboard gives C-suite level analytics. " +
      "Scheduling manages staff shifts and appointments. Multi-Location lets you manage sites across regions. " +
      "Report Builder creates custom compliance and financial reports. Route Optimization plans efficient travel for home visits. " +
      "And Offline Mode lets you work without internet and sync when reconnected.",
    icon: Gauge,
    iconColor: "text-amber-500",
    bgGradient: "from-amber-500/15 via-orange-500/5 to-transparent",
    image: imgEnterprise,
    bullets: ["Executive Dashboard", "Scheduling", "Multi-Location", "Report Builder", "Route Optimization", "Offline Mode"],
  },
  // 9. OPERATIONS — EXPANSION (~10s)
  {
    id: "ops-expansion",
    title: "Operations → Expansion",
    narration:
      "The Expansion group is for agencies growing beyond Ohio. Multi-State Hub helps you manage operations across state lines. " +
      "OASIS Clinical adds clinical assessment tools. And SOC 2 Readiness prepares your security and compliance posture for enterprise contracts.",
    icon: MapPin,
    iconColor: "text-violet-400",
    bgGradient: "from-violet-500/15 via-purple-500/5 to-transparent",
    image: imgEnterprise,
    bullets: ["Multi-State Hub", "OASIS Clinical", "SOC 2 Readiness"],
  },
  // 10. SUCCESSION (~10s)
  {
    id: "succession",
    title: "Succession Planning",
    narration:
      "The Succession menu covers your exit strategy. This module handles business valuation, leadership transition planning, " +
      "sale versus closure considerations, and client transition protocols. Whether you're 5 years or 25 years from retirement, " +
      "starting early protects your clients and your legacy.",
    icon: Heart,
    iconColor: "text-rose-400",
    bgGradient: "from-rose-400/15 via-pink-500/5 to-transparent",
    image: imgSuccession,
    bullets: ["Business valuation", "Leadership transition", "Client transition protocols"],
  },
  // 11. SETTINGS (~10s)
  {
    id: "settings",
    title: "Settings & Utilities",
    narration:
      "Finally, the Settings section. Here you'll find your Profile for account management, Help documentation, Notifications center, " +
      "Install App to add FocusOS to your phone's home screen, API Docs for technical integrations, and App Store Readiness.",
    icon: Settings,
    iconColor: "text-muted-foreground",
    bgGradient: "from-muted/30 via-muted/10 to-transparent",
    bullets: ["Profile", "Help & Notifications", "Install App (PWA)", "API Docs"],
  },
  // 12. CLOSING CTA (~10s)
  {
    id: "cta",
    title: "You're All Set!",
    narration:
      "That's every menu and feature in FocusOS. Follow the 7 training steps below to learn each area in depth with hands-on practice. " +
      "When you're ready, start with Step 1: Welcome and Agency Setup. You can replay this overview anytime. Let's build something great.",
    icon: ChevronRight,
    iconColor: "text-primary",
    bgGradient: "from-primary/20 via-purple-500/10 to-accent/5",
    image: imgGetStarted,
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
  const playbackRef = useRef<TTSPlayback | null>(null);
  const isSpeakingRef = useRef(false);

  const scene = WELCOME_SCENES[currentScene];
  const progress = ((currentScene + (isPlaying ? 0.5 : 0)) / WELCOME_SCENES.length) * 100;

  useEffect(() => {
    // Prefetch first few scenes in background
    prefetchAudio(WELCOME_SCENES.slice(0, 3).map(s => s.narration));
    return () => {
      playbackRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const speakScene = useCallback(async (index: number) => {
    playbackRef.current?.stop();
    window.speechSynthesis?.cancel();

    const s = WELCOME_SCENES[index];
    isSpeakingRef.current = true;

    // Prefetch next 2 scenes
    const upcoming = WELCOME_SCENES.slice(index + 1, index + 3).map(sc => sc.narration);
    if (upcoming.length) prefetchAudio(upcoming);

    const playback = await speakWithElevenLabs(s.narration, {
      onStart: () => setIsPlaying(true),
      onEnd: () => {
        setIsPlaying(false);
        if (!isSpeakingRef.current) return;
        if (index < WELCOME_SCENES.length - 1) {
          const next = index + 1;
          setCurrentScene(next);
          setTimeout(() => {
            if (isSpeakingRef.current) speakScene(next);
          }, 700);
        } else {
          isSpeakingRef.current = false;
          setHasCompleted(true);
          onComplete?.();
        }
      },
      onError: () => { setIsPlaying(false); isSpeakingRef.current = false; },
    });

    playbackRef.current = playback;
  }, [onComplete]);

  const handlePlay = useCallback(async () => {
    if (isPlaying) {
      isSpeakingRef.current = false;
      playbackRef.current?.stop();
      window.speechSynthesis?.cancel();
      setIsPlaying(false);
      return;
    }
    setHasStarted(true);
    speakScene(currentScene);
  }, [isPlaying, currentScene, speakScene]);

  const handleRestart = useCallback(() => {
    isSpeakingRef.current = false;
    playbackRef.current?.stop();
    window.speechSynthesis?.cancel();
    setIsPlaying(false);
    setCurrentScene(0);
    setHasCompleted(false);
    setHasStarted(false);
  }, []);

  const handleSkip = useCallback(() => {
    playbackRef.current?.stop();
    window.speechSynthesis?.cancel();
    setIsPlaying(false);
    if (currentScene < WELCOME_SCENES.length - 1) {
      const next = currentScene + 1;
      setCurrentScene(next);
      if (hasStarted && isSpeakingRef.current) setTimeout(() => speakScene(next), 300);
    } else {
      isSpeakingRef.current = false;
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
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-1">~2 min</Badge>
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm mt-0.5">
                Narrated overview of every menu and feature — watch before diving in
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
            "relative rounded-xl p-5 sm:p-6 mb-4 min-h-[280px] flex flex-col justify-center overflow-hidden bg-gradient-to-br border border-border/30",
            scene.bgGradient
          )}>
            {/* Background circles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <motion.div
                key={`c1-${currentScene}`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.06 }}
                transition={{ duration: 0.8 }}
                className="absolute -right-20 -top-20 w-60 h-60 rounded-full bg-foreground"
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentScene}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="relative z-10"
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Text side */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", damping: 15, delay: 0.1 }}
                        className="p-2.5 rounded-xl bg-background/80 shadow-sm shrink-0"
                      >
                        <SceneIcon className={cn("h-6 w-6", scene.iconColor)} />
                      </motion.div>
                      <div>
                        <Badge variant="outline" className="text-[10px] mb-1">
                          {currentScene + 1} / {WELCOME_SCENES.length}
                        </Badge>
                        <h3 className="text-lg font-bold leading-tight">{scene.title}</h3>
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
                          visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
                          hidden: {},
                        }}
                        className="space-y-1"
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
                  </div>

                  {/* Illustration side */}
                  {scene.image && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                      className="hidden sm:flex items-center justify-center w-48 shrink-0"
                    >
                      <img
                        src={scene.image}
                        alt={scene.title}
                        className="w-full h-auto max-h-[180px] object-contain rounded-lg"
                        loading="lazy"
                        width={768}
                        height={512}
                      />
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Scene dots */}
          <div className="flex items-center justify-center gap-1 mb-3">
            {WELCOME_SCENES.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setCurrentScene(i);
                  if (isPlaying) {
                    playbackRef.current?.stop();
                    window.speechSynthesis?.cancel();
                    setTimeout(() => speakScene(i), 200);
                  }
                }}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  i === currentScene
                    ? "bg-primary w-4"
                    : i < currentScene
                      ? "bg-primary/40"
                      : "bg-muted-foreground/20"
                )}
              />
            ))}
          </div>

          {/* Progress */}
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
              <Badge className="bg-emerald-600 text-white border-0">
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
