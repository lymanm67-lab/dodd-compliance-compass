import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trophy, Star, Lock, Sparkles } from "lucide-react";
import { useDemoAchievements, Achievement } from "@/hooks/useDemoAchievements";
import { cn } from "@/lib/utils";

interface DemoAchievementsProps {
  className?: string;
  triggerVariant?: "default" | "compact";
}

const RARITY_COLORS = {
  common: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  uncommon: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  rare: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  legendary: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
};

const CATEGORY_LABELS = {
  exploration: "Exploration",
  engagement: "Engagement",
  mastery: "Mastery",
  social: "Social",
};

function AchievementCard({
  achievement,
  isUnlocked,
  progress,
}: {
  achievement: Achievement;
  isUnlocked: boolean;
  progress: number;
}) {
  return (
    <div
      className={cn(
        "p-4 rounded-lg border transition-all",
        isUnlocked
          ? "bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20"
          : "bg-muted/30 border-border/50 opacity-70"
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "text-3xl p-2 rounded-lg",
            isUnlocked ? "bg-primary/10" : "bg-muted grayscale"
          )}
        >
          {isUnlocked ? achievement.icon : <Lock className="h-6 w-6 text-muted-foreground" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className={cn("font-medium truncate", !isUnlocked && "text-muted-foreground")}>
              {achievement.name}
            </h4>
            {isUnlocked && <Sparkles className="h-4 w-4 text-amber-500" />}
          </div>
          <p className="text-xs text-muted-foreground mb-2">{achievement.description}</p>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={cn("text-xs", RARITY_COLORS[achievement.rarity])}>
              {achievement.rarity}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              <Star className="h-3 w-3 mr-1" />
              {achievement.points} pts
            </Badge>
          </div>
          {!isUnlocked && progress > 0 && (
            <div className="mt-2">
              <Progress value={progress} className="h-1.5" />
              <p className="text-xs text-muted-foreground mt-1">{Math.round(progress)}% complete</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function DemoAchievements({ className, triggerVariant = "default" }: DemoAchievementsProps) {
  const [open, setOpen] = useState(false);
  const { achievements, unlockedAchievements, totalPoints, progress, isUnlocked, getAchievementProgress } =
    useDemoAchievements();

  const categories = ["all", "exploration", "engagement", "mastery", "social"] as const;

  const filterAchievements = (category: string) => {
    if (category === "all") return achievements;
    return achievements.filter((a) => a.category === category);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {triggerVariant === "compact" ? (
          <Button variant="ghost" size="sm" className={cn("gap-2", className)}>
            <Trophy className="h-4 w-4 text-amber-500" />
            <span className="font-medium">{unlockedAchievements.length}</span>
          </Button>
        ) : (
          <Button variant="outline" className={className}>
            <Trophy className="h-4 w-4 mr-2 text-amber-500" />
            Achievements
            <Badge variant="secondary" className="ml-2">
              {unlockedAchievements.length}/{achievements.length}
            </Badge>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            Demo Achievements
          </DialogTitle>
          <DialogDescription>
            Unlock badges by exploring features and completing tasks
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Stats Summary */}
          <div className="grid grid-cols-3 gap-4 p-4 rounded-lg bg-muted/50">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{progress.unlocked}</p>
              <p className="text-xs text-muted-foreground">Unlocked</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-500">{totalPoints}</p>
              <p className="text-xs text-muted-foreground">Total Points</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-500">{progress.percentage}%</p>
              <p className="text-xs text-muted-foreground">Complete</p>
            </div>
          </div>

          <Progress value={progress.percentage} className="h-2" />

          {/* Achievements by Category */}
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
              <TabsTrigger value="exploration" className="text-xs">Explore</TabsTrigger>
              <TabsTrigger value="engagement" className="text-xs">Engage</TabsTrigger>
              <TabsTrigger value="mastery" className="text-xs">Master</TabsTrigger>
              <TabsTrigger value="social" className="text-xs">Social</TabsTrigger>
            </TabsList>

            {categories.map((category) => (
              <TabsContent key={category} value={category} className="mt-4">
                <ScrollArea className="h-[350px] pr-4">
                  <div className="grid gap-3">
                    {filterAchievements(category)
                      .sort((a, b) => {
                        // Sort unlocked first, then by rarity
                        const aUnlocked = isUnlocked(a.id);
                        const bUnlocked = isUnlocked(b.id);
                        if (aUnlocked !== bUnlocked) return aUnlocked ? -1 : 1;
                        const rarityOrder = { legendary: 0, rare: 1, uncommon: 2, common: 3 };
                        return rarityOrder[a.rarity] - rarityOrder[b.rarity];
                      })
                      .map((achievement) => (
                        <AchievementCard
                          key={achievement.id}
                          achievement={achievement}
                          isUnlocked={isUnlocked(achievement.id)}
                          progress={getAchievementProgress(achievement)}
                        />
                      ))}
                  </div>
                </ScrollArea>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
