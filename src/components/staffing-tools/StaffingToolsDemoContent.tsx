import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AlertTriangle, Lightbulb, Target, ShieldAlert, CheckCircle2 } from "lucide-react";
import { useDemo } from "@/contexts/DemoContext";
import { STAFFING_TOOLS_SCENARIOS, STAFFING_TOOLS_PITFALLS } from "@/data/demoStaffingToolsData";
import { motion } from "framer-motion";

export function StaffingToolsDemoContent() {
  const { isDemoMode } = useDemo();

  if (!isDemoMode) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="space-y-4"
    >
      {/* Scenarios */}
      <Card className="border-amber-200 dark:border-amber-800">
        <CardContent className="py-3 px-4">
          <div className="flex items-center gap-2 mb-3">
            <Target className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-semibold">Real-World Scenarios</span>
            <Badge variant="outline" className="text-[10px] bg-amber-100 text-amber-700 border-amber-300">
              {STAFFING_TOOLS_SCENARIOS.length} scenarios
            </Badge>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {STAFFING_TOOLS_SCENARIOS.map((scenario, idx) => (
              <AccordionItem key={idx} value={`scenario-${idx}`}>
                <AccordionTrigger className="text-left text-sm py-2.5 hover:no-underline">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    <span>{scenario.title}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2.5 pl-6">
                    <p className="text-sm text-muted-foreground">{scenario.description}</p>
                    <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded p-2.5">
                      <p className="text-xs">
                        <span className="font-semibold text-blue-700 dark:text-blue-400">Example: </span>
                        <span className="text-blue-600 dark:text-blue-300">{scenario.example}</span>
                      </p>
                    </div>
                    <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded p-2.5">
                      <p className="text-xs">
                        <span className="font-semibold text-red-700 dark:text-red-400">⚠️ Pitfall: </span>
                        <span className="text-red-600 dark:text-red-300">{scenario.pitfall}</span>
                      </p>
                    </div>
                    <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded p-2.5">
                      <p className="text-xs">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">✅ Fix: </span>
                        <span className="text-emerald-600 dark:text-emerald-300">{scenario.fix}</span>
                      </p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Pitfalls */}
      <Card className="border-red-200 dark:border-red-800">
        <CardContent className="py-3 px-4">
          <div className="flex items-center gap-2 mb-3">
            <ShieldAlert className="h-4 w-4 text-red-600" />
            <span className="text-sm font-semibold">Common Pitfalls to Avoid</span>
          </div>
          <div className="space-y-2">
            {STAFFING_TOOLS_PITFALLS.map((pitfall, idx) => (
              <div key={idx} className="border rounded-lg p-2.5 bg-card">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-3.5 w-3.5 text-red-500 mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold">{pitfall.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{pitfall.description}</p>
                    <div className="flex items-start gap-1.5 mt-1.5">
                      <CheckCircle2 className="h-3 w-3 text-emerald-600 mt-0.5 shrink-0" />
                      <p className="text-xs text-emerald-700 dark:text-emerald-400">{pitfall.tip}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
