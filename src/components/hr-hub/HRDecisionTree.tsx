import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
  Lightbulb,
  AlertTriangle,
  Loader2,
  Trophy
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { toast } from "sonner";
import type { HRScenario } from "@/data/hrHubData";

interface DecisionNode {
  id: string;
  text: string;
  isCorrect?: boolean;
  feedback?: string;
  nextNodes?: DecisionNode[];
}

interface HRDecisionTreeProps {
  scenario: HRScenario;
  topicTitle: string;
}

// Generate decision tree from scenario data
function generateDecisionTree(scenario: HRScenario): DecisionNode {
  const correctText = scenario.quizOptions?.correct || "Handle professionally following best practices";
  const incorrectText = scenario.quizOptions?.incorrect || "Take the quick or easy approach";
  const correctHint = scenario.quizOptions?.correctHint;
  const incorrectHint = scenario.quizOptions?.incorrectHint;

  return {
    id: "start",
    text: scenario.situation,
    nextNodes: [
      {
        id: "correct",
        text: correctText + (correctHint ? ` (Hint: ${correctHint})` : ""),
        isCorrect: true,
        feedback: scenario.correctApproach,
        nextNodes: [
          {
            id: "outcome-correct",
            text: scenario.outcome,
            isCorrect: true,
            feedback: scenario.keyTakeaway
          }
        ]
      },
      {
        id: "incorrect",
        text: incorrectText + (incorrectHint ? ` (Hint: ${incorrectHint})` : ""),
        isCorrect: false,
        feedback: scenario.incorrectApproach,
        nextNodes: [
          {
            id: "outcome-incorrect",
            text: "This approach leads to compliance issues, liability, or damaged employee relationships.",
            isCorrect: false,
            feedback: `Better approach: ${scenario.correctApproach.slice(0, 150)}...`
          }
        ]
      }
    ]
  };
}

export function HRDecisionTree({ scenario, topicTitle }: HRDecisionTreeProps) {
  const [currentNode, setCurrentNode] = useState<DecisionNode>(() => generateDecisionTree(scenario));
  const [path, setPath] = useState<DecisionNode[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [correctChoices, setCorrectChoices] = useState(0);
  const [totalChoices, setTotalChoices] = useState(0);

  const handleChoice = useCallback((node: DecisionNode) => {
    setPath(prev => [...prev, currentNode]);
    setTotalChoices(prev => prev + 1);
    
    if (node.isCorrect) {
      setCorrectChoices(prev => prev + 1);
    }

    if (!node.nextNodes || node.nextNodes.length === 0) {
      setIsComplete(true);
      setCurrentNode(node);
    } else if (node.nextNodes.length === 1) {
      // Auto-advance for single-path outcomes
      setIsComplete(true);
      setCurrentNode(node.nextNodes[0]);
    } else {
      setCurrentNode(node);
    }
  }, [currentNode]);

  const handleReset = useCallback(() => {
    setCurrentNode(generateDecisionTree(scenario));
    setPath([]);
    setIsComplete(false);
    setCorrectChoices(0);
    setTotalChoices(0);
  }, [scenario]);

  const speakNode = useCallback(async (text: string) => {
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

      const utterance = createNaturalUtterance(addNaturalPauses(text));
      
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
  }, [isSpeaking]);

  const progress = totalChoices > 0 ? (correctChoices / totalChoices) * 100 : 0;

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-br from-background to-muted/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Badge variant="secondary" className="mb-2 text-xs">
              Interactive Scenario
            </Badge>
            <CardTitle className="text-lg">{scenario.title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{topicTitle}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => speakNode(currentNode.text + (currentNode.feedback ? `. ${currentNode.feedback}` : ""))}
            disabled={isLoading}
            className="shrink-0"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isSpeaking ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </Button>
        </div>

        {totalChoices > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">Decision Score</span>
              <span className="font-medium">{correctChoices}/{totalChoices} correct</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentNode.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Current situation/feedback */}
            <div className={cn(
              "p-4 rounded-lg border",
              currentNode.isCorrect === true && "bg-emerald-500/10 border-emerald-500/30",
              currentNode.isCorrect === false && "bg-destructive/10 border-destructive/30",
              currentNode.isCorrect === undefined && "bg-muted/50 border-border"
            )}>
              <div className="flex items-start gap-3">
                {currentNode.isCorrect === true && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                )}
                {currentNode.isCorrect === false && (
                  <XCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                )}
                {currentNode.isCorrect === undefined && (
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                )}
                <div className="space-y-2">
                  <p className="text-sm leading-relaxed">{currentNode.text}</p>
                  {currentNode.feedback && (
                    <p className="text-sm text-muted-foreground italic">
                      {currentNode.feedback}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Decision options */}
            {!isComplete && currentNode.nextNodes && currentNode.nextNodes.length > 1 && (
              <div className="mt-4 space-y-3">
                <p className="text-sm font-medium text-muted-foreground">
                  What would you do?
                </p>
                {currentNode.nextNodes.map((option, idx) => (
                  <motion.button
                    key={option.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    onClick={() => handleChoice(option)}
                    className={cn(
                      "w-full text-left p-4 rounded-lg border-2 transition-all",
                      "hover:border-primary hover:bg-primary/5",
                      "focus:outline-none focus:ring-2 focus:ring-primary/50"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{option.text}</span>
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </motion.button>
                ))}
              </div>
            )}

            {/* Completion state */}
            {isComplete && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4"
              >
                <div className={cn(
                  "p-4 rounded-lg",
                  correctChoices === totalChoices
                    ? "bg-emerald-500/10 border border-emerald-500/30"
                    : "bg-amber-500/10 border border-amber-500/30"
                )}>
                  <div className="flex items-start gap-3">
                    {correctChoices === totalChoices ? (
                      <Trophy className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <Lightbulb className="w-5 h-5 text-amber-500 shrink-0" />
                    )}
                    <div>
                      <p className="font-medium text-sm">
                        {correctChoices === totalChoices
                          ? "Excellent decision-making!"
                          : "Learning opportunity identified"
                        }
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        <strong>Key Takeaway:</strong> {scenario.keyTakeaway}
                      </p>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="mt-3 w-full gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Try Again
                </Button>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Path breadcrumb */}
        {path.length > 0 && (
          <div className="pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2">Your path:</p>
            <div className="flex flex-wrap gap-1">
              {path.map((node, idx) => (
                <Badge 
                  key={idx} 
                  variant="outline" 
                  className={cn(
                    "text-[10px]",
                    node.isCorrect === true && "border-primary/50 text-primary",
                    node.isCorrect === false && "border-destructive/50 text-destructive"
                  )}
                >
                  Step {idx + 1}
                </Badge>
              ))}
              <Badge variant="secondary" className="text-[10px]">
                Current
              </Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
