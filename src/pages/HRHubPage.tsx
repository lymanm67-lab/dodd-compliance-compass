import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Shield,
  Volume2,
  VolumeX,
  Loader2,
  BookOpen,
  PlayCircle,
  FileText,
  Sparkles,
  Lock,
  UserMinus,
  ClipboardList,
  Briefcase,
  FolderOpen,
  TrendingUp,
  CheckCircle2,
  UserPlus,
  Search,
  FileCheck,
  Scale,
  AlertTriangle,
  ClipboardCheck,
  Info,
  Link2,
  FlaskConical,
  RefreshCw,
  RotateCcw,
  X,
  Stethoscope,
  ChevronUp,
  ChevronDown,
  Gauge,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { HRTopicCard } from "@/components/hr-hub/HRTopicCard";
import { HRQuickStartChecklist } from "@/components/hr-hub/HRQuickStartChecklist";
import { HRDecisionTree } from "@/components/hr-hub/HRDecisionTree";
import { TerminationLetterTemplates } from "@/components/hr-hub/TerminationLetterTemplates";
import { BackgroundCheckHowTo } from "@/components/hr-hub/BackgroundCheckHowTo";
import { HRFormsTemplates } from "@/components/hr-hub/HRFormsTemplates";
import { HR_HUB_TOPICS, HR_QUICK_REFERENCE } from "@/data/hrHubData";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { toast } from "sonner";
import { useSubscription } from "@/hooks/useSubscription";
import { useDemo } from "@/contexts/DemoContext";
import { demoHRScenarios } from "@/data/demoComplianceData";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SEOHead } from "@/components/SEOHead";
import { Checkbox } from "@/components/ui/checkbox";
import { useHRLifecycleProgress } from "@/hooks/useHRLifecycleProgress";
import { useAuth } from "@/hooks/useAuth";
import { DemoDataBadge } from "@/components/DemoDataBadge";

// Basic topics available at Professional tier
const BASIC_TOPICS = ["background-checks", "recruiting", "interviewing", "hr-policies"];

// Main workflow categories with enhanced colors
const MAIN_CATEGORIES = [
  {
    id: "hiring",
    label: "Hiring & Onboarding",
    shortLabel: "Hiring",
    description: "Recruitment, background checks, and new hire integration",
    icon: UserPlus,
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/50",
    gradientFrom: "from-emerald-500/20",
    gradientTo: "to-teal-500/10",
    badgeBg: "bg-emerald-500/20",
    badgeText: "text-emerald-300",
    topics: ["background-checks", "recruiting", "interviewing"],
    highlights: [
      { icon: Search, label: "Background Checks", color: "text-emerald-400" },
      { icon: Users, label: "Recruiting", color: "text-teal-400" },
      { icon: CheckCircle2, label: "Interviews", color: "text-green-400" }
    ]
  },
  {
    id: "performance",
    label: "Performance Management",
    shortLabel: "Performance",
    description: "Evaluations, documentation, and workplace investigations",
    icon: TrendingUp,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/50",
    gradientFrom: "from-blue-500/20",
    gradientTo: "to-indigo-500/10",
    badgeBg: "bg-blue-500/20",
    badgeText: "text-blue-300",
    topics: ["employee-evaluations", "documentation", "investigations", "due-process", "file-management"],
    highlights: [
      { icon: ClipboardCheck, label: "Evaluations", color: "text-blue-400" },
      { icon: FileCheck, label: "Documentation", color: "text-indigo-400" },
      { icon: Scale, label: "Due Process & Records", color: "text-cyan-400" }
    ]
  },
  {
    id: "engagement",
    label: "Staff Engagement",
    shortLabel: "Engagement",
    description: "Recognition, retention, and career progression strategies",
    icon: TrendingUp,
    color: "text-rose-400",
    bgColor: "bg-rose-500/10",
    borderColor: "border-rose-500/50",
    gradientFrom: "from-rose-500/20",
    gradientTo: "to-pink-500/10",
    badgeBg: "bg-rose-500/20",
    badgeText: "text-rose-300",
    topics: ["staff-engagement"],
    highlights: [
      { icon: Sparkles, label: "Recognition", color: "text-rose-400" },
      { icon: TrendingUp, label: "Retention", color: "text-pink-400" },
      { icon: Users, label: "Career Growth", color: "text-fuchsia-400" }
    ]
  },
  {
    id: "policies",
    label: "Policies & Procedures",
    shortLabel: "Policies",
    description: "HR policies, SOP creation, and compliance frameworks",
    icon: Shield,
    color: "text-violet-400",
    bgColor: "bg-violet-500/10",
    borderColor: "border-violet-500/50",
    gradientFrom: "from-violet-500/20",
    gradientTo: "to-purple-500/10",
    badgeBg: "bg-violet-500/20",
    badgeText: "text-violet-300",
    topics: ["hr-policies", "sop-creation", "termination"],
    highlights: [
      { icon: ClipboardCheck, label: "Policies", color: "text-violet-400" },
      { icon: FileText, label: "SOPs", color: "text-purple-400" },
      { icon: UserMinus, label: "Termination", color: "text-pink-400" }
    ]
  }
];

// HR Resources sub-tabs with colors
const RESOURCE_TABS = [
  { id: "topics", label: "Topic Guides", shortLabel: "Guides", icon: BookOpen, color: "text-cyan-400" },
  { id: "scenarios", label: "Scenarios", shortLabel: "Scenarios", icon: PlayCircle, color: "text-green-400" },
  { id: "forms", label: "Forms & Templates", shortLabel: "Forms", icon: ClipboardList, color: "text-orange-400" },
  { id: "letters", label: "Separation Letters", shortLabel: "Letters", icon: UserMinus, color: "text-rose-400" }
];

// Map topics to their related forms (by form category)
const TOPIC_FORM_MAPPING: Record<string, { category: "hiring" | "performance" | "policy"; label: string }[]> = {
  "background-checks": [{ category: "hiring", label: "Hiring Forms" }],
  "recruiting": [{ category: "hiring", label: "Hiring Forms" }],
  "interviewing": [{ category: "hiring", label: "Interview & Reference Forms" }],
  "employee-evaluations": [{ category: "performance", label: "Evaluation Forms" }],
  "investigations": [{ category: "performance", label: "Documentation Forms" }],
  "due-process": [{ category: "performance", label: "Discipline Forms" }],
  "documentation": [{ category: "performance", label: "Documentation Forms" }],
  "file-management": [{ category: "performance", label: "Records & Retention Forms" }],
  "hr-policies": [{ category: "policy", label: "Policy Templates" }],
  "sop-creation": [{ category: "policy", label: "Policy Templates" }],
  "termination": [{ category: "policy", label: "Separation Forms" }]
};

// Map main categories to form categories
const CATEGORY_FORM_MAPPING: Record<string, { category: "hiring" | "performance" | "policy"; label: string }> = {
  "hiring": { category: "hiring", label: "Hiring & Onboarding Forms" },
  "performance": { category: "performance", label: "Performance Management Forms" },
  "policies": { category: "policy", label: "Policies & Procedures Templates" }
};

const PAGE_INTRO_TTS = `Welcome to the HR Hub, your comprehensive resource for human resources best practices in developmental disabilities services. This section covers everything from background checks and recruiting, to workplace investigations and proper documentation. Each topic includes real-world scenarios where you can practice decision-making, plus expert guidance from Dr. Lyman Montgomery's twenty-five years of employee relations experience. Select a category to explore topics, or try an interactive scenario to test your HR knowledge.`;

export default function HRHubPage() {
  const [activeTab, setActiveTab] = useState("hiring");
  const [resourceTab, setResourceTab] = useState("topics");
  const [qrSearch, setQrSearch] = useState("");
  const [qrCollapsed, setQrCollapsed] = useState(false);
  const [activeQrStep, setActiveQrStep] = useState<number | null>(null);
  const location = useLocation();

  // Section review tracking (localStorage, zero backend)
  const HR_REVIEW_KEY = "hr_hub_reviewed_v1";
  const TRACKED_SECTIONS = ["hiring", "performance", "engagement", "policies"] as const;
  const [reviewedSections, setReviewedSections] = useState<Record<string, boolean>>(() => {
    try {
      const stored = localStorage.getItem(HR_REVIEW_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Auto-mark a section as reviewed when user opens its tab (skip "resources")
  useEffect(() => {
    if (!TRACKED_SECTIONS.includes(activeTab as typeof TRACKED_SECTIONS[number])) return;
    if (reviewedSections[activeTab]) return;
    const next = { ...reviewedSections, [activeTab]: true };
    setReviewedSections(next);
    try {
      localStorage.setItem(HR_REVIEW_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, [activeTab]);

  const resetReviewProgress = () => {
    setReviewedSections({});
    try {
      localStorage.removeItem(HR_REVIEW_KEY);
    } catch {
      // ignore
    }
    toast.success("HR Hub progress reset");
  };

  const reviewedCount = TRACKED_SECTIONS.filter((s) => reviewedSections[s]).length;
  const reviewProgressPct = Math.round((reviewedCount / TRACKED_SECTIONS.length) * 100);

  // Scroll to QR step when arriving with a #qr-step-N hash (e.g., from HR Lifecycle links)
  useEffect(() => {
    const hash = location.hash;
    if (!hash || !hash.startsWith("#qr-step-")) return;
    const id = hash.slice(1);
    // Wait for QR sections to render before scrolling
    const tryScroll = (attemptsLeft: number) => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        const n = parseInt(id.replace("qr-step-", ""), 10);
        if (!Number.isNaN(n)) setActiveQrStep(n);
      } else if (attemptsLeft > 0) {
        setTimeout(() => tryScroll(attemptsLeft - 1), 100);
      }
    };
    tryScroll(15);
  }, [location.hash, location.key]);

  // Scroll-spy: highlight the TOC chip for the QR step currently in view
  useEffect(() => {
    const sections = HR_QUICK_REFERENCE
      .map((_, i) => document.getElementById(`qr-step-${i + 1}`))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const id = visible[0].target.id; // qr-step-N
          const n = parseInt(id.replace("qr-step-", ""), 10);
          if (!Number.isNaN(n)) setActiveQrStep(n);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [qrSearch]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingTTS, setIsLoadingTTS] = useState(false);
  const { hasFeatureAccess, loading: subLoading } = useSubscription();
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();
  const { user } = useAuth();
  const { progress: qrProgress, upsertStep: upsertQrStep } = useHRLifecycleProgress();
  const isQrItemDone = (stepIdx: number, itemIdx: number) =>
    qrProgress.some((p) => p.step_id === `qr-step-${stepIdx + 1}-item-${itemIdx}` && p.completed);
  const toggleQrItem = (stepIdx: number, itemIdx: number, completed: boolean) => {
    if (!user) {
      toast.error("Sign in to save checklist progress");
      return;
    }
    upsertQrStep.mutate({ step_id: `qr-step-${stepIdx + 1}-item-${itemIdx}`, completed });
  };

  const hasBasicHR = hasFeatureAccess("sustaining_hr_hub_basic") || isDemoMode;
  const hasFullHR = hasFeatureAccess("sustaining_hr_hub_full") || isDemoMode;

  // Stop speech on unmount and handle navigation events
  useEffect(() => {
    const handleNavigation = (event: CustomEvent<{ tab: string }>) => {
      if (event.detail?.tab) {
        setResourceTab(event.detail.tab);
        setActiveTab("resources");
      }
    };

    window.addEventListener('hr-hub-navigate', handleNavigation as EventListener);

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      window.removeEventListener('hr-hub-navigate', handleNavigation as EventListener);
    };
  }, []);

  const handlePageTTS = useCallback(async () => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    setIsLoadingTTS(true);
    try {
      await waitForVoices();
      window.speechSynthesis.cancel();
      
      // Small delay after cancel for browser stability
      await new Promise(resolve => setTimeout(resolve, 100));

      const utterance = createNaturalUtterance(addNaturalPauses(PAGE_INTRO_TTS));

      utterance.onstart = () => {
        setIsLoadingTTS(false);
        setIsSpeaking(true);
      };
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = (e) => {
        console.error("TTS error:", e);
        setIsLoadingTTS(false);
        setIsSpeaking(false);
        toast.error("Audio playback failed");
      };

      window.speechSynthesis.speak(utterance);
      
      // Fallback: if onstart doesn't fire within 500ms, update state anyway
      setTimeout(() => {
        if (window.speechSynthesis.speaking) {
          setIsLoadingTTS(false);
          setIsSpeaking(true);
        }
      }, 500);
    } catch {
      setIsLoadingTTS(false);
      toast.error("Failed to initialize audio");
    }
  }, [isSpeaking]);

  const currentCategory = MAIN_CATEGORIES.find(c => c.id === activeTab);

  // Get all scenarios for the interactive tab
  const allScenarios = HR_HUB_TOPICS.flatMap(topic => 
    topic.scenarios.map(scenario => ({
      ...scenario,
      topicId: topic.id,
      topicTitle: topic.title
    }))
  );

  // Filter topics for current category (for resources view)
  const getTopicsForCategory = (categoryId: string) => {
    const category = MAIN_CATEGORIES.find(c => c.id === categoryId);
    if (!category) return [];
    return HR_HUB_TOPICS.filter(topic => category.topics.includes(topic.id));
  };

  const renderCategoryContent = (category: typeof MAIN_CATEGORIES[0]) => {
    const categoryTopics = HR_HUB_TOPICS.filter(topic => category.topics.includes(topic.id));
    
    return (
      <div className="space-y-6">
      <DemoDataBadge className="mb-4" />
        {/* Category Header Card with Gradient */}
        <Card className={cn(
          "border-l-4 overflow-hidden",
          category.borderColor
        )}>
          <div className={cn(
            "absolute inset-0 bg-gradient-to-r opacity-50 pointer-events-none",
            category.gradientFrom,
            category.gradientTo
          )} />
          <CardContent className="py-5 relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-14 h-14 rounded-xl flex items-center justify-center shadow-lg",
                  category.bgColor,
                  "ring-2 ring-white/10"
                )}>
                  <category.icon className={cn("w-7 h-7", category.color)} />
                </div>
                <div>
                  <h2 className={cn("text-xl font-bold", category.color)}>{category.label}</h2>
                  <p className="text-sm text-foreground">{category.description}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {category.highlights.map((highlight, idx) => (
                  <Badge 
                    key={idx} 
                    className={cn(
                      "gap-1.5 text-xs border-0",
                      category.badgeBg,
                      category.badgeText
                    )}
                  >
                    <highlight.icon className={cn("w-3 h-3", highlight.color)} />
                    {highlight.label}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Policies-specific CTA → Compliance Snapshot Dashboard */}
        {category.id === "policies" && (
          <Card className="border-violet-500/30 bg-gradient-to-r from-violet-500/10 via-purple-500/5 to-indigo-500/10 overflow-hidden">
            <CardContent className="py-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center shrink-0">
                    <Gauge className="w-5 h-5 text-violet-300" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold text-violet-200">
                        See how your policies score against compliance
                      </h4>
                      <Badge className="text-[10px] bg-violet-500/20 text-violet-300 border-0">
                        Snapshot Results
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Open the Compliance Dashboard to view per-domain results from your FocusOS™ Snapshot — Structure, Compliance, Accountability, Leadership, Excellence.
                    </p>
                  </div>
                </div>
                <Link
                  to="/compliance-dashboard?source=hr-policies-cta"
                  onClick={() => {
                    try {
                      const key = "cta_clicks_v1";
                      const stored = JSON.parse(localStorage.getItem(key) || "{}");
                      stored["hr-policies-to-compliance-dashboard"] = (stored["hr-policies-to-compliance-dashboard"] || 0) + 1;
                      localStorage.setItem(key, JSON.stringify(stored));
                      window.dispatchEvent(new CustomEvent("cta:click", { detail: { id: "hr-policies-to-compliance-dashboard" } }));
                      // eslint-disable-next-line no-console
                      console.log("[CTA] hr-policies → /compliance-dashboard", stored["hr-policies-to-compliance-dashboard"]);
                    } catch {
                      // ignore
                    }
                  }}
                  className="shrink-0"
                >
                  <Button size="sm" className="gap-1.5 bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 border-0 text-white">
                    View Snapshot Results
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Topic Cards */}
        <div className="space-y-4">
          {categoryTopics.map((topic) => {
            const isBasicTopic = BASIC_TOPICS.includes(topic.id);
            const isLocked = !hasFullHR && !isBasicTopic && !hasBasicHR;
            const needsUpgrade = hasBasicHR && !hasFullHR && !isBasicTopic;

            if (isLocked || needsUpgrade) {
              return (
                <Card key={topic.id} className="border-dashed border-2 border-muted-foreground/25 bg-muted/20">
                  <CardContent className="py-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                          <Lock className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <div>
                          <h4 className="font-medium text-muted-foreground">{topic.title}</h4>
                          <p className="text-xs text-muted-foreground/80">{topic.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className="text-xs gap-1 bg-purple-500/20 text-purple-300 border-0">
                          <Lock className="w-3 h-3" />
                          {needsUpgrade ? "Agency" : "Professional+"}
                        </Badge>
                        <Link to="/pricing">
                          <Button size="sm" className="gap-1.5 text-xs bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 border-0">
                            <Sparkles className="w-3 h-3" />
                            Upgrade
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            }

            return <HRTopicCard key={topic.id} topic={topic} />;
          })}
        </div>
      </div>
    );
  };

  return (
    <>
      <SEOHead
        title="HR Hub - Employee Relations Best Practices"
        description="Comprehensive HR guidance for DD agencies including background checks, recruiting, investigations, and performance management with interactive decision-making scenarios."
      />

      <div className="container max-w-6xl mx-auto py-6 px-4 space-y-6">
        {/* Hero Header with Gradient */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-xl bg-gradient-to-br from-purple-500/20 via-blue-500/10 to-pink-500/20 p-4 sm:p-6 border border-purple-500/20"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent pointer-events-none" />
          <div className="relative flex flex-col items-center sm:flex-row sm:items-center justify-between gap-4 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/25">
                <Briefcase className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent whitespace-nowrap">
                  HR Hub
                </h1>
                <p className="text-xs sm:text-sm mt-1 text-gray-400">
                  Employee relations for DD agencies
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={handlePageTTS}
                disabled={isLoadingTTS}
                className={cn(
                  "gap-2 shrink-0",
                  isSpeaking 
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600" 
                    : "bg-muted/50 hover:bg-muted text-foreground border border-purple-500/30"
                )}
              >
                {isLoadingTTS ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isSpeaking ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4 text-purple-400" />
                )}
                <span className="hidden sm:inline">{isLoadingTTS ? "Loading..." : isSpeaking ? "Stop Audio" : "Overview"}</span>
              </Button>
              
              {/* Demo Mode Toggle */}
              <div className={cn(
                "p-2 rounded-lg border flex items-center gap-2",
                isDemoMode ? 'bg-gold/10 border-gold/30' : 'bg-muted/30 border-border'
              )}>
                <FlaskConical className={cn("h-4 w-4 flex-shrink-0", isDemoMode ? 'text-gold' : 'text-muted-foreground')} />
                <span className="text-xs text-muted-foreground hidden sm:inline">Demo</span>
                <Switch 
                  checked={isDemoMode} 
                  onCheckedChange={(enabled) => enabled ? enableDemoMode() : disableDemoMode()}
                  className="data-[state=checked]:bg-gold"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Demo Mode Banner */}
        {isDemoMode && (
          <Card className="bg-gradient-to-r from-gold/10 to-amber-500/10 border-gold/30">
            <CardContent className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <FlaskConical className="h-4 w-4 text-gold flex-shrink-0" />
                  <span className="text-sm text-gold font-medium">
                    <span className="sm:hidden">Demo: {demoHRScenarios.totalPoints} pts</span>
                    <span className="hidden sm:inline">Demo Mode - {demoHRScenarios.completedScenarios.length} scenarios completed, {demoHRScenarios.totalPoints} points</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                    <RefreshCw className="h-3 w-3 sm:mr-1" />
                    <span className="hidden sm:inline">Refresh</span>
                  </Button>
                  <Button variant="outline" size="sm" onClick={disableDemoMode}>
                    <X className="h-3 w-3 sm:mr-1" />
                    <span className="hidden sm:inline">Exit</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick-Start Checklist — guided first-tools sequence */}
        <HRQuickStartChecklist />

        {/* HR Sub-Tools Quick Links — ordered by employee lifecycle: Recruit → Onboard → Certify → Organize → Benchmark */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Link to="/staffing-tools" className="group">
            <Card className="border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 transition-colors cursor-pointer">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-indigo-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-indigo-300 group-hover:text-indigo-200 transition-colors">Staffing Tools</h3>
                  <p className="text-xs text-muted-foreground truncate">Salary benchmarks & recruitment</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/staff-onboarding" className="group">
            <Card className="border-green-500/20 bg-green-500/5 hover:bg-green-500/10 transition-colors cursor-pointer">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <UserPlus className="w-5 h-5 text-green-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-green-300 group-hover:text-green-200 transition-colors">Staff Onboarding</h3>
                  <p className="text-xs text-muted-foreground truncate">New hire checklists & setup</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/certifications" className="group">
            <Card className="border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 transition-colors cursor-pointer">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                  <FileCheck className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-emerald-300 group-hover:text-emerald-200 transition-colors">Certifications</h3>
                  <p className="text-xs text-muted-foreground truncate">Staff certification tracking</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/teams" className="group">
            <Card className="border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 transition-colors cursor-pointer">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-blue-300 group-hover:text-blue-200 transition-colors">Teams</h3>
                  <p className="text-xs text-muted-foreground truncate">Team management & roles</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/dsp-analytics?tab=survey" className="group">
            <Card className="border-violet-500/20 bg-violet-500/5 hover:bg-violet-500/10 transition-colors cursor-pointer">
              <CardContent className="py-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
                  <Stethoscope className="w-5 h-5 text-violet-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-violet-300 group-hover:text-violet-200 transition-colors">DSP Survey</h3>
                  <p className="text-xs text-muted-foreground truncate">Compensation & workforce data</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Quick Reference Panel with Color Coding */}
        <Card className="bg-gradient-to-r from-slate-800/50 to-slate-900/30 border-cyan-500/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-cyan-500/20 flex items-center justify-center">
                  <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <span className="text-cyan-400">Quick Reference Guides</span>
              </CardTitle>
              <button
                type="button"
                onClick={() => setQrCollapsed((c) => !c)}
                className="shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-md text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 transition-colors"
                aria-expanded={!qrCollapsed}
                aria-controls="quick-reference-guides-content"
                aria-label={qrCollapsed ? "Expand Quick Reference Guides" : "Collapse Quick Reference Guides"}
                title={qrCollapsed ? "Expand" : "Collapse"}
              >
                {qrCollapsed ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronUp className="w-4 h-4" />
                )}
              </button>
            </div>
          </CardHeader>
          {!qrCollapsed && (
          <CardContent id="quick-reference-guides-content" className="pt-0">
            {/* Search box */}
            <div className="mb-3 relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                value={qrSearch}
                onChange={(e) => setQrSearch(e.target.value)}
                placeholder='Search guides — try "I-9", "Rapback", "training"…'
                className="w-full bg-white/5 border border-white/10 rounded-md text-xs pl-8 pr-8 py-2 text-white placeholder:text-muted-foreground focus:outline-none focus:border-cyan-500/50"
                aria-label="Search Quick Reference Guides"
              />
              {qrSearch && (
                <button
                  onClick={() => setQrSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {(() => {
              const q = qrSearch.trim().toLowerCase();
              const matchText = (s: string) => s.toLowerCase().includes(q);
              const itemText = (item: any) => (typeof item === 'object' ? item.text : item) as string;
              const guideMatches = (g: typeof HR_QUICK_REFERENCE[number]) => {
                if (!q) return true;
                if (matchText(g.title)) return true;
                if (g.note && matchText(g.note)) return true;
                if (g.items.some((it) => matchText(itemText(it)))) return true;
                if (g.references?.some((r) => matchText(r.label))) return true;
                return false;
              };
              const filteredIndices = HR_QUICK_REFERENCE
                .map((g, i) => ({ g, i }))
                .filter(({ g }) => guideMatches(g));

              return (
                <>
                  {/* Clickable Table of Contents */}
                  <div className="mb-4 pb-3 border-b border-white/10">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
                      {q ? `${filteredIndices.length} match${filteredIndices.length === 1 ? '' : 'es'}` : 'Jump to'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {filteredIndices.map(({ g: guide, i: idx }) => {
                        const isRR = guide.title.includes("Record Retention");
                        const tocColors = ["text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/30", "text-blue-400 hover:bg-blue-500/20 border-blue-500/30", "text-violet-400 hover:bg-violet-500/20 border-violet-500/30", "text-amber-400 hover:bg-amber-500/20 border-amber-500/30", "text-cyan-400 hover:bg-cyan-500/20 border-cyan-500/30", "text-rose-400 hover:bg-rose-500/20 border-rose-500/30"];
                        const chipColor = isRR ? "text-orange-400 hover:bg-orange-500/20 border-orange-500/30" : tocColors[idx % tocColors.length];
                        const isActive = activeQrStep === idx + 1 && !q;
                        return (
                          <a
                            key={idx}
                            href={`#qr-step-${idx + 1}`}
                            onClick={(e) => {
                              e.preventDefault();
                              document.getElementById(`qr-step-${idx + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }}
                            aria-current={isActive ? "true" : undefined}
                            className={cn(
                              "text-[11px] px-2.5 py-1 rounded-full border bg-white/5 transition-colors",
                              chipColor,
                              isActive && "ring-2 ring-offset-1 ring-offset-background ring-current bg-white/10 font-semibold"
                            )}
                          >
                            {guide.title}
                          </a>
                        );
                      })}
                      {filteredIndices.length === 0 && (
                        <span className="text-[11px] text-muted-foreground italic">No guides match "{qrSearch}"</span>
                      )}
                    </div>
                  </div>
                  <div className="grid md:grid-cols-3 gap-3">
                    {filteredIndices.map(({ g: guide, i: idx }) => {
                // Special styling for Record Retention Requirements
                const isRecordRetention = guide.title.includes("Record Retention");
                const colors = ["text-emerald-400", "text-blue-400", "text-violet-400", "text-amber-400", "text-cyan-400", "text-rose-400"];
                const bgColors = ["bg-emerald-500/10", "bg-blue-500/10", "bg-violet-500/10", "bg-amber-500/10", "bg-cyan-500/10", "bg-rose-500/10"];
                const cardColor = isRecordRetention ? "text-orange-400" : colors[idx % colors.length];
                const cardBgColor = isRecordRetention ? "bg-orange-500/10" : bgColors[idx % bgColors.length];
                
                return (
                  <div key={idx} id={`qr-step-${idx + 1}`} className={cn("space-y-2 p-3 rounded-lg scroll-mt-24", cardBgColor)}>
                    <div className="flex items-center gap-2 justify-between">
                      <div className="flex items-center gap-2">
                        <h5 className={cn("text-xs font-semibold", cardColor)}>{guide.title}</h5>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              onClick={async (e) => {
                                e.stopPropagation();
                                const url = `${window.location.origin}${window.location.pathname}#qr-step-${idx + 1}`;
                                try {
                                  await navigator.clipboard.writeText(url);
                                  toast.success(`Link to "${guide.title}" copied`);
                                } catch {
                                  toast.error("Could not copy link");
                                }
                              }}
                              className={cn("opacity-60 hover:opacity-100 transition-opacity", cardColor)}
                              aria-label={`Copy link to ${guide.title}`}
                            >
                              <Link2 className="w-3.5 h-3.5" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs">Copy link to this step</TooltipContent>
                        </Tooltip>
                        {/* References moved to tooltip for Record Retention */}
                        {isRecordRetention && guide.references && guide.references.length > 0 && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button className="text-orange-400 hover:text-orange-300 transition-colors">
                                <Info className="w-3.5 h-3.5" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="right" className="max-w-xs text-xs">
                              <div className="space-y-1.5">
                                <p className="font-medium text-foreground">References</p>
                                {guide.references.map((ref, refIdx) => (
                                  <a
                                    key={refIdx}
                                    href={ref.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-orange-400 transition-colors"
                                  >
                                    <span>{ref.label}</span>
                                  </a>
                                ))}
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                      {(() => {
                        const total = guide.items.length;
                        const done = guide.items.filter((_, i) => isQrItemDone(idx, i)).length;
                        return (
                          <span className={cn("text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5", done === total ? cardColor : "text-muted-foreground")}>
                            {done}/{total}
                          </span>
                        );
                      })()}
                    </div>
                    <ul className="space-y-1.5">
                      {guide.items.map((item, itemIdx) => {
                        const isObject = typeof item === 'object';
                        const text = isObject ? item.text : item;
                        const reference = isObject ? item.reference : undefined;
                        const referenceUrl = isObject ? item.referenceUrl : undefined;
                        const checked = isQrItemDone(idx, itemIdx);

                        return (
                          <li key={itemIdx} className="text-xs text-white flex items-start gap-2">
                            <Checkbox
                              id={`qr-${idx}-${itemIdx}`}
                              checked={checked}
                              onCheckedChange={(v) => toggleQrItem(idx, itemIdx, v === true)}
                              className="mt-0.5 shrink-0"
                            />
                            <label
                              htmlFor={`qr-${idx}-${itemIdx}`}
                              className={cn("cursor-pointer flex-1", checked && "line-through opacity-60")}
                            >
                              <span className={cn("font-medium mr-1", cardColor)}>{itemIdx + 1}.</span>
                              {text}
                              {reference && referenceUrl && (
                                <a
                                  href={referenceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="ml-1 text-amber-400 hover:text-amber-300 hover:underline text-[10px]"
                                >
                                  ({reference})
                                </a>
                              )}
                            </label>
                          </li>
                        );
                      })}
                    </ul>

                    {guide.note && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button className={cn("flex items-center gap-1 text-[10px] hover:opacity-80 mt-2 pt-2 border-t border-white/10 transition-colors", isRecordRetention ? "text-orange-400" : "text-violet-400")}>
                            <Info className="w-3 h-3" />
                            <span>File Policy</span>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom" className="max-w-xs text-xs">
                          <p>{guide.note}</p>
                        </TooltipContent>
                      </Tooltip>
                    )}
                    {/* Source links — exact compliance resources for this step */}
                    {guide.references && guide.references.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-white/10 space-y-1">
                        <span className={cn("text-[10px] font-semibold uppercase tracking-wider", cardColor)}>Source links</span>
                        {guide.references.map((ref, refIdx) => (
                          <a
                            key={refIdx}
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-[10px] text-amber-400 hover:text-amber-300 hover:underline truncate"
                          >
                            ↗ {ref.label}
                          </a>
                        ))}
                      </div>
                    )}
                    {/* Step 1: detailed how-to instructions */}
                    {idx === 0 && <BackgroundCheckHowTo />}
                  </div>
                );
              })}
                  </div>
                </>
              );
            })()}
          </CardContent>
          )}
        </Card>

        {/* Section Review Progress */}
        <Card className="bg-gradient-to-r from-purple-500/5 to-pink-500/5 border-purple-500/20">
          <CardContent className="py-4 space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
                <span className="text-sm font-medium text-purple-300">Your HR Hub Progress</span>
                <Badge className="text-[10px] bg-purple-500/20 text-purple-300 border-0">
                  {reviewedCount} / {TRACKED_SECTIONS.length} reviewed
                </Badge>
              </div>
              {reviewedCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetReviewProgress}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1.5"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </Button>
              )}
            </div>
            <Progress value={reviewProgressPct} className="h-1.5" />
            <div className="flex flex-wrap gap-2">
              {MAIN_CATEGORIES.map((cat) => {
                const reviewed = !!reviewedSections[cat.id];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveTab(cat.id)}
                    className={cn(
                      "flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border transition-colors",
                      reviewed
                        ? cn(cat.badgeBg, cat.badgeText, "border-transparent")
                        : "bg-muted/30 text-muted-foreground border-border hover:bg-muted/50"
                    )}
                    aria-label={`${cat.label} ${reviewed ? "reviewed" : "not reviewed"}`}
                  >
                    {reviewed ? (
                      <CheckCircle2 className={cn("w-3 h-3", cat.color)} />
                    ) : (
                      <cat.icon className={cn("w-3 h-3", cat.color)} />
                    )}
                    <span>{cat.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4 h-auto bg-muted/50 p-1 flex w-full overflow-x-auto sm:grid sm:grid-cols-6 scrollbar-none">
            {MAIN_CATEGORIES.map((category) => (
              <TabsTrigger 
                key={category.id} 
                value={category.id} 
                className={cn(
                  "gap-2 py-2.5 transition-all shrink-0 sm:shrink",
                  "data-[state=active]:shadow-md",
                  category.id === "hiring" && "data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-300",
                  category.id === "performance" && "data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-300",
                  category.id === "policies" && "data-[state=active]:bg-violet-500/20 data-[state=active]:text-violet-300",
                  category.id === "engagement" && "data-[state=active]:bg-rose-500/20 data-[state=active]:text-rose-300"
                )}
              >
                <category.icon className={cn("w-4 h-4", category.color)} />
                <span className="whitespace-nowrap">
                  <span className="hidden sm:inline">{category.label}</span>
                  <span className="sm:hidden">{category.shortLabel}</span>
                </span>
              </TabsTrigger>
            ))}
            <TabsTrigger 
              value="resources" 
              className="gap-2 py-2.5 shrink-0 sm:shrink data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300 data-[state=active]:shadow-md"
            >
              <FolderOpen className="w-4 h-4 text-amber-400" />
              <span className="whitespace-nowrap">HR Tools</span>
            </TabsTrigger>
          </TabsList>

          {/* Category Content Tabs */}
          {MAIN_CATEGORIES.map((category) => (
            <TabsContent key={category.id} value={category.id} className="space-y-4">
              {renderCategoryContent(category)}
            </TabsContent>
          ))}

          {/* HR Resources Tab */}
          <TabsContent value="resources" className="space-y-4" id="hr-tools-section">
            <Card className="border-l-4 border-amber-400 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 to-orange-500/10 opacity-50 pointer-events-none" />
              <CardContent className="py-5 relative">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/25">
                    <FolderOpen className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-amber-400">HR Tools</h2>
                    <p className="text-sm text-foreground">
                      Topic guides, interactive scenarios, forms, and templates
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Resource Sub-Tabs with Colors */}
            <Tabs value={resourceTab} onValueChange={setResourceTab}>
              <TabsList className="grid w-full grid-cols-4 mb-4 bg-muted/50 p-1">
                {RESOURCE_TABS.map((tab) => (
                  <TabsTrigger 
                    key={tab.id} 
                    value={tab.id} 
                    className={cn(
                      "gap-2 transition-all",
                      tab.id === "topics" && "data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300",
                      tab.id === "scenarios" && "data-[state=active]:bg-green-500/20 data-[state=active]:text-green-300",
                      tab.id === "forms" && "data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-300",
                      tab.id === "letters" && "data-[state=active]:bg-rose-500/20 data-[state=active]:text-rose-300"
                    )}
                  >
                    <tab.icon className={cn("w-4 h-4", tab.color)} />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.shortLabel}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {/* Topic Guides */}
              <TabsContent value="topics" className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Badge className="text-xs bg-cyan-500/20 text-cyan-300 border-0">
                    {HR_HUB_TOPICS.length} Topics
                  </Badge>
                  <span className="text-sm text-foreground">
                    Comprehensive HR guidance across all categories
                  </span>
                </div>

                {MAIN_CATEGORIES.map((category) => {
                  const categoryFormInfo = CATEGORY_FORM_MAPPING[category.id];
                  return (
                    <div key={category.id} className="space-y-3">
                      <div className={cn("flex items-center justify-between p-2 rounded-lg", category.bgColor)}>
                        <div className="flex items-center gap-2">
                          <category.icon className={cn("w-5 h-5", category.color)} />
                          <h3 className={cn("text-sm font-semibold", category.color)}>{category.label}</h3>
                        </div>
                        {categoryFormInfo && (
                          <button
                            onClick={() => setResourceTab("forms")}
                            className="flex items-center gap-1.5 text-xs text-orange-400 hover:text-orange-300 transition-colors"
                          >
                            <ClipboardList className="w-3.5 h-3.5" />
                            <span>{categoryFormInfo.label}</span>
                          </button>
                        )}
                      </div>
                      <div className="space-y-3 pl-2 border-l-2 ml-2" style={{ borderColor: `var(--${category.color.replace('text-', '').split('-')[0]}-500)` }}>
                        {getTopicsForCategory(category.id).map((topic) => {
                          const isBasicTopic = BASIC_TOPICS.includes(topic.id);
                          const isLocked = !hasFullHR && !isBasicTopic && !hasBasicHR;

                          if (isLocked) {
                            return (
                              <Card key={topic.id} className="border-dashed border-2 border-muted-foreground/25 bg-muted/20 ml-4">
                                <CardContent className="py-4">
                                  <div className="flex items-center gap-3">
                                    <Lock className="w-4 h-4 text-muted-foreground" />
                                    <span className="text-sm text-foreground">{topic.title}</span>
                                    <Badge className="text-xs ml-auto bg-purple-500/20 text-purple-300 border-0">Locked</Badge>
                                  </div>
                                </CardContent>
                              </Card>
                            );
                          }

                          return <div key={topic.id} className="ml-4"><HRTopicCard topic={topic} /></div>;
                        })}
                      </div>
                    </div>
                  );
                })}
              </TabsContent>

              {/* Scenarios */}
              <TabsContent value="scenarios" className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Badge className="text-xs bg-green-500/20 text-green-300 border-0">
                    {allScenarios.length} Scenarios
                  </Badge>
                  <span className="text-sm text-foreground">
                    Practice HR decision-making with interactive scenarios
                  </span>
                </div>

                <Accordion type="multiple" className="space-y-3">
                  {MAIN_CATEGORIES.map((category) => {
                    const categoryScenarios = allScenarios.filter(s => category.topics.includes(s.topicId));
                    const categoryFormInfo = CATEGORY_FORM_MAPPING[category.id];
                    if (categoryScenarios.length === 0) return null;
                    
                    return (
                      <AccordionItem 
                        key={category.id} 
                        value={category.id}
                        className={cn("border rounded-lg overflow-hidden", category.borderColor)}
                      >
                        <AccordionTrigger className={cn("px-4 py-3 hover:no-underline", category.bgColor)}>
                          <div className="flex items-center gap-3 flex-1">
                            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", category.bgColor)}>
                              <category.icon className={cn("w-4 h-4", category.color)} />
                            </div>
                            <span className={cn("font-semibold", category.color)}>{category.label}</span>
                            <Badge className={cn("text-xs border-0", category.badgeBg, category.badgeText)}>
                              {categoryScenarios.length} scenarios
                            </Badge>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-4 pb-4 pt-2 space-y-4">
                          {/* Related Forms Link */}
                          {categoryFormInfo && (
                            <button
                              onClick={() => setResourceTab("forms")}
                              className="flex items-center gap-2 text-xs text-orange-400 hover:text-orange-300 transition-colors bg-orange-500/10 px-3 py-2 rounded-lg w-fit"
                            >
                              <ClipboardList className="w-3.5 h-3.5" />
                              <span>View {categoryFormInfo.label}</span>
                            </button>
                          )}
                          <div className="grid md:grid-cols-2 gap-4">
                            {categoryScenarios.map((scenario) => {
                              const isBasicTopic = BASIC_TOPICS.includes(scenario.topicId);
                              const isLocked = !hasFullHR && !isBasicTopic && !hasBasicHR;

                              if (isLocked) {
                                return (
                                  <Card key={scenario.id} className="border-dashed border-2 border-muted-foreground/25 bg-muted/20">
                                    <CardContent className="py-4">
                                      <div className="flex items-center gap-3">
                                        <Lock className="w-4 h-4 text-muted-foreground" />
                                        <div className="flex-1 min-w-0">
                                          <h4 className="font-medium text-muted-foreground text-sm truncate">{scenario.title}</h4>
                                          <p className="text-xs text-muted-foreground/80">{scenario.topicTitle}</p>
                                        </div>
                                        <Badge className="text-xs bg-purple-500/20 text-purple-300 border-0 shrink-0">Locked</Badge>
                                      </div>
                                    </CardContent>
                                  </Card>
                                );
                              }

                              return (
                                <HRDecisionTree
                                  key={scenario.id}
                                  scenario={scenario}
                                  topicTitle={scenario.topicTitle}
                                />
                              );
                            })}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              </TabsContent>

              {/* Forms & Templates */}
              <TabsContent value="forms" className="space-y-4">
                <HRFormsTemplates />
              </TabsContent>

              {/* Separation Letters */}
              <TabsContent value="letters" className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Badge className="text-xs bg-rose-500/20 text-rose-300 border-0">
                    5 Templates
                  </Badge>
                  <span className="text-sm text-foreground">
                    Professional separation letters for various termination scenarios
                  </span>
                </div>
                <TerminationLetterTemplates />
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>

        {/* Attribution with Color */}
        <Card className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-500/20">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4 text-indigo-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-indigo-300">Content Inspired By</p>
                <p className="text-xs text-muted-foreground mt-1">
                  <em className="text-indigo-200/80">"Harmony in the Hustle: Reimagining Employee Relations for the Modern Workforce"</em> by Dr. Lyman A. Montgomery, PhD.
                  The scenarios and principles in this section are adapted from Dr. Montgomery's 25+ years of employee relations experience.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
