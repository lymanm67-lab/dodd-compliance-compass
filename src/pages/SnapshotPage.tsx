import { useState, useMemo } from "react";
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
  getRecommendation,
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
  RotateCcw,
  Download,
  Home
} from "lucide-react";
import { toast } from "sonner";
import { SnapshotPDFExport } from "@/components/SnapshotPDFExport";
import { Link } from "react-router-dom";

const iconMap: Record<string, React.ElementType> = {
  Structure: Building2,
  Compliance: Shield,
  Accountability: Users,
  Leadership: Crown,
  Excellence: Star,
};

type AnswerMap = Record<string, TrafficLight>;

export default function SnapshotPage() {
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [currentDomainIndex, setCurrentDomainIndex] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<Record<string, TrafficLight>>({});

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
    setShowResults(false);
    setResults({});
    toast.success("Snapshot reset. Start fresh!");
  };

  const calculateResults = (): Record<string, TrafficLight> => {
    const calculatedResults: Record<string, TrafficLight> = {};
    
    domains.forEach(domain => {
      const domainQs = getQuestionsByDomain(domain.id);
      const domainAnswers = domainQs.map(q => answers[q.id]).filter(Boolean);
      
      if (domainAnswers.length === 0) {
        calculatedResults[domain.id] = "red";
        return;
      }
      
      const redCount = domainAnswers.filter(a => a === "red").length;
      const yellowCount = domainAnswers.filter(a => a === "yellow").length;
      const greenCount = domainAnswers.filter(a => a === "green").length;
      
      if (redCount >= 2 || (redCount >= 1 && greenCount < 3)) {
        calculatedResults[domain.id] = "red";
      } else if (yellowCount >= 2 || redCount === 1) {
        calculatedResults[domain.id] = "yellow";
      } else {
        calculatedResults[domain.id] = "green";
      }
    });
    
    return calculatedResults;
  };

  const handleCalculate = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    if (!allDomainsComplete) {
      toast.error("Please answer all questions before calculating your snapshot.");
      return;
    }

    const calculatedResults = calculateResults();
    
    // Save to localStorage for dashboard reference
    localStorage.setItem("complianceResults", JSON.stringify(calculatedResults));
    localStorage.setItem("complianceAnswers", JSON.stringify(answers));
    localStorage.setItem("snapshotDate", new Date().toISOString());
    
    // Set state synchronously
    setResults(calculatedResults);
    setShowResults(true);
    
    // Scroll after state update
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 100);
    
    toast.success("Snapshot calculated!");
  };

  const getStatusColor = (status: TrafficLight) => {
    switch (status) {
      case "green": return "bg-[hsl(var(--traffic-green))]";
      case "yellow": return "bg-[hsl(var(--traffic-yellow))]";
      case "red": return "bg-[hsl(var(--traffic-red))]";
    }
  };

  const getStatusLabel = (status: TrafficLight) => {
    switch (status) {
      case "green": return "Strong";
      case "yellow": return "Needs Attention";
      case "red": return "Critical";
    }
  };

  const Icon = iconMap[currentDomain.scaleKey] || Building2;
  const snapshotDate = new Date().toISOString();

  // Results View
  if (showResults) {
    const greenCount = Object.values(results).filter(r => r === "green").length;
    const yellowCount = Object.values(results).filter(r => r === "yellow").length;
    const redCount = Object.values(results).filter(r => r === "red").length;

    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        
        <main className="flex-grow py-8 px-4">
          <div className="container mx-auto max-w-4xl">
            {/* Results Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-display font-bold text-foreground mb-2">
                Your Compliance Snapshot Results
              </h1>
              <p className="text-muted-foreground">
                Based on your responses across all 5 SCALE domains
              </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <Card className="text-center border-[hsl(var(--traffic-green))]/30 bg-[hsl(var(--traffic-green))]/5">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-[hsl(var(--traffic-green))]">{greenCount}</div>
                  <p className="text-sm text-muted-foreground">Strong</p>
                </CardContent>
              </Card>
              <Card className="text-center border-[hsl(var(--traffic-yellow))]/30 bg-[hsl(var(--traffic-yellow))]/5">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-[hsl(var(--traffic-yellow))]">{yellowCount}</div>
                  <p className="text-sm text-muted-foreground">Needs Attention</p>
                </CardContent>
              </Card>
              <Card className="text-center border-[hsl(var(--traffic-red))]/30 bg-[hsl(var(--traffic-red))]/5">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-[hsl(var(--traffic-red))]">{redCount}</div>
                  <p className="text-sm text-muted-foreground">Critical</p>
                </CardContent>
              </Card>
            </div>

            {/* Domain Results */}
            <div className="space-y-4 mb-8">
              {domains.map(domain => {
                const status = results[domain.id] || "red";
                const DomainIcon = iconMap[domain.scaleKey] || Building2;
                const recommendation = getRecommendation(domain.id, status);

                return (
                  <Card key={domain.id} className="overflow-hidden">
                    <div className={`h-1 ${getStatusColor(status)}`} />
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <DomainIcon className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{domain.title}</CardTitle>
                            <CardDescription>{domain.scaleKey}</CardDescription>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          status === "green" 
                            ? "bg-[hsl(var(--traffic-green))]/20 text-[hsl(var(--traffic-green))]"
                            : status === "yellow"
                            ? "bg-[hsl(var(--traffic-yellow))]/20 text-[hsl(var(--traffic-yellow))]"
                            : "bg-[hsl(var(--traffic-red))]/20 text-[hsl(var(--traffic-red))]"
                        }`}>
                          {getStatusLabel(status)}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{recommendation}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <SnapshotPDFExport results={results} snapshotDate={snapshotDate} />
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Take Again
              </Button>
              <Button asChild>
                <Link to="/">
                  <Home className="h-4 w-4 mr-2" />
                  Go to Dashboard
                </Link>
              </Button>
            </div>

            {/* Next Steps */}
            <Card className="mt-8 bg-accent/5 border-accent/20">
              <CardHeader>
                <CardTitle className="text-lg">What's Next?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Your snapshot has been saved. Here's what you can do:
                </p>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                    <span><strong>Print your results</strong> to share with your leadership team</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                    <span><strong>Focus on red areas first</strong> — these are your highest risk domains</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                    <span><strong>Schedule a consultation</strong> to discuss your personalized improvement plan</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // Assessment View (original)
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
                    type="button"
                    onClick={(e) => handleCalculate(e)}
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
                  type="button"
                  onClick={(e) => handleCalculate(e)}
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
