import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, AlertOctagon, Info, ChevronDown, ChevronUp, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ConsultingPitfall } from "@/data/consultantDemoData";
import { AnimatePresence, motion } from "framer-motion";

const severityConfig = {
  critical: { icon: AlertOctagon, color: "text-red-600", bg: "bg-red-500/10 border-red-500/30", label: "Critical" },
  high: { icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-500/10 border-amber-500/30", label: "High" },
  medium: { icon: Info, color: "text-blue-600", bg: "bg-blue-500/10 border-blue-500/30", label: "Medium" },
};

const categoryLabels = {
  business: "Business Risk",
  compliance: "Compliance",
  relationship: "Client Relations",
  ethics: "Ethics",
};

export function ConsultantPitfallCard({ pitfall }: { pitfall: ConsultingPitfall }) {
  const [expanded, setExpanded] = useState(false);
  const sev = severityConfig[pitfall.severity];
  const SevIcon = sev.icon;

  return (
    <Card className={cn("overflow-hidden border", sev.bg)}>
      <CardHeader className="pb-2 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <SevIcon className={cn("h-5 w-5 mt-0.5 flex-shrink-0", sev.color)} />
            <div>
              <CardTitle className="text-sm leading-tight">{pitfall.title}</CardTitle>
              <div className="flex gap-1.5 mt-1">
                <Badge variant="outline" className="text-[10px]">{sev.label}</Badge>
                <Badge variant="outline" className="text-[10px]">{categoryLabels[pitfall.category]}</Badge>
              </div>
            </div>
          </div>
          {expanded ? <ChevronUp className="h-4 w-4 flex-shrink-0" /> : <ChevronDown className="h-4 w-4 flex-shrink-0" />}
        </div>
      </CardHeader>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <CardContent className="pt-0 space-y-3 text-sm">
              <p className="text-muted-foreground">{pitfall.description}</p>
              
              <div className="bg-background/80 rounded-lg p-3 border">
                <p className="font-medium text-xs mb-1">📖 Real-World Example</p>
                <p className="text-muted-foreground text-xs leading-relaxed">{pitfall.realWorldExample}</p>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-950/20 rounded-lg p-3 border border-emerald-200 dark:border-emerald-800">
                <p className="font-medium text-xs mb-1 flex items-center gap-1">
                  <Shield className="h-3.5 w-3.5 text-emerald-600" />
                  How to Avoid
                </p>
                <p className="text-xs leading-relaxed">{pitfall.howToAvoid}</p>
              </div>

              <div>
                <p className="font-medium text-xs mb-1.5">🚩 Red Flags</p>
                <ul className="space-y-1">
                  {pitfall.redFlags.map((flag, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <span className="text-red-500 mt-0.5">•</span>
                      {flag}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
