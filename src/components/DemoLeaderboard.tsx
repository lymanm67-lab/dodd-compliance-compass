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
import { Trophy, Users, Clock, Star, TrendingUp } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useDemoAnalytics } from "@/hooks/useDemoAnalytics";

interface DemoLeaderboardProps {
  className?: string;
}

// Simulated anonymous stats - in production, this would come from an API
const ANONYMOUS_STATS = {
  totalDemoUsers: 1247,
  avgFeaturesExplored: 6.3,
  avgTimeSpent: 12.5, // minutes
  mostPopularFeatures: [
    { name: "Dashboard", percentage: 94 },
    { name: "Compliance Calendar", percentage: 87 },
    { name: "Site Prep", percentage: 82 },
    { name: "Certification Tracker", percentage: 76 },
    { name: "Training", percentage: 71 },
    { name: "Document Vault", percentage: 65 },
    { name: "POC Helper", percentage: 58 },
    { name: "DODD Changes", percentage: 52 },
    { name: "Analytics", percentage: 45 },
  ],
  completionRate: 34,
  feedbackRate: 28,
  avgRating: 4.6,
};

export function DemoLeaderboard({ className }: DemoLeaderboardProps) {
  const [open, setOpen] = useState(false);
  const { summary } = useDemoAnalytics();

  const userFeaturesCount = summary?.featuresVisited.length || 0;
  const userTimeMinutes = Math.round((summary?.timeSpentSeconds || 0) / 60);
  const userPercentile = Math.min(
    100,
    Math.round((userFeaturesCount / 9) * 100)
  );

  const getPercentileMessage = () => {
    if (userPercentile >= 80) return "You're in the top 20% of explorers!";
    if (userPercentile >= 50) return "You're exploring more than average!";
    if (userPercentile >= 20) return "Keep exploring to see more features!";
    return "Start exploring to climb the leaderboard!";
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className={className}>
          <Trophy className="h-4 w-4 mr-2" />
          Demo Leaderboard
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            Demo Exploration Leaderboard
          </DialogTitle>
          <DialogDescription>
            See how your demo exploration compares to others
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Your Stats */}
          <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Star className="h-4 w-4 text-primary" />
              Your Exploration Stats
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-2xl font-bold text-primary">{userFeaturesCount}/9</p>
                <p className="text-xs text-muted-foreground">Features Explored</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">{userTimeMinutes}m</p>
                <p className="text-xs text-muted-foreground">Time Spent</p>
              </div>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-xs mb-1">
                <span>Your Progress</span>
                <span>{userPercentile}%</span>
              </div>
              <Progress value={userPercentile} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {getPercentileMessage()}
              </p>
            </div>
          </div>

          {/* Community Stats */}
          <div>
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Community Stats
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-lg font-bold">{ANONYMOUS_STATS.totalDemoUsers.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Users</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-lg font-bold">{ANONYMOUS_STATS.avgFeaturesExplored}</p>
                <p className="text-xs text-muted-foreground">Avg Features</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-lg font-bold">{ANONYMOUS_STATS.avgTimeSpent}m</p>
                <p className="text-xs text-muted-foreground">Avg Time</p>
              </div>
            </div>
          </div>

          {/* Most Popular Features */}
          <div>
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Most Explored Features
            </h3>
            <div className="space-y-2">
              {ANONYMOUS_STATS.mostPopularFeatures.map((feature, index) => (
                <div key={feature.name} className="flex items-center gap-3">
                  <span className="text-xs font-medium w-5 text-muted-foreground">
                    {index + 1}.
                  </span>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span>{feature.name}</span>
                      <span className="text-muted-foreground">{feature.percentage}%</span>
                    </div>
                    <Progress value={feature.percentage} className="h-1.5" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Stats */}
          <div className="grid grid-cols-3 gap-3 pt-2 border-t">
            <div className="text-center">
              <p className="text-lg font-bold text-green-600">{ANONYMOUS_STATS.completionRate}%</p>
              <p className="text-xs text-muted-foreground">Complete Tour</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-blue-600">{ANONYMOUS_STATS.feedbackRate}%</p>
              <p className="text-xs text-muted-foreground">Give Feedback</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-amber-600">{ANONYMOUS_STATS.avgRating}</p>
              <p className="text-xs text-muted-foreground">Avg Rating</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
