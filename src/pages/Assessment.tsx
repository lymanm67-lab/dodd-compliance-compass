import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { QuestionCard } from "@/components/QuestionCard";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { questions, domains, type TrafficLight } from "@/complianceContent";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

type Answer = "yes" | "no" | "unsure" | null;
type AnswerMap = Record<string, Answer>;

export default function Assessment() {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const progress = ((currentIndex + 1) / totalQuestions) * 100;

  const currentAnswer = answers[currentQuestion.id] || null;
  const answeredCount = Object.values(answers).filter((a) => a !== null).length;
  const allAnswered = answeredCount === totalQuestions;

  const handleAnswer = (answer: Answer) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: answer,
    }));

    // Auto-advance after a short delay
    if (currentIndex < totalQuestions - 1) {
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 300);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentIndex(0);
  };

  const calculateResults = (): Record<string, TrafficLight> => {
    const results: Record<string, TrafficLight> = {};

    domains.forEach((domain) => {
      const domainQuestions = questions.filter((q) => q.domainId === domain.id);
      const domainAnswers = domainQuestions.map((q) => answers[q.id]);

      const yesCount = domainAnswers.filter((a) => a === "yes").length;
      const noCount = domainAnswers.filter((a) => a === "no").length;
      const unsureCount = domainAnswers.filter((a) => a === "unsure").length;
      const totalAnswered = domainQuestions.length;

      // Scoring logic
      const score = (yesCount * 2 + unsureCount * 1) / (totalAnswered * 2);

      if (score >= 0.8) {
        results[domain.id] = "green";
      } else if (score >= 0.5) {
        results[domain.id] = "yellow";
      } else {
        results[domain.id] = "red";
      }
    });

    return results;
  };

  const handleSubmit = () => {
    const results = calculateResults();
    // Store results in sessionStorage
    sessionStorage.setItem("complianceResults", JSON.stringify(results));
    sessionStorage.setItem("complianceAnswers", JSON.stringify(answers));
    navigate("/results");
  };

  // Find current domain
  const currentDomain = useMemo(() => {
    return domains.find((d) => d.id === currentQuestion.domainId);
  }, [currentQuestion.domainId]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 py-8 md:py-12">
        <div className="container px-4">
          {/* Progress Header */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">
                {currentDomain?.title}
              </span>
              <span className="text-sm font-medium text-muted-foreground">
                {answeredCount} of {totalQuestions} answered
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Question Card */}
          <QuestionCard
            key={currentQuestion.id}
            question={currentQuestion}
            answer={currentAnswer}
            onAnswer={handleAnswer}
            questionNumber={currentIndex + 1}
            totalQuestions={totalQuestions}
          />

          {/* Navigation */}
          <div className="max-w-2xl mx-auto mt-8 flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </Button>

            <Button
              variant="ghost"
              onClick={handleReset}
              className="gap-2 text-muted-foreground"
            >
              <RotateCcw className="w-4 h-4" />
              Start Over
            </Button>

            {currentIndex === totalQuestions - 1 ? (
              <Button
                variant="gold"
                onClick={handleSubmit}
                disabled={!allAnswered}
                className="gap-2"
              >
                See Results
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                variant="default"
                onClick={handleNext}
                className="gap-2"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Domain Progress Indicators */}
          <div className="max-w-2xl mx-auto mt-12">
            <div className="flex justify-center gap-2 flex-wrap">
              {domains.map((domain) => {
                const domainQuestions = questions.filter(
                  (q) => q.domainId === domain.id
                );
                const answeredInDomain = domainQuestions.filter(
                  (q) => answers[q.id] !== undefined
                ).length;
                const isComplete = answeredInDomain === domainQuestions.length;
                const isCurrent = domain.id === currentQuestion.domainId;

                return (
                  <div
                    key={domain.id}
                    className={`
                      flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all
                      ${isComplete ? "bg-traffic-green/20 text-traffic-green" : ""}
                      ${isCurrent && !isComplete ? "bg-accent/20 text-accent" : ""}
                      ${!isCurrent && !isComplete ? "bg-muted text-muted-foreground" : ""}
                    `}
                  >
                    <span>{domain.scaleKey.charAt(0)}</span>
                    <span className="hidden sm:inline">{domain.scaleKey}</span>
                    <span className="text-xs">
                      ({answeredInDomain}/{domainQuestions.length})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
