import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, ArrowRight } from "lucide-react";
import type { Scenario } from "@/data/roleWalkthroughs";

export function ScenariosPanel({ scenarios, accent }: { scenarios: Scenario[]; accent: string }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <Lightbulb className={`h-5 w-5 ${accent}`} />
        <h3 className="text-lg font-semibold">Real scenarios you'll face</h3>
      </div>
      {scenarios.map((s, i) => (
        <motion.div
          key={s.title}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline" className="text-xs">Scenario {i + 1}</Badge>
                <h4 className="font-semibold">{s.title}</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                <span className="font-medium text-foreground">Situation: </span>
                {s.situation}
              </p>
              <div className="flex items-start gap-2 text-sm bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-lg p-3">
                <ArrowRight className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <p>
                  <span className="font-semibold text-emerald-900 dark:text-emerald-200">Right move: </span>
                  <span className="text-emerald-900 dark:text-emerald-100">{s.rightMove}</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
