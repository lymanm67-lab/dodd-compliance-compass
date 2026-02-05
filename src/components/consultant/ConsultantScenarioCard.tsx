import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Lightbulb, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ConsultingScenario } from "@/data/consultantDemoData";
import { motion, AnimatePresence } from "framer-motion";

const categoryColors = {
  compliance: "bg-blue-500/20 text-blue-600 border-blue-500/30",
  financial: "bg-emerald-500/20 text-emerald-600 border-emerald-500/30",
  operations: "bg-purple-500/20 text-purple-600 border-purple-500/30",
  growth: "bg-amber-500/20 text-amber-600 border-amber-500/30",
};

const difficultyColors = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-yellow-100 text-yellow-700",
  advanced: "bg-red-100 text-red-700",
};

export function ConsultantScenarioCard({ scenario }: { scenario: ConsultingScenario }) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);

  const handleSelect = (idx: number) => {
    setSelectedOption(idx);
    setExpanded(true);
  };

  const handleReset = () => {
    setSelectedOption(null);
    setExpanded(false);
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1.5">
            <CardTitle className="text-base leading-tight">{scenario.title}</CardTitle>
            <p className="text-sm text-muted-foreground">{scenario.description}</p>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <Badge className={cn("text-xs", categoryColors[scenario.category])}>
              {scenario.category}
            </Badge>
            <Badge className={cn("text-xs", difficultyColors[scenario.difficulty])}>
              {scenario.difficulty}
            </Badge>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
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
            <CardContent className="pt-0 space-y-4">
              {/* Situation */}
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-sm font-medium mb-1">📋 The Situation</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{scenario.situation}</p>
              </div>

              {/* Options */}
              <div className="space-y-2">
                <p className="text-sm font-medium">What do you do?</p>
                {scenario.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const showResult = selectedOption !== null;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelect(idx)}
                      disabled={showResult}
                      className={cn(
                        "w-full text-left p-3 rounded-lg border transition-all",
                        !showResult && "hover:border-primary/50 hover:bg-primary/5 cursor-pointer",
                        showResult && opt.isCorrect && "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20",
                        showResult && isSelected && !opt.isCorrect && "border-red-500 bg-red-50 dark:bg-red-950/20",
                        showResult && !isSelected && !opt.isCorrect && "opacity-50",
                      )}
                    >
                      <div className="flex items-start gap-2">
                        {showResult && (
                          opt.isCorrect ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                          ) : isSelected ? (
                            <XCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                          ) : null
                        )}
                        <div>
                          <p className="text-sm font-medium">{opt.label}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{opt.description}</p>
                          {showResult && (isSelected || opt.isCorrect) && (
                            <p className="text-xs mt-2 italic text-foreground/80">{opt.explanation}</p>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Takeaway */}
              {selectedOption !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2 p-3 rounded-lg bg-cyan-50 dark:bg-cyan-950/20 border border-cyan-200 dark:border-cyan-800"
                >
                  <Lightbulb className="h-4 w-4 text-cyan-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">Key Takeaway</p>
                    <p className="text-sm text-cyan-800 dark:text-cyan-300">{scenario.keyTakeaway}</p>
                  </div>
                </motion.div>
              )}

              {selectedOption !== null && (
                <Button variant="outline" size="sm" onClick={handleReset}>
                  Try Again
                </Button>
              )}
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
