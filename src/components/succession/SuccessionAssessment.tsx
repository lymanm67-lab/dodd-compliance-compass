import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ClipboardCheck,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  RotateCcw,
  Award,
  TrendingUp,
  Phone,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import {
  SUCCESSION_ASSESSMENT_QUESTIONS,
  getAssessmentGrade,
  type AssessmentQuestion,
} from "@/data/successionData";

interface AssessmentResult {
  score: number;
  maxScore: number;
  answers: Record<string, number>;
  completedAt: string;
}

// Demo assessment results
const DEMO_ASSESSMENT: AssessmentResult = {
  score: 22,
  maxScore: 32,
  answers: {
    "sa-1": 3,
    "sa-2": 2,
    "sa-3": 3,
    "sa-4": 3,
    "sa-5": 3,
    "sa-6": 2,
    "sa-7": 3,
    "sa-8": 3,
  },
  completedAt: new Date().toISOString(),
};

export function SuccessionAssessment() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [savedResult, setSavedResult] = useState<AssessmentResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isResultsCollapsed, setIsResultsCollapsed] = useState(false);

  const questions = SUCCESSION_ASSESSMENT_QUESTIONS;
  const maxScore = questions.length * 4; // Max 4 points per question

  // Load saved assessment
  useEffect(() => {
    const loadAssessment = async () => {
      if (isDemoMode) {
        setSavedResult(DEMO_ASSESSMENT);
        setAnswers(DEMO_ASSESSMENT.answers);
        setShowResults(true);
        setIsLoading(false);
        return;
      }

      if (!user?.id) {
        setIsLoading(false);
        return;
      }

      try {
        const { data } = await (supabase
          .from("lifecycle_progress" as any)
          .select("progress_data")
          .eq("user_id", user.id)
          .eq("progress_type", "succession-assessment")
          .maybeSingle() as any);

        if (data?.progress_data) {
          const result = data.progress_data as unknown as AssessmentResult;
          setSavedResult(result);
          setAnswers(result.answers);
          setShowResults(true);
        }
      } catch (error) {
        console.error("Error loading assessment:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAssessment();
  }, [user?.id, isDemoMode]);

  const handleAnswer = (questionId: string, value: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const calculateScore = () => {
    return Object.values(answers).reduce((sum, val) => sum + val, 0);
  };

  const handleSubmit = async () => {
    const score = calculateScore();
    const result: AssessmentResult = {
      score,
      maxScore,
      answers,
      completedAt: new Date().toISOString(),
    };

    if (isDemoMode) {
      setSavedResult(result);
      setShowResults(true);
      toast.success("Assessment completed!");
      return;
    }

    if (!user?.id) {
      toast.error("Please sign in to save your assessment");
      setSavedResult(result);
      setShowResults(true);
      return;
    }

    try {
      // Check if record exists first to avoid race conditions
      const { data: existing } = await (supabase
        .from("lifecycle_progress" as any)
        .select("id")
        .eq("user_id", user.id)
        .eq("progress_type", "succession-assessment")
        .maybeSingle() as any);

      if (existing?.id) {
        // Update existing record
        const { error } = await (supabase
          .from("lifecycle_progress" as any)
          .update({
            progress_data: result,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id) as any);

        if (error) throw error;
      } else {
        // Insert new record
        const { error } = await (supabase
          .from("lifecycle_progress" as any)
          .insert({
            user_id: user.id,
            progress_type: "succession-assessment",
            progress_data: result,
            updated_at: new Date().toISOString(),
          }) as any);

        // Handle conflict by updating instead
        if (error?.code === "23505") {
          await (supabase
            .from("lifecycle_progress" as any)
            .update({
              progress_data: result,
              updated_at: new Date().toISOString(),
            })
            .eq("user_id", user.id)
            .eq("progress_type", "succession-assessment") as any);
        } else if (error) {
          throw error;
        }
      }

      setSavedResult(result);
      setShowResults(true);
      toast.success("Assessment saved!");
    } catch (error) {
      console.error("Error saving assessment:", error);
      toast.error("Failed to save assessment");
      setSavedResult(result);
      setShowResults(true);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentQuestion(0);
    setShowResults(false);
    setSavedResult(null);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">Loading assessment...</p>
        </CardContent>
      </Card>
    );
  }

  if (showResults && savedResult) {
    const grade = getAssessmentGrade(savedResult.score, savedResult.maxScore);
    const percentage = Math.round((savedResult.score / savedResult.maxScore) * 100);

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-start sm:items-center justify-between gap-2">
              <button 
                onClick={() => setIsResultsCollapsed(!isResultsCollapsed)}
                className="flex items-center gap-3 text-left hover:opacity-80 transition-opacity min-w-0"
              >
                <div className={cn(
                  "w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0",
                  "bg-primary/20 text-primary"
                )}>
                  <Award className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <CardTitle className="flex items-center gap-2 flex-wrap">
                    <span className="truncate">Assessment Results</span>
                    <ChevronDown className={cn(
                      "h-4 w-4 text-muted-foreground transition-transform shrink-0",
                      !isResultsCollapsed && "rotate-180"
                    )} />
                  </CardTitle>
                  {!isResultsCollapsed && (
                    <CardDescription className="mt-1">
                      Completed {new Date(savedResult.completedAt).toLocaleDateString()}
                    </CardDescription>
                  )}
                </div>
              </button>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="secondary" className="text-xs">{grade.grade}</Badge>
                {!isResultsCollapsed && (
                  <Button variant="outline" size="sm" onClick={handleReset} className="gap-1.5">
                    <RotateCcw className="w-4 h-4" />
                    <span className="hidden sm:inline">Retake</span>
                  </Button>
                )}
              </div>
            </div>
            {isResultsCollapsed && (
              <div className="mt-3 flex items-center justify-end">
                <Link 
                  to="/consultation" 
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                >
                  <Phone className="h-3 w-3" />
                  Need help? Schedule a consultation
                </Link>
              </div>
            )}
          </CardHeader>
          
          <AnimatePresence>
            {!isResultsCollapsed && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <CardContent className="space-y-6 pt-0">
                  {/* Score Display */}
                  <div className="text-center p-6 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border">
                    <div className="text-6xl font-bold text-primary mb-2">{grade.grade}</div>
                    <div className="text-xl font-semibold">{grade.label}</div>
                    <div className="text-muted-foreground mt-1">
                      {savedResult.score} / {savedResult.maxScore} points ({percentage}%)
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Succession Readiness</span>
                      <span className="font-medium">{percentage}%</span>
                    </div>
                    <Progress value={percentage} className="h-3" />
                  </div>

                  {/* Grade Description */}
                  <div className={cn(
                    "p-4 rounded-lg border",
                    grade.color === "emerald" ? "bg-emerald-500/10 border-emerald-500/30" :
                    grade.color === "green" ? "bg-green-500/10 border-green-500/30" :
                    grade.color === "yellow" ? "bg-yellow-500/10 border-yellow-500/30" :
                    "bg-red-500/10 border-red-500/30"
                  )}>
                    <div className="flex items-start gap-3">
                      <TrendingUp className={cn(
                        "w-5 h-5 shrink-0 mt-0.5",
                        grade.color === "emerald" ? "text-emerald-500" :
                        grade.color === "green" ? "text-green-500" :
                        grade.color === "yellow" ? "text-yellow-500" :
                        "text-red-500"
                      )} />
                      <div>
                        <p className="font-medium">{grade.label}</p>
                        <p className="text-sm text-muted-foreground mt-1">{grade.description}</p>
                      </div>
                    </div>
                  </div>

                  {/* Answer Summary */}
                  <div className="space-y-3">
                    <h4 className="font-semibold">Your Responses</h4>
                    {questions.map((q, idx) => {
                      const answer = savedResult.answers[q.id];
                      const option = q.options.find(o => o.value === answer);
                      
                      return (
                        <div key={q.id} className="p-3 rounded-lg bg-muted/30 border">
                          <div className="flex items-start gap-2">
                            <Badge variant="outline" className="shrink-0">{idx + 1}</Badge>
                            <div className="flex-1">
                              <p className="text-sm font-medium">{q.question}</p>
                              <p className="text-sm text-muted-foreground mt-1">
                                {option?.label || "Not answered"}
                              </p>
                            </div>
                            <Badge variant={answer === 4 ? "default" : answer >= 2 ? "secondary" : "destructive"}>
                              {answer}/4
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    );
  }

  const currentQ = questions[currentQuestion];
  const isAnswered = answers[currentQ.id] !== undefined;
  const allAnswered = questions.every(q => answers[q.id] !== undefined);
  const progress = (Object.keys(answers).length / questions.length) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <CardTitle>Succession Readiness Assessment</CardTitle>
                <CardDescription>
                  Question {currentQuestion + 1} of {questions.length}
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline">
              {Object.keys(answers).length}/{questions.length} answered
            </Badge>
          </div>
          <Progress value={progress} className="h-2 mt-4" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">{currentQ.question}</h3>

            <RadioGroup
              value={answers[currentQ.id]?.toString() || ""}
              onValueChange={(val) => handleAnswer(currentQ.id, parseInt(val))}
            >
              {currentQ.options.map((option) => (
                <div
                  key={option.value}
                  className={cn(
                    "flex items-center space-x-3 p-4 rounded-lg border transition-colors cursor-pointer",
                    answers[currentQ.id] === option.value
                      ? "border-primary bg-primary/5"
                      : "hover:bg-muted/50"
                  )}
                  onClick={() => handleAnswer(currentQ.id, option.value)}
                >
                  <RadioGroupItem value={option.value.toString()} id={`opt-${option.value}`} />
                  <Label htmlFor={`opt-${option.value}`} className="flex-1 cursor-pointer">
                    {option.label}
                  </Label>
                  <Badge variant="secondary">{option.value} pts</Badge>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={currentQuestion === 0}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            {currentQuestion === questions.length - 1 ? (
              <Button
                onClick={handleSubmit}
                disabled={!allAnswered}
                className="gap-2"
              >
                Complete Assessment
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={!isAnswered}
                className="gap-2"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
