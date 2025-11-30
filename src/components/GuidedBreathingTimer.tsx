import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Play, Pause, RotateCcw, Volume2, VolumeX, Brain, Wind, CheckCircle2, Mic, History, Clock, Trash2, Flame, Target, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import confetti from "canvas-confetti";
import { format, isToday, isYesterday, startOfDay, differenceInDays } from "date-fns";
import { BreathingStatsDashboard } from "./BreathingStatsDashboard";

interface GuidedBreathingTimerProps {
  className?: string;
}

type BreathPhase = "inhale" | "hold" | "exhale" | "complete";

interface BreathingSession {
  id: string;
  completedAt: string;
  cycles: number;
  duration: number; // in seconds
}

interface DailyGoalData {
  dailyGoal: number;
  lastActiveDate: string;
  currentStreak: number;
  longestStreak: number;
}

const getDefaultGoalData = (): DailyGoalData => ({
  dailyGoal: 3,
  lastActiveDate: "",
  currentStreak: 0,
  longestStreak: 0,
});

export function GuidedBreathingTimer({ className }: GuidedBreathingTimerProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<BreathPhase>("inhale");
  const [phaseTime, setPhaseTime] = useState(0);
  const [cycleCount, setCycleCount] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [sessionHistory, setSessionHistory] = useState<BreathingSession[]>(() => {
    const saved = localStorage.getItem("breathing-session-history");
    return saved ? JSON.parse(saved) : [];
  });
  const [goalData, setGoalData] = useState<DailyGoalData>(() => {
    const saved = localStorage.getItem("breathing-goal-data");
    return saved ? JSON.parse(saved) : getDefaultGoalData();
  });
  const [showHistory, setShowHistory] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const lastSpokenPhaseRef = useRef<string>("");
  const sessionStartRef = useRef<Date | null>(null);
  const totalCycles = 5;

  // Calculate today's sessions
  const todaysSessions = sessionHistory.filter(s => isToday(new Date(s.completedAt))).length;
  const goalProgress = Math.min((todaysSessions / goalData.dailyGoal) * 100, 100);
  const goalMet = todaysSessions >= goalData.dailyGoal;

  // Save goal data to localStorage
  useEffect(() => {
    localStorage.setItem("breathing-goal-data", JSON.stringify(goalData));
  }, [goalData]);

  // Save session history to localStorage
  useEffect(() => {
    localStorage.setItem("breathing-session-history", JSON.stringify(sessionHistory));
  }, [sessionHistory]);

  // Check and update streak on mount
  useEffect(() => {
    const today = startOfDay(new Date()).toISOString();
    const lastActive = goalData.lastActiveDate ? startOfDay(new Date(goalData.lastActiveDate)).toISOString() : null;
    
    if (lastActive) {
      const daysDiff = differenceInDays(new Date(today), new Date(lastActive));
      
      // If more than 1 day has passed without activity, reset streak
      if (daysDiff > 1) {
        setGoalData(prev => ({
          ...prev,
          currentStreak: 0,
        }));
      }
    }
  }, []);

  const updateStreak = () => {
    const today = startOfDay(new Date()).toISOString();
    const lastActive = goalData.lastActiveDate ? new Date(goalData.lastActiveDate) : null;
    
    // Check if we already recorded activity today
    if (lastActive && isToday(lastActive)) {
      return; // Already updated streak today
    }
    
    let newStreak = 1;
    
    if (lastActive && isYesterday(lastActive)) {
      // Continuing streak from yesterday
      newStreak = goalData.currentStreak + 1;
    }
    
    setGoalData(prev => ({
      ...prev,
      lastActiveDate: today,
      currentStreak: newStreak,
      longestStreak: Math.max(prev.longestStreak, newStreak),
    }));
  };

  const saveSession = () => {
    const duration = sessionStartRef.current 
      ? Math.round((new Date().getTime() - sessionStartRef.current.getTime()) / 1000)
      : totalCycles * (4 + 4 + 6); // Default duration if start time not recorded
    
    const newSession: BreathingSession = {
      id: crypto.randomUUID(),
      completedAt: new Date().toISOString(),
      cycles: totalCycles,
      duration,
    };
    
    setSessionHistory(prev => [newSession, ...prev].slice(0, 50)); // Keep last 50 sessions
    
    // Check if this completes today's goal and update streak
    const todaysCount = sessionHistory.filter(s => isToday(new Date(s.completedAt))).length + 1;
    if (todaysCount >= goalData.dailyGoal) {
      updateStreak();
    }
  };

  const clearHistory = () => {
    setSessionHistory([]);
    setGoalData(getDefaultGoalData());
  };

  const adjustGoal = (delta: number) => {
    setGoalData(prev => ({
      ...prev,
      dailyGoal: Math.max(1, Math.min(10, prev.dailyGoal + delta)),
    }));
  };

  const phaseDurations = {
    inhale: 4,
    hold: 4,
    exhale: 6,
  };

  const phaseColors = {
    inhale: "from-blue-400 to-cyan-400",
    hold: "from-purple-400 to-pink-400",
    exhale: "from-green-400 to-teal-400",
    complete: "from-amber-400 to-orange-400",
  };

  const phaseInstructions = {
    inhale: "Breathe In...",
    hold: "Hold...",
    exhale: "Breathe Out...",
    complete: "Complete!",
  };

  const vibrate = (pattern: number | number[]) => {
    if ('vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch (error) {
        // Vibration not supported or failed
      }
    }
  };

  const playTone = (frequency: number, duration: number) => {
    if (!soundEnabled) return;
    
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = "sine";
      
      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration / 1000);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration / 1000);
    } catch (error) {
      console.log("Audio not available");
    }
  };

  const speakPhase = (phase: BreathPhase) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    if (lastSpokenPhaseRef.current === phase) return;
    
    lastSpokenPhaseRef.current = phase;
    window.speechSynthesis.cancel();
    
    const messages: Record<BreathPhase, string> = {
      inhale: "Breathe in",
      hold: "Hold",
      exhale: "Breathe out slowly",
      complete: "Well done! You've completed the breathing exercise.",
    };
    
    const utterance = new SpeechSynthesisUtterance(messages[phase]);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 0.8;
    
    // Try to get a calm, soothing voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      v.name.includes("Samantha") || 
      v.name.includes("Karen") || 
      v.name.includes("Female") ||
      v.lang.startsWith("en")
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (!isRunning || currentPhase === "complete") return;

    // Speak the phase when it changes
    speakPhase(currentPhase);

    const interval = setInterval(() => {
      setPhaseTime((prev) => {
        const currentDuration = phaseDurations[currentPhase as keyof typeof phaseDurations];
        
        if (prev >= currentDuration) {
          // Move to next phase
          if (currentPhase === "inhale") {
            setCurrentPhase("hold");
            playTone(440, 200);
            vibrate(50); // Short pulse for hold
            return 0;
          } else if (currentPhase === "hold") {
            setCurrentPhase("exhale");
            playTone(392, 200);
            vibrate(50); // Short pulse for exhale
            return 0;
          } else if (currentPhase === "exhale") {
            const newCycleCount = cycleCount + 1;
            setCycleCount(newCycleCount);
            
            if (newCycleCount >= totalCycles) {
              setCurrentPhase("complete");
              speakPhase("complete");
              playTone(523, 500);
              vibrate([100, 50, 100, 50, 200]); // Celebration vibration pattern
              setIsRunning(false);
              saveSession(); // Log completed session
              // Celebration confetti
              confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#22c55e', '#3b82f6', '#a855f7', '#f59e0b']
              });
              setTimeout(() => {
                confetti({
                  particleCount: 50,
                  angle: 60,
                  spread: 55,
                  origin: { x: 0 },
                  colors: ['#22c55e', '#3b82f6', '#a855f7']
                });
                confetti({
                  particleCount: 50,
                  angle: 120,
                  spread: 55,
                  origin: { x: 1 },
                  colors: ['#22c55e', '#3b82f6', '#a855f7']
                });
              }, 250);
            } else {
              setCurrentPhase("inhale");
              playTone(349, 200);
              vibrate(75); // Slightly longer pulse for new cycle
            }
            return 0;
          }
        }
        return prev + 0.1;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning, currentPhase, cycleCount, soundEnabled, voiceEnabled]);

  // Speak phase on change
  useEffect(() => {
    if (isRunning && currentPhase !== "complete") {
      speakPhase(currentPhase);
    }
  }, [currentPhase, isRunning, voiceEnabled]);

  const handleStart = () => {
    setIsRunning(true);
    lastSpokenPhaseRef.current = "";
    if (currentPhase === "complete" || cycleCount === 0) {
      sessionStartRef.current = new Date(); // Record session start time
    }
    if (currentPhase === "complete") {
      resetTimer();
    }
    playTone(349, 200);
    setTimeout(() => speakPhase("inhale"), 200);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setCurrentPhase("inhale");
    setPhaseTime(0);
    setCycleCount(0);
  };

  const getCurrentPhaseDuration = () => {
    if (currentPhase === "complete") return 1;
    return phaseDurations[currentPhase as keyof typeof phaseDurations];
  };

  const getProgressPercentage = () => {
    return (phaseTime / getCurrentPhaseDuration()) * 100;
  };

  const getOverallProgress = () => {
    const totalPhaseTime = phaseDurations.inhale + phaseDurations.hold + phaseDurations.exhale;
    const completedTime = cycleCount * totalPhaseTime;
    let currentPhaseProgress = 0;
    
    if (currentPhase === "inhale") {
      currentPhaseProgress = phaseTime;
    } else if (currentPhase === "hold") {
      currentPhaseProgress = phaseDurations.inhale + phaseTime;
    } else if (currentPhase === "exhale") {
      currentPhaseProgress = phaseDurations.inhale + phaseDurations.hold + phaseTime;
    } else {
      return 100;
    }
    
    return ((completedTime + currentPhaseProgress) / (totalCycles * totalPhaseTime)) * 100;
  };

  const circleSize = 200;
  const strokeWidth = 8;
  const radius = (circleSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (getProgressPercentage() / 100) * circumference;

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wind className="h-5 w-5 text-blue-500" />
            Guided Breathing Timer
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className="h-8 w-8"
              title={voiceEnabled ? "Voice guidance on" : "Voice guidance off"}
            >
              <Mic className={cn("h-4 w-4", voiceEnabled ? "text-primary" : "text-muted-foreground")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="h-8 w-8"
              title={soundEnabled ? "Sound on" : "Sound off"}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </Button>
          </div>
        </CardTitle>
        <CardDescription>
          4-4-6 breathing pattern • 5 cycles • Voice guided
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Visual Timer Circle */}
        <div className="flex flex-col items-center">
          <div className="relative" style={{ width: circleSize, height: circleSize }}>
            {/* Background circle */}
            <svg className="absolute transform -rotate-90" width={circleSize} height={circleSize}>
              <circle
                cx={circleSize / 2}
                cy={circleSize / 2}
                r={radius}
                fill="none"
                stroke="hsl(var(--muted))"
                strokeWidth={strokeWidth}
              />
              {/* Progress circle */}
              <circle
                cx={circleSize / 2}
                cy={circleSize / 2}
                r={radius}
                fill="none"
                stroke={
                  currentPhase === "inhale" ? "hsl(200, 85%, 60%)" :
                  currentPhase === "hold" ? "hsl(270, 85%, 60%)" :
                  currentPhase === "exhale" ? "hsl(160, 85%, 50%)" :
                  "hsl(40, 85%, 60%)"
                }
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-100"
              />
            </svg>
            
            {/* Center content */}
            <div className={cn(
              "absolute inset-0 flex flex-col items-center justify-center rounded-full transition-all duration-300",
              isRunning && currentPhase !== "complete" && "animate-pulse"
            )}>
              <div className={cn(
                "w-32 h-32 rounded-full flex flex-col items-center justify-center transition-all duration-500",
                currentPhase === "inhale" && "scale-110 bg-blue-500/20",
                currentPhase === "hold" && "scale-100 bg-purple-500/20",
                currentPhase === "exhale" && "scale-90 bg-green-500/20",
                currentPhase === "complete" && "scale-100 bg-amber-500/20"
              )}>
                {currentPhase === "complete" ? (
                  <CheckCircle2 className="h-8 w-8 text-amber-500 mb-1" />
                ) : (
                  <span className="text-3xl font-bold">
                    {Math.ceil(getCurrentPhaseDuration() - phaseTime)}
                  </span>
                )}
                <span className={cn(
                  "text-sm font-medium",
                  currentPhase === "inhale" && "text-blue-600 dark:text-blue-400",
                  currentPhase === "hold" && "text-purple-600 dark:text-purple-400",
                  currentPhase === "exhale" && "text-green-600 dark:text-green-400",
                  currentPhase === "complete" && "text-amber-600 dark:text-amber-400"
                )}>
                  {phaseInstructions[currentPhase]}
                </span>
              </div>
            </div>
          </div>

          {/* Cycle indicator */}
          <div className="flex items-center gap-2 mt-4">
            {Array.from({ length: totalCycles }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "w-3 h-3 rounded-full transition-all",
                  i < cycleCount
                    ? "bg-primary scale-100"
                    : i === cycleCount && currentPhase !== "complete"
                    ? "bg-primary/50 scale-110 animate-pulse"
                    : "bg-muted"
                )}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Cycle {Math.min(cycleCount + 1, totalCycles)} of {totalCycles}
          </p>
        </div>

        {/* Overall Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Overall Progress</span>
            <span className="font-medium">{Math.round(getOverallProgress())}%</span>
          </div>
          <Progress value={getOverallProgress()} className="h-2" />
        </div>

        {/* Phase Legend */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className={cn(
            "p-2 rounded-lg transition-all",
            currentPhase === "inhale" ? "bg-blue-500/20 ring-2 ring-blue-500" : "bg-muted/50"
          )}>
            <p className="text-xs text-muted-foreground">Inhale</p>
            <p className="font-semibold">4s</p>
          </div>
          <div className={cn(
            "p-2 rounded-lg transition-all",
            currentPhase === "hold" ? "bg-purple-500/20 ring-2 ring-purple-500" : "bg-muted/50"
          )}>
            <p className="text-xs text-muted-foreground">Hold</p>
            <p className="font-semibold">4s</p>
          </div>
          <div className={cn(
            "p-2 rounded-lg transition-all",
            currentPhase === "exhale" ? "bg-green-500/20 ring-2 ring-green-500" : "bg-muted/50"
          )}>
            <p className="text-xs text-muted-foreground">Exhale</p>
            <p className="font-semibold">6s</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-3">
          {!isRunning ? (
            <Button onClick={handleStart} size="lg" className="gap-2">
              <Play className="h-5 w-5" />
              {currentPhase === "complete" ? "Start Again" : cycleCount > 0 ? "Resume" : "Start"}
            </Button>
          ) : (
            <Button onClick={handlePause} size="lg" variant="outline" className="gap-2">
              <Pause className="h-5 w-5" />
              Pause
            </Button>
          )}
          <Button onClick={resetTimer} size="lg" variant="ghost" className="gap-2">
            <RotateCcw className="h-5 w-5" />
            Reset
          </Button>
        </div>

        {/* Daily Goal & Streak */}
        <div className="p-4 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-lg space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-amber-500" />
              <span className="font-medium">Daily Goal</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => adjustGoal(-1)}
                disabled={goalData.dailyGoal <= 1}
              >
                -
              </Button>
              <span className="w-8 text-center font-bold">{goalData.dailyGoal}</span>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => adjustGoal(1)}
                disabled={goalData.dailyGoal >= 10}
              >
                +
              </Button>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Today's Progress</span>
              <span className={cn("font-medium", goalMet && "text-green-500")}>
                {todaysSessions}/{goalData.dailyGoal} sessions
              </span>
            </div>
            <Progress 
              value={goalProgress} 
              className={cn("h-2", goalMet && "[&>div]:bg-green-500")} 
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-amber-500/20">
            <div className="flex items-center gap-2">
              <Flame className={cn(
                "h-5 w-5",
                goalData.currentStreak > 0 ? "text-orange-500" : "text-muted-foreground"
              )} />
              <div>
                <p className="text-sm font-medium">
                  {goalData.currentStreak} day streak
                </p>
                <p className="text-xs text-muted-foreground">
                  Best: {goalData.longestStreak} days
                </p>
              </div>
            </div>
            {goalMet && (
              <Badge className="bg-green-500/20 text-green-700 dark:text-green-300 border-green-500/30">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Goal Met!
              </Badge>
            )}
          </div>
        </div>

        {/* Science Note */}
        <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <div className="flex items-start gap-3">
            <Brain className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-sm text-blue-700 dark:text-blue-300 mb-1">
                Why This Works
              </p>
              <p className="text-sm text-muted-foreground">
                The extended exhale (6 counts) stimulates your vagus nerve, activating the parasympathetic 
                nervous system. This reduces cortisol, lowers heart rate, and shifts your body from 
                "fight or flight" to calm focus.
              </p>
            </div>
          </div>
        </div>

        {/* Statistics Dashboard */}
        <div className="border-t pt-4">
          <Button
            variant="ghost"
            className="w-full justify-between"
            onClick={() => setShowStats(!showStats)}
          >
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span>Statistics Dashboard</span>
            </div>
            <span className="text-muted-foreground text-sm">
              {showStats ? "Hide" : "Show"}
            </span>
          </Button>

          {showStats && (
            <div className="mt-3">
              <BreathingStatsDashboard sessions={sessionHistory} />
            </div>
          )}
        </div>

        {/* Session History */}
        <div className="border-t pt-4">
          <Button
            variant="ghost"
            className="w-full justify-between"
            onClick={() => setShowHistory(!showHistory)}
          >
            <div className="flex items-center gap-2">
              <History className="h-4 w-4" />
              <span>Session History</span>
              {sessionHistory.length > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {sessionHistory.length}
                </Badge>
              )}
            </div>
            <span className="text-muted-foreground text-sm">
              {showHistory ? "Hide" : "Show"}
            </span>
          </Button>

          {showHistory && (
            <div className="mt-3 space-y-2">
              {sessionHistory.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No sessions completed yet. Complete a breathing exercise to start tracking!
                </p>
              ) : (
                <>
                  <div className="flex justify-end mb-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearHistory}
                      className="text-destructive hover:text-destructive h-7 text-xs"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Clear History
                    </Button>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {sessionHistory.map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                          <div>
                            <p className="text-sm font-medium">
                              {session.cycles} cycles completed
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(session.completedAt), "MMM d, yyyy 'at' h:mm a")}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span className="text-xs">
                            {Math.floor(session.duration / 60)}:{String(session.duration % 60).padStart(2, '0')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
