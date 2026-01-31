import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  UserPlus,
  MessageSquare,
  Search,
  Scale,
  FileEdit,
  BookOpen,
  ClipboardList,
  UserMinus,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  FileText,
  ExternalLink
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { HRTopic, HRScenario } from "@/data/hrHubData";

const ICON_MAP: Record<string, React.ReactNode> = {
  Shield: <Shield className="w-5 h-5" />,
  UserPlus: <UserPlus className="w-5 h-5" />,
  MessageSquare: <MessageSquare className="w-5 h-5" />,
  Search: <Search className="w-5 h-5" />,
  Scale: <Scale className="w-5 h-5" />,
  FileEdit: <FileEdit className="w-5 h-5" />,
  BookOpen: <BookOpen className="w-5 h-5" />,
  ClipboardList: <ClipboardList className="w-5 h-5" />,
  UserMinus: <UserMinus className="w-5 h-5" />
};

interface HRTopicCardProps {
  topic: HRTopic;
  isDemo?: boolean;
}

export function HRTopicCard({ topic, isDemo }: HRTopicCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [expandedScenario, setExpandedScenario] = useState<string | null>(null);

  const handleToggleTTS = useCallback(async () => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported");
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

      const text = addNaturalPauses(topic.ttsScript);
      const utterance = createNaturalUtterance(text);

      utterance.onstart = () => {
        setIsLoading(false);
        setIsSpeaking(true);
      };
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => {
        setIsLoading(false);
        setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      setIsLoading(false);
      toast.error("Failed to initialize audio");
    }
  }, [isSpeaking, topic.ttsScript]);

  const speakScenario = useCallback(async (scenario: HRScenario) => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported");
      return;
    }

    if (isSpeaking && activeScenario === scenario.id) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setActiveScenario(null);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const scenarioText = `${scenario.title}. Situation: ${scenario.situation}. Correct approach: ${scenario.correctApproach}. Outcome: ${scenario.outcome}. Key takeaway: ${scenario.keyTakeaway}`;
    const text = addNaturalPauses(scenarioText);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => {
      setIsSpeaking(true);
      setActiveScenario(scenario.id);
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
    <Card className={cn(
      "transition-all duration-300",
      isExpanded && "ring-2 ring-primary/20"
    )}>
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  {ICON_MAP[topic.icon]}
                </div>
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    {topic.title}
                    {isDemo && (
                      <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                        Demo
                      </Badge>
                    )}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{topic.description}</p>
                </div>
              </div>
              <ChevronDown className={cn(
                "w-5 h-5 text-muted-foreground transition-transform shrink-0",
                isExpanded && "rotate-180"
              )} />
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="pt-0 space-y-6">
            {/* Audio Guide */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Listen to Overview</span>
              </div>
              <Button
                onClick={handleToggleTTS}
                disabled={isLoading}
                size="sm"
                variant={isSpeaking && !activeScenario ? "default" : "outline"}
                className="gap-2"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isSpeaking && !activeScenario ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
                {isLoading ? "Loading..." : isSpeaking && !activeScenario ? "Stop" : "Play"}
              </Button>
            </div>

            {/* Key Principles */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-yellow-500" />
                Key Principles
              </h4>
              <ul className="space-y-1.5">
                {topic.keyPrinciples.map((principle, idx) => (
                  <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    {principle}
                  </li>
                ))}
              </ul>
            </div>

            {/* Scenarios */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Search className="w-4 h-4 text-blue-500" />
                Real-World Scenarios
              </h4>
              {topic.scenarios.map((scenario) => (
                <motion.div
                  key={scenario.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Collapsible
                    open={expandedScenario === scenario.id}
                    onOpenChange={(open) => setExpandedScenario(open ? scenario.id : null)}
                  >
                    <Card className={cn(
                      "transition-colors",
                      activeScenario === scenario.id && "border-primary/50 bg-primary/5"
                    )}>
                      <CollapsibleTrigger asChild>
                        <CardHeader className="py-3 cursor-pointer hover:bg-muted/30">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <ChevronRight className={cn(
                                "w-4 h-4 transition-transform",
                                expandedScenario === scenario.id && "rotate-90"
                              )} />
                              <span className="font-medium text-sm">{scenario.title}</span>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                speakScenario(scenario);
                              }}
                            >
                              {isSpeaking && activeScenario === scenario.id ? (
                                <VolumeX className="w-3.5 h-3.5" />
                              ) : (
                                <Volume2 className="w-3.5 h-3.5" />
                              )}
                            </Button>
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent className="pt-0 space-y-3">
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">Situation</p>
                            <p className="text-sm">{scenario.situation}</p>
                          </div>
                          
                          <div className="grid md:grid-cols-2 gap-3">
                            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mb-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Correct Approach
                              </p>
                              <p className="text-sm">{scenario.correctApproach}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                              <p className="text-xs font-medium text-destructive flex items-center gap-1 mb-1">
                                <XCircle className="w-3.5 h-3.5" />
                                Incorrect Approach
                              </p>
                              <p className="text-sm">{scenario.incorrectApproach}</p>
                            </div>
                          </div>

                          <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                            <p className="text-xs font-medium text-primary mb-1">Outcome</p>
                            <p className="text-sm">{scenario.outcome}</p>
                          </div>

                          <div className="flex items-start gap-2 p-2 rounded bg-yellow-500/10 border border-yellow-500/20">
                            <Lightbulb className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
                            <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
                              {scenario.keyTakeaway}
                            </p>
                          </div>

                          {/* Example SOP Section */}
                          {scenario.exampleSOP && (
                            <div className="mt-4 p-4 rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/30">
                              <div className="flex items-center gap-2 mb-3">
                                <ClipboardList className="w-5 h-5 text-blue-500" />
                                <h5 className="font-semibold text-sm">Example SOP: {scenario.exampleSOP.title}</h5>
                                <Badge variant="secondary" className="text-[10px] ml-auto">
                                  v{scenario.exampleSOP.version}
                                </Badge>
                              </div>

                              <div className="space-y-3">
                                <div>
                                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">Purpose</p>
                                  <p className="text-sm text-muted-foreground">{scenario.exampleSOP.purpose}</p>
                                </div>

                                <div>
                                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">Scope</p>
                                  <p className="text-sm text-muted-foreground">{scenario.exampleSOP.scope}</p>
                                </div>

                                <div>
                                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">Responsibilities</p>
                                  <div className="space-y-2">
                                    {scenario.exampleSOP.responsibilities.map((resp, rIdx) => (
                                      <div key={rIdx} className="p-2 rounded bg-background/50 border border-border">
                                        <p className="text-xs font-semibold text-primary mb-1">{resp.role}</p>
                                        <ul className="space-y-0.5">
                                          {resp.duties.map((duty, dIdx) => (
                                            <li key={dIdx} className="text-xs text-muted-foreground flex items-start gap-1">
                                              <span className="text-blue-500">•</span>
                                              {duty}
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <div>
                                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">Procedure Steps</p>
                                  <div className="space-y-2">
                                    {scenario.exampleSOP.procedure.map((step, sIdx) => (
                                      <div key={sIdx} className="flex items-start gap-2 p-2 rounded bg-background/50 border border-border">
                                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold shrink-0">
                                          {step.step}
                                        </span>
                                        <div className="flex-1">
                                          <p className="text-sm font-medium">{step.action}</p>
                                          {step.details && (
                                            <p className="text-xs text-muted-foreground mt-0.5">{step.details}</p>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-border">
                                  <p className="text-xs text-muted-foreground">
                                    <span className="font-medium">Review:</span> {scenario.exampleSOP.reviewDate}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>
                </motion.div>
              ))}
            </div>

            {/* Best Practices */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Best Practices
              </h4>
              <ul className="grid md:grid-cols-2 gap-2">
                {topic.bestPractices.map((practice, idx) => (
                  <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2 p-2 rounded bg-muted/30">
                    <span className="text-primary font-medium">{idx + 1}.</span>
                    {practice}
                  </li>
                ))}
              </ul>
            </div>

            {/* Pitfalls */}
            {topic.pitfalls.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                  Pitfalls to Avoid
                </h4>
                <div className="space-y-2">
                  {topic.pitfalls.map((pitfall, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                      <p className="font-medium text-sm flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
                        {pitfall.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{pitfall.description}</p>
                      <p className="text-xs mt-2 flex items-start gap-1">
                        <span className="text-emerald-600 font-medium shrink-0">Prevention:</span>
                        <span className="text-muted-foreground">{pitfall.prevention}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Required Forms */}
            {topic.requiredForms && topic.requiredForms.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  Related Forms & Templates
                </h4>
                <div className="flex flex-wrap gap-2">
                  {topic.requiredForms.map((form, idx) => {
                    // External URLs for Ohio government forms
                    const externalUrls: Record<string, string> = {
                      "BCI/FBI Request Form": "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/WebCheck/Webcheck-Community-Listing",
                      "Rapback Enrollment Form": "https://www.ohioattorneygeneral.gov/Business/Services-for-Business/RAPBACK",
                      "ARCS Registry Check": "https://its.prodapps.dodd.ohio.gov/ARCS_Internet/"
                    };
                    
                    // Internal forms available in Forms & Templates section
                    const internalForms = [
                      "Investigation Documentation Template",
                      "Witness Statement Form", 
                      "Investigation Findings Report"
                    ];
                    
                    const externalUrl = externalUrls[form];
                    const isInternalForm = internalForms.includes(form);
                    
                    if (externalUrl) {
                      return (
                        <a
                          key={idx}
                          href={externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/30 hover:border-blue-500/50 transition-colors"
                        >
                          <Shield className="w-3 h-3" />
                          {form}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      );
                    }
                    
                    if (isInternalForm) {
                      return (
                        <a
                          key={idx}
                          href="#hr-tools-forms"
                          onClick={(e) => {
                            e.preventDefault();
                            // Dispatch custom event to switch to forms tab
                            window.dispatchEvent(new CustomEvent('hr-hub-navigate', { detail: { tab: 'forms' } }));
                            // Scroll to HR Tools section
                            const element = document.getElementById('hr-tools-section');
                            if (element) {
                              element.scrollIntoView({ behavior: 'smooth' });
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 border border-orange-500/30 hover:border-orange-500/50 transition-colors cursor-pointer"
                        >
                          <ClipboardList className="w-3 h-3" />
                          {form}
                        </a>
                      );
                    }
                    
                    return (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {form}
                      </Badge>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
