import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { 
  domains, 
  questions, 
  getQuestionsByDomain,
  TrafficLight 
} from "@/complianceContent";
import { 
  Building2, 
  Shield, 
  Users, 
  Crown, 
  Star,
  CheckCircle2,
  Circle,
  AlertCircle,
  ArrowRight,
  RotateCcw
} from "lucide-react";
import { toast } from "sonner";

const iconMap: Record<string, React.ElementType> = {
  Structure: Building2,
  Compliance: Shield,
  Accountability: Users,
  Leadership: Crown,
  Excellence: Star,
};

type AnswerMap = Record<string, TrafficLight>;

export default function SnapshotPage() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [currentDomainIndex, setCurrentDomainIndex] = useState(0);

  const currentDomain = domains[currentDomainIndex];
  const domainQuestions = useMemo(() => 
    getQuestionsByDomain(currentDomain.id), 
    [currentDomain.id]
  );

  const totalQuestions = questions.length;
  const answeredQuestions = Object.keys(answers).length;
  const progressPercent = (answeredQuestions / totalQuestions) * 100;

  const isDomainComplete = (domainId: string): boolean => {
    const domainQs = getQuestionsByDomain(domainId);
    return domainQs.every(q => answers[q.id]);
  };

  const allDomainsComplete = domains.every(d => isDomainComplete(d.id));

  const handleAnswer = (questionId: string, value: TrafficLight) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handlePrevDomain = () => {
    if (currentDomainIndex > 0) {
      setCurrentDomainIndex(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNextDomain = () => {
    if (currentDomainIndex < domains.length - 1) {
      setCurrentDomainIndex(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentDomainIndex(0);
    toast.success("Snapshot reset. Start fresh!");
  };

  const calculateResults = (): Record<string, TrafficLight> => {
    const results: Record<string, TrafficLight> = {};
    
    domains.forEach(domain => {
      const domainQs = getQuestionsByDomain(domain.id);
      const domainAnswers = domainQs.map(q => answers[q.id]).filter(Boolean);
      
      if (domainAnswers.length === 0) {
        results[domain.id] = "red";
        return;
      }
      
      const redCount = domainAnswers.filter(a => a === "red").length;
      const yellowCount = domainAnswers.filter(a => a === "yellow").length;
      const greenCount = domainAnswers.filter(a => a === "green").length;
      
      // Scoring logic: if any red, domain is red; if mostly yellow/some green, yellow; mostly green, green
      if (redCount >= 2 || (redCount >= 1 && greenCount < 3)) {
        results[domain.id] = "red";
      } else if (yellowCount >= 2 || redCount === 1) {
        results[domain.id] = "yellow";
      } else {
        results[domain.id] = "green";
      }
    });
    
    return results;
  };

  const handleCalculate = () => {
    if (!allDomainsComplete) {
      toast.error("Please answer all questions before calculating your snapshot.");
      return;
    }

    const results = calculateResults();
    localStorage.setItem("complianceResults", JSON.stringify(results));
    localStorage.setItem("complianceAnswers", JSON.stringify(answers));
    localStorage.setItem("snapshotDate", new Date().toISOString());
    
    toast.success("Snapshot calculated! Redirecting to your dashboard...");
    navigate("/dashboard");
  };

  const Icon = iconMap[currentDomain.scaleKey] || Building2;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Progress Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">
                Section {currentDomainIndex + 1} of {domains.length}
              </span>
              <span className="text-sm font-medium text-muted-foreground">
                {answeredQuestions} of {totalQuestions} questions answered
              </span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          {/* Domain Navigation Pills */}
          <div className="flex flex-wrap gap-2 mb-8">
            {domains.map((domain, index) => {
              const isComplete = isDomainComplete(domain.id);
              const isCurrent = index === currentDomainIndex;
              const DomainIcon = iconMap[domain.scaleKey] || Building2;
              
              return (
                <button
                  key={domain.id}
                  onClick={() => setCurrentDomainIndex(index)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    isCurrent
                      ? "bg-primary text-primary-foreground"
                      : isComplete
                      ? "bg-[hsl(var(--traffic-green))]/20 text-[hsl(var(--traffic-green))] border border-[hsl(var(--traffic-green))]/30"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  <DomainIcon className="h-4 w-4" />
                  <span className="hidden sm:inline">{domain.scaleKey}</span>
                  {isComplete && <CheckCircle2 className="h-4 w-4" />}
                </button>
              );
            })}
          </div>

          {/* Current Domain Section */}
          <Card className="mb-8 border-t-4 border-t-accent">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Icon className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-display">
                    {currentDomain.title}
                  </CardTitle>
                  <CardDescription className="text-base mt-1">
                    <span className="font-semibold text-accent">{currentDomain.scaleKey}</span>
                    {" — "}{currentDomain.description}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {domainQuestions.map((question, qIndex) => {
                const currentAnswer = answers[question.id];
                
                return (
                  <div 
                    key={question.id} 
                    className={`p-6 rounded-lg border transition-all ${
                      currentAnswer 
                        ? "bg-muted/30 border-border" 
                        : "bg-card border-border/50"
                    }`}
                  >
                    <div className="mb-4">
                      <p className="font-medium text-foreground mb-1">
                        {qIndex + 1}. {question.text}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {question.hint}
                      </p>
                      {question.oacReference && (
                        <p className="text-xs text-muted-foreground/70 mt-1">
                          Reference: {question.oacReference}
                        </p>
                      )}
                    </div>
                    
                    <RadioGroup
                      value={currentAnswer || ""}
                      onValueChange={(value) => handleAnswer(question.id, value as TrafficLight)}
                      className="flex flex-col sm:flex-row gap-3"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem 
                          value="green" 
                          id={`${question.id}-green`}
                          className="border-[hsl(var(--traffic-green))] text-[hsl(var(--traffic-green))]"
                        />
                        <Label 
                          htmlFor={`${question.id}-green`}
                          className="flex items-center gap-2 cursor-pointer text-sm"
                        >
                          <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                          <span>In place and documented</span>
                        </Label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem 
                          value="yellow" 
                          id={`${question.id}-yellow`}
                          className="border-[hsl(var(--traffic-yellow))] text-[hsl(var(--traffic-yellow))]"
                        />
                        <Label 
                          htmlFor={`${question.id}-yellow`}
                          className="flex items-center gap-2 cursor-pointer text-sm"
                        >
                          <Circle className="h-4 w-4 text-[hsl(var(--traffic-yellow))]" />
                          <span>In progress or inconsistent</span>
                        </Label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem 
                          value="red" 
                          id={`${question.id}-red`}
                          className="border-[hsl(var(--traffic-red))] text-[hsl(var(--traffic-red))]"
                        />
                        <Label 
                          htmlFor={`${question.id}-red`}
                          className="flex items-center gap-2 cursor-pointer text-sm"
                        >
                          <AlertCircle className="h-4 w-4 text-[hsl(var(--traffic-red))]" />
                          <span>Not in place or unsure</span>
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Completion Status Banner */}
          {allDomainsComplete && (
            <Card className="mb-6 bg-[hsl(var(--traffic-green))]/10 border-[hsl(var(--traffic-green))]/30">
              <CardContent className="py-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
                    <div>
                      <p className="font-medium text-foreground">All questions answered!</p>
                      <p className="text-sm text-muted-foreground">You're ready to see your compliance snapshot results.</p>
                    </div>
                  </div>
                  <Button
                    onClick={handleCalculate}
                    className="bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    Calculate My Snapshot
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handlePrevDomain}
                disabled={currentDomainIndex === 0}
              >
                Previous Section
              </Button>
              
              <Button
                variant="ghost"
                onClick={handleReset}
                className="text-muted-foreground"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Start Over
              </Button>
            </div>
            
            <div className="flex gap-2">
              {currentDomainIndex < domains.length - 1 ? (
                <Button onClick={handleNextDomain}>
                  Next Section
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleCalculate}
                  disabled={!allDomainsComplete}
                  className="bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  Calculate My Snapshot
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Remaining Questions Indicator */}
          {!allDomainsComplete && (
            <Card className="mt-6 bg-muted/50">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    <strong className="text-foreground">{totalQuestions - answeredQuestions} questions remaining</strong> — Answer all questions across all 5 sections to calculate your snapshot.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
