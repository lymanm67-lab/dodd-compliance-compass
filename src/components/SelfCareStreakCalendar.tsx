import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  Calendar, 
  Flame, 
  Trophy, 
  Star, 
  Zap, 
  Crown, 
  Heart,
  Sparkles,
  Target,
  Award
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isBefore, startOfDay, subDays, differenceInDays } from "date-fns";

interface SelfCareEntry {
  id: string;
  date: string;
  energyLevel: number;
  clarityScore: number;
  selfCareAction: string;
}

interface SelfCareStreakCalendarProps {
  entries: SelfCareEntry[];
  currentMonth?: Date;
  onMonthChange?: (month: Date) => void;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: typeof Trophy;
  requirement: number;
  color: string;
  bgColor: string;
}

const achievements: Achievement[] = [
  {
    id: "first-step",
    title: "First Step",
    description: "Complete your first self-care check-in",
    icon: Star,
    requirement: 1,
    color: "text-yellow-600",
    bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
  },
  {
    id: "streak-3",
    title: "Building Momentum",
    description: "3-day self-care streak",
    icon: Flame,
    requirement: 3,
    color: "text-orange-600",
    bgColor: "bg-orange-100 dark:bg-orange-900/30",
  },
  {
    id: "streak-7",
    title: "Week Warrior",
    description: "7-day self-care streak",
    icon: Zap,
    requirement: 7,
    color: "text-blue-600",
    bgColor: "bg-blue-100 dark:bg-blue-900/30",
  },
  {
    id: "streak-14",
    title: "Habit Former",
    description: "14-day self-care streak",
    icon: Target,
    requirement: 14,
    color: "text-purple-600",
    bgColor: "bg-purple-100 dark:bg-purple-900/30",
  },
  {
    id: "streak-21",
    title: "Committed Leader",
    description: "21-day self-care streak",
    icon: Heart,
    requirement: 21,
    color: "text-pink-600",
    bgColor: "bg-pink-100 dark:bg-pink-900/30",
  },
  {
    id: "streak-30",
    title: "Wellness Champion",
    description: "30-day self-care streak",
    icon: Crown,
    requirement: 30,
    color: "text-amber-600",
    bgColor: "bg-amber-100 dark:bg-amber-900/30",
  },
];

export function SelfCareStreakCalendar({ 
  entries, 
  currentMonth = new Date(),
}: SelfCareStreakCalendarProps) {
  // Get dates with entries
  const entryDates = useMemo(() => {
    const dates = new Set<string>();
    entries.forEach(entry => {
      dates.add(format(new Date(entry.date), "yyyy-MM-dd"));
    });
    return dates;
  }, [entries]);

  // Calculate current streak
  const currentStreak = useMemo(() => {
    if (entries.length === 0) return 0;
    
    const sortedDates = Array.from(entryDates)
      .map(d => new Date(d))
      .sort((a, b) => b.getTime() - a.getTime());
    
    let streak = 0;
    let checkDate = startOfDay(new Date());
    
    // Check if today has an entry, if not start from yesterday
    if (!entryDates.has(format(checkDate, "yyyy-MM-dd"))) {
      checkDate = subDays(checkDate, 1);
    }
    
    for (let i = 0; i < 365; i++) {
      const dateStr = format(checkDate, "yyyy-MM-dd");
      if (entryDates.has(dateStr)) {
        streak++;
        checkDate = subDays(checkDate, 1);
      } else {
        break;
      }
    }
    
    return streak;
  }, [entries, entryDates]);

  // Calculate longest streak
  const longestStreak = useMemo(() => {
    if (entries.length === 0) return 0;
    
    const sortedDates = Array.from(entryDates)
      .map(d => new Date(d))
      .sort((a, b) => a.getTime() - b.getTime());
    
    if (sortedDates.length === 0) return 0;
    
    let maxStreak = 1;
    let currentMax = 1;
    
    for (let i = 1; i < sortedDates.length; i++) {
      const diff = differenceInDays(sortedDates[i], sortedDates[i - 1]);
      if (diff === 1) {
        currentMax++;
        maxStreak = Math.max(maxStreak, currentMax);
      } else if (diff > 1) {
        currentMax = 1;
      }
    }
    
    return maxStreak;
  }, [entries, entryDates]);

  // Earned achievements
  const earnedAchievements = useMemo(() => {
    return achievements.filter(a => {
      if (a.id === "first-step") return entries.length >= 1;
      return longestStreak >= a.requirement;
    });
  }, [entries.length, longestStreak]);

  // Calendar days for current month
  const calendarDays = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  // Get padding days for start of month
  const paddingDays = useMemo(() => {
    const firstDay = startOfMonth(currentMonth);
    return firstDay.getDay(); // 0 = Sunday
  }, [currentMonth]);

  const getEntryForDate = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return entries.find(e => format(new Date(e.date), "yyyy-MM-dd") === dateStr);
  };

  const getDayStyle = (date: Date) => {
    const entry = getEntryForDate(date);
    const isPast = isBefore(startOfDay(date), startOfDay(new Date()));
    const isTodayDate = isToday(date);
    
    if (entry) {
      // Has entry - show green with intensity based on energy level
      const intensity = entry.energyLevel / 10;
      return {
        bg: `bg-green-${Math.round(intensity * 5 + 2)}00`,
        text: "text-white",
        hasEntry: true,
      };
    }
    
    if (isTodayDate) {
      return {
        bg: "bg-primary/20 border-2 border-primary",
        text: "text-primary font-bold",
        hasEntry: false,
      };
    }
    
    if (isPast) {
      return {
        bg: "bg-muted/50",
        text: "text-muted-foreground",
        hasEntry: false,
      };
    }
    
    return {
      bg: "bg-card",
      text: "text-muted-foreground",
      hasEntry: false,
    };
  };

  return (
    <div className="space-y-6">
      {/* Streak Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/20">
                <Flame className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Current Streak</p>
                <p className="text-2xl font-bold text-orange-600">{currentStreak} days</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 border-purple-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/20">
                <Trophy className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Longest Streak</p>
                <p className="text-2xl font-bold text-purple-600">{longestStreak} days</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 col-span-2 md:col-span-1">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/20">
                <Award className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Check-ins</p>
                <p className="text-2xl font-bold text-green-600">{entries.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Achievements */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <TooltipProvider>
              {achievements.map((achievement) => {
                const earned = earnedAchievements.some(a => a.id === achievement.id);
                const Icon = achievement.icon;
                
                return (
                  <Tooltip key={achievement.id}>
                    <TooltipTrigger asChild>
                      <div
                        className={cn(
                          "p-3 rounded-lg border-2 transition-all",
                          earned
                            ? `${achievement.bgColor} border-current ${achievement.color}`
                            : "bg-muted/30 border-muted text-muted-foreground opacity-50"
                        )}
                      >
                        <Icon className={cn("w-6 h-6", earned && achievement.color)} />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[200px]">
                      <p className="font-semibold">{achievement.title}</p>
                      <p className="text-xs text-muted-foreground">{achievement.description}</p>
                      {!earned && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {achievement.requirement - (achievement.id === "first-step" ? entries.length : longestStreak)} more to unlock
                        </p>
                      )}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </TooltipProvider>
          </div>
        </CardContent>
      </Card>

      {/* Calendar Grid */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              {format(currentMonth, "MMMM yyyy")}
            </CardTitle>
            <Badge variant="outline" className="gap-1">
              <Heart className="w-3 h-3" />
              {Array.from(entryDates).filter(d => 
                isSameMonth(new Date(d), currentMonth)
              ).length} days this month
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
              <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <TooltipProvider>
            <div className="grid grid-cols-7 gap-1">
              {/* Padding days */}
              {Array.from({ length: paddingDays }).map((_, i) => (
                <div key={`pad-${i}`} className="aspect-square" />
              ))}

              {/* Calendar days */}
              {calendarDays.map((date) => {
                const entry = getEntryForDate(date);
                const style = getDayStyle(date);
                
                return (
                  <Tooltip key={date.toISOString()}>
                    <TooltipTrigger asChild>
                      <div
                        className={cn(
                          "aspect-square rounded-lg flex items-center justify-center text-sm cursor-pointer transition-all hover:ring-2 hover:ring-primary/50",
                          entry ? "bg-green-500 text-white font-medium" : style.bg,
                          !entry && style.text
                        )}
                      >
                        {format(date, "d")}
                        {entry && (
                          <Heart className="w-2 h-2 absolute bottom-1 fill-current" />
                        )}
                      </div>
                    </TooltipTrigger>
                    {entry && (
                      <TooltipContent side="top" className="max-w-[200px]">
                        <p className="font-semibold">{format(new Date(entry.date), "MMM d, yyyy")}</p>
                        <p className="text-xs">Energy: {entry.energyLevel}/10</p>
                        <p className="text-xs">Clarity: {entry.clarityScore}/10</p>
                        {entry.selfCareAction && (
                          <p className="text-xs mt-1 truncate">{entry.selfCareAction}</p>
                        )}
                      </TooltipContent>
                    )}
                  </Tooltip>
                );
              })}
            </div>
          </TooltipProvider>

          {/* Legend */}
          <div className="flex items-center justify-center gap-4 mt-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-green-500" />
              <span>Check-in completed</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-muted/50" />
              <span>No check-in</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded border-2 border-primary bg-primary/20" />
              <span>Today</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
