import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Building2, Shield, Users, Crown, Star, ArrowRight, RotateCcw, 
  Volume2, VolumeX, Pause, Play, Loader2, Sparkles, FlaskConical,
  CheckCircle2, X, Home
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { toast } from "sonner";
import { domains, getQuestionsByDomain, TrafficLight } from "@/complianceContent";
import { demoSnapshotResults } from "@/contexts/DemoContext";
import { Link } from "react-router-dom";

const iconMap: Record<string, React.ElementType> = {
  Structure: Building2,
  Compliance: Shield,
  Accountability: Users,
  Leadership: Crown,
  Excellence: Star,
};

// TTS scripts for each domain
const domainTTSScripts: Record<string, string> = {
  structure: `Structure is the foundation of your agency. This domain evaluates your business entity formation, 
    provider certifications, physical location compliance, and organizational policies. 
    In this demo, we'll show you sample questions and how answers translate to traffic-light indicators.
    Green means compliant, yellow needs attention, and red requires immediate action.`,
  
  compliance: `The Compliance domain assesses your regulatory adherence. This includes documentation practices, 
    incident reporting procedures, rights protection policies, and service delivery standards.
    Notice how each question relates directly to Ohio DODD requirements and HCBS regulations.`,
  
  accountability: `Accountability focuses on your staff management and oversight systems. 
    This domain covers background checks, training documentation, supervision protocols, and performance tracking.
    Strong accountability systems protect both the individuals you serve and your agency.`,
  
  leadership: `Leadership evaluates governance and strategic direction. This includes board composition, 
    succession planning, quality improvement initiatives, and stakeholder communication.
    Effective leadership is essential for sustainable compliance and growth.`,
  
  excellence: `Excellence is about going beyond minimum requirements. This domain examines person-centered practices, 
    innovation in service delivery, community integration, and continuous improvement culture.
    Excellence distinguishes top-performing agencies and leads to better outcomes.`
};

const completionScript = `Excellent! You've completed the demo Snapshot assessment walkthrough. 
  You've now seen how each of the five SCALE domains is evaluated with traffic-light indicators.
  Green areas are your strengths. Yellow areas need attention but aren't urgent.
  Red areas require immediate focus to maintain compliance.
  When you're ready, take your real Snapshot to get personalized compliance insights for your agency.`;

interface SnapshotDemoWalkthroughProps {
  onComplete: (showResults: boolean) => void;
  onEndDemo: () => void;
}

export function SnapshotDemoWalkthrough({ onComplete, onEndDemo }: SnapshotDemoWalkthroughProps) {
  const [currentStep, setCurrentStep] = useState(0); // 0-4 for domains, 5 for completion
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const totalSteps = domains.length + 1; // 5 domains + completion
  const isComplete = currentStep >= domains.length;
  const currentDomain = !isComplete ? domains[currentStep] : null;
  const Icon = currentDomain ? iconMap[currentDomain.scaleKey] || Building2 : CheckCircle2;

  // Get demo result for current domain
  const getDemoStatus = (domainId: string): TrafficLight => {
    return demoSnapshotResults[domainId] || "yellow";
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

  const speak = useCallback(async (text: string) => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech is not supported in your browser");
      return;
    }

    // Stop any current speech
    window.speechSynthesis.cancel();
    
    setIsLoading(true);
    await waitForVoices();

    const utterance = createNaturalUtterance(text);
    utteranceRef.current = utterance;

    utterance.onstart = () => {
      setIsLoading(false);
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      // Auto-advance if enabled
      if (autoAdvance && currentStep < totalSteps - 1) {
        setTimeout(() => handleNext(), 1500);
      }
    };

    utterance.onerror = () => {
      setIsLoading(false);
      setIsPlaying(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
  }, [autoAdvance, currentStep, totalSteps]);

  const togglePause = useCallback(() => {
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [isPaused]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  // Auto-play TTS when step changes
  useEffect(() => {
    const script = isComplete 
      ? completionScript 
      : currentDomain ? domainTTSScripts[currentDomain.id] : "";
    
    if (script) {
      // Small delay to let animation complete
      const timer = setTimeout(() => speak(script), 500);
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleNext = () => {
    stop();
    if (currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    stop();
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleViewResults = () => {
    stop();
    onComplete(true);
  };

  const handleRetake = () => {
    stop();
    setCurrentStep(0);
  };

  const handleEndDemo = () => {
    stop();
    onEndDemo();
  };

  const progress = ((currentStep + 1) / totalSteps) * 100;

  return (
    <div className="space-y-6">
      {/* Demo Mode Header */}
      <Card className="bg-amber-500/10 border-amber-500/30">
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                <FlaskConical className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">Demo Mode Walkthrough</p>
                  <Badge className="bg-amber-500 text-white text-xs">Active</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Step {currentStep + 1} of {totalSteps} — Listen to learn about each domain
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleEndDemo}
              className="border-amber-500/50 hover:bg-amber-500/10"
            >
              <X className="h-4 w-4 mr-1" />
              End Demo
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Domain Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between">
          {domains.map((domain, idx) => {
            const DomainIcon = iconMap[domain.scaleKey] || Building2;
            const isActive = idx === currentStep;
            const isCompleted = idx < currentStep;
            return (
              <div 
                key={domain.id}
                className={`flex flex-col items-center gap-1 transition-all ${
                  isActive ? "scale-110" : isCompleted ? "opacity-70" : "opacity-40"
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  isActive ? "bg-primary text-primary-foreground" : 
                  isCompleted ? "bg-primary/20 text-primary" : "bg-muted"
                }`}>
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <DomainIcon className="h-4 w-4" />
                  )}
                </div>
                <span className="text-[10px] font-medium hidden sm:block">{domain.scaleKey}</span>
              </div>
            );
          })}
          <div className={`flex flex-col items-center gap-1 transition-all ${
            isComplete ? "scale-110" : "opacity-40"
          }`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              isComplete ? "bg-emerald-500 text-white" : "bg-muted"
            }`}>
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <span className="text-[10px] font-medium hidden sm:block">Done</span>
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {!isComplete && currentDomain ? (
            <Card className="overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <Badge variant="outline" className="mb-1 text-xs">
                        {currentDomain.scaleKey} Domain
                      </Badge>
                      <CardTitle className="text-xl">{currentDomain.title}</CardTitle>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${
                      getDemoStatus(currentDomain.id) === "green" ? "bg-[hsl(var(--traffic-green))]/20" :
                      getDemoStatus(currentDomain.id) === "yellow" ? "bg-[hsl(var(--traffic-yellow))]/20" :
                      "bg-[hsl(var(--traffic-red))]/20"
                    }`}>
                      <span className={`w-3 h-3 rounded-full ${getStatusColor(getDemoStatus(currentDomain.id))}`} />
                      <span className="text-sm font-medium">
                        Demo: {getStatusLabel(getDemoStatus(currentDomain.id))}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* TTS Controls */}
                <div className="p-4 rounded-lg bg-muted/50 border">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-primary" />
                      <span className="font-medium">Audio Explanation</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isLoading ? (
                        <Button variant="outline" disabled size="sm" className="gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading...
                        </Button>
                      ) : isPlaying ? (
                        <>
                          <Button variant="outline" size="sm" onClick={togglePause} className="gap-2">
                            {isPaused ? (
                              <><Play className="h-4 w-4" /> Resume</>
                            ) : (
                              <><Pause className="h-4 w-4" /> Pause</>
                            )}
                          </Button>
                          <Button variant="destructive" size="icon" className="h-8 w-8" onClick={stop}>
                            <VolumeX className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => speak(domainTTSScripts[currentDomain.id])}
                          className="gap-2"
                        >
                          <Volume2 className="h-4 w-4" />
                          Listen
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Domain Description */}
                <div>
                  <h4 className="font-medium mb-2">About This Domain</h4>
                  <p className="text-muted-foreground text-sm">{currentDomain.description}</p>
                </div>

                {/* Sample Questions Preview */}
                <div>
                  <h4 className="font-medium mb-3">Sample Assessment Questions</h4>
                  <div className="space-y-2">
                    {getQuestionsByDomain(currentDomain.id).slice(0, 3).map((q, idx) => (
                      <div key={q.id} className="p-3 rounded-lg bg-muted/30 border text-sm">
                        <span className="text-muted-foreground mr-2">{idx + 1}.</span>
                        {q.text}
                      </div>
                    ))}
                    {getQuestionsByDomain(currentDomain.id).length > 3 && (
                      <p className="text-xs text-muted-foreground text-center pt-2">
                        + {getQuestionsByDomain(currentDomain.id).length - 3} more questions in actual assessment
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Completion Card */
            <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20">
              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                  </div>
                </div>
                <CardTitle className="text-2xl text-emerald-800 dark:text-emerald-200">
                  Demo Walkthrough Complete!
                </CardTitle>
                <CardDescription className="text-emerald-700 dark:text-emerald-300">
                  You've explored all five SCALE domains
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* TTS Controls */}
                <div className="p-4 rounded-lg bg-emerald-100/50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-emerald-600" />
                      <span className="font-medium text-emerald-800 dark:text-emerald-200">Summary</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isLoading ? (
                        <Button variant="outline" disabled size="sm" className="gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </Button>
                      ) : isPlaying ? (
                        <>
                          <Button variant="outline" size="sm" onClick={togglePause} className="gap-2">
                            {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                          </Button>
                          <Button variant="destructive" size="icon" className="h-8 w-8" onClick={stop}>
                            <VolumeX className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => speak(completionScript)}
                          className="gap-2 border-emerald-500/50"
                        >
                          <Volume2 className="h-4 w-4" />
                          Listen
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Domain Summary */}
                <div className="grid grid-cols-5 gap-2">
                  {domains.map(domain => {
                    const DomainIcon = iconMap[domain.scaleKey] || Building2;
                    const status = getDemoStatus(domain.id);
                    return (
                      <div key={domain.id} className="text-center">
                        <div className={`w-10 h-10 mx-auto rounded-lg flex items-center justify-center ${
                          status === "green" ? "bg-[hsl(var(--traffic-green))]/20" :
                          status === "yellow" ? "bg-[hsl(var(--traffic-yellow))]/20" :
                          "bg-[hsl(var(--traffic-red))]/20"
                        }`}>
                          <DomainIcon className="h-5 w-5" />
                        </div>
                        <span className={`mt-1 w-2 h-2 rounded-full inline-block ${getStatusColor(status)}`} />
                        <p className="text-[10px] font-medium mt-1">{domain.scaleKey}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-3 pt-4">
                  <Button onClick={handleViewResults} className="w-full gap-2 bg-gradient-to-r from-primary to-emerald-600">
                    <ArrowRight className="h-4 w-4" />
                    View Demo Results
                  </Button>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" onClick={handleRetake} className="gap-2">
                      <RotateCcw className="h-4 w-4" />
                      Restart Demo
                    </Button>
                    <Button variant="outline" onClick={handleEndDemo} className="gap-2 border-amber-500/50">
                      <X className="h-4 w-4" />
                      End Demo
                    </Button>
                  </div>
                  <Button asChild variant="ghost" className="gap-2 text-muted-foreground">
                    <Link to="/command-center">
                      <Home className="h-4 w-4" />
                      Go to Command Center
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation Buttons */}
      {!isComplete && (
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Previous
          </Button>
          <Button onClick={handleNext} className="gap-2">
            Next Domain
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
