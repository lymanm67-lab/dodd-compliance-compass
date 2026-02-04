import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
import { 
  Building2, Shield, Users, Crown, Star, ArrowRight, RotateCcw, 
  Volume2, VolumeX, Pause, Play, Loader2, Sparkles, FlaskConical,
  CheckCircle2, X, Home, Circle, AlertCircle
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

// Pre-populated demo answers for each question (matching demoSnapshotResults outcomes)
const demoAnswers: Record<string, TrafficLight> = {
  // Structure (overall: green) - mostly green
  s1: "green", s2: "green", s3: "yellow", s4: "green",
  // Compliance (overall: yellow) - mixed  
  c1: "yellow", c2: "green", c3: "yellow", c4: "green",
  // Accountability (overall: green) - mostly green
  a1: "green", a2: "green", a3: "green", a4: "yellow",
  // Leadership (overall: red) - more reds
  l1: "red", l2: "yellow", l3: "red", l4: "yellow",
  // Excellence (overall: yellow) - mixed
  e1: "yellow", e2: "green", e3: "yellow", e4: "red",
};

// TTS scripts for each domain
const domainTTSScripts: Record<string, string> = {
  structure: `Structure is the foundation of your agency. This domain evaluates your policies, organizational chart, job descriptions, and emergency procedures. 
    Here you can see actual assessment questions with pre-populated traffic-light answers. 
    Green means fully compliant and documented. Yellow indicates work in progress. Red means not in place.`,
  
  compliance: `The Compliance domain assesses your regulatory adherence. This includes certifications, incident reporting, background checks, and billing documentation.
    Notice how each question has a traffic light answer showing your compliance status.`,
  
  accountability: `Accountability focuses on staff management and oversight. 
    This domain covers performance reviews, supervision documentation, training tracking, and medication administration records.
    Strong accountability systems protect both individuals and your agency.`,
  
  leadership: `Leadership evaluates governance and strategic direction. This includes succession planning, mission and vision, communication structures, and leadership behavior.
    As you can see, this demo shows some red areas that need immediate attention.`,
  
  excellence: `Excellence is about going beyond minimum requirements. This domain examines outcome tracking, quality improvement, ISP reviews, and incident trending.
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
        <CardContent className="py-2 sm:py-3 px-3 sm:px-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <p className="font-medium text-foreground text-xs sm:text-sm whitespace-nowrap">Demo Walkthrough</p>
              <Badge className="bg-amber-500 text-white text-[9px] sm:text-[10px] px-1 sm:px-1.5 flex-shrink-0">Active</Badge>
              <span className="text-[9px] sm:text-[10px] text-muted-foreground hidden xs:inline">
                Step {currentStep + 1}/{totalSteps}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        const script = isComplete 
                          ? completionScript 
                          : currentDomain ? domainTTSScripts[currentDomain.id] : "";
                        if (script) speak(script);
                      }}
                      disabled={isLoading || isPlaying}
                      className="border-amber-500/50 hover:bg-amber-500/10 h-6 w-6 sm:h-7 sm:w-7 flex-shrink-0"
                    >
                      {isLoading ? (
                        <Loader2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 animate-spin" />
                      ) : isPlaying ? (
                        <Volume2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-600 animate-pulse" />
                      ) : (
                        <Volume2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{isPlaying ? "Playing..." : "Listen"}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleEndDemo}
                      className="border-amber-500/50 hover:bg-amber-500/10 h-6 w-6 sm:h-7 sm:w-7 flex-shrink-0"
                    >
                      <X className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>End Demo</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs sm:text-sm text-muted-foreground">
          <span>Domain Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between overflow-x-auto pb-1 gap-1 sm:gap-0">
          {domains.map((domain, idx) => {
            const DomainIcon = iconMap[domain.scaleKey] || Building2;
            const isActive = idx === currentStep;
            const isCompleted = idx < currentStep;
            return (
              <div 
                key={domain.id}
                className={`flex flex-col items-center gap-1 transition-all flex-shrink-0 ${
                  isActive ? "scale-105 sm:scale-110" : isCompleted ? "opacity-70" : "opacity-40"
                }`}
              >
                <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center ${
                  isActive ? "bg-primary text-primary-foreground" : 
                  isCompleted ? "bg-primary/20 text-primary" : "bg-muted"
                }`}>
                  {isCompleted ? (
                    <CheckCircle2 className="h-3 w-3 sm:h-4 sm:w-4" />
                  ) : (
                    <DomainIcon className="h-3 w-3 sm:h-4 sm:w-4" />
                  )}
                </div>
                <span className="text-[8px] sm:text-[10px] font-medium hidden xs:block">{domain.scaleKey.slice(0, 3)}</span>
              </div>
            );
          })}
          <div className={`flex flex-col items-center gap-1 transition-all flex-shrink-0 ${
            isComplete ? "scale-105 sm:scale-110" : "opacity-40"
          }`}>
            <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center ${
              isComplete ? "bg-emerald-500 text-white" : "bg-muted"
            }`}>
              <CheckCircle2 className="h-3 w-3 sm:h-4 sm:w-4" />
            </div>
            <span className="text-[8px] sm:text-[10px] font-medium hidden xs:block">Done</span>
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
              <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10 border-b p-3 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <Badge variant="outline" className="mb-1 text-[10px] sm:text-xs">
                        {currentDomain.scaleKey}
                      </Badge>
                      <CardTitle className="text-base sm:text-xl truncate">{currentDomain.title}</CardTitle>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <div className={`inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm ${
                      getDemoStatus(currentDomain.id) === "green" ? "bg-[hsl(var(--traffic-green))]/20" :
                      getDemoStatus(currentDomain.id) === "yellow" ? "bg-[hsl(var(--traffic-yellow))]/20" :
                      "bg-[hsl(var(--traffic-red))]/20"
                    }`}>
                      <span className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${getStatusColor(getDemoStatus(currentDomain.id))}`} />
                      <span className="font-medium">
                        <span className="hidden sm:inline">Demo: </span>{getStatusLabel(getDemoStatus(currentDomain.id))}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-3 sm:p-6 space-y-4 sm:space-y-6">
                {/* TTS Controls */}
                <div className="p-3 sm:p-4 rounded-lg bg-muted/50 border">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                      <span className="font-medium text-sm sm:text-base">Audio Explanation</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isLoading ? (
                        <Button variant="outline" disabled size="sm" className="gap-2 text-xs sm:text-sm h-8">
                          <Loader2 className="h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                          <span className="hidden sm:inline">Loading...</span>
                        </Button>
                      ) : isPlaying ? (
                        <>
                          <Button variant="outline" size="sm" onClick={togglePause} className="gap-1 sm:gap-2 text-xs sm:text-sm h-8">
                            {isPaused ? (
                              <><Play className="h-3 w-3 sm:h-4 sm:w-4" /> <span className="hidden xs:inline">Resume</span></>
                            ) : (
                              <><Pause className="h-3 w-3 sm:h-4 sm:w-4" /> <span className="hidden xs:inline">Pause</span></>
                            )}
                          </Button>
                          <Button variant="destructive" size="icon" className="h-7 w-7 sm:h-8 sm:w-8" onClick={stop}>
                            <VolumeX className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        </>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => speak(domainTTSScripts[currentDomain.id])}
                          className="gap-1 sm:gap-2 text-xs sm:text-sm h-8"
                        >
                          <Volume2 className="h-3 w-3 sm:h-4 sm:w-4" />
                          Listen
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Domain Description */}
                <div>
                  <h4 className="font-medium mb-2 text-sm sm:text-base">About This Domain</h4>
                  <p className="text-muted-foreground text-xs sm:text-sm">{currentDomain.description}</p>
                </div>

                {/* Questions with Traffic Light Selections */}
                <div>
                  <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Assessment Questions (Pre-populated)</h4>
                  <div className="space-y-3">
                    {getQuestionsByDomain(currentDomain.id).map((q, idx) => {
                      const demoAnswer = demoAnswers[q.id];
                      return (
                        <div 
                          key={q.id} 
                          className={`p-3 sm:p-4 rounded-lg border transition-all ${
                            demoAnswer 
                              ? "bg-muted/30 border-border" 
                              : "bg-card border-border/50"
                          }`}
                        >
                          <div className="mb-3">
                            <p className="font-medium text-foreground text-xs sm:text-sm mb-1">
                              {idx + 1}. {q.text}
                            </p>
                            <p className="text-[10px] sm:text-xs text-muted-foreground">
                              {q.hint}
                            </p>
                            {q.oacReference && (
                              <p className="text-[9px] sm:text-[10px] text-muted-foreground/70 mt-1">
                                Reference: {q.oacReference}
                              </p>
                            )}
                          </div>
                          
                          <RadioGroup
                            value={demoAnswer || ""}
                            className="flex flex-col sm:flex-row gap-2 sm:gap-3"
                            disabled
                          >
                            <div className="flex items-center space-x-1.5 sm:space-x-2">
                              <RadioGroupItem 
                                value="green" 
                                id={`demo-${q.id}-green`}
                                className="border-[hsl(var(--traffic-green))] text-[hsl(var(--traffic-green))] h-3.5 w-3.5 sm:h-4 sm:w-4"
                                checked={demoAnswer === "green"}
                              />
                              <Label 
                                htmlFor={`demo-${q.id}-green`}
                                className="flex items-center gap-1 sm:gap-1.5 cursor-default text-[10px] sm:text-xs"
                              >
                                <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[hsl(var(--traffic-green))]" />
                                <span className="hidden xs:inline">In place</span>
                                <span className="xs:hidden">✓</span>
                              </Label>
                            </div>
                            
                            <div className="flex items-center space-x-1.5 sm:space-x-2">
                              <RadioGroupItem 
                                value="yellow" 
                                id={`demo-${q.id}-yellow`}
                                className="border-[hsl(var(--traffic-yellow))] text-[hsl(var(--traffic-yellow))] h-3.5 w-3.5 sm:h-4 sm:w-4"
                                checked={demoAnswer === "yellow"}
                              />
                              <Label 
                                htmlFor={`demo-${q.id}-yellow`}
                                className="flex items-center gap-1 sm:gap-1.5 cursor-default text-[10px] sm:text-xs"
                              >
                                <Circle className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[hsl(var(--traffic-yellow))]" />
                                <span className="hidden xs:inline">In progress</span>
                                <span className="xs:hidden">~</span>
                              </Label>
                            </div>
                            
                            <div className="flex items-center space-x-1.5 sm:space-x-2">
                              <RadioGroupItem 
                                value="red" 
                                id={`demo-${q.id}-red`}
                                className="border-[hsl(var(--traffic-red))] text-[hsl(var(--traffic-red))] h-3.5 w-3.5 sm:h-4 sm:w-4"
                                checked={demoAnswer === "red"}
                              />
                              <Label 
                                htmlFor={`demo-${q.id}-red`}
                                className="flex items-center gap-1 sm:gap-1.5 cursor-default text-[10px] sm:text-xs"
                              >
                                <AlertCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[hsl(var(--traffic-red))]" />
                                <span className="hidden xs:inline">Not in place</span>
                                <span className="xs:hidden">✗</span>
                              </Label>
                            </div>
                          </RadioGroup>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Completion Card */
            <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20">
              <CardHeader className="text-center px-3 sm:px-6">
                <div className="flex justify-center mb-3 sm:mb-4">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-600" />
                  </div>
                </div>
                <CardTitle className="text-lg sm:text-2xl text-emerald-800 dark:text-emerald-200">
                  Demo Complete!
                </CardTitle>
                <CardDescription className="text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm">
                  You've explored all five SCALE domains
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6 px-3 sm:px-6">
                {/* TTS Controls */}
                <div className="p-3 sm:p-4 rounded-lg bg-emerald-100/50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
                      <span className="font-medium text-emerald-800 dark:text-emerald-200 text-sm sm:text-base">Summary</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isLoading ? (
                        <Button variant="outline" disabled size="sm" className="gap-2 h-7 sm:h-8 text-xs sm:text-sm">
                          <Loader2 className="h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                        </Button>
                      ) : isPlaying ? (
                        <>
                          <Button variant="outline" size="sm" onClick={togglePause} className="gap-1 h-7 sm:h-8 text-xs sm:text-sm">
                            {isPaused ? <Play className="h-3 w-3 sm:h-4 sm:w-4" /> : <Pause className="h-3 w-3 sm:h-4 sm:w-4" />}
                          </Button>
                          <Button variant="destructive" size="icon" className="h-7 w-7 sm:h-8 sm:w-8" onClick={stop}>
                            <VolumeX className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        </>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => speak(completionScript)}
                          className="gap-1 sm:gap-2 border-emerald-500/50 h-7 sm:h-8 text-xs sm:text-sm"
                        >
                          <Volume2 className="h-3 w-3 sm:h-4 sm:w-4" />
                          Listen
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Domain Summary */}
                <div className="grid grid-cols-5 gap-1 sm:gap-2">
                  {domains.map(domain => {
                    const DomainIcon = iconMap[domain.scaleKey] || Building2;
                    const status = getDemoStatus(domain.id);
                    return (
                      <div key={domain.id} className="text-center">
                        <div className={`w-8 h-8 sm:w-10 sm:h-10 mx-auto rounded-lg flex items-center justify-center ${
                          status === "green" ? "bg-[hsl(var(--traffic-green))]/20" :
                          status === "yellow" ? "bg-[hsl(var(--traffic-yellow))]/20" :
                          "bg-[hsl(var(--traffic-red))]/20"
                        }`}>
                          <DomainIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                        </div>
                        <span className={`mt-1 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full inline-block ${getStatusColor(status)}`} />
                        <p className="text-[8px] sm:text-[10px] font-medium mt-1">{domain.scaleKey.slice(0, 3)}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 sm:gap-3 pt-2 sm:pt-4">
                  <Button onClick={handleViewResults} className="w-full gap-2 bg-gradient-to-r from-primary to-emerald-600 h-9 sm:h-10 text-xs sm:text-sm">
                    <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
                    View Demo Results
                  </Button>
                  <div className="grid grid-cols-2 gap-2 sm:gap-3">
                    <Button variant="outline" onClick={handleRetake} className="gap-1 sm:gap-2 text-[10px] sm:text-sm h-8 sm:h-10 px-2 sm:px-4">
                      <RotateCcw className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                      <span className="truncate">Restart</span>
                    </Button>
                    <Button variant="outline" onClick={handleEndDemo} className="gap-1 sm:gap-2 border-amber-500/50 text-[10px] sm:text-sm h-8 sm:h-10 px-2 sm:px-4">
                      <X className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                      <span className="truncate">End Demo</span>
                    </Button>
                  </div>
                  <Button asChild variant="ghost" className="gap-2 text-muted-foreground text-xs sm:text-sm h-8 sm:h-10">
                    <Link to="/command-center">
                      <Home className="h-3 w-3 sm:h-4 sm:w-4" />
                      <span className="hidden sm:inline">Go to Command Center</span>
                      <span className="sm:hidden">Command Center</span>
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
        <div className="flex justify-between gap-2">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="gap-1 sm:gap-2 text-xs sm:text-sm h-9 sm:h-10 px-3 sm:px-4"
          >
            <RotateCcw className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden xs:inline">Previous</span>
            <span className="xs:hidden">Prev</span>
          </Button>
          <Button onClick={handleNext} className="gap-1 sm:gap-2 text-xs sm:text-sm h-9 sm:h-10 px-3 sm:px-4">
            <span className="hidden xs:inline">Next Domain</span>
            <span className="xs:hidden">Next</span>
            <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
