import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import type { Pitfall } from "@/data/roleWalkthroughs";

export function PitfallsPanel({ pitfalls, accent }: { pitfalls: Pitfall[]; accent: string }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <AlertTriangle className={`h-5 w-5 ${accent}`} />
        <h3 className="text-lg font-semibold">Pitfalls to avoid</h3>
      </div>
      {pitfalls.map((p, i) => (
        <motion.div
          key={p.mistake}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <Card className="border-amber-200 dark:border-amber-900">
            <CardContent className="p-5">
              <div className="flex items-start gap-2 mb-3">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <h4 className="font-semibold text-amber-900 dark:text-amber-200">{p.mistake}</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-3 ml-6">
                <span className="font-medium text-foreground">Cost: </span>
                {p.cost}
              </p>
              <div className="flex items-start gap-2 text-sm bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-lg p-3 ml-6">
                <ShieldCheck className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p>
                  <span className="font-semibold text-emerald-900 dark:text-emerald-200">How to avoid: </span>
                  <span className="text-emerald-900 dark:text-emerald-100">{p.avoid}</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
