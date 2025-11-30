import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "@/hooks/use-toast";
import { 
  Flame, 
  Trophy, 
  Star, 
  Zap, 
  Heart, 
  Target,
  Calendar,
  Gift,
  Crown,
  Sparkles,
  CheckCircle2,
  Clock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format, differenceInDays, startOfDay, isToday, isYesterday } from "date-fns";
import confetti from "canvas-confetti";

interface WellnessStreak {
  currentStreak: number;
  longestStreak: number;
  totalCheckIns: number;
  lastCheckInDate: string | null;
  checkInDates: string[];
  achievements: Achievement[];
  points: number;
  level: number;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
  requirement: number;
  type: "streak" | "total" | "special";
}

const defaultAchievements: Achievement[] = [
  { id: "first-step", name: "First Step", description: "Complete your first check-in", icon: "🌱", unlockedAt: null, requirement: 1, type: "total" },
  { id: "week-warrior", name: "Week Warrior", description: "Maintain a 7-day streak", icon: "⚔️", unlockedAt: null, requirement: 7, type: "streak" },
  { id: "fortnight-fighter", name: "Fortnight Fighter", description: "Maintain a 14-day streak", icon: "🛡️", unlockedAt: null, requirement: 14, type: "streak" },
  { id: "monthly-master", name: "Monthly Master", description: "Maintain a 30-day streak", icon: "👑", unlockedAt: null, requirement: 30, type: "streak" },
  { id: "consistency-king", name: "Consistency King", description: "Maintain a 60-day streak", icon: "🏆", unlockedAt: null, requirement: 60, type: "streak" },
  { id: "legend", name: "Living Legend", description: "Maintain a 100-day streak", icon: "🌟", unlockedAt: null, requirement: 100, type: "streak" },
  { id: "ten-strong", name: "Ten Strong", description: "Complete 10 total check-ins", icon: "💪", unlockedAt: null, requirement: 10, type: "total" },
  { id: "quarter-century", name: "Quarter Century", description: "Complete 25 total check-ins", icon: "🎯", unlockedAt: null, requirement: 25, type: "total" },
  { id: "half-hundred", name: "Half Hundred", description: "Complete 50 total check-ins", icon: "🔥", unlockedAt: null, requirement: 50, type: "total" },
  { id: "centurion", name: "Centurion", description: "Complete 100 total check-ins", icon: "💎", unlockedAt: null, requirement: 100, type: "total" },
];

const levelThresholds = [0, 100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000];
const levelNames = ["Beginner", "Apprentice", "Practitioner", "Warrior", "Champion", "Master", "Grandmaster", "Legend", "Mythic", "Transcendent"];

interface WellnessStreakTrackerProps {
  className?: string;
  onCheckIn?: () => void;
}

export function WellnessStreakTracker({ className, onCheckIn }: WellnessStreakTrackerProps) {
  const [streak, setStreak] = useLocalStorage<WellnessStreak>("wellnessStreak", {
    currentStreak: 0,
    longestStreak: 0,
    totalCheckIns: 0,
    lastCheckInDate: null,
    checkInDates: [],
    achievements: defaultAchievements,
    points: 0,
    level: 0,
  });

  const [showAchievement, setShowAchievement] = useState<Achievement | null>(null);
  const [canCheckIn, setCanCheckIn] = useState(true);

  useEffect(() => {
    // Check if user already checked in today
    if (streak.lastCheckInDate) {
      const lastDate = new Date(streak.lastCheckInDate);
      setCanCheckIn(!isToday(lastDate));
      
      // Check if streak is broken (missed yesterday)
      if (!isToday(lastDate) && !isYesterday(lastDate)) {
        const daysMissed = differenceInDays(startOfDay(new Date()), startOfDay(lastDate));
        if (daysMissed > 1 && streak.currentStreak > 0) {
          setStreak(prev => ({ ...prev, currentStreak: 0 }));
        }
      }
    }
  }, [streak.lastCheckInDate]);

  const calculateLevel = (points: number) => {
    for (let i = levelThresholds.length - 1; i >= 0; i--) {
      if (points >= levelThresholds[i]) return i;
    }
    return 0;
  };

  const getPointsToNextLevel = () => {
    const nextLevel = Math.min(streak.level + 1, levelThresholds.length - 1);
    return levelThresholds[nextLevel] - streak.points;
  };

  const getLevelProgress = () => {
    const currentThreshold = levelThresholds[streak.level] || 0;
    const nextThreshold = levelThresholds[Math.min(streak.level + 1, levelThresholds.length - 1)];
    const progress = ((streak.points - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
    return Math.min(100, Math.max(0, progress));
  };

  const handleCheckIn = () => {
    if (!canCheckIn) {
      toast({
        title: "Already Checked In",
        description: "You've already completed your wellness check-in today. See you tomorrow!",
      });
      return;
    }

    const today = startOfDay(new Date()).toISOString();
    const yesterday = streak.lastCheckInDate ? startOfDay(new Date(streak.lastCheckInDate)) : null;
    const isConsecutive = yesterday && isYesterday(yesterday);
    
    const newStreak = isConsecutive || streak.currentStreak === 0 ? streak.currentStreak + 1 : 1;
    const streakBonus = Math.min(newStreak * 5, 50); // Up to 50 bonus points for streak
    const basePoints = 25;
    const totalPoints = basePoints + streakBonus;
    const newTotalPoints = streak.points + totalPoints;
    const newLevel = calculateLevel(newTotalPoints);
    
    const newAchievements = [...streak.achievements];
    const unlockedAchievements: Achievement[] = [];

    // Check for new achievements
    newAchievements.forEach((achievement, index) => {
      if (!achievement.unlockedAt) {
        const value = achievement.type === "streak" ? newStreak : streak.totalCheckIns + 1;
        if (value >= achievement.requirement) {
          newAchievements[index] = { ...achievement, unlockedAt: new Date().toISOString() };
          unlockedAchievements.push(newAchievements[index]);
        }
      }
    });

    setStreak({
      currentStreak: newStreak,
      longestStreak: Math.max(streak.longestStreak, newStreak),
      totalCheckIns: streak.totalCheckIns + 1,
      lastCheckInDate: today,
      checkInDates: [...streak.checkInDates, today],
      achievements: newAchievements,
      points: newTotalPoints,
      level: newLevel,
    });

    setCanCheckIn(false);

    // Show celebration
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });

    // Show achievement notification
    if (unlockedAchievements.length > 0) {
      setTimeout(() => {
        setShowAchievement(unlockedAchievements[0]);
        confetti({
          particleCount: 200,
          spread: 100,
          origin: { y: 0.5 }
        });
      }, 500);
    }

    // Level up notification
    if (newLevel > streak.level) {
      toast({
        title: `🎉 Level Up! You're now ${levelNames[newLevel]}!`,
        description: `You've reached level ${newLevel + 1}. Keep up the amazing work!`,
      });
    } else {
      toast({
        title: `✨ +${totalPoints} Points!`,
        description: newStreak > 1 
          ? `${newStreak}-day streak! You earned ${streakBonus} bonus points!`
          : "Great start! Keep it going for bonus points!",
      });
    }

    onCheckIn?.();
  };

  const unlockedCount = streak.achievements.filter(a => a.unlockedAt).length;

  return (
    <>
      <Card className={cn("overflow-hidden", className)}>
        <CardHeader className="pb-2 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-red-500/10">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                <Flame className="h-5 w-5 text-white" />
              </div>
              <div>
                <span>Wellness Streak</span>
                <p className="text-sm font-normal text-muted-foreground">
                  {streak.currentStreak > 0 ? `${streak.currentStreak} days strong!` : "Start your journey"}
                </p>
              </div>
            </div>
            <Badge variant="outline" className="gap-1 bg-background">
              <Star className="h-3 w-3 text-amber-500" />
              {streak.points} pts
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          {/* Streak Display */}
          <div className="flex items-center justify-center gap-6">
            <div className="text-center">
              <div className="relative">
                <div className={cn(
                  "w-20 h-20 rounded-full flex items-center justify-center transition-all",
                  streak.currentStreak > 0 
                    ? "bg-gradient-to-br from-orange-500 to-red-500 shadow-lg shadow-orange-500/30" 
                    : "bg-muted"
                )}>
                  <span className={cn(
                    "text-3xl font-bold",
                    streak.currentStreak > 0 ? "text-white" : "text-muted-foreground"
                  )}>
                    {streak.currentStreak}
                  </span>
                </div>
                {streak.currentStreak >= 7 && (
                  <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center">
                    <Flame className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>
              <p className="text-sm font-medium mt-2">Current</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <Trophy className="h-6 w-6 text-amber-500" />
              </div>
              <p className="text-lg font-bold">{streak.longestStreak}</p>
              <p className="text-xs text-muted-foreground">Best</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-green-500" />
              </div>
              <p className="text-lg font-bold">{streak.totalCheckIns}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </div>

          {/* Level Progress */}
          <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-amber-500" />
                <span className="text-sm font-medium">Level {streak.level + 1}: {levelNames[streak.level]}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                {getPointsToNextLevel()} pts to next level
              </span>
            </div>
            <Progress value={getLevelProgress()} className="h-2" />
          </div>

          {/* Check-in Button */}
          <Button 
            onClick={handleCheckIn} 
            disabled={!canCheckIn}
            className="w-full gap-2"
            size="lg"
          >
            {canCheckIn ? (
              <>
                <Zap className="h-5 w-5" />
                Daily Check-In (+{25 + Math.min(streak.currentStreak * 5, 50)} pts)
              </>
            ) : (
              <>
                <CheckCircle2 className="h-5 w-5" />
                Checked In Today!
              </>
            )}
          </Button>

          {/* Streak Bonus Info */}
          {streak.currentStreak > 0 && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>Streak bonus: +{Math.min(streak.currentStreak * 5, 50)} points per check-in</span>
            </div>
          )}

          {/* Achievements Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Achievements</span>
              <span className="text-xs text-muted-foreground">{unlockedCount}/{streak.achievements.length}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {streak.achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center text-lg transition-all cursor-default",
                    achievement.unlockedAt
                      ? "bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 shadow-sm"
                      : "bg-muted grayscale opacity-40"
                  )}
                  title={achievement.unlockedAt 
                    ? `${achievement.name}: ${achievement.description}`
                    : `🔒 ${achievement.name}: ${achievement.description}`
                  }
                >
                  {achievement.icon}
                </div>
              ))}
            </div>
          </div>

          {/* Next Achievement */}
          {(() => {
            const nextAchievement = streak.achievements.find(a => !a.unlockedAt);
            if (!nextAchievement) return null;
            const current = nextAchievement.type === "streak" ? streak.currentStreak : streak.totalCheckIns;
            const progress = (current / nextAchievement.requirement) * 100;
            return (
              <div className="p-3 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg border border-purple-500/20">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{nextAchievement.icon}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{nextAchievement.name}</p>
                    <p className="text-xs text-muted-foreground">{nextAchievement.description}</p>
                    <Progress value={progress} className="h-1.5 mt-2" />
                    <p className="text-xs text-muted-foreground mt-1">
                      {current}/{nextAchievement.requirement} {nextAchievement.type === "streak" ? "days" : "check-ins"}
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}
        </CardContent>
      </Card>

      {/* Achievement Unlock Modal */}
      {showAchievement && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAchievement(null)}>
          <Card className="max-w-sm w-full animate-scale-in">
            <CardContent className="pt-6 text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mb-4 shadow-lg shadow-orange-500/30">
                <span className="text-4xl">{showAchievement.icon}</span>
              </div>
              <h3 className="text-xl font-bold mb-1">Achievement Unlocked!</h3>
              <p className="text-lg font-semibold text-primary">{showAchievement.name}</p>
              <p className="text-sm text-muted-foreground mt-2">{showAchievement.description}</p>
              <Button className="mt-4" onClick={() => setShowAchievement(null)}>
                Awesome!
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
