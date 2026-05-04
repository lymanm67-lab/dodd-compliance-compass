import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Compass, Sparkles, CheckCircle2, AlertTriangle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DOMAIN_LABELS,
  DOMAIN_RECOMMENDATIONS,
  type DomainRollup,
} from "@/config/snapshotPacks";

interface Props {
  rollups: DomainRollup[];
}

const STATUS_META = {
  green: { icon: CheckCircle2, accent: "text-emerald-600 dark:text-emerald-400", ring: "border-emerald-300 dark:border-emerald-800", chip: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100" },
  amber: { icon: AlertTriangle, accent: "text-amber-600 dark:text-amber-400", ring: "border-amber-300 dark:border-amber-800", chip: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100" },
  red: { icon: AlertCircle, accent: "text-rose-600 dark:text-rose-400", ring: "border-rose-300 dark:border-rose-800", chip: "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-100" },
} as const;

export function DomainRecommendationsPanel({ rollups }: Props) {
  if (rollups.length === 0) return null;

  // Sort red → amber → green
  const order = { red: 0, amber: 1, green: 2 } as const;
  const sorted = [...rollups].sort((a, b) => order[a.status] - order[b.status]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-foreground">
          <Compass className="h-5 w-5 text-primary" />
          Plain-language recommendations
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Each domain links to the matching advisor service and SCALE Effect Blueprint pillar.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {sorted.map((r, idx) => {
          const rec = DOMAIN_RECOMMENDATIONS[r.domain][r.status];
          const meta = STATUS_META[r.status];
          const Icon = meta.icon;
          return (
            <motion.div
              key={r.domain}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
            >
              <Card className={cn("border-2", meta.ring)}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <Icon className={cn("h-5 w-5 mt-0.5 flex-shrink-0", meta.accent)} />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-sm text-foreground">
                          {DOMAIN_LABELS[r.domain]}
                        </p>
                        <Badge className={cn("text-[10px] uppercase", meta.chip)} variant="secondary">
                          {r.status === "green" ? "Audit-Ready" : r.status === "amber" ? "Needs Attention" : "Action Required"}
                        </Badge>
                        <span className={cn("text-xs font-bold tabular-nums ml-auto", meta.accent)}>
                          {Math.round(r.score * 100)}%
                        </span>
                      </div>
                      <p className="text-sm text-foreground mt-1.5 leading-snug">
                        {rec.headline}
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-1.5 ml-8">
                    {rec.actions.map((a, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                        <span className={cn("mt-1 h-1.5 w-1.5 rounded-full flex-shrink-0", meta.accent.replace("text-", "bg-"))} />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-2 ml-8 pt-1">
                    <Button asChild size="sm" variant="default">
                      <Link to={rec.advisor.href}>
                        {rec.advisor.label}
                        <ArrowRight className="h-3 w-3 ml-1" />
                      </Link>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <Link to={rec.scale.href}>
                        <Sparkles className="h-3 w-3 mr-1" />
                        SCALE: {rec.scale.pillar}
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </CardContent>
    </Card>
  );
}
