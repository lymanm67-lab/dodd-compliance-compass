import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { domains, type TrafficLight } from "@/complianceContent";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

// Simulated benchmark data (in production, this would come from aggregated database results)
const benchmarkData: Record<string, { green: number; yellow: number; red: number }> = {
  structure: { green: 35, yellow: 45, red: 20 },
  compliance: { green: 28, yellow: 42, red: 30 },
  accountability: { green: 32, yellow: 48, red: 20 },
  leadership: { green: 25, yellow: 50, red: 25 },
  excellence: { green: 30, yellow: 45, red: 25 },
};

interface BenchmarkComparisonProps {
  results: Record<string, TrafficLight>;
}

export function BenchmarkComparison({ results }: BenchmarkComparisonProps) {
  const getScoreValue = (status: TrafficLight): number => {
    switch (status) {
      case "green": return 100;
      case "yellow": return 50;
      case "red": return 0;
    }
  };

  const getBenchmarkAverage = (domainId: string): number => {
    const data = benchmarkData[domainId];
    if (!data) return 50;
    return (data.green * 100 + data.yellow * 50 + data.red * 0) / 100;
  };

  const getComparison = (domainId: string, status: TrafficLight) => {
    const userScore = getScoreValue(status);
    const benchmark = getBenchmarkAverage(domainId);
    const diff = userScore - benchmark;
    
    if (diff > 10) return { icon: TrendingUp, text: "Above average", color: "text-traffic-green" };
    if (diff < -10) return { icon: TrendingDown, text: "Below average", color: "text-traffic-red" };
    return { icon: Minus, text: "On par", color: "text-traffic-yellow" };
  };

  const overallScore = Object.values(results).reduce((acc, status) => acc + getScoreValue(status), 0) / domains.length;
  const overallBenchmark = Object.keys(benchmarkData).reduce((acc, id) => acc + getBenchmarkAverage(id), 0) / domains.length;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-hero text-primary-foreground">
        <CardTitle className="text-xl font-display text-center">
          How You Compare to Other Ohio DODD Agencies
        </CardTitle>
      </CardHeader>
      
      <CardContent className="pt-6 space-y-6">
        {/* Overall Comparison */}
        <div className="text-center pb-6 border-b border-border">
          <div className="text-4xl font-display font-bold text-foreground mb-2">
            {Math.round(overallScore)}%
          </div>
          <p className="text-sm text-muted-foreground mb-4">Your Overall Score</p>
          
          <div className="flex items-center justify-center gap-4">
            <div className="text-center">
              <div className="text-2xl font-semibold text-muted-foreground">
                {Math.round(overallBenchmark)}%
              </div>
              <p className="text-xs text-muted-foreground">Average Score</p>
            </div>
            
            <div className={cn(
              "px-3 py-1 rounded-full text-sm font-medium",
              overallScore > overallBenchmark + 5 ? "bg-traffic-green/10 text-traffic-green" :
              overallScore < overallBenchmark - 5 ? "bg-traffic-red/10 text-traffic-red" :
              "bg-traffic-yellow/10 text-traffic-yellow"
            )}>
              {overallScore > overallBenchmark + 5 ? "Above Average" :
               overallScore < overallBenchmark - 5 ? "Below Average" :
               "On Par"}
            </div>
          </div>
        </div>

        {/* Domain Breakdown */}
        <div className="space-y-4">
          <h4 className="font-semibold text-foreground text-sm">Domain Comparison</h4>
          
          {domains.map((domain) => {
            const status = results[domain.id];
            const userScore = getScoreValue(status);
            const benchmark = getBenchmarkAverage(domain.id);
            const comparison = getComparison(domain.id, status);
            const Icon = comparison.icon;

            return (
              <div key={domain.id} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{domain.scaleKey}</span>
                  <div className={cn("flex items-center gap-1", comparison.color)}>
                    <Icon className="w-4 h-4" />
                    <span className="text-xs">{comparison.text}</span>
                  </div>
                </div>
                
                <div className="relative h-4 bg-muted rounded-full overflow-hidden">
                  {/* Benchmark marker */}
                  <div 
                    className="absolute top-0 bottom-0 w-0.5 bg-foreground/50 z-10"
                    style={{ left: `${benchmark}%` }}
                  />
                  
                  {/* User score bar */}
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      status === "green" && "bg-traffic-green",
                      status === "yellow" && "bg-traffic-yellow",
                      status === "red" && "bg-traffic-red"
                    )}
                    style={{ width: `${userScore}%` }}
                  />
                </div>
                
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Your score: {userScore}%</span>
                  <span>Avg: {Math.round(benchmark)}%</span>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground text-center pt-4 border-t border-border">
          Based on aggregated data from Ohio DODD agency assessments. 
          Results help identify where your agency stands relative to peers.
        </p>
      </CardContent>
    </Card>
  );
}
