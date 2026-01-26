import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  Shield, 
  Users, 
  Crown, 
  Star,
  Calendar,
  Eye,
  Plus,
  ChevronRight,
  History,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { TrafficLight } from "@/complianceContent";

interface SavedResult {
  id: string;
  created_at: string;
  results: Record<string, TrafficLight>;
  answers: Record<string, TrafficLight>;
}

interface SavedSnapshotResultsProps {
  savedResults: SavedResult[];
  onViewResult: (result: SavedResult) => void;
  onStartNew: () => void;
}

const iconMap: Record<string, React.ElementType> = {
  structure: Building2,
  compliance: Shield,
  accountability: Users,
  leadership: Crown,
  excellence: Star,
};

const domainLabels: Record<string, string> = {
  structure: "Structure",
  compliance: "Compliance",
  accountability: "Accountability",
  leadership: "Leadership",
  excellence: "Excellence",
};

const getStatusColor = (status: TrafficLight) => {
  switch (status) {
    case "green": return "bg-[hsl(var(--traffic-green))]";
    case "yellow": return "bg-[hsl(var(--traffic-yellow))]";
    case "red": return "bg-[hsl(var(--traffic-red))]";
  }
};

const getStatusBadgeClasses = (status: TrafficLight) => {
  switch (status) {
    case "green": return "bg-[hsl(var(--traffic-green))]/20 text-[hsl(var(--traffic-green))] border-[hsl(var(--traffic-green))]/30";
    case "yellow": return "bg-[hsl(var(--traffic-yellow))]/20 text-[hsl(var(--traffic-yellow))] border-[hsl(var(--traffic-yellow))]/30";
    case "red": return "bg-[hsl(var(--traffic-red))]/20 text-[hsl(var(--traffic-red))] border-[hsl(var(--traffic-red))]/30";
  }
};

const getOverallScore = (results: Record<string, TrafficLight>): { score: number; label: string; color: string } => {
  const values = Object.values(results);
  const scoreMap = { green: 3, yellow: 2, red: 1 };
  const total = values.reduce((acc, val) => acc + scoreMap[val], 0);
  const avg = total / values.length;
  
  if (avg >= 2.5) return { score: Math.round((avg / 3) * 100), label: "Strong", color: "text-[hsl(var(--traffic-green))]" };
  if (avg >= 1.5) return { score: Math.round((avg / 3) * 100), label: "Needs Work", color: "text-[hsl(var(--traffic-yellow))]" };
  return { score: Math.round((avg / 3) * 100), label: "Critical", color: "text-[hsl(var(--traffic-red))]" };
};

const getTrend = (current: SavedResult, previous: SavedResult | undefined) => {
  if (!previous) return null;
  
  const currentScore = getOverallScore(current.results).score;
  const previousScore = getOverallScore(previous.results).score;
  
  if (currentScore > previousScore) return { icon: TrendingUp, label: "Improved", color: "text-[hsl(var(--traffic-green))]" };
  if (currentScore < previousScore) return { icon: TrendingDown, label: "Declined", color: "text-[hsl(var(--traffic-red))]" };
  return { icon: Minus, label: "No change", color: "text-muted-foreground" };
};

export function SavedSnapshotResults({ savedResults, onViewResult, onStartNew }: SavedSnapshotResultsProps) {
  const [showAll, setShowAll] = useState(false);
  const displayResults = showAll ? savedResults : savedResults.slice(0, 3);
  const latestResult = savedResults[0];
  const previousResult = savedResults[1];
  const trend = getTrend(latestResult, previousResult);
  const overallScore = getOverallScore(latestResult.results);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <Badge variant="secondary" className="mb-3">
          <History className="h-3 w-3 mr-1" />
          {savedResults.length} Completed Assessment{savedResults.length !== 1 ? 's' : ''}
        </Badge>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">
          Your Compliance Dashboard
        </h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          View your saved assessment results or take a new assessment to track your progress.
        </p>
      </div>

      {/* Latest Result Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="border-primary/20 bg-card/50 backdrop-blur">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardDescription className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Latest Assessment
                </CardDescription>
                <CardTitle className="text-xl mt-1">
                  {format(new Date(latestResult.created_at), "MMMM d, yyyy")}
                </CardTitle>
              </div>
              <div className="text-right">
                <div className={`text-3xl font-bold ${overallScore.color}`}>
                  {overallScore.score}%
                </div>
                <div className="flex items-center gap-1 justify-end">
                  <span className={`text-sm ${overallScore.color}`}>{overallScore.label}</span>
                  {trend && (
                    <trend.icon className={`h-4 w-4 ${trend.color}`} />
                  )}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Domain Grid */}
            <div className="grid grid-cols-5 gap-2 mb-4">
              {Object.entries(latestResult.results).map(([domain, status]) => {
                const Icon = iconMap[domain] || Building2;
                return (
                  <div key={domain} className="text-center">
                    <div className={`mx-auto w-10 h-10 rounded-full flex items-center justify-center mb-1 ${getStatusColor(status)}`}>
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <span className="text-xs text-muted-foreground">{domainLabels[domain]?.[0]}</span>
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={() => onViewResult(latestResult)}
                className="flex-1"
              >
                <Eye className="h-4 w-4 mr-2" />
                View Full Results
              </Button>
              <Button 
                variant="outline" 
                onClick={onStartNew}
                className="flex-1"
              >
                <Plus className="h-4 w-4 mr-2" />
                Take New Assessment
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Previous Results */}
      {savedResults.length > 1 && (
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <History className="h-5 w-5 text-muted-foreground" />
            Previous Assessments
          </h2>
          <div className="space-y-3">
            {displayResults.slice(1).map((result, index) => {
              const score = getOverallScore(result.results);
              return (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card 
                    className="cursor-pointer hover:border-primary/40 transition-colors"
                    onClick={() => onViewResult(result)}
                  >
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex gap-1">
                            {Object.entries(result.results).map(([domain, status]) => (
                              <div 
                                key={domain}
                                className={`w-3 h-3 rounded-full ${getStatusColor(status)}`}
                              />
                            ))}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {format(new Date(result.created_at), "MMM d, yyyy")}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {formatDistanceToNow(new Date(result.created_at), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={getStatusBadgeClasses(score.score >= 67 ? "green" : score.score >= 34 ? "yellow" : "red")}>
                            {score.score}%
                          </Badge>
                          <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {savedResults.length > 3 && !showAll && (
            <Button 
              variant="ghost" 
              className="w-full mt-3"
              onClick={() => setShowAll(true)}
            >
              Show {savedResults.length - 3} more
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
