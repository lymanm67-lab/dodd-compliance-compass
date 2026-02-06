import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PROVIDER_TYPE_CONFIG } from "@/constants/providerTypes";
import { cn } from "@/lib/utils";
import type { ProviderComplianceSnapshot } from "@/data/consultantDemoData";
import { Shield, AlertTriangle } from "lucide-react";

function getScoreBg(score: number) {
  if (score >= 90) return "bg-emerald-500";
  if (score >= 75) return "bg-amber-500";
  return "bg-red-500";
}

function getScoreText(score: number) {
  if (score >= 90) return "text-emerald-600";
  if (score >= 75) return "text-amber-600";
  return "text-red-600";
}

export function ConsultantComplianceHeatmap({ data }: { data: ProviderComplianceSnapshot[] }) {
  const sorted = [...data].sort((a, b) => a.avgComplianceScore - b.avgComplianceScore);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Shield className="h-5 w-5 text-cyan-500" />
          Cross-Provider Compliance Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {sorted.map(item => {
            const config = PROVIDER_TYPE_CONFIG[item.providerType as keyof typeof PROVIDER_TYPE_CONFIG];
            if (!config) return null;
            const Icon = config.icon;
            return (
              <div key={item.providerType} className="flex items-center gap-3">
                <div className={cn("p-1.5 rounded-md flex-shrink-0", config.bgColor)}>
                  <Icon className={cn("h-4 w-4", config.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium truncate">{config.shortLabel}</span>
                    <div className="flex items-center gap-2">
                      {item.upcomingDeadlines > 3 && (
                        <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-300">
                          <AlertTriangle className="h-2.5 w-2.5 mr-0.5" />
                          {item.upcomingDeadlines}
                        </Badge>
                      )}
                      <span className={cn("text-sm font-bold", getScoreText(item.avgComplianceScore))}>
                        {item.avgComplianceScore}%
                      </span>
                    </div>
                  </div>
                  <Progress
                    value={item.avgComplianceScore}
                    className="h-2"
                  />
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {item.commonIssues.slice(0, 2).map((issue, i) => (
                      <span key={i} className="text-[10px] text-muted-foreground">
                        {i > 0 && "• "}{issue}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
