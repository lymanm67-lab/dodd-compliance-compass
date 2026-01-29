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
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          {/* Points & Level */}
          <div className="flex items-center gap-4">
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              className={`p-3 rounded-full bg-background border-2 ${currentLevel.color} border-current`}
            >
              <LevelIcon className={`w-6 h-6 ${currentLevel.color}`} />
            </motion.div>
            
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{totalPoints}</span>
                <Star className="w-5 h-5 fill-accent text-accent" />
              </div>
              <p className="text-sm text-muted-foreground">
                <span className={`font-medium ${currentLevel.color}`}>{currentLevel.name}</span>
                {nextLevel && (
                  <span> • {nextLevel.minPoints - totalPoints} pts to {nextLevel.name}</span>
                )}
              </p>
            </div>
          </div>

          {/* Badges */}
          {badges.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground mr-1">Badges:</span>
              {badges.slice(0, 3).map((badge) => (
                <Badge
                  key={badge.id}
                  variant="secondary"
                  className="text-xs gap-1"
                  title={badge.description || badge.badge_name}
                >
                  <Trophy className="w-3 h-3" />
                  {badge.badge_name.length > 15 
                    ? badge.badge_name.slice(0, 15) + "..." 
                    : badge.badge_name}
                </Badge>
              ))}
              {badges.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{badges.length - 3} more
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
