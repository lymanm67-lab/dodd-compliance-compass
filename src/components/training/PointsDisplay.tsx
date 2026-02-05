import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Trophy, Medal, Award, Zap } from "lucide-react";
import { UserBadge } from "@/hooks/useTrainingCourses";
import { motion } from "framer-motion";

interface PointsDisplayProps {
  totalPoints: number;
  badges: UserBadge[];
}

const LEVELS = [
  { name: "Newcomer", minPoints: 0, icon: Zap, color: "text-muted-foreground" },
  { name: "Learner", minPoints: 100, icon: Star, color: "text-primary" },
  { name: "Practitioner", minPoints: 300, icon: Medal, color: "text-accent" },
  { name: "Expert", minPoints: 600, icon: Award, color: "text-traffic-yellow" },
  { name: "Master", minPoints: 1000, icon: Trophy, color: "text-traffic-green" },
];

export function PointsDisplay({ totalPoints, badges }: PointsDisplayProps) {
  const currentLevel = [...LEVELS].reverse().find((l) => totalPoints >= l.minPoints) || LEVELS[0];
  const nextLevel = LEVELS.find((l) => l.minPoints > totalPoints);
  const progressToNext = nextLevel
    ? ((totalPoints - currentLevel.minPoints) / (nextLevel.minPoints - currentLevel.minPoints)) * 100
    : 100;

  const LevelIcon = currentLevel.icon;

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
      <CardContent className="p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          {/* Points & Level */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              className={`p-2 sm:p-3 rounded-full bg-background border-2 ${currentLevel.color} border-current flex-shrink-0`}
            >
              <LevelIcon className={`w-5 h-5 sm:w-6 sm:h-6 ${currentLevel.color}`} />
            </motion.div>
            
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-bold">{totalPoints}</span>
                <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-accent text-accent flex-shrink-0" />
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">
                <span className={`font-medium ${currentLevel.color}`}>{currentLevel.name}</span>
                {nextLevel && (
                  <span className="hidden sm:inline"> • {nextLevel.minPoints - totalPoints} pts to {nextLevel.name}</span>
                )}
              </p>
              {/* Mobile-only next level info */}
              {nextLevel && (
                <p className="text-[10px] text-muted-foreground sm:hidden">
                  {nextLevel.minPoints - totalPoints} pts to {nextLevel.name}
                </p>
              )}
            </div>
          </div>

          {/* Badges - hidden on mobile, shown on sm+ */}
          {badges.length > 0 && (
            <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
              <span className="text-xs text-muted-foreground mr-1">Badges:</span>
              {badges.slice(0, 2).map((badge) => (
                <Badge
                  key={badge.id}
                  variant="secondary"
                  className="text-[10px] sm:text-xs gap-1 max-w-[100px] truncate"
                  title={badge.description || badge.badge_name}
                >
                  <Trophy className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate" title={badge.badge_name}>
                    {badge.badge_name.length > 10 
                      ? badge.badge_name.slice(0, 10) + "..." 
                      : badge.badge_name}
                  </span>
                </Badge>
              ))}
              {badges.length > 2 && (
                <Badge variant="outline" className="text-[10px] sm:text-xs flex-shrink-0">
                  +{badges.length - 2}
                </Badge>
              )}
            </div>
          )}
          
          {/* Mobile badges row */}
          {badges.length > 0 && (
            <div className="flex sm:hidden items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[10px] text-muted-foreground flex-shrink-0">Badges:</span>
              {badges.slice(0, 3).map((badge) => (
                <Badge
                  key={badge.id}
                  variant="secondary"
                  className="text-[10px] gap-1 flex-shrink-0 whitespace-nowrap"
                  title={badge.description || badge.badge_name}
                >
                  <Trophy className="w-2.5 h-2.5 flex-shrink-0" />
                  {badge.badge_name.length > 8 
                    ? badge.badge_name.slice(0, 8) + "…" 
                    : badge.badge_name}
                </Badge>
              ))}
              {badges.length > 3 && (
                <Badge variant="outline" className="text-[10px] flex-shrink-0">
                  +{badges.length - 3}
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Progress to next level */}
        {nextLevel && (
          <div className="mt-3">
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary to-accent"
                initial={{ width: 0 }}
                animate={{ width: `${progressToNext}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
