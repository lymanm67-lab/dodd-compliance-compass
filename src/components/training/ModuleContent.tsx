import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  Star,
  BookOpen,
  FileQuestion,
  Trophy,
  AlertCircle,
  Volume2,
  VolumeX
} from "lucide-react";
import { TrainingModule, CaseStudy } from "@/hooks/useTrainingCourses";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";

interface ModuleContentProps {
  module: TrainingModule;
  moduleIndex: number;
  totalModules: number;
  onComplete: (moduleId: string, points: number) => void;
  onSubmitCaseStudy: (
    caseStudyId: string,
    answers: Record<string, string>,
    correctAnswers: Record<string, string>,
    maxPoints: number
  ) => Promise<{ passed: boolean; score: number }>;
  onNext: () => void;
  onPrev: () => void;
  onBack: () => void;
}

export function ModuleContent({
  module,
  moduleIndex,
  totalModules,
  onComplete,
  onSubmitCaseStudy,
  onNext,
  onPrev,
  onBack,
}: ModuleContentProps) {
  const [showCaseStudy, setShowCaseStudy] = useState(false);
  const [caseStudyAnswers, setCaseStudyAnswers] = useState<Record<string, string>>({});
  const [caseStudyResult, setCaseStudyResult] = useState<{ passed: boolean; score: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const caseStudy = module.case_studies?.[0];
  const progress = ((moduleIndex + 1) / totalModules) * 100;

  // Build TTS text for module
  const getModuleTTSText = () => {
    let text = `Module ${moduleIndex + 1}: ${module.title}. `;
    if (module.description) {
      text += `${module.description}. `;
    }
    if (module.content) {
      text += addNaturalPauses(module.content);
    }
    text += ` Key takeaways: Understanding this concept is critical for compliance. Apply these principles in your daily practice. Document your implementation of these guidelines.`;
    return text;
  };

  const handleSpeak = async () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    await waitForVoices();
    const utterance = createNaturalUtterance(getModuleTTSText());
    
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // Cleanup speech on unmount or module change
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    };
  }, [module.id]);

  const handleCompleteModule = () => {
    if (caseStudy && !caseStudyResult) {
      setShowCaseStudy(true);
    } else {
      onComplete(module.id, module.points_value);
      if (moduleIndex < totalModules - 1) {
        onNext();
      }
    }
  };

  const handleSubmitCaseStudy = async () => {
    if (!caseStudy) return;
    
    setIsSubmitting(true);
    const result = await onSubmitCaseStudy(
      caseStudy.id,
      caseStudyAnswers,
      caseStudy.correct_answers,
      caseStudy.points_value
    );
    setCaseStudyResult(result);
    setIsSubmitting(false);
    
    if (result.passed) {
      setTimeout(() => {
        onComplete(module.id, module.points_value);
        if (moduleIndex < totalModules - 1) {
          onNext();
        }
      }, 2000);
    }
  };

  const handleRetry = () => {
    setCaseStudyAnswers({});
    setCaseStudyResult(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-1">
            <ChevronLeft className="w-4 h-4" />
            Back to Course
          </Button>
          <Badge variant="outline" className="gap-1">
            <Star className="w-3 h-3 fill-accent text-accent" />
            {module.points_value} points
          </Badge>
        </div>
        <Progress value={progress} className="h-2" />
        <p className="text-xs text-muted-foreground mt-1 text-center">
          Module {moduleIndex + 1} of {totalModules}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!showCaseStudy ? (
          <motion.div
            key="content"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <Badge variant="secondary">Module {moduleIndex + 1}</Badge>
                    {module.completed && (
                      <CheckCircle2 className="w-5 h-5 text-traffic-green" />
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSpeak}
                    className="gap-2"
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="w-4 h-4 text-primary" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 text-primary" />
                        Listen
                      </>
                    )}
                  </Button>
                </div>
                <CardTitle className="text-2xl">{module.title}</CardTitle>
                <CardDescription>{module.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Module Content */}
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <p className="text-foreground leading-relaxed">{module.content}</p>
                </div>

                {/* Key Points */}
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-primary" />
                    Key Takeaways
                  </h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• Understanding this concept is critical for compliance</li>
                    <li>• Apply these principles in your daily practice</li>
                    <li>• Document your implementation of these guidelines</li>
                  </ul>
                </div>

                {/* Case Study Preview */}
                {caseStudy && !module.completed && (
                  <div className="bg-accent/10 border border-accent/20 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <FileQuestion className="w-5 h-5 text-accent" />
                      <h4 className="font-semibold">Case Study Available</h4>
                      <Badge variant="secondary" className="ml-auto gap-1">
                        <Star className="w-3 h-3" />
                        +{caseStudy.points_value} bonus points
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Complete the case study to test your knowledge and earn bonus points!
                    </p>
                  </div>
                )}

                {/* Navigation */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={onPrev}
                    disabled={moduleIndex === 0}
                    className="gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>

                  <Button
                    onClick={handleCompleteModule}
                    className="gap-2"
                    disabled={module.completed}
                  >
                    {module.completed ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Completed
                      </>
                    ) : caseStudy ? (
                      <>
                        <FileQuestion className="w-4 h-4" />
                        Take Case Study
                      </>
                    ) : (
                      <>
                        Complete & Continue
                        <ChevronRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="casestudy"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <CaseStudyView
              caseStudy={caseStudy!}
              answers={caseStudyAnswers}
              onAnswerChange={(qId, value) =>
                setCaseStudyAnswers((prev) => ({ ...prev, [qId]: value }))
              }
              result={caseStudyResult}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmitCaseStudy}
              onRetry={handleRetry}
              onBack={() => setShowCaseStudy(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface CaseStudyViewProps {
  caseStudy: CaseStudy;
  answers: Record<string, string>;
  onAnswerChange: (questionId: string, value: string) => void;
  result: { passed: boolean; score: number } | null;
  isSubmitting: boolean;
  onSubmit: () => void;
  onRetry: () => void;
  onBack: () => void;
}

function CaseStudyView({
  caseStudy,
  answers,
  onAnswerChange,
  result,
  isSubmitting,
  onSubmit,
  onRetry,
  onBack,
}: CaseStudyViewProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const allAnswered = caseStudy.questions.every((q) => answers[q.id]);

  // Build TTS text for case study
  const getCaseStudyTTSText = () => {
    let text = `Case Study: ${caseStudy.title}. `;
    text += `Scenario: ${addNaturalPauses(caseStudy.scenario)}. `;
    text += `Now, please answer the following questions. `;
    caseStudy.questions.forEach((q, idx) => {
      text += `Question ${idx + 1}: ${q.question}. `;
      text += `The options are: ${q.options.join(", ")}. `;
    });
    return text;
  };

  const handleSpeak = async () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    await waitForVoices();
    const utterance = createNaturalUtterance(getCaseStudyTTSText());
    
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <FileQuestion className="w-5 h-5 text-accent" />
            <Badge className="bg-accent text-accent-foreground">Case Study</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSpeak}
              className="gap-2"
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-4 h-4 text-accent" />
                  Stop
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-accent" />
                  Listen
                </>
              )}
            </Button>
            <Badge variant="outline" className="gap-1">
              <Star className="w-3 h-3" />
              {caseStudy.points_value} points
            </Badge>
          </div>
        </div>
        <CardTitle>{caseStudy.title}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Scenario */}
        <div className="bg-muted/50 rounded-lg p-4">
          <h4 className="font-semibold mb-2">📋 Scenario</h4>
          <p className="text-sm leading-relaxed">{caseStudy.scenario}</p>
        </div>

        {/* Result Banner */}
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`rounded-lg p-4 ${
              result.passed
                ? "bg-traffic-green/10 border border-traffic-green/30"
                : "bg-traffic-red/10 border border-traffic-red/30"
            }`}
          >
            <div className="flex items-center gap-3">
              {result.passed ? (
                <Trophy className="w-8 h-8 text-traffic-green" />
              ) : (
                <AlertCircle className="w-8 h-8 text-traffic-red" />
              )}
              <div>
                <h4 className={`font-bold ${result.passed ? "text-traffic-green" : "text-traffic-red"}`}>
                  {result.passed ? "Excellent Work!" : "Keep Learning!"}
                </h4>
                <p className="text-sm text-muted-foreground">
                  You scored {result.score}%. {result.passed ? "Moving to next module..." : "70% required to pass."}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Questions */}
        <div className="space-y-6">
          {caseStudy.questions.map((question, idx) => {
            const userAnswer = answers[question.id];
            const correctAnswer = caseStudy.correct_answers[question.id];
            const isQuestionCorrect = result && userAnswer === correctAnswer;
            const isQuestionWrong = result && userAnswer !== correctAnswer;

            return (
              <div key={question.id} className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label className="text-base font-medium">
                    {idx + 1}. {question.question}
                  </Label>
                  {result && (
                    <Badge 
                      variant="outline" 
                      className={isQuestionCorrect 
                        ? "bg-traffic-green/10 text-traffic-green border-traffic-green" 
                        : "bg-traffic-red/10 text-traffic-red border-traffic-red"
                      }
                    >
                      {isQuestionCorrect ? "Correct" : "Incorrect"}
                    </Badge>
                  )}
                </div>
                <RadioGroup
                  value={userAnswer || ""}
                  onValueChange={(value) => onAnswerChange(question.id, value)}
                  disabled={result !== null}
                >
                  {question.options.map((option) => {
                    const isCorrectOption = result && correctAnswer === option;
                    const isUserWrongChoice = result && userAnswer === option && option !== correctAnswer;
                    
                    return (
                      <div
                        key={option}
                        className={`flex items-center space-x-2 p-3 rounded-lg border transition-colors ${
                          isCorrectOption
                            ? "bg-traffic-green/10 border-traffic-green"
                            : isUserWrongChoice
                            ? "bg-traffic-red/10 border-traffic-red"
                            : "hover:bg-muted/50"
                        }`}
                      >
                        <RadioGroupItem value={option} id={`${question.id}-${option}`} />
                        <Label
                          htmlFor={`${question.id}-${option}`}
                          className="flex-1 cursor-pointer text-sm"
                        >
                          {option}
                        </Label>
                        <div className="flex items-center gap-2">
                          {isCorrectOption && (
                            <span className="flex items-center gap-1 text-xs font-medium text-traffic-green">
                              <CheckCircle2 className="w-4 h-4" />
                              Correct Answer
                            </span>
                          )}
                          {isUserWrongChoice && (
                            <span className="flex items-center gap-1 text-xs font-medium text-traffic-red">
                              <AlertCircle className="w-4 h-4" />
                              Your Answer
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </RadioGroup>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t">
          <Button variant="outline" onClick={onBack}>
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Content
          </Button>

          {result ? (
            !result.passed && (
              <Button onClick={onRetry} variant="outline">
                Try Again
              </Button>
            )
          ) : (
            <Button
              onClick={onSubmit}
              disabled={!allAnswered || isSubmitting}
              className="gap-2"
            >
              {isSubmitting ? "Submitting..." : "Submit Answers"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
