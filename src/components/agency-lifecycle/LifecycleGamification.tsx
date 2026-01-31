import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Star, 
  Trophy, 
  Award, 
  Zap, 
  Target, 
  Flame,
  Crown,
  Sparkles,
  Gift,
  HelpCircle,
  Volume2,
  VolumeX,
  ChevronDown,
  ExternalLink,
  Calendar,
  ClipboardList,
  FileText,
  Users,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { speakText, stopSpeaking } from "@/lib/speechUtils";

const EXPLANATION_TEXT = `The Progress and Rewards system helps you stay motivated while building your agency. You earn points by completing tasks organized by frequency. Click any cycle to see examples and navigate to related tools. Daily tasks, like documentation and check-ins, earn 10 points each and link to the Compliance Log. Weekly tasks, such as schedule reviews and training logs, earn 15 points and connect to the EVV Dashboard. Monthly tasks like audits and compliance reports earn 25 points, linking to the Compliance Calendar. Quarterly reviews including MUI summaries and staff evaluations earn 50 points, connecting to the MUI Guide. Annual milestones like certifications and renewals earn 100 points, the highest value, and link back to this Agency Lifecycle page. As you accumulate points, you unlock achievement milestones: Getting Started at 100 points, Building Momentum at 250, Compliance Champion at 500, Operations Expert at 750, and Agency Master at 1000 points. Maintain a daily streak to earn bonus points. A 3-day streak adds 25 points, a weekly streak adds 75, two weeks adds 150, and a full month streak awards 500 bonus points. Keep up the great work!`;

const CYCLE_INFO = {
  daily: {
    icon: ClipboardList,
    examples: ["Progress notes & documentation", "Medication logs", "Daily check-ins", "Incident reporting"],
    route: "/compliance-log",
    routeLabel: "Compliance Log"
  },
  weekly: {
    icon: Calendar,
    examples: ["Staff schedule reviews", "Training log updates", "EVV verification", "Service hour tracking"],
    route: "/evv",
    routeLabel: "EVV Dashboard"
  },
  monthly: {
    icon: FileText,
    examples: ["Compliance audits", "Billing reconciliation", "Policy reviews", "Staff meeting notes"],
    route: "/compliance-calendar",
    routeLabel: "Compliance Calendar"
  },
  quarterly: {
    icon: Users,
    examples: ["MUI summaries", "Staff evaluations", "Quality reviews", "ISP updates"],
    route: "/mui-guide",
    routeLabel: "MUI Guide"
  },
  annual: {
    icon: ShieldCheck,
    examples: ["DODD certification renewal", "Medicaid re-enrollment", "Insurance renewals", "Background check updates"],
    route: "/start-agency",
    routeLabel: "Agency Lifecycle"
  }
};

interface LifecycleGamificationProps {
  totalCompleted: number;
  totalItems: number;
  cycleProgress: Record<string, number>;
  onMilestoneReached?: (milestone: string, points: number) => void;
}

const POINT_VALUES = {
  daily: 10,
  weekly: 15,
  monthly: 25,
  quarterly: 50,
  annual: 100,
};

const MILESTONES = [
  { threshold: 100, name: "Getting Started", icon: Zap, color: "text-blue-500", badge: "🚀" },
  { threshold: 250, name: "Building Momentum", icon: Flame, color: "text-orange-500", badge: "🔥" },
  { threshold: 500, name: "Compliance Champion", icon: Trophy, color: "text-yellow-500", badge: "🏆" },
  { threshold: 750, name: "Operations Expert", icon: Award, color: "text-purple-500", badge: "⭐" },
  { threshold: 1000, name: "Agency Master", icon: Crown, color: "text-amber-500", badge: "👑" },
];

const STREAKS = [
  { days: 3, bonus: 25, label: "3-Day Streak" },
  { days: 7, bonus: 75, label: "Weekly Warrior" },
  { days: 14, bonus: 150, label: "Two Week Champion" },
  { days: 30, bonus: 500, label: "Monthly Master" },
];

export function LifecycleGamification({
  totalCompleted,
  totalItems,
  cycleProgress,
  onMilestoneReached
}: LifecycleGamificationProps) {
  const navigate = useNavigate();
  const [totalPoints, setTotalPoints] = useState(0);
  const [currentMilestone, setCurrentMilestone] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [streak, setStreak] = useState(0);
  const [lastActivity, setLastActivity] = useState<string | null>(null);
  const [isExplanationOpen, setIsExplanationOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hasViewedExplanation, setHasViewedExplanation] = useState(false);

  const triggerExplanationConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#22c55e', '#3b82f6', '#a855f7', '#eab308']
    });
    toast.success("🎉 You're ready to track your progress!");
  };

  const handleExplanationOpenChange = (open: boolean) => {
    setIsExplanationOpen(open);
    if (open && !hasViewedExplanation) {
      setHasViewedExplanation(true);
      // Small delay so user sees the content first
      setTimeout(() => triggerExplanationConfetti(), 500);
    }
  };

  const handleToggleTTS = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(EXPLANATION_TEXT);
      setIsSpeaking(true);
      // Reset speaking state after approximate duration
      setTimeout(() => setIsSpeaking(false), 55000);
    }
  };

  // Stop TTS on unmount
  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  // Calculate points based on completed items
  useEffect(() => {
    let points = 0;
    Object.entries(cycleProgress).forEach(([cycle, completed]) => {
      const cycleKey = cycle.split("-")[0];
      const pointValue = POINT_VALUES[cycleKey as keyof typeof POINT_VALUES] || 10;
      points += completed * pointValue;
    });
    
    // Add streak bonus
    const streakBonus = STREAKS.filter(s => streak >= s.days).reduce((acc, s) => acc + s.bonus, 0);
    points += streakBonus;

    // Check for new milestone
    const newMilestoneIndex = MILESTONES.findIndex(m => points < m.threshold);
    const achievedMilestoneIndex = newMilestoneIndex === -1 ? MILESTONES.length - 1 : Math.max(0, newMilestoneIndex - 1);
    
    if (achievedMilestoneIndex > currentMilestone) {
      const milestone = MILESTONES[achievedMilestoneIndex];
      triggerCelebration(milestone);
      onMilestoneReached?.(milestone.name, milestone.threshold);
    }

    setTotalPoints(points);
    setCurrentMilestone(achievedMilestoneIndex);
  }, [cycleProgress, streak, currentMilestone, onMilestoneReached]);

  // Load streak from localStorage
  useEffect(() => {
    const savedStreak = localStorage.getItem("lifecycle-streak");
    const savedLastActivity = localStorage.getItem("lifecycle-last-activity");
    
    if (savedStreak && savedLastActivity) {
      const lastDate = new Date(savedLastActivity);
      const today = new Date();
      const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays <= 1) {
        setStreak(parseInt(savedStreak));
      } else {
        setStreak(0);
        localStorage.setItem("lifecycle-streak", "0");
      }
    }
  }, []);

  // Update streak when activity happens
  useEffect(() => {
    if (totalCompleted > 0) {
      const today = new Date().toISOString().split("T")[0];
      const lastActivity = localStorage.getItem("lifecycle-last-activity");
      
      if (lastActivity !== today) {
        const newStreak = streak + 1;
        setStreak(newStreak);
        localStorage.setItem("lifecycle-streak", newStreak.toString());
        localStorage.setItem("lifecycle-last-activity", today);
        
        // Check for streak milestone
        const streakMilestone = STREAKS.find(s => s.days === newStreak);
        if (streakMilestone) {
          toast.success(`🔥 ${streakMilestone.label}! +${streakMilestone.bonus} bonus points!`);
        }
      }
    }
  }, [totalCompleted, streak]);

  const triggerCelebration = (milestone: typeof MILESTONES[0]) => {
    setShowCelebration(true);
    
    // Fire confetti
    const duration = 3000;
    const end = Date.now() + duration;

    const runConfetti = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ['#22c55e', '#eab308', '#3b82f6', '#a855f7']
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ['#22c55e', '#eab308', '#3b82f6', '#a855f7']
      });
      
      if (Date.now() < end) {
        requestAnimationFrame(runConfetti);
      }
    };
    runConfetti();

    toast.success(`🎉 Milestone Unlocked: ${milestone.name}!`);
    
    setTimeout(() => setShowCelebration(false), 4000);
  };

  const currentMilestoneData = MILESTONES[currentMilestone] || MILESTONES[0];
  const nextMilestone = MILESTONES[currentMilestone + 1];
  const progressToNext = nextMilestone 
    ? Math.min(100, ((totalPoints - currentMilestoneData.threshold) / (nextMilestone.threshold - currentMilestoneData.threshold)) * 100)
    : 100;

  const CurrentIcon = currentMilestoneData.icon;

  return (
    <Card className="bg-gradient-to-br from-primary/5 via-background to-accent/5 border-primary/20 overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            Progress & Rewards
          </span>
          {streak > 0 && (
            <Badge variant="secondary" className="gap-1 animate-pulse">
              <Flame className="w-3 h-3 text-orange-500" />
              {streak} Day Streak
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Points Display */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: showCelebration ? [0, 10, -10, 0] : 0 }}
              transition={{ duration: 0.5, repeat: showCelebration ? 3 : 0 }}
              className={cn(
                "p-3 rounded-full bg-background border-2",
                currentMilestoneData.color,
                "border-current"
              )}
            >
              <CurrentIcon className={cn("w-6 h-6", currentMilestoneData.color)} />
            </motion.div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{totalPoints}</span>
                <Star className="w-5 h-5 fill-accent text-accent" />
              </div>
              <p className="text-sm text-muted-foreground">
                <span className={cn("font-medium", currentMilestoneData.color)}>
                  {currentMilestoneData.name}
                </span>
              </p>
            </div>
          </div>
          
          {/* Badge Display */}
          <div className="flex gap-1">
            {MILESTONES.slice(0, currentMilestone + 1).map((m, idx) => (
              <motion.span
                key={m.name}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-2xl"
                title={m.name}
              >
                {m.badge}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Progress to Next Milestone */}
        {nextMilestone && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{currentMilestoneData.name}</span>
              <span>{nextMilestone.threshold - totalPoints} pts to {nextMilestone.name}</span>
            </div>
            <Progress value={progressToNext} className="h-2" />
          </div>
        )}

        {/* Cycle Points Breakdown */}
        <div className="grid grid-cols-5 gap-1 mt-4">
          {Object.entries(POINT_VALUES).map(([cycle, points]) => {
            const info = CYCLE_INFO[cycle as keyof typeof CYCLE_INFO];
            const CycleIcon = info?.icon || Calendar;
            return (
              <Popover key={cycle}>
                <PopoverTrigger asChild>
                  <button
                    className="text-center p-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors cursor-pointer group"
                  >
                    <CycleIcon className="w-4 h-4 mx-auto mb-1 text-muted-foreground group-hover:text-primary transition-colors" />
                    <p className="text-xs text-muted-foreground capitalize group-hover:text-foreground">{cycle}</p>
                    <p className="text-sm font-bold text-primary">+{points}</p>
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-3" align="center">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <CycleIcon className="w-5 h-5 text-primary" />
                      <h4 className="font-semibold capitalize">{cycle} Tasks</h4>
                      <Badge variant="secondary" className="ml-auto">+{points} pts</Badge>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">Examples:</p>
                      <ul className="text-sm space-y-1">
                        {info?.examples.map((example, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-primary shrink-0" />
                            {example}
                          </li>
                        ))}
                      </ul>
                    </div>
                    {info?.route && (
                      <Button 
                        size="sm" 
                        className="w-full"
                        onClick={() => navigate(info.route)}
                      >
                        <ExternalLink className="w-3 h-3 mr-2" />
                        Go to {info.routeLabel}
                      </Button>
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            );
          })}
        </div>

        {/* Streak Bonuses */}
        <div className="flex gap-2 flex-wrap">
          {STREAKS.map((s) => (
            <Badge
              key={s.days}
              variant={streak >= s.days ? "default" : "outline"}
              className={cn(
                "text-xs",
                streak >= s.days && "bg-gradient-to-r from-orange-500 to-amber-500"
              )}
            >
              {streak >= s.days ? "✓ " : ""}{s.label}: +{s.bonus}
            </Badge>
          ))}
        </div>

        {/* Explanation Section with TTS */}
        <Collapsible open={isExplanationOpen} onOpenChange={handleExplanationOpenChange}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="w-full justify-between mt-2 text-muted-foreground hover:text-foreground">
              <span className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                How does this work?
              </span>
              <ChevronDown className={cn("w-4 h-4 transition-transform", isExplanationOpen && "rotate-180")} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <div className="p-3 bg-muted/50 rounded-lg space-y-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Earn points by completing tasks organized by frequency. <strong>Click any cycle above</strong> to see examples and navigate to related tools. <strong>Daily</strong> (+10 pts) → Compliance Log. <strong>Weekly</strong> (+15 pts) → EVV Dashboard. <strong>Monthly</strong> (+25 pts) → Compliance Calendar. <strong>Quarterly</strong> (+50 pts) → MUI Guide. <strong>Annual</strong> (+100 pts) → Agency Lifecycle.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleToggleTTS}
                  className="shrink-0"
                >
                  {isSpeaking ? (
                    <><VolumeX className="h-4 w-4 mr-1" /> Stop</>
                  ) : (
                    <><Volume2 className="h-4 w-4 mr-1" /> Listen</>
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                <strong>Milestones:</strong> Getting Started (100 pts) → Building Momentum (250) → Compliance Champion (500) → Operations Expert (750) → Agency Master (1000). <strong>Streaks:</strong> Maintain daily activity for bonus points!
              </p>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>

      {/* Celebration Overlay */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 flex items-center justify-center backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1] }}
              className="text-center"
            >
              <span className="text-6xl">🎉</span>
              <p className="text-xl font-bold mt-2">Milestone Unlocked!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
