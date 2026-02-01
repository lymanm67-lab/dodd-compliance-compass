import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Trophy, TrendingUp, Users, Target, Award, 
  BarChart3, Percent, Star, Medal, Crown, FlaskConical
} from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { useDemo } from "@/contexts/DemoContext";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";

interface BenchmarkMetric {
  label: string;
  yourValue: number;
  stateMedian: number;
  top25: number;
  unit: string;
  higherIsBetter: boolean;
  percentile: number;
}

const BENCHMARK_METRICS: BenchmarkMetric[] = [
  {
    label: "Staff Retention Rate",
    yourValue: 68,
    stateMedian: 60,
    top25: 78,
    unit: "%",
    higherIsBetter: true,
    percentile: 72,
  },
  {
    label: "Billing Accuracy",
    yourValue: 94,
    stateMedian: 89,
    top25: 97,
    unit: "%",
    higherIsBetter: true,
    percentile: 78,
  },
  {
    label: "Incident Report Time",
    yourValue: 18,
    stateMedian: 24,
    top25: 12,
    unit: "hrs",
    higherIsBetter: false,
    percentile: 68,
  },
  {
    label: "Training Compliance",
    yourValue: 92,
    stateMedian: 85,
    top25: 98,
    unit: "%",
    higherIsBetter: true,
    percentile: 75,
  },
  {
    label: "Client Satisfaction",
    yourValue: 4.2,
    stateMedian: 3.8,
    top25: 4.6,
    unit: "/5",
    higherIsBetter: true,
    percentile: 70,
  },
  {
    label: "Documentation Score",
    yourValue: 88,
    stateMedian: 82,
    top25: 95,
    unit: "%",
    higherIsBetter: true,
    percentile: 73,
  },
];

export function PeerBenchmarking() {
  const { hasFeatureAccess, tier } = useSubscription();
  const { isDemoMode } = useDemo();
  const hasAccess = isDemoMode || hasFeatureAccess("peer_benchmarking") || ["growth", "professional", "agency", "enterprise"].includes(tier);
  
  const [selectedMetric, setSelectedMetric] = useState<BenchmarkMetric | null>(null);

  // Calculate overall percentile
  const overallPercentile = Math.round(
    BENCHMARK_METRICS.reduce((sum, m) => sum + m.percentile, 0) / BENCHMARK_METRICS.length
  );

  const getPercentileColor = (percentile: number) => {
    if (percentile >= 90) return "text-emerald-500 bg-emerald-500";
    if (percentile >= 75) return "text-green-500 bg-green-500";
    if (percentile >= 50) return "text-amber-500 bg-amber-500";
    if (percentile >= 25) return "text-orange-500 bg-orange-500";
    return "text-red-500 bg-red-500";
  };

  const getPercentileBadge = (percentile: number) => {
    if (percentile >= 90) return { icon: Crown, label: "Top 10%", color: "bg-emerald-500" };
    if (percentile >= 75) return { icon: Medal, label: "Top 25%", color: "bg-green-500" };
    if (percentile >= 50) return { icon: Star, label: "Above Median", color: "bg-amber-500" };
    return { icon: Target, label: "Below Median", color: "bg-orange-500" };
  };

  const badge = getPercentileBadge(overallPercentile);

  if (!hasAccess) {
    return (
      <InPageUpgradeCTA
        requiredTier="growth"
        featureName="Peer Benchmarking"
        featureDescription="See how your agency ranks against other Ohio I/DD providers. Get actionable insights to improve your standing."
        variant="card"
      />
    );
  }

  return (
    <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-yellow-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Trophy className="h-5 w-5 text-amber-600" />
          Peer Benchmarking
          <Badge variant="secondary" className="ml-2">Ohio Rankings</Badge>
        </CardTitle>
        <CardDescription>
          Compare your performance against other Ohio I/DD providers
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Overall Ranking Hero */}
        <div className="text-center mb-6 p-6 rounded-xl bg-gradient-to-r from-amber-500/10 to-yellow-500/5 border">
          <div className="flex items-center justify-center gap-3 mb-2">
            <badge.icon className={`h-8 w-8 ${getPercentileColor(overallPercentile).split(" ")[0]}`} />
            <span className={`text-5xl font-bold ${getPercentileColor(overallPercentile).split(" ")[0]}`}>
              {overallPercentile}
            </span>
            <span className="text-lg text-muted-foreground">percentile</span>
          </div>
          <Badge className={badge.color}>
            {badge.label} of Ohio Providers
          </Badge>
          <p className="mt-3 text-sm text-muted-foreground">
            You outperform <span className="font-semibold">{overallPercentile}%</span> of agencies across key metrics
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid gap-3">
          {BENCHMARK_METRICS.map((metric) => {
            const percentileBadge = getPercentileBadge(metric.percentile);
            const isAboveMedian = metric.higherIsBetter 
              ? metric.yourValue >= metric.stateMedian
              : metric.yourValue <= metric.stateMedian;
            
            return (
              <div 
                key={metric.label}
                className="border rounded-lg p-4 bg-card hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => setSelectedMetric(metric)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm">{metric.label}</span>
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${getPercentileColor(metric.percentile).split(" ")[0]}`}
                  >
                    {metric.percentile}th percentile
                  </Badge>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-center mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground">State Median</p>
                    <p className="font-medium">{metric.stateMedian}{metric.unit}</p>
                  </div>
                  <div className="border-x">
                    <p className="text-xs text-muted-foreground">Your Score</p>
                    <p className={`text-lg font-bold ${isAboveMedian ? "text-green-600" : "text-amber-600"}`}>
                      {metric.yourValue}{metric.unit}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Top 25%</p>
                    <p className="font-medium text-emerald-600">{metric.top25}{metric.unit}</p>
                  </div>
                </div>

                {/* Visual position indicator */}
                <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={`absolute h-full ${getPercentileColor(metric.percentile).split(" ")[1]}`}
                    style={{ width: `${metric.percentile}%` }}
                  />
                  <div 
                    className="absolute h-full w-0.5 bg-foreground"
                    style={{ left: '50%' }}
                    title="State Median"
                  />
                  <div 
                    className="absolute h-full w-0.5 bg-emerald-500"
                    style={{ left: '75%' }}
                    title="Top 25%"
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>0%</span>
                  <span>Median</span>
                  <span>Top 25%</span>
                  <span>100%</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Improvement Tips */}
        <div className="mt-6 border rounded-lg p-4 bg-gradient-to-r from-primary/5 to-primary/10">
          <h4 className="font-medium flex items-center gap-2 mb-3">
            <TrendingUp className="h-5 w-5 text-primary" />
            Path to Top 25%
          </h4>
          <div className="space-y-2 text-sm">
            {BENCHMARK_METRICS
              .filter(m => m.percentile < 75)
              .slice(0, 3)
              .map((metric, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 bg-card rounded">
                  <span>{metric.label}</span>
                  <span className="text-muted-foreground">
                    {metric.higherIsBetter 
                      ? `Improve by ${(metric.top25 - metric.yourValue).toFixed(1)}${metric.unit}`
                      : `Reduce by ${(metric.yourValue - metric.top25).toFixed(1)}${metric.unit}`
                    }
                  </span>
                </div>
              ))
            }
          </div>
        </div>

        {/* Footer Stats */}
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            Benchmarks from 450+ Ohio providers
          </div>
          <div className="flex items-center gap-1">
            <BarChart3 className="h-3 w-3" />
            Updated monthly
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
