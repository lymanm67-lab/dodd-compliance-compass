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
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDemo } from "@/contexts/DemoContext";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { cn } from "@/lib/utils";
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
  Settings,
  Trophy,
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
    path: "/idea-evaluator",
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
  const location = useLocation();
  const navigate = useNavigate();
  const [visitedFeatures, setVisitedFeatures] = useLocalStorage<string[]>("demo-visited-features", []);
  const [open, setOpen] = useState(false);

  // Track current page visit
  useEffect(() => {
    if (!isDemoMode) return;
    
    const currentFeature = DEMO_FEATURES.find(f => f.path === location.pathname);
    if (currentFeature && !visitedFeatures.includes(currentFeature.id)) {
      setVisitedFeatures([...visitedFeatures, currentFeature.id]);
    }
  }, [location.pathname, isDemoMode, visitedFeatures, setVisitedFeatures]);

  if (!isDemoMode) return null;

  const progress = Math.round((visitedFeatures.length / DEMO_FEATURES.length) * 100);
  const isComplete = visitedFeatures.length === DEMO_FEATURES.length;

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
      <div className={cn("flex items-center gap-3", className)}>
        <Progress value={progress} className="h-2 flex-1 max-w-24" />
        <span className="text-xs text-muted-foreground">
          {visitedFeatures.length}/{DEMO_FEATURES.length}
        </span>
        {nextSuggestion && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs gap-1"
            onClick={() => handleNavigate(nextSuggestion.path)}
          >
            Try {nextSuggestion.name}
            <ArrowRight className="h-3 w-3" />
          </Button>
        )}
      </div>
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
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { DEMO_FEATURES };