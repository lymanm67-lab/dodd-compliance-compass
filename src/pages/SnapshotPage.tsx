import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { supabase } from "@/integrations/supabase/client";
import { useDemo, demoSnapshotResults } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { useSubscription } from "@/hooks/useSubscription";
import { PageTooltipOverlay, RestartTooltipsButton } from "@/components/PageTooltipOverlay";
import { useAuth } from "@/hooks/useAuth";
import { SavedSnapshotResults } from "@/components/SavedSnapshotResults";
import { ServiceLineSnapshotSection } from "@/components/snapshot/ServiceLineSnapshotSection";
import { useServiceLines } from "@/hooks/useServiceLines";
import { getAvailablePacks } from "@/config/snapshotPacks";
import { Loader2, Printer, X } from "lucide-react";
import confetti from "canvas-confetti";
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
  Home,
  Phone,
  Mail,
  FileText,
  DollarSign,
  Save,
  Trash2,
  ClipboardCheck,
  FlaskConical,
  Sparkles,
  HelpCircle,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { SnapshotPDFExport } from "@/components/SnapshotPDFExport";
import { SnapshotComparison } from "@/components/SnapshotComparison";
import { SnapshotTTSInstructions } from "@/components/SnapshotTTSInstructions";
import { DemoSnapshotTTSInstructions } from "@/components/DemoSnapshotTTSInstructions";
import { ScaleFrameworkTTS } from "@/components/ScaleFrameworkTTS";
import { SnapshotDemoWalkthrough } from "@/components/SnapshotDemoWalkthrough";
import { QualifyingTTSInstructions } from "@/components/QualifyingTTSInstructions";
import { Link, useNavigate } from "react-router-dom";
import { PageTourHeader } from "@/components/PageTourHeader";

interface SavedResult {
  id: string;
  created_at: string;
  results: Record<string, TrafficLight>;
  answers: Record<string, TrafficLight>;
}

const iconMap: Record<string, React.ElementType> = {
  Structure: Building2,
  Compliance: Shield,
  Accountability: Users,
  Leadership: Crown,
  Excellence: Star,
};

type AnswerMap = Record<string, TrafficLight>;

interface QualifyingAnswers {
  workedWithConsultant: "yes" | "no" | null;
  budgetTier: string | null;
  email: string;
}

const budgetTiers = [
  {
    id: "tier-1",
    range: "$500 - $1,000",
    title: "Compliance Quick Start",
    description: "Basic compliance review, gap identification, and prioritized action checklist. Ideal for agencies seeking initial guidance."
  },
  {
    id: "tier-2",
    range: "$1,000 - $2,500",
    title: "Guided Improvement Plan",
    description: "Comprehensive assessment, customized improvement roadmap, template documents, and 2 coaching sessions. Perfect for targeted improvements."
  },
  {
    id: "tier-3",
    range: "$2,500 - $5,000",
    title: "Compliance Overhaul",
    description: "Full policy review, staff training, documentation system setup, and 90-day support. Recommended for agencies with multiple critical areas."
  },
  {
    id: "tier-4",
    range: "$5,000+",
    title: "Full-Service Implementation",
    description: "Complete compliance transformation with dedicated consultant, ongoing support, staff certification tracking, and review preparation. Best for comprehensive organizational change."
  }
];

const STORAGE_KEY = "snapshot-progress";

export default function SnapshotPage() {
  const { user } = useAuth();
  const { isDemoMode, demoDataCleared, enableDemoMode, disableDemoMode } = useDemo();
  const { settings } = useDemoSettings();
  const showDemoData = isDemoMode && !demoDataCleared;
  
  const [showDemoGlow, setShowDemoGlow] = useState(false);
  const [savedResults, setSavedResults] = useState<SavedResult[]>([]);
  const [loadingSavedResults, setLoadingSavedResults] = useState(true);
  const [showSavedDashboard, setShowSavedDashboard] = useState(false);
  const [viewingResult, setViewingResult] = useState<SavedResult | null>(null);

  const handleDemoToggle = (enabled: boolean) => {
    if (enabled) {
      enableDemoMode();
      setShowDemoGlow(true);
      setTimeout(() => setShowDemoGlow(false), 3000);
    } else {
      disableDemoMode();
    }
  };

  // Fetch saved results from database for logged-in users
  useEffect(() => {
    const fetchSavedResults = async () => {
      if (!user) {
        setLoadingSavedResults(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("snapshot_results")
          .select("id, created_at, results, answers")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Failed to fetch saved results:", error);
        } else if (data && data.length > 0) {
          // Type-cast the results properly
          const typedData = data.map(item => ({
            id: item.id,
            created_at: item.created_at,
            results: item.results as Record<string, TrafficLight>,
            answers: item.answers as Record<string, TrafficLight>
          }));
          setSavedResults(typedData);
          // Show dashboard if user has saved results and no in-progress assessment
          const hasInProgressAssessment = localStorage.getItem(STORAGE_KEY);
          if (!hasInProgressAssessment) {
            setShowSavedDashboard(true);
          }
        }
      } catch (e) {
        console.error("Error fetching saved results:", e);
      } finally {
        setLoadingSavedResults(false);
      }
    };

    fetchSavedResults();
  }, [user]);
  
  // Load saved progress from localStorage
  const loadSavedProgress = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          answers: parsed.answers || {},
          currentDomainIndex: parsed.currentDomainIndex || 0
        };
      }
    } catch (e) {
      console.error("Failed to load saved progress:", e);
    }
    return { answers: {}, currentDomainIndex: 0 };
  };

  const savedProgress = loadSavedProgress();
  
  const [answers, setAnswers] = useState<AnswerMap>(savedProgress.answers);
  const [currentDomainIndex, setCurrentDomainIndex] = useState(savedProgress.currentDomainIndex);
  const [showResults, setShowResults] = useState(false);
  const [showDemoResults, setShowDemoResults] = useState(false);
  const [showDemoWalkthrough, setShowDemoWalkthrough] = useState(false);
  const [showQualifyingQuestions, setShowQualifyingQuestions] = useState(false);
  const [qualifyingAnswers, setQualifyingAnswers] = useState<QualifyingAnswers>({
    workedWithConsultant: null,
    budgetTier: null,
    email: ""
  });
  const [results, setResults] = useState<Record<string, TrafficLight>>({});
  const [direction, setDirection] = useState(0); // -1 for prev, 1 for next
  const [hasTriggeredConfetti, setHasTriggeredConfetti] = useState(false);
  
  const questionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Save progress to localStorage whenever answers or domain index changes
  useEffect(() => {
    if (!showResults && !showQualifyingQuestions) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        answers,
        currentDomainIndex,
        savedAt: new Date().toISOString()
      }));
    }
  }, [answers, currentDomainIndex, showResults, showQualifyingQuestions]);

  // Confetti celebration function
  const triggerConfetti = useCallback(() => {
    const count = 200;
    const defaults = {
      origin: { y: 0.7 },
      zIndex: 9999,
    };

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    });
    fire(0.2, {
      spread: 60,
    });
    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8,
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2,
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    });
  }, []);

  // Trigger confetti when results are shown for the first time
  useEffect(() => {
    if (showResults && !hasTriggeredConfetti && !viewingResult) {
      setHasTriggeredConfetti(true);
      triggerConfetti();
    }
  }, [showResults, hasTriggeredConfetti, viewingResult, triggerConfetti]);

  // Show toast if progress was restored
  useEffect(() => {
    if (Object.keys(savedProgress.answers).length > 0) {
      toast.success("Your previous progress has been restored!", {
        description: `${Object.keys(savedProgress.answers).length} answers loaded`
      });
    }
  }, []);

  // Auto-show demo walkthrough when demo mode is enabled (not results directly)
  useEffect(() => {
    if (isDemoMode && settings.showSnapshot && !demoDataCleared) {
      setShowDemoWalkthrough(true);
      setShowDemoResults(false);
    } else if (!isDemoMode) {
      setShowDemoWalkthrough(false);
      setShowDemoResults(false);
    }
  }, [isDemoMode, settings.showSnapshot, demoDataCleared]);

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

  const getUnansweredInDomain = (domainId: string): string[] => {
    const domainQs = getQuestionsByDomain(domainId);
    return domainQs.filter(q => !answers[q.id]).map(q => q.id);
  };

  const allDomainsComplete = domains.every(d => isDomainComplete(d.id));

  const handleAnswer = (questionId: string, value: TrafficLight) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handlePrevDomain = () => {
    if (currentDomainIndex > 0) {
      setDirection(-1);
      setCurrentDomainIndex(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNextDomain = () => {
    const unanswered = getUnansweredInDomain(currentDomain.id);
    
    if (unanswered.length > 0) {
      // Find first unanswered question and scroll to it
      const firstUnanswered = unanswered[0];
      const questionEl = questionRefs.current[firstUnanswered];
      
      if (questionEl) {
        questionEl.scrollIntoView({ behavior: "smooth", block: "center" });
        questionEl.classList.add("ring-2", "ring-[hsl(var(--traffic-red))]", "ring-offset-2");
        setTimeout(() => {
          questionEl.classList.remove("ring-2", "ring-[hsl(var(--traffic-red))]", "ring-offset-2");
        }, 2000);
      }
      
      toast.error(`Please answer all ${unanswered.length} remaining question${unanswered.length > 1 ? 's' : ''} in this section before continuing.`);
      return;
    }
    
    if (currentDomainIndex < domains.length - 1) {
      setDirection(1);
      setCurrentDomainIndex(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentDomainIndex(0);
    setShowResults(false);
    setShowQualifyingQuestions(false);
    setQualifyingAnswers({ workedWithConsultant: null, budgetTier: null, email: "" });
    setResults({});
    setDirection(0);
    localStorage.removeItem(STORAGE_KEY);
    toast.success("Snapshot reset. Start fresh!");
  };

  // Handle viewing a saved result
  const handleViewSavedResult = (result: SavedResult) => {
    setViewingResult(result);
    setResults(result.results);
    setAnswers(result.answers);
    setShowSavedDashboard(false);
    setShowResults(true);
  };

  // Handle starting a new assessment
  const handleStartNewAssessment = () => {
    setShowSavedDashboard(false);
    setViewingResult(null);
    setAnswers({});
    setCurrentDomainIndex(0);
    setResults({});
    setShowResults(false);
    localStorage.removeItem(STORAGE_KEY);
  };

  // Handle going back to saved dashboard
  const handleBackToSavedDashboard = () => {
    if (savedResults.length > 0) {
      setShowSavedDashboard(true);
      setShowResults(false);
      setViewingResult(null);
    }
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
    
    // Save to localStorage for dashboard reference AND for qualifying page
    localStorage.setItem("complianceResults", JSON.stringify(calculatedResults));
    localStorage.setItem("complianceAnswers", JSON.stringify(answers));
    localStorage.setItem("snapshotDate", new Date().toISOString());
    // Persist results for qualifying page to use
    localStorage.setItem("snapshot-pending-results", JSON.stringify(calculatedResults));
    
    // Dispatch custom event to notify other components of completion
    window.dispatchEvent(new CustomEvent("snapshotCompleted"));
    
    // Set state synchronously
    setResults(calculatedResults);
    setShowQualifyingQuestions(true);
    
    // Scroll after state update
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 100);
    
    toast.success("Snapshot calculated! A few more questions...");
  };

  const handleQualifyingComplete = async () => {
    if (!qualifyingAnswers.workedWithConsultant || !qualifyingAnswers.budgetTier) {
      toast.error("Please answer all questions to continue.");
      return;
    }
    
    // Validate email if provided
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (qualifyingAnswers.email && !emailRegex.test(qualifyingAnswers.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    
    // Restore results from localStorage if state was lost
    let finalResults = results;
    if (Object.keys(results).length === 0) {
      const savedResults = localStorage.getItem("snapshot-pending-results");
      if (savedResults) {
        finalResults = JSON.parse(savedResults);
        setResults(finalResults);
      } else {
        // Fallback: recalculate from answers
        const savedAnswers = localStorage.getItem("complianceAnswers");
        if (savedAnswers) {
          const parsedAnswers = JSON.parse(savedAnswers);
          setAnswers(parsedAnswers);
          finalResults = calculateResults();
          setResults(finalResults);
        }
      }
    }
    
    // Save qualifying answers
    localStorage.setItem("qualifyingAnswers", JSON.stringify(qualifyingAnswers));
    
    // Get current user if logged in
    const { data: { user } } = await supabase.auth.getUser();
    
    // Get saved answers if current state is empty
    const finalAnswers = Object.keys(answers).length > 0 
      ? answers 
      : JSON.parse(localStorage.getItem("complianceAnswers") || "{}");
    
    // Save to database
    try {
      const { error: dbError } = await supabase.from("snapshot_results").insert({
        user_id: user?.id || null,
        email: qualifyingAnswers.email || user?.email || null,
        results: finalResults,
        answers: finalAnswers,
        qualifying_answers: {
          workedWithConsultant: qualifyingAnswers.workedWithConsultant,
          budgetTier: qualifyingAnswers.budgetTier
        }
      });
      
      if (dbError) {
        console.error("Failed to save to database:", dbError);
      } else {
        console.log("Snapshot results saved to database");
      }
    } catch (error) {
      console.error("Database save error:", error);
    }
    
    // Send email notification if email provided
    if (qualifyingAnswers.email) {
      try {
        await supabase.functions.invoke("snapshot-results-email", {
          body: {
            email: qualifyingAnswers.email,
            results: finalResults,
            snapshotDate: new Date().toISOString(),
            qualifyingAnswers: {
              workedWithConsultant: qualifyingAnswers.workedWithConsultant,
              budgetTier: qualifyingAnswers.budgetTier
            }
          }
        });
        toast.success("Results saved and sent to your email with PDF report link!");
      } catch (error) {
        console.error("Failed to send email:", error);
        toast.success("Results saved! (Email sending failed)");
      }
    } else {
      toast.success("Results saved!");
    }
    
    // Clear localStorage progress since assessment is complete
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("snapshot-pending-results");
    
    setShowQualifyingQuestions(false);
    setShowResults(true);
    
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 100);
  };

  const getStatusColor = (status: TrafficLight) => {
    switch (status) {
      case "green": return "bg-[hsl(var(--traffic-green))]";
      case "yellow": return "bg-[hsl(var(--traffic-yellow))]";
      case "red": return "bg-[hsl(var(--traffic-red))] animate-glow-urgent";
    }
  };

  const getStatusLabel = (status: TrafficLight) => {
    switch (status) {
      case "green": return "Strong";
      case "yellow": return "Needs Attention";
      case "red": return "Critical";
    }
  };

  const getStatusBadgeClasses = (status: TrafficLight) => {
    switch (status) {
      case "green": return "bg-[hsl(var(--traffic-green))]/20 text-[hsl(var(--traffic-green))] border-[hsl(var(--traffic-green))]/30";
      case "yellow": return "bg-[hsl(var(--traffic-yellow))]/20 text-[hsl(var(--traffic-yellow))] border-[hsl(var(--traffic-yellow))]/30";
      case "red": return "bg-[hsl(var(--traffic-red))]/20 text-[hsl(var(--traffic-red))] border-[hsl(var(--traffic-red))]/30 animate-pulse";
    }
  };

  const Icon = iconMap[currentDomain.scaleKey] || Building2;
  const snapshotDate = new Date().toISOString();

  // Loading state while checking for saved results
  if (loadingSavedResults && user) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading your assessments...</p>
          </div>
        </main>
      </div>
    );
  }

  // Saved Dashboard View - show completed assessments
  if (showSavedDashboard && savedResults.length > 0) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <main className="flex-grow py-8 px-4">
          <div className="container mx-auto max-w-4xl">
            <SavedSnapshotResults
              savedResults={savedResults}
              onViewResult={handleViewSavedResult}
              onStartNew={handleStartNewAssessment}
            />
          </div>
        </main>
      </div>
    );
  }

  // Qualifying Questions View
  if (showQualifyingQuestions) {
    const selectedTier = budgetTiers.find(t => t.id === qualifyingAnswers.budgetTier);
    
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <main className="flex-grow py-8 px-4">
          <div className="container mx-auto max-w-2xl">
            {/* TTS Instructions */}
            <QualifyingTTSInstructions />
            
            <div className="text-center mb-8">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
                Almost There!
              </h1>
              <p className="text-xs sm:text-sm text-foreground">
                Help us understand your needs so we can provide the best recommendations.
              </p>
            </div>

            {/* Question 1: Consultant Experience */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Previous Consulting Experience
                </CardTitle>
                <CardDescription>
                  Have you worked with a compliance consultant or coach before?
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={qualifyingAnswers.workedWithConsultant || ""}
                  onValueChange={(value) => setQualifyingAnswers(prev => ({
                    ...prev,
                    workedWithConsultant: value as "yes" | "no"
                  }))}
                  className="grid grid-cols-2 gap-4"
                >
                  <div>
                    <RadioGroupItem
                      value="yes"
                      id="consultant-yes"
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor="consultant-yes"
                      className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                    >
                      {qualifyingAnswers.workedWithConsultant === "yes" ? (
                        <CheckCircle2 className="mb-2 h-6 w-6 text-primary" />
                      ) : (
                        <Circle className="mb-2 h-6 w-6" />
                      )}
                      <span className="font-medium">Yes</span>
                      <span className="text-xs text-muted-foreground">I have experience</span>
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem
                      value="no"
                      id="consultant-no"
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor="consultant-no"
                      className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                    >
                      {qualifyingAnswers.workedWithConsultant === "no" ? (
                        <CheckCircle2 className="mb-2 h-6 w-6 text-primary" />
                      ) : (
                        <Circle className="mb-2 h-6 w-6" />
                      )}
                      <span className="font-medium">No</span>
                      <span className="text-xs text-muted-foreground">This would be my first time</span>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Question 2: Budget Tier */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  Investment Range
                </CardTitle>
                <CardDescription>
                  What budget range are you considering to address compliance improvements?
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={qualifyingAnswers.budgetTier || ""}
                  onValueChange={(value) => setQualifyingAnswers(prev => ({
                    ...prev,
                    budgetTier: value
                  }))}
                  className="space-y-3"
                >
                  {budgetTiers.map((tier) => (
                    <div key={tier.id}>
                      <RadioGroupItem
                        value={tier.id}
                        id={tier.id}
                        className="peer sr-only"
                      />
                      <Label
                        htmlFor={tier.id}
                        className="flex flex-col rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent/5 peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-all"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-primary">{tier.range}</span>
                          <span className="text-sm font-medium text-foreground">{tier.title}</span>
                        </div>
                        <p className="text-sm text-foreground">{tier.description}</p>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Email for Results */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Mail className="h-5 w-5 text-primary" />
                  Get Your Results & PDF Report via Email
                </CardTitle>
                <CardDescription>
                  Enter your email to receive a copy of your snapshot results and downloadable PDF report (recommended)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="you@agency.com"
                    className="pl-10"
                    value={qualifyingAnswers.email}
                    onChange={(e) => setQualifyingAnswers(prev => ({
                      ...prev,
                      email: e.target.value
                    }))}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  📧 We'll send your results summary, personalized recommendations, and a PDF report for your records.
                </p>
              </CardContent>
            </Card>

            {/* Continue Button */}
            <div className="flex justify-center">
              <Button
                onClick={handleQualifyingComplete}
                disabled={!qualifyingAnswers.workedWithConsultant || !qualifyingAnswers.budgetTier}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
                size="lg"
              >
                View My Results
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Demo Walkthrough View - Interactive guided demo with TTS
  if (showDemoWalkthrough && isDemoMode && settings.showSnapshot) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <main className="flex-grow py-8 px-4">
          <div className="container mx-auto max-w-4xl">
            <SnapshotDemoWalkthrough
              onComplete={(showResults) => {
                setShowDemoWalkthrough(false);
                if (showResults) {
                  setShowDemoResults(true);
                }
              }}
              onEndDemo={() => {
                disableDemoMode();
                setShowDemoWalkthrough(false);
                setShowDemoResults(false);
              }}
            />
          </div>
        </main>
      </div>
    );
  }

  // Demo Results View - Show sample results when in demo mode
  if (showDemoResults && isDemoMode && settings.showSnapshot) {
    const demoResults = demoSnapshotResults as Record<string, TrafficLight>;
    const greenCount = Object.values(demoResults).filter(r => r === "green").length;
    const yellowCount = Object.values(demoResults).filter(r => r === "yellow").length;
    const redCount = Object.values(demoResults).filter(r => r === "red").length;
    const demoDate = new Date().toISOString();

    return (
      <div className="min-h-screen flex flex-col bg-background">
        <main className="flex-grow py-8 px-4">
          <div className="container mx-auto max-w-4xl">
            {/* Demo Mode Banner with End Demo Button */}
            <div className="mb-4 sm:mb-6 p-2 sm:p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
              <div className="flex items-center justify-between gap-2 sm:gap-4">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="h-3.5 w-3.5 sm:h-5 sm:w-5 text-amber-600" />
                  </div>
                  <div className="min-w-0">
                    <Badge className="bg-amber-500 text-white mb-0.5 text-[10px] sm:text-xs px-1.5 sm:px-2.5">Demo Mode Active</Badge>
                    <p className="text-[10px] sm:text-sm text-foreground truncate">
                      Viewing sample results
                    </p>
                  </div>
                </div>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="icon"
                        onClick={() => {
                          disableDemoMode();
                          setShowDemoResults(false);
                        }}
                        className="border-amber-500/50 hover:bg-amber-500/10 h-7 w-7 sm:h-8 sm:w-8 flex-shrink-0"
                      >
                        <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>End Demo</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>

            {/* TTS Instructions */}
            <DemoSnapshotTTSInstructions />

            {/* Results Header */}
            <div className="text-center mb-6 sm:mb-8">
              <h1 className="text-base sm:text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
                Sample Compliance Snapshot Results
              </h1>
              <p className="text-[10px] sm:text-sm text-foreground">
                Demo view showing sample results across all 5 SCALE domains
              </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-6 sm:mb-8">
              <Card className="text-center border-[hsl(var(--traffic-green))]/30 bg-[hsl(var(--traffic-green))]/5">
                <CardContent className="pt-4 sm:pt-6 px-2 sm:px-4">
                  <div className="text-xl sm:text-3xl font-bold text-[hsl(var(--traffic-green))]">{greenCount}</div>
                  <p className="text-[10px] sm:text-sm text-foreground">Strong</p>
                </CardContent>
              </Card>
              <Card className="text-center border-[hsl(var(--traffic-yellow))]/30 bg-[hsl(var(--traffic-yellow))]/5">
                <CardContent className="pt-4 sm:pt-6 px-2 sm:px-4">
                  <div className="text-xl sm:text-3xl font-bold text-[hsl(var(--traffic-yellow))]">{yellowCount}</div>
                  <p className="text-[10px] sm:text-sm text-foreground leading-tight">Needs<br className="sm:hidden" /> Attention</p>
                </CardContent>
              </Card>
              <Card className="text-center border-[hsl(var(--traffic-red))]/30 bg-[hsl(var(--traffic-red))]/5">
                <CardContent className="pt-4 sm:pt-6 px-2 sm:px-4">
                  <div className="text-xl sm:text-3xl font-bold text-[hsl(var(--traffic-red))]">{redCount}</div>
                  <p className="text-[10px] sm:text-sm text-foreground">Critical</p>
                </CardContent>
              </Card>
            </div>

            {/* Domain Results */}
            <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
              {domains.map(domain => {
                const status = demoResults[domain.id] || "red";
                const DomainIcon = iconMap[domain.scaleKey] || Building2;
                const recommendation = getRecommendation(domain.id, status);

                return (
                  <Card key={domain.id} className="overflow-hidden">
                    <div className={`h-1 ${getStatusColor(status)}`} />
                    <CardHeader className="pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
                      <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2">
                        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <DomainIcon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <CardTitle className="text-sm sm:text-lg truncate" title={domain.title}>{domain.title}</CardTitle>
                            <CardDescription className="text-[10px] sm:text-sm">{domain.scaleKey}</CardDescription>
                          </div>
                        </div>
                        <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-sm font-medium border flex-shrink-0 self-start xs:self-auto ${getStatusBadgeClasses(status)}`}>
                          {getStatusLabel(status)}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
                      <p className="text-xs sm:text-sm text-foreground">{recommendation}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 sm:gap-3 mb-6 sm:mb-8">
              <Button 
                onClick={() => {
                  disableDemoMode();
                  setShowDemoResults(false);
                }}
                className="w-full gap-2 bg-gradient-to-r from-primary to-emerald-600 hover:from-primary/90 hover:to-emerald-600/90 text-xs sm:text-sm h-9 sm:h-10"
              >
                <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                Take Real Snapshot
              </Button>
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowDemoResults(false);
                    setShowDemoWalkthrough(true);
                  }}
                  className="gap-1 sm:gap-2 text-[10px] sm:text-sm h-8 sm:h-10 px-2 sm:px-4"
                >
                  <RotateCcw className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                  <span className="truncate">Review Demo</span>
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    disableDemoMode();
                    setShowDemoResults(false);
                  }}
                  className="gap-1 sm:gap-2 border-amber-500/50 hover:bg-amber-500/10 text-[10px] sm:text-sm h-8 sm:h-10 px-2 sm:px-4"
                >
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

            {/* CTA */}
            <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Star className="h-5 w-5 text-accent" />
                  Ready to Take Your Real Snapshot?
                </CardTitle>
                <CardDescription>
                  Complete your own compliance assessment to get personalized results and recommendations.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => setShowDemoResults(false)} className="w-full sm:w-auto">
                  Start Your Compliance Snapshot
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  // Results View
  if (showResults) {
    const greenCount = Object.values(results).filter(r => r === "green").length;
    const yellowCount = Object.values(results).filter(r => r === "yellow").length;
    const redCount = Object.values(results).filter(r => r === "red").length;
    const selectedTier = budgetTiers.find(t => t.id === qualifyingAnswers.budgetTier);

    return (
      <div className="min-h-screen flex flex-col bg-background">
        <main className="flex-grow py-8 px-4">
          <div className="container mx-auto max-w-4xl">
            {/* Back to Saved Dashboard button when viewing saved result */}
            {viewingResult && savedResults.length > 0 && (
              <div className="mb-6">
                <Button 
                  variant="ghost" 
                  onClick={handleBackToSavedDashboard}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <ArrowRight className="h-4 w-4 mr-2 rotate-180" />
                  Back to My Assessments
                </Button>
              </div>
            )}

            {/* Results Header */}
            <div className="text-center mb-8">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground mb-2 flex items-center justify-center gap-2">
                <ClipboardCheck className="h-6 w-6 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
                <span>Snapshot Results</span>
              </h1>
              <p className="text-xs sm:text-sm text-foreground">
                {viewingResult 
                  ? `Assessment from ${new Date(viewingResult.created_at).toLocaleDateString()}`
                  : "Based on your responses across all 5 SCALE domains"
                }
              </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <Card className="text-center border-[hsl(var(--traffic-green))]/30 bg-[hsl(var(--traffic-green))]/5">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-[hsl(var(--traffic-green))]">{greenCount}</div>
                  <p className="text-sm text-foreground">Strong</p>
                </CardContent>
              </Card>
              <Card className="text-center border-[hsl(var(--traffic-yellow))]/30 bg-[hsl(var(--traffic-yellow))]/5">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-[hsl(var(--traffic-yellow))]">{yellowCount}</div>
                  <p className="text-sm text-foreground">Needs Attention</p>
                </CardContent>
              </Card>
              <Card className="text-center border-[hsl(var(--traffic-red))]/30 bg-[hsl(var(--traffic-red))]/5">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-[hsl(var(--traffic-red))]">{redCount}</div>
                  <p className="text-sm text-foreground">Critical</p>
                </CardContent>
              </Card>
            </div>

            {/* Progress Comparison */}
            <SnapshotComparison 
              currentResults={results} 
              userEmail={qualifyingAnswers.email}
            />

            {/* Primary Next Step CTA */}
            <Card className="mb-6 border-2 border-traffic-green bg-gradient-to-r from-traffic-green/10 to-traffic-green/5">
              <CardContent className="py-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-traffic-green/20 flex items-center justify-center flex-shrink-0">
                      <ClipboardCheck className="h-6 w-6 sm:h-7 sm:w-7 text-traffic-green" />
                    </div>
                    <div className="text-center sm:text-left min-w-0">
                      <Badge className="bg-traffic-green text-white mb-2 text-xs whitespace-nowrap">Next Step</Badge>
                      <h3 className="font-display font-bold text-base sm:text-lg text-foreground truncate">
                        Start Your Site Prep Checklist
                      </h3>
                      <p className="text-xs sm:text-sm text-foreground truncate">
                        Get audit-ready with our step-by-step guide
                      </p>
                    </div>
                  </div>
                  <Button asChild size="default" className="bg-traffic-green hover:bg-traffic-green/90 text-white whitespace-nowrap flex-shrink-0 text-sm sm:text-base">
                    <Link to="/site-prep">
                      <span className="hidden sm:inline">Start Site Prep</span>
                      <span className="sm:hidden">Start</span>
                      <ArrowRight className="ml-1 sm:ml-2 h-4 w-4 sm:h-5 sm:w-5" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* View Your Blueprint CTA */}
            <Card className="mb-8 border-2 border-primary/30 bg-gradient-to-r from-primary/5 to-accent/5">
              <CardContent className="py-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-center sm:text-left">
                    <h3 className="font-display font-bold text-lg text-foreground mb-1">
                      Get Your Personalized SCALE Blueprint
                    </h3>
                    <p className="text-sm text-foreground">
                      See specific strategies for improving your {redCount > 0 ? 'critical' : yellowCount > 0 ? 'yellow' : 'strong'} areas
                    </p>
                  </div>
                  <Button asChild variant="outline" className="whitespace-nowrap">
                    <Link to={`/scale-effect-blueprint?${Object.entries(results).map(([k, v]) => `${k}=${v}`).join('&')}`}>
                      View Your Blueprint
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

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
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <DomainIcon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <CardTitle className="text-base sm:text-lg truncate" title={domain.title}>{domain.title}</CardTitle>
                            <CardDescription className="text-xs sm:text-sm">{domain.scaleKey}</CardDescription>
                          </div>
                        </div>
                        <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-medium border whitespace-nowrap flex-shrink-0 ${getStatusBadgeClasses(status)}`}>
                          {getStatusLabel(status)}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-foreground">{recommendation}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Save & Print Actions */}
            <Card className="mb-6 border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
              <CardContent className="py-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-center sm:text-left">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle2 className="h-5 w-5 text-traffic-green" />
                      <h3 className="font-display font-bold text-lg text-foreground">
                        Congratulations! Assessment Complete
                      </h3>
                    </div>
                    <p className="text-sm text-foreground">
                      Save or print your results to track your compliance journey
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <SnapshotPDFExport results={results} snapshotDate={snapshotDate} />
                    <Button 
                      variant="outline" 
                      onClick={() => window.print()}
                      className="border-primary/30 hover:bg-primary/10"
                    >
                      <Printer className="h-4 w-4 mr-2" />
                      Print Results
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Take Again
              </Button>
              <Button asChild variant="outline">
                <Link to="/command-center">
                  <Home className="h-4 w-4 mr-2" />
                  Go to Command Center
                </Link>
              </Button>
            </div>

            {/* Personalized CTA based on qualifying answers */}
            <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Star className="h-5 w-5 text-accent" />
                  Ready to Take the Next Step?
                </CardTitle>
                <CardDescription>
                  {qualifyingAnswers.workedWithConsultant === "no" 
                    ? "As a first-time client, we'll guide you through every step of the compliance improvement process."
                    : "Welcome back! Let's build on your previous experience and take your compliance to the next level."
                  }
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Selected Tier Highlight */}
                {selectedTier && (
                  <div className="p-4 rounded-lg bg-background border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-foreground">Your Selected Investment Range:</span>
                      <span className="font-bold text-primary">{selectedTier.range}</span>
                    </div>
                    <p className="font-medium text-foreground mb-1">{selectedTier.title}</p>
                    <p className="text-sm text-foreground">{selectedTier.description}</p>
                  </div>
                )}

                {/* Contact Options */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <Card className="border-2 hover:border-primary/50 transition-all cursor-pointer">
                    <CardContent className="pt-6 text-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <Mail className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="font-semibold mb-2">Contact Our Office</h3>
                      <p className="text-sm text-foreground mb-4">
                        Reach out directly to discuss your needs
                      </p>
                      <Button asChild variant="outline" className="w-full">
                        <a href="mailto:info@focuseddriven.com">
                          info@focuseddriven.com
                        </a>
                      </Button>
                    </CardContent>
                  </Card>

                  <Card className="border-2 border-accent/30 bg-accent/5 hover:border-accent/50 transition-all cursor-pointer">
                    <CardContent className="pt-6 text-center">
                      <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                        <FileText className="h-6 w-6 text-accent" />
                      </div>
                      <h3 className="font-semibold mb-2">Complete Application</h3>
                      <p className="text-sm text-foreground mb-4">
                        Start your compliance improvement journey today
                      </p>
                      <Button asChild className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                        <Link to="/consultation">
                          Start Application
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                {/* Phone CTA */}
                <div className="text-center pt-4 border-t">
                  <p className="text-sm text-foreground mb-2">
                    Prefer to talk? Call us directly:
                  </p>
                  <a 
                    href="tel:+1234567890" 
                    className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
                  >
                    <Phone className="h-4 w-4" />
                    Schedule a Call
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  // Assessment View
  const unansweredInCurrentDomain = getUnansweredInDomain(currentDomain.id);

  const handleManualSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      answers,
      currentDomainIndex,
      savedAt: new Date().toISOString()
    }));
    toast.success("Progress saved!", { description: `${answeredQuestions} answers stored` });
  };

  const handleClearProgress = () => {
    if (confirm("Are you sure you want to clear all progress? This cannot be undone.")) {
      localStorage.removeItem(STORAGE_KEY);
      setAnswers({});
      setCurrentDomainIndex(0);
      setDirection(0);
      toast.success("Progress cleared");
    }
  };
  
  const { tier } = useSubscription();
  const isFreeTier = !tier || tier === "free";
  
  return (
    <div className={`min-h-screen flex flex-col bg-background transition-all duration-1000 ${showDemoGlow ? 'animate-demo-glow' : ''}`}>
      <PageSEOConfig page="snapshot" />
      <PageTooltipOverlay pageId="snapshot" />
      
      {/* Navigation & Tour Header */}
      <div className="w-full max-w-3xl mx-auto px-4 pt-4">
        <PageTourHeader routePath="/snapshot" />
      </div>
      {/* Demo Mode Toggle Banner */}
      <div className={`border-b transition-all duration-500 ${
        isDemoMode 
          ? showDemoGlow 
            ? 'bg-gold/20 border-gold shadow-[0_0_30px_hsl(var(--gold-400)/0.4)]' 
            : 'bg-gold/10 border-gold/30'
          : 'bg-muted/30 border-border'
      }`}>
        <div className="w-full max-w-3xl mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {isDemoMode ? (
                <>
                  <FlaskConical className={`h-5 w-5 text-gold ${showDemoGlow ? 'animate-spin' : ''}`} />
                  <span className="text-sm font-medium text-gold">
                    {showDemoGlow ? 'Loading demo mode...' : 'Demo Mode Active - View sample results'}
                  </span>
                </>
              ) : (
                <>
                  <FlaskConical className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm text-foreground">
                    Enable demo mode to see sample compliance results
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-3">
              {isDemoMode && settings.showSnapshot && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowDemoResults(true)}
                  className="border-gold/50 hover:bg-gold/10 text-gold"
                  data-demo="start-snapshot"
                >
                  View Demo Results
                </Button>
              )}
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Demo</span>
                <Switch 
                  checked={isDemoMode} 
                  onCheckedChange={handleDemoToggle}
                  className="data-[state=checked]:bg-gold"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Sticky Progress Header */}
      <div className="sticky top-0 z-[5] bg-background/95 backdrop-blur-sm border-b border-border shadow-sm">
        <div className="w-full max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">
                  Section {currentDomainIndex + 1}/{domains.length}: {currentDomain.scaleKey}
                </span>
                <span className="text-xs font-semibold text-primary">
                  {Math.round(progressPercent)}% Complete
                </span>
              </div>
              <Progress value={progressPercent} className="h-2" />
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleManualSave}
                className="text-xs"
              >
                <Save className="h-3 w-3 mr-1" />
                Save
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearProgress}
                className="text-xs text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      <main className="flex-grow py-8 px-4 flex justify-center">
        <div className="w-full max-w-3xl">
          {/* TTS Instructions Banner */}
          <SnapshotTTSInstructions />
          
          {/* What is SCALE Framework */}
          <ScaleFrameworkTTS />
          
          {/* Progress Header - kept for detailed view */}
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
          <div className="flex flex-wrap gap-2 mb-8" data-demo="domain-tab">
            {domains.map((domain, index) => {
              const isComplete = isDomainComplete(domain.id);
              const isCurrent = index === currentDomainIndex;
              const DomainIcon = iconMap[domain.scaleKey] || Building2;
              
              return (
                <button
                  key={domain.id}
                  onClick={() => {
                    // Allow navigation to any section
                    setCurrentDomainIndex(index);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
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
          <AnimatePresence mode="wait">
            <motion.div
              key={currentDomain.id}
              initial={{ opacity: 0, x: direction * 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -50 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <Card className="mb-8 border-t-4 border-t-accent">
                <CardHeader className="px-4 sm:px-6 py-4 sm:py-6">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5 sm:h-7 sm:w-7 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-lg sm:text-2xl font-display leading-tight">
                        {currentDomain.title}
                      </CardTitle>
                      <CardDescription className="text-xs sm:text-base mt-0.5 sm:mt-1">
                        <span className="font-semibold text-accent">{currentDomain.scaleKey}</span>
                        <span className="hidden sm:inline">{" — "}{currentDomain.description}</span>
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4 sm:space-y-6 px-4 sm:px-6 pb-24 sm:pb-6">
              {domainQuestions.map((question, qIndex) => {
                const currentAnswer = answers[question.id];
                const isUnanswered = !currentAnswer;
                
                return (
                  <div 
                    key={question.id}
                    ref={(el) => { questionRefs.current[question.id] = el; }}
                    className={`p-4 sm:p-6 rounded-lg border transition-all ${
                      currentAnswer 
                        ? "bg-muted/30 border-border" 
                        : "bg-card border-border/50"
                    }`}
                  >
                    <div className="mb-4">
                      <div className="flex items-start gap-2">
                        <span className="inline-flex shrink-0 items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-semibold mt-0.5">
                          {qIndex + 1}
                        </span>
                        <p className="font-medium text-foreground leading-snug flex-1">
                          {question.text}
                        </p>
                        {isUnanswered && (
                          <span className="text-[10px] sm:text-xs bg-[hsl(var(--traffic-yellow))]/20 text-[hsl(var(--traffic-yellow))] px-1.5 sm:px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                            Required
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-foreground mt-2 ml-8">
                        {question.hint}
                      </p>
                      {question.oacReference && (
                        <p className="text-xs text-muted-foreground/70 mt-1 ml-8">
                          Reference: {question.oacReference}
                        </p>
                      )}
                    </div>
                    
                    <RadioGroup
                      value={currentAnswer || ""}
                      onValueChange={(value) => handleAnswer(question.id, value as TrafficLight)}
                      className="flex flex-col sm:flex-row gap-2 sm:gap-3"
                      data-demo="traffic-light"
                    >
                      <Label
                        htmlFor={`${question.id}-green`}
                        className={`flex items-center gap-3 cursor-pointer text-sm rounded-md border min-h-[48px] px-3 py-2 transition-colors flex-1 ${
                          currentAnswer === "green"
                            ? "bg-[hsl(var(--traffic-green))]/10 border-[hsl(var(--traffic-green))]/50"
                            : "border-border hover:bg-muted/50"
                        }`}
                      >
                        <RadioGroupItem 
                          value="green" 
                          id={`${question.id}-green`}
                          className="border-[hsl(var(--traffic-green))] text-[hsl(var(--traffic-green))]"
                        />
                        <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))] shrink-0" />
                        <span>In place and documented</span>
                      </Label>
                      
                      <Label
                        htmlFor={`${question.id}-yellow`}
                        className={`flex items-center gap-3 cursor-pointer text-sm rounded-md border min-h-[48px] px-3 py-2 transition-colors flex-1 ${
                          currentAnswer === "yellow"
                            ? "bg-[hsl(var(--traffic-yellow))]/10 border-[hsl(var(--traffic-yellow))]/50"
                            : "border-border hover:bg-muted/50"
                        }`}
                      >
                        <RadioGroupItem 
                          value="yellow" 
                          id={`${question.id}-yellow`}
                          className="border-[hsl(var(--traffic-yellow))] text-[hsl(var(--traffic-yellow))]"
                        />
                        <Circle className="h-4 w-4 text-[hsl(var(--traffic-yellow))] shrink-0" />
                        <span>In progress or inconsistent</span>
                      </Label>
                      
                      <Label
                        htmlFor={`${question.id}-red`}
                        className={`flex items-center gap-3 cursor-pointer text-sm rounded-md border min-h-[48px] px-3 py-2 transition-colors flex-1 ${
                          currentAnswer === "red"
                            ? "bg-[hsl(var(--traffic-red))]/10 border-[hsl(var(--traffic-red))]/50"
                            : "border-border hover:bg-muted/50"
                        }`}
                      >
                        <RadioGroupItem 
                          value="red" 
                          id={`${question.id}-red`}
                          className="border-[hsl(var(--traffic-red))] text-[hsl(var(--traffic-red))]"
                        />
                        <AlertCircle className="h-4 w-4 text-[hsl(var(--traffic-red))] shrink-0" />
                        <span>Not in place or unsure</span>
                      </Label>
                    </RadioGroup>
                  </div>
                );
              })}
            </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>

          {/* Unanswered Questions Warning */}
          {unansweredInCurrentDomain.length > 0 && (
            <Card className="mb-6 bg-[hsl(var(--traffic-yellow))]/10 border-[hsl(var(--traffic-yellow))]/30">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-[hsl(var(--traffic-yellow))]" />
                  <p className="text-sm text-foreground">
                    <strong className="text-foreground">{unansweredInCurrentDomain.length} question{unansweredInCurrentDomain.length > 1 ? 's' : ''} remaining</strong> in this section. Please answer all questions to continue.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Completion Status Banner */}
          {allDomainsComplete && (
            <Card className="mb-6 bg-[hsl(var(--traffic-green))]/10 border-[hsl(var(--traffic-green))]/30">
              <CardContent className="py-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
                    <div>
                      <p className="font-medium text-foreground">All questions answered!</p>
                      <p className="text-sm text-foreground">You're ready to see your compliance snapshot results.</p>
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

          {/* Navigation — desktop / tablet */}
          <div className="hidden sm:flex flex-row items-center justify-between gap-4">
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
              ) : !allDomainsComplete ? (
                <Button
                  type="button"
                  onClick={(e) => handleCalculate(e)}
                  disabled={!allDomainsComplete}
                  className="bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  Calculate My Snapshot
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : null}
            </div>
          </div>

          {/* Navigation — mobile sticky bottom bar */}
          <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrevDomain}
                disabled={currentDomainIndex === 0}
                className="shrink-0 px-3"
                aria-label="Previous section"
              >
                Back
              </Button>
              {currentDomainIndex < domains.length - 1 ? (
                <Button
                  onClick={handleNextDomain}
                  className="flex-1"
                  size="sm"
                >
                  Next Section
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={(e) => handleCalculate(e)}
                  disabled={!allDomainsComplete}
                  className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
                  size="sm"
                >
                  Calculate
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="text-muted-foreground shrink-0 px-2"
                aria-label="Start over"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Remaining Questions Indicator */}
          {!allDomainsComplete && (
            <Card className="mt-6 bg-muted/50">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-muted-foreground" />
                  <p className="text-sm text-foreground">
                    <strong className="text-foreground">{totalQuestions - answeredQuestions} questions remaining</strong> — Answer all questions across all 5 sections to calculate your snapshot.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Upgrade CTA for unlimited snapshots */}
          {isFreeTier && (
            <div className="mt-6">
              <InPageUpgradeCTA
                requiredTier="growth"
                featureName="Unlimited Snapshots & PDF Export"
                featureDescription="Get unlimited snapshot history, PDF exports, and comparison tools to track your progress over time"
                variant="card"
              />
            </div>
          )}

          {/* ── Service-Line Specific Snapshots (NMT, ADS, etc.) ─────── */}
          <ServiceLineSnapshotPacks />
        </div>
      </main>
    </div>
  );
}

/**
 * Renders one ServiceLineSnapshotSection per enabled DODD service line that
 * has a registered question pack (e.g. NMT). Hidden if user has no matching
 * service lines configured.
 */
function ServiceLineSnapshotPacks() {
  const { enabledServices } = useServiceLines();
  const packs = getAvailablePacks(enabledServices.map((s) => s.code));

  if (packs.length === 0) return null;

  return (
    <div className="mt-10 space-y-8">
      <div className="border-t pt-8">
        <h2 className="text-xl font-bold text-foreground mb-1">
          Service-Line Snapshots
        </h2>
        <p className="text-sm text-muted-foreground">
          Specialized readiness checks for the DODD services your agency provides.
          Manage in <strong>Welcome → DODD Service Lines</strong>.
        </p>
      </div>
      {packs.map((pack) => (
        <ServiceLineSnapshotSection key={pack.id} pack={pack} />
      ))}
    </div>
  );
}
