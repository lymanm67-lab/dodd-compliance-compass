import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Users,
  DollarSign,
  Building2,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Trophy,
  RotateCcw,
  Lightbulb,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useScenarioCompletions } from "@/hooks/useScenarioCompletions";
import { SUCCESSION_SCENARIOS, type SuccessionScenario, type SuccessionCategory } from "@/data/successionData";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";

const ICON_MAP: Record<string, React.ReactNode> = {
  Users: <Users className="w-5 h-5" />,
  DollarSign: <DollarSign className="w-5 h-5" />,
  Building2: <Building2 className="w-5 h-5" />,
};

interface SuccessionScenariosProps {
  isDemo?: boolean;
}

export function SuccessionScenarios({ isDemo }: SuccessionScenariosProps) {
  const {
    saveCompletion,
    getCompletion,
    getCategoryPoints,
    isCategoryComplete,
    resetCategory,
  } = useScenarioCompletions("succession");

  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeScenario, setActiveScenario] = useState<SuccessionScenario | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Fire confetti when category is completed
  const fireConfetti = useCallback(() => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b"],
    });
  }, []);

  const handleSelectCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    setActiveScenario(null);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  const handleStartScenario = (scenario: SuccessionScenario) => {
    const existing = getCompletion(activeCategory!, scenario.id);
    setActiveScenario(scenario);
    setSelectedAnswer(existing?.selected_answer || null);
    setShowResult(!!existing);
  };

  const handleSubmitAnswer = async () => {
    if (!selectedAnswer || !activeScenario || !activeCategory) return;

    const choice = activeScenario.choices.find(c => c.id === selectedAnswer);
    if (!choice) return;

    const wasComplete = isCategoryComplete(activeCategory, getCategoryScenarios().length);

    await saveCompletion({
      module_type: "succession",
      category_id: activeCategory,
      scenario_id: activeScenario.id,
      selected_answer: selectedAnswer,
      is_correct: choice.isCorrect,
      points_earned: choice.isCorrect ? activeScenario.points : 0,
    });

    setShowResult(true);

    if (choice.isCorrect) {
      toast.success(`Correct! +${activeScenario.points} points`);
      
      // Check if this completion completes the category
      const nowComplete = isCategoryComplete(activeCategory, getCategoryScenarios().length);
      if (!wasComplete && nowComplete) {
        setTimeout(() => {
          fireConfetti();
          toast.success("🎉 Category Complete! You've mastered all scenarios in this section!");
        }, 500);
      }
    } else {
      toast.error("Not quite right. Review the explanation below.");
    }
  };

  const handleResetCategory = async (categoryId: string) => {
    await resetCategory(categoryId);
    setActiveScenario(null);
    setSelectedAnswer(null);
    setShowResult(false);
    toast.success("Category progress reset");
  };

  const getCategoryScenarios = () => {
    const category = SUCCESSION_SCENARIOS.find(c => c.id === activeCategory);
    return category?.scenarios || [];
  };

  const speakScenario = async () => {
    if (!activeScenario) return;
    
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    await waitForVoices();
    const text = addNaturalPauses(activeScenario.situation);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-6">
      {!activeCategory ? (
        // Category Selection View
        <div className="grid gap-4 md:grid-cols-3">
          {SUCCESSION_SCENARIOS.map((category) => {
            const categoryPoints = getCategoryPoints(category.id);
            const isComplete = isCategoryComplete(category.id, category.scenarios.length);
            const progress = (categoryPoints / category.maxPoints) * 100;

            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
              >
                <Card
                  className={cn(
                    "cursor-pointer transition-all hover:ring-2 hover:ring-primary/50",
                    isComplete && "ring-2 ring-emerald-500/50 bg-emerald-500/5"
                  )}
                  onClick={() => handleSelectCategory(category.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center",
                        isComplete ? "bg-emerald-500/20 text-emerald-500" : "bg-primary/10 text-primary"
                      )}>
                        {isComplete ? <Trophy className="w-5 h-5" /> : ICON_MAP[category.icon]}
                      </div>
                      <Badge variant={isComplete ? "default" : "secondary"}>
                        {categoryPoints}/{category.maxPoints} pts
                      </Badge>
                    </div>
                    <CardTitle className="text-lg mt-3">{category.title}</CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Progress value={progress} className="h-2" />
                    <p className="text-xs text-muted-foreground mt-2">
                      {category.scenarios.length} scenarios
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : !activeScenario ? (
        // Scenario List View
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => setActiveCategory(null)}>
              ← Back to Categories
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleResetCategory(activeCategory)}
              className="gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Progress
            </Button>
          </div>

          {SUCCESSION_SCENARIOS.filter(c => c.id === activeCategory).map((category) => (
            <div key={category.id} className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  {ICON_MAP[category.icon]}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{category.title}</h3>
                  <p className="text-sm text-muted-foreground">{category.description}</p>
                </div>
              </div>

              <div className="grid gap-3">
                {category.scenarios.map((scenario, idx) => {
                  const completion = getCompletion(category.id, scenario.id);
                  
                  return (
                    <Card
                      key={scenario.id}
                      className={cn(
                        "cursor-pointer transition-all hover:ring-2 hover:ring-primary/30",
                        completion?.is_correct && "bg-emerald-500/5 border-emerald-500/30"
                      )}
                      onClick={() => handleStartScenario(scenario)}
                    >
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                            completion?.is_correct
                              ? "bg-emerald-500/20 text-emerald-600"
                              : completion
                              ? "bg-destructive/20 text-destructive"
                              : "bg-muted text-muted-foreground"
                          )}>
                            {completion?.is_correct ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : completion ? (
                              <XCircle className="w-4 h-4" />
                            ) : (
                              idx + 1
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{scenario.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {scenario.points} points
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Scenario Quiz View
        <div className="space-y-4">
          <Button variant="ghost" onClick={() => setActiveScenario(null)}>
            ← Back to Scenarios
          </Button>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <Badge variant="outline">{activeScenario.points} points</Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={speakScenario}
                  className="gap-2"
                >
                  {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  {isSpeaking ? "Stop" : "Listen"}
                </Button>
              </div>
              <CardTitle>{activeScenario.title}</CardTitle>
              <CardDescription className="text-base mt-2">
                {activeScenario.situation}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <RadioGroup
                value={selectedAnswer || ""}
                onValueChange={setSelectedAnswer}
                disabled={showResult}
              >
                {activeScenario.choices.map((choice) => {
                  const isSelected = selectedAnswer === choice.id;
                  const showCorrect = showResult && choice.isCorrect;
                  const showIncorrect = showResult && isSelected && !choice.isCorrect;

                  return (
                    <div
                      key={choice.id}
                      className={cn(
                        "flex items-start space-x-3 p-4 rounded-lg border transition-colors",
                        !showResult && isSelected && "border-primary bg-primary/5",
                        !showResult && !isSelected && "hover:bg-muted/50",
                        showCorrect && "border-emerald-500 bg-emerald-500/10",
                        showIncorrect && "border-destructive bg-destructive/10"
                      )}
                    >
                      <RadioGroupItem value={choice.id} id={choice.id} className="mt-1" />
                      <div className="flex-1">
                        <Label
                          htmlFor={choice.id}
                          className={cn(
                            "cursor-pointer font-medium",
                            showCorrect && "text-emerald-600",
                            showIncorrect && "text-destructive"
                          )}
                        >
                          {choice.text}
                        </Label>
                        
                        <AnimatePresence>
                          {showResult && (isSelected || choice.isCorrect) && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-2"
                            >
                              <p className={cn(
                                "text-sm p-2 rounded",
                                choice.isCorrect ? "bg-emerald-500/10 text-emerald-700" : "bg-destructive/10 text-destructive"
                              )}>
                                {choice.isCorrect ? "✓ Correct: " : "✗ Incorrect: "}
                                {choice.explanation}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  );
                })}
              </RadioGroup>

              {!showResult ? (
                <Button
                  onClick={handleSubmitAnswer}
                  disabled={!selectedAnswer}
                  className="w-full"
                >
                  Submit Answer
                </Button>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                    <Lightbulb className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-yellow-700 text-sm">Key Takeaway</p>
                      <p className="text-sm text-yellow-800">{activeScenario.keyTakeaway}</p>
                    </div>
                  </div>
                  
                  <Button
                    variant="outline"
                    onClick={() => setActiveScenario(null)}
                    className="w-full"
                  >
                    Continue to Next Scenario
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
