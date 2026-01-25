import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDemo } from "@/contexts/DemoContext";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import confetti from "canvas-confetti";
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  Map,
  Sparkles,
  Calendar,
  ClipboardCheck,
  GraduationCap,
  FileText,
  FolderOpen,
  Target,
  Lightbulb,
  BookOpen,
  Building2,
  BarChart3,
  Trophy,
  Star,
  UserPlus,
  RotateCcw,
  ChevronRight,
} from "lucide-react";

interface DemoFeature {
  id: string;
  name: string;
  description: string;
  path: string;
  icon: React.ReactNode;
  category: "core" | "compliance" | "planning" | "analytics";
  demoHighlight: string;
}

const DEMO_FEATURES: DemoFeature[] = [
  {
    id: "dashboard",
    name: "Dashboard",
    description: "Your compliance command center",
    path: "/dashboard",
    icon: <BarChart3 className="h-4 w-4" />,
    category: "core",
    demoHighlight: "View sample compliance snapshot results",
  },
  {
    id: "calendar",
    name: "Compliance Calendar",
    description: "Track deadlines and events",
    path: "/calendar",
    icon: <Calendar className="h-4 w-4" />,
    category: "compliance",
    demoHighlight: "See sample compliance events and reminders",
  },
  {
    id: "site-prep",
    name: "Site Visit Prep",
    description: "Prepare for DODD surveys",
    path: "/site-prep",
    icon: <ClipboardCheck className="h-4 w-4" />,
    category: "compliance",
    demoHighlight: "View sample checklist with progress tracking",
  },
  {
    id: "certifications",
    name: "Certification Tracker",
    description: "Manage staff certifications",
    path: "/certifications",
    icon: <GraduationCap className="h-4 w-4" />,
    category: "compliance",
    demoHighlight: "See demo staff with various certification statuses",
  },
  {
    id: "training",
    name: "Training Matrix",
    description: "Track staff training status",
    path: "/training",
    icon: <BookOpen className="h-4 w-4" />,
    category: "compliance",
    demoHighlight: "View sample training records across staff",
  },
  {
    id: "poc-helper",
    name: "POC Helper",
    description: "Create plans of correction",
    path: "/poc-helper",
    icon: <FileText className="h-4 w-4" />,
    category: "planning",
    demoHighlight: "See sample POC templates and AI assistance",
  },
  {
    id: "documents",
    name: "Document Vault",
    description: "Store and organize files",
    path: "/documents",
    icon: <FolderOpen className="h-4 w-4" />,
    category: "core",
    demoHighlight: "Browse sample policy and training documents",
  },
  {
    id: "leader-clarity",
    name: "I WILL Tracker",
    description: "Set and achieve goals",
    path: "/leader-clarity",
    icon: <Target className="h-4 w-4" />,
    category: "planning",
    demoHighlight: "See sample commitments with progress tracking",
  },
  {
    id: "idea-evaluator",
    name: "Idea Evaluator",
    description: "Evaluate new service ideas",
    path: "/evaluate",
    icon: <Lightbulb className="h-4 w-4" />,
    category: "planning",
    demoHighlight: "View sample evaluated ideas with AI analysis",
  },
  {
    id: "agency-startup",
    name: "Agency Startup",
    description: "New agency certification journey",
    path: "/agency-startup",
    icon: <Building2 className="h-4 w-4" />,
    category: "core",
    demoHighlight: "See the complete startup checklist",
  },
  {
    id: "snapshot",
    name: "Compliance Snapshot",
    description: "Quick compliance assessment",
    path: "/snapshot",
    icon: <ClipboardCheck className="h-4 w-4" />,
    category: "analytics",
    demoHighlight: "Take a sample snapshot assessment",
  },
];

const categoryColors = {
  core: "bg-blue-500/10 text-blue-600 border-blue-500/30",
  compliance: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  planning: "bg-purple-500/10 text-purple-600 border-purple-500/30",
  analytics: "bg-amber-500/10 text-amber-600 border-amber-500/30",
};

const categoryLabels = {
  core: "Core",
  compliance: "Compliance",
  planning: "Planning",
  analytics: "Analytics",
};

interface DemoProgressTrackerProps {
  className?: string;
  variant?: "button" | "inline" | "card";
}

export function DemoProgressTracker({ className, variant = "button" }: DemoProgressTrackerProps) {
  const { isDemoMode } = useDemo();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [visitedFeatures, setVisitedFeatures] = useLocalStorage<string[]>("demo-visited-features", []);
  const [celebrationShown, setCelebrationShown] = useLocalStorage<boolean>("demo-celebration-shown", false);
  const [open, setOpen] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const handleReset = () => {
    setVisitedFeatures([]);
    setCelebrationShown(false);
    setOpen(false);
  };

  // Track current page visit
  useEffect(() => {
    if (!isDemoMode) return;
    
    const currentFeature = DEMO_FEATURES.find(f => f.path === location.pathname);
    if (currentFeature && !visitedFeatures.includes(currentFeature.id)) {
      setVisitedFeatures([...visitedFeatures, currentFeature.id]);
    }
  }, [location.pathname, isDemoMode, visitedFeatures, setVisitedFeatures]);

  const progress = Math.round((visitedFeatures.length / DEMO_FEATURES.length) * 100);
  const isComplete = visitedFeatures.length === DEMO_FEATURES.length;

  // Trigger celebration when complete
  useEffect(() => {
    if (isComplete && isDemoMode && !celebrationShown) {
      setShowCelebration(true);
      setCelebrationShown(true);
      triggerConfetti();
    }
  }, [isComplete, isDemoMode, celebrationShown, setCelebrationShown]);

  const triggerConfetti = () => {
    const duration = 4000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 80, zIndex: 9999 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) return clearInterval(interval);

      const particleCount = 60 * (timeLeft / duration);
      
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: ['#FFD700', '#FFA500', '#FF6347', '#8B5CF6', '#10B981']
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ['#FFD700', '#FFA500', '#FF6347', '#8B5CF6', '#10B981']
      });
    }, 200);
  };

  if (!isDemoMode) return null;

  // Get next suggested feature
  const getNextSuggestion = (): DemoFeature | null => {
    const unvisited = DEMO_FEATURES.filter(f => !visitedFeatures.includes(f.id));
    if (unvisited.length === 0) return null;
    
    // Prioritize by category order
    const priorityOrder = ["core", "compliance", "planning", "analytics"];
    for (const category of priorityOrder) {
      const match = unvisited.find(f => f.category === category);
      if (match) return match;
    }
    return unvisited[0];
  };

  const nextSuggestion = getNextSuggestion();

  const handleNavigate = (path: string) => {
    navigate(path);
    setOpen(false);
  };

  if (variant === "inline") {
    return (
      <>
        <div className={cn("flex items-center gap-4 justify-between flex-wrap", className)}>
          <div className="flex items-center gap-3">
            <Map className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">Demo Progress</span>
            <Progress value={progress} className="h-2.5 w-32" />
            <Badge variant="secondary" className="text-xs">
              {visitedFeatures.length}/{DEMO_FEATURES.length}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            {nextSuggestion && !isComplete && (
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1.5 border-primary/30 hover:bg-primary/10"
                onClick={() => handleNavigate(nextSuggestion.path)}
              >
                Try {nextSuggestion.name}
                <ArrowRight className="h-3 w-3" />
              </Button>
            )}
            {isComplete && (
              <Badge className="bg-primary/20 text-primary border-primary/30 gap-1">
                <Trophy className="h-3 w-3" />
                Complete!
              </Badge>
            )}
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-7 text-xs gap-1"
              onClick={() => setOpen(true)}
            >
              View All
              <ChevronRight className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="h-7 text-xs text-muted-foreground hover:text-destructive gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </Button>
          </div>
        </div>
        
        {/* Dialog for inline variant */}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Map className="h-5 w-5 text-primary" />
                Demo Progress Tracker
              </DialogTitle>
              <DialogDescription>
                Explore all features to see the full power of Compliance Compass
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Overall Progress</span>
                  <span className="text-sm text-primary font-bold">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2.5" />
                <p className="text-xs text-muted-foreground mt-2">
                  {visitedFeatures.length} of {DEMO_FEATURES.length} features explored
                </p>
              </div>

              <ScrollArea className="h-[280px] pr-4">
                <div className="space-y-2">
                  {DEMO_FEATURES.map((feature) => {
                    const isVisited = visitedFeatures.includes(feature.id);
                    const isCurrent = location.pathname === feature.path;

                    return (
                      <div
                        key={feature.id}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer",
                          isCurrent && "bg-primary/5 border-primary/30",
                          isVisited && !isCurrent && "bg-muted/30 border-border",
                          !isVisited && !isCurrent && "hover:bg-muted/50 border-border/50"
                        )}
                        onClick={() => handleNavigate(feature.path)}
                      >
                        <div className={cn(
                          "p-2 rounded-lg",
                          isVisited ? "bg-primary/10" : "bg-muted"
                        )}>
                          {feature.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={cn(
                            "font-medium text-sm",
                            isVisited ? "text-foreground" : "text-muted-foreground"
                          )}>
                            {feature.name}
                          </p>
                        </div>
                        {isVisited ? (
                          <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                        ) : (
                          <Circle className="h-5 w-5 text-muted-foreground/30 flex-shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>

              <div className="flex justify-center pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  className="text-muted-foreground hover:text-destructive gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Progress
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Celebration Dialog */}
        <Dialog open={showCelebration} onOpenChange={setShowCelebration}>
          <DialogContent className="sm:max-w-md text-center">
            <DialogHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary via-primary to-accent flex items-center justify-center animate-bounce shadow-xl shadow-primary/30">
                    <Trophy className="h-12 w-12 text-primary-foreground" />
                  </div>
                  <div className="absolute -top-2 -right-2">
                    <Sparkles className="h-8 w-8 text-primary animate-pulse" />
                  </div>
                  <div className="absolute -bottom-2 -left-2">
                    <Star className="h-6 w-6 text-primary animate-pulse" />
                  </div>
                </div>
              </div>
              <DialogTitle className="text-2xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                🎉 Tour Complete! 🎉
              </DialogTitle>
              <DialogDescription className="text-base">
                You've explored all {DEMO_FEATURES.length} features of Compliance Compass!
              </DialogDescription>
            </DialogHeader>
            
            <DialogFooter className="flex-col gap-2 sm:flex-col">
              {!user ? (
                <>
                  <Button 
                    onClick={() => {
                      setShowCelebration(false);
                      navigate("/auth");
                    }} 
                    className="w-full gap-2"
                  >
                    <UserPlus className="h-4 w-4" />
                    Sign Up Free
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button 
                    onClick={() => setShowCelebration(false)} 
                    variant="ghost" 
                    className="w-full"
                  >
                    Keep Exploring
                  </Button>
                </>
              ) : (
                <>
                  <Button 
                    onClick={() => {
                      setShowCelebration(false);
                      navigate("/dashboard");
                    }} 
                    className="w-full gap-2"
                  >
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button 
                    onClick={() => setShowCelebration(false)} 
                    variant="ghost" 
                    className="w-full"
                  >
                    Keep Exploring Demo
                  </Button>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  if (variant === "card") {
    return (
      <Card className={cn("border-amber-500/30 bg-amber-500/5", className)}>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Map className="h-4 w-4 text-amber-600" />
            Demo Progress
            {isComplete && <Sparkles className="h-4 w-4 text-amber-500" />}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">Features explored</span>
            <span className="font-medium">{visitedFeatures.length}/{DEMO_FEATURES.length}</span>
          </div>
          <Progress value={progress} className="h-2" />
          
          {nextSuggestion && !isComplete && (
            <div className="pt-2">
              <p className="text-xs text-muted-foreground mb-2">Suggested next:</p>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start gap-2 h-9"
                onClick={() => handleNavigate(nextSuggestion.path)}
              >
                {nextSuggestion.icon}
                <span className="flex-1 text-left">{nextSuggestion.name}</span>
                <ArrowRight className="h-3 w-3" />
              </Button>
            </div>
          )}
          
          {isComplete && (
            <div className="flex items-center gap-2 text-xs text-amber-600 pt-2">
              <Trophy className="h-4 w-4" />
              <span>You've explored all demo features!</span>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={cn("gap-2", className)}>
          <Map className="h-4 w-4" />
          Progress
          <Badge variant="secondary" className="ml-1 px-1.5 py-0 h-5 text-xs">
            {progress}%
          </Badge>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Map className="h-5 w-5 text-amber-600" />
            Demo Progress Tracker
          </DialogTitle>
          <DialogDescription>
            Explore all features to see the full power of Compliance Compass
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Progress Overview */}
          <div className="p-4 rounded-lg bg-muted/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm text-primary font-bold">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2.5" />
            <p className="text-xs text-muted-foreground mt-2">
              {visitedFeatures.length} of {DEMO_FEATURES.length} features explored
            </p>
          </div>

          {/* Next Suggestion */}
          {nextSuggestion && !isComplete && (
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="p-4">
                <p className="text-xs font-medium text-primary mb-2">Up Next</p>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    {nextSuggestion.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{nextSuggestion.name}</p>
                    <p className="text-xs text-muted-foreground">{nextSuggestion.demoHighlight}</p>
                  </div>
                  <Button size="sm" onClick={() => handleNavigate(nextSuggestion.path)}>
                    Go
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Features List */}
          <ScrollArea className="h-[280px] pr-4">
            <div className="space-y-2">
              {DEMO_FEATURES.map((feature) => {
                const isVisited = visitedFeatures.includes(feature.id);
                const isCurrent = location.pathname === feature.path;

                return (
                  <div
                    key={feature.id}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer",
                      isCurrent && "bg-primary/5 border-primary/30",
                      isVisited && !isCurrent && "bg-muted/30 border-border",
                      !isVisited && !isCurrent && "hover:bg-muted/50 border-border/50"
                    )}
                    onClick={() => handleNavigate(feature.path)}
                  >
                    <div className={cn(
                      "p-2 rounded-lg",
                      isVisited ? "bg-primary/10" : "bg-muted"
                    )}>
                      {feature.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={cn(
                          "font-medium text-sm",
                          isVisited ? "text-foreground" : "text-muted-foreground"
                        )}>
                          {feature.name}
                        </p>
                        <Badge
                          variant="outline"
                          className={cn("text-[10px] px-1.5 py-0", categoryColors[feature.category])}
                        >
                          {categoryLabels[feature.category]}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{feature.demoHighlight}</p>
                    </div>
                    {isVisited ? (
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground/30 flex-shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>

          {/* Completion Message */}
          {isComplete && (
            <div className="flex items-center gap-3 p-4 rounded-lg bg-gradient-to-r from-amber-500/10 to-primary/10 border border-amber-500/30">
              <Trophy className="h-8 w-8 text-amber-500" />
              <div>
                <p className="font-medium text-sm">Congratulations!</p>
                <p className="text-xs text-muted-foreground">
                  You've explored all demo features. Ready to start your compliance journey?
                </p>
              </div>
            </div>
          )}

          {/* Reset Button */}
          <div className="flex justify-center pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="text-muted-foreground hover:text-destructive gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Progress
            </Button>
          </div>
        </div>
      </DialogContent>

      {/* Celebration Dialog */}
      <Dialog open={showCelebration} onOpenChange={setShowCelebration}>
        <DialogContent className="sm:max-w-md text-center">
          <DialogHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 flex items-center justify-center animate-bounce shadow-xl shadow-amber-500/30">
                  <Trophy className="h-12 w-12 text-white" />
                </div>
                <div className="absolute -top-2 -right-2">
                  <Sparkles className="h-8 w-8 text-amber-500 animate-pulse" />
                </div>
                <div className="absolute -bottom-2 -left-2">
                  <Star className="h-6 w-6 text-amber-500 animate-pulse" />
                </div>
              </div>
            </div>
            <DialogTitle className="text-2xl bg-gradient-to-r from-amber-500 to-primary bg-clip-text text-transparent">
              🎉 Tour Complete! 🎉
            </DialogTitle>
            <DialogDescription className="text-base">
              You've explored all {DEMO_FEATURES.length} features of Compliance Compass!
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4 space-y-4">
            <div className="bg-gradient-to-br from-primary/5 to-amber-500/5 rounded-lg p-4 border border-primary/20">
              <div className="flex items-center justify-center gap-2 mb-3">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <span className="font-semibold">All Features Explored</span>
              </div>
              <div className="flex flex-wrap gap-1 justify-center">
                {DEMO_FEATURES.slice(0, 6).map((feature) => (
                  <Badge key={feature.id} variant="secondary" className="text-xs">
                    {feature.name}
                  </Badge>
                ))}
                {DEMO_FEATURES.length > 6 && (
                  <Badge variant="outline" className="text-xs">
                    +{DEMO_FEATURES.length - 6} more
                  </Badge>
                )}
              </div>
            </div>

            <div className="text-sm text-muted-foreground px-4">
              <p className="font-medium text-foreground mb-1">Ready to get started?</p>
              <p>Create a free account to save your progress and access all features!</p>
            </div>
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-col">
            {!user ? (
              <>
                <Button 
                  onClick={() => {
                    setShowCelebration(false);
                    navigate("/auth");
                  }} 
                  className="w-full gap-2 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
                >
                  <UserPlus className="h-4 w-4" />
                  Sign Up Free
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <div className="flex gap-2 w-full">
                  <Button 
                    onClick={() => {
                      setShowCelebration(false);
                      navigate("/pricing");
                    }} 
                    variant="outline" 
                    className="flex-1"
                  >
                    View Plans
                  </Button>
                  <Button 
                    onClick={() => setShowCelebration(false)} 
                    variant="ghost" 
                    className="flex-1"
                  >
                    Keep Exploring
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Button 
                  onClick={() => {
                    setShowCelebration(false);
                    navigate("/dashboard");
                  }} 
                  className="w-full gap-2"
                >
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button 
                  onClick={() => setShowCelebration(false)} 
                  variant="ghost" 
                  className="w-full"
                >
                  Keep Exploring Demo
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}

export { DEMO_FEATURES };