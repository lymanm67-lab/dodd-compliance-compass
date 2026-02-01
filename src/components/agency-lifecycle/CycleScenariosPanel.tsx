import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Volume2, 
  VolumeX, 
  Lightbulb, 
  BookOpen, 
  AlertCircle,
  AlertTriangle,
  ChevronDown,
  Loader2,
  ShieldAlert,
  FileText,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

interface FormLink {
  name: string;
  url: string;
}

interface Scenario {
  title: string;
  situation: string;
  response: string;
  outcome: string;
  formLinks?: FormLink[];
}

interface KeyPoint {
  title: string;
  description: string;
  tip?: string;
}

interface Pitfall {
  title: string;
  description: string;
  prevention: string;
}

interface CycleScenarioData {
  scenarios: Scenario[];
  keyPoints: KeyPoint[];
  pitfalls: Pitfall[];
  ttsScript: string;
}

interface CycleScenariosProps {
  cycleId: string;
  data: CycleScenarioData;
}

export function CycleScenariosPanel({ cycleId, data }: CycleScenariosProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeScenario, setActiveScenario] = useState<number | null>(null);

  const handleToggleTTS = useCallback(async () => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported in your browser");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    setIsLoading(true);

    try {
      await waitForVoices();
      window.speechSynthesis.cancel();

      const text = addNaturalPauses(data.ttsScript);
      const utterance = createNaturalUtterance(text);

      utterance.onstart = () => {
        setIsLoading(false);
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
      };

      utterance.onerror = (event) => {
        setIsLoading(false);
        setIsSpeaking(false);
        if (event.error !== "canceled") {
          toast.error("Failed to play audio");
        }
      };

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      setIsLoading(false);
      toast.error("Failed to initialize audio");
    }
  }, [isSpeaking, data.ttsScript]);

  const speakScenario = useCallback(async (scenario: Scenario, index: number) => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported");
      return;
    }

    if (isSpeaking && activeScenario === index) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setActiveScenario(null);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const scenarioText = `${scenario.title}. Situation: ${scenario.situation}. Response: ${scenario.response}. Outcome: ${scenario.outcome}`;
    const text = addNaturalPauses(scenarioText);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => {
      setIsSpeaking(true);
      setActiveScenario(index);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setActiveScenario(null);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setActiveScenario(null);
    };

    window.speechSynthesis.speak(utterance);
  }, [isSpeaking, activeScenario]);

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <CollapsibleTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="w-full justify-between text-sm text-muted-foreground hover:text-foreground border border-dashed border-border/50 hover:border-primary/30"
        >
          <span className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Scenarios & Key Points
          </span>
          <ChevronDown className={cn("w-4 h-4 transition-transform", isExpanded && "rotate-180")} />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 space-y-4"
            >
              {/* TTS Instructions Panel */}
              <Card className="bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
                <CardContent className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Volume2 className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Audio Guide</p>
                        <p className="text-xs text-muted-foreground">Listen to scenarios and key points</p>
                      </div>
                    </div>
                    <Button
                      onClick={handleToggleTTS}
                      disabled={isLoading}
                      size="sm"
                      variant={isSpeaking && activeScenario === null ? "default" : "outline"}
                      className="gap-2"
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : isSpeaking && activeScenario === null ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                      {isLoading ? "Loading..." : isSpeaking && activeScenario === null ? "Stop" : "Listen All"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Scenarios */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  Real-World Scenarios
                </h4>
                {data.scenarios.map((scenario, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Card className={cn(
                      "transition-colors",
                      activeScenario === idx && "border-primary/50 bg-primary/5"
                    )}>
                      <CardContent className="py-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary" className="text-xs">
                            Scenario {idx + 1}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2"
                            onClick={() => speakScenario(scenario, idx)}
                          >
                            {isSpeaking && activeScenario === idx ? (
                              <VolumeX className="w-3.5 h-3.5" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                          </Button>
                        </div>
                        <p className="font-medium text-sm">{scenario.title}</p>
                        <div className="space-y-1.5 text-sm">
                          <p><span className="text-muted-foreground">Situation:</span> {scenario.situation}</p>
                          <p><span className="text-emerald-600 dark:text-emerald-400 font-medium">Response:</span> {scenario.response}</p>
                          <p><span className="text-primary font-medium">Outcome:</span> {scenario.outcome}</p>
                        </div>
                        {scenario.formLinks && scenario.formLinks.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-border/50">
                            <p className="text-xs font-medium flex items-center gap-1.5 mb-2">
                              <FileText className="w-3.5 h-3.5 text-primary" />
                              Required Forms
                            </p>
                            <div className="flex flex-wrap gap-2">
                            {scenario.formLinks.map((link, linkIdx) => (
                                link.url.startsWith("http") ? (
                                  <a
                                    key={linkIdx}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs bg-muted/50 text-foreground hover:bg-muted px-2 py-1 rounded-md transition-colors border border-border/50"
                                  >
                                    {link.name}
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                ) : (
                                  <Link
                                    key={linkIdx}
                                    to={link.url}
                                    className="inline-flex items-center gap-1 text-xs bg-muted/50 text-foreground hover:bg-muted px-2 py-1 rounded-md transition-colors border border-border/50"
                                  >
                                    {link.name}
                                  </Link>
                                )
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {/* Key Points */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-yellow-500" />
                  Key Points to Remember
                </h4>
                <div className="grid gap-2">
                  {data.keyPoints.map((point, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="p-3 bg-muted/50 rounded-lg border border-border/50"
                    >
                      <p className="font-medium text-sm">{point.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{point.description}</p>
                      {point.tip && (
                        <p className="text-xs text-primary mt-1.5 flex items-center gap-1">
                          <Lightbulb className="w-3 h-3" />
                          {point.tip}
                        </p>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Pitfalls to Avoid */}
              {data.pitfalls && data.pitfalls.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-destructive" />
                    Pitfalls to Avoid
                  </h4>
                  <div className="grid gap-2">
                    {data.pitfalls.map((pitfall, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="p-3 bg-destructive/5 rounded-lg border border-destructive/20"
                      >
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="font-medium text-sm">{pitfall.title}</p>
                            <p className="text-xs text-muted-foreground mt-1">{pitfall.description}</p>
                            <p className="text-xs mt-1.5 flex items-start gap-1">
                              <span className="text-emerald-600 font-medium shrink-0">Prevention:</span>
                              <span className="text-muted-foreground">{pitfall.prevention}</span>
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CollapsibleContent>
    </Collapsible>
  );
}
