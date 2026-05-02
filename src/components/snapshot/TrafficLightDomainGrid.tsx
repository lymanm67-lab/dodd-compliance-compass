import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, AlertTriangle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DOMAIN_LABELS,
  DOMAIN_DESCRIPTIONS,
  type DomainRollup,
} from "@/config/snapshotPacks";

interface Props {
  rollups: DomainRollup[];
}

const STATUS_STYLES = {
  green: {
    bg: "bg-emerald-50 dark:bg-emerald-950/40",
    border: "border-emerald-300 dark:border-emerald-800",
    text: "text-emerald-900 dark:text-emerald-100",
    accent: "text-emerald-600 dark:text-emerald-400",
    icon: CheckCircle2,
    label: "Audit-Ready",
  },
  amber: {
    bg: "bg-amber-50 dark:bg-amber-950/40",
    border: "border-amber-300 dark:border-amber-800",
    text: "text-amber-900 dark:text-amber-100",
    accent: "text-amber-600 dark:text-amber-400",
    icon: AlertTriangle,
    label: "Needs Attention",
  },
  red: {
    bg: "bg-rose-50 dark:bg-rose-950/40",
    border: "border-rose-300 dark:border-rose-800",
    text: "text-rose-900 dark:text-rose-100",
    accent: "text-rose-600 dark:text-rose-400",
    icon: AlertCircle,
    label: "Action Required",
  },
} as const;

export function TrafficLightDomainGrid({ rollups }: Props) {
  if (rollups.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="p-6 text-center text-sm text-muted-foreground">
          Answer questions above to see your traffic-light readiness scores.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {rollups.map((r, idx) => {
        const style = STATUS_STYLES[r.status];
        const Icon = style.icon;
        return (
          <motion.div
            key={r.domain}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05, type: "spring", stiffness: 240, damping: 22 }}
          >
            <Card className={cn("border-2", style.bg, style.border)}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Icon className={cn("h-5 w-5 mt-0.5 flex-shrink-0", style.accent)} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className={cn("font-semibold text-sm", style.text)}>
                        {DOMAIN_LABELS[r.domain]}
                      </p>
                      <span className={cn("text-xs font-bold tabular-nums", style.accent)}>
                        {Math.round(r.score * 100)}%
                      </span>
                    </div>
                    <p className={cn("text-[10px] uppercase tracking-wide mt-0.5", style.accent)}>
                      {style.label}
                    </p>
                    <p className={cn("text-xs mt-1.5 leading-snug", style.text, "opacity-80")}>
                      {DOMAIN_DESCRIPTIONS[r.domain]}
                    </p>
                    <div className="mt-2.5">
                      <Progress value={r.score * 100} className="h-1.5" />
                      <p className={cn("text-[10px] mt-1 opacity-70", style.text)}>
                        {r.questionsAnswered} of {r.questionsTotal} questions answered
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
