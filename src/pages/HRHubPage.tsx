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
  ClipboardCheck
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HRTopicCard } from "@/components/hr-hub/HRTopicCard";
import { HRDecisionTree } from "@/components/hr-hub/HRDecisionTree";
import { TerminationLetterTemplates } from "@/components/hr-hub/TerminationLetterTemplates";
import { HRFormsTemplates } from "@/components/hr-hub/HRFormsTemplates";
import { HR_HUB_TOPICS, HR_QUICK_REFERENCE } from "@/data/hrHubData";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { toast } from "sonner";
import { useSubscription } from "@/hooks/useSubscription";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { AppLayout } from "@/components/AppLayout";
import { SEOHead } from "@/components/SEOHead";

// Basic topics available at Professional tier
const BASIC_TOPICS = ["background-checks", "recruiting", "interviewing", "hr-policies"];

// Main workflow categories
const MAIN_CATEGORIES = [
  {
    id: "hiring",
    label: "Hiring & Onboarding",
    shortLabel: "Hiring",
    description: "Recruitment, background checks, and new hire integration",
    icon: UserPlus,
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    topics: ["background-checks", "recruiting", "interviewing"],
    highlights: [
      { icon: Search, label: "Background Checks" },
      { icon: Users, label: "Recruiting Best Practices" },
      { icon: CheckCircle2, label: "Interview Techniques" }
    ]
  },
  {
    id: "performance",
    label: "Performance Management",
    shortLabel: "Performance",
    description: "Documentation, evaluations, and workplace investigations",
    icon: TrendingUp,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    topics: ["investigations", "due-process", "documentation"],
    highlights: [
      { icon: FileCheck, label: "Documentation Standards" },
      { icon: Scale, label: "Due Process" },
      { icon: AlertTriangle, label: "Investigations" }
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
    topics: ["hr-policies", "sop-creation", "termination"],
    highlights: [
      { icon: ClipboardCheck, label: "Policy Development" },
      { icon: FileText, label: "SOP Creation" },
      { icon: UserMinus, label: "Termination Procedures" }
    ]
  }
];

// HR Resources sub-tabs
const RESOURCE_TABS = [
  { id: "topics", label: "Topic Guides", shortLabel: "Guides", icon: BookOpen },
  { id: "scenarios", label: "Scenarios", shortLabel: "Scenarios", icon: PlayCircle },
  { id: "forms", label: "Forms & Templates", shortLabel: "Forms", icon: ClipboardList },
  { id: "letters", label: "Separation Letters", shortLabel: "Letters", icon: UserMinus }
];

const PAGE_INTRO_TTS = `Welcome to the HR Hub, your comprehensive resource for human resources best practices in developmental disabilities services. This section covers everything from background checks and recruiting, to workplace investigations and proper documentation. Each topic includes real-world scenarios where you can practice decision-making, plus expert guidance from Dr. Lyman Montgomery's twenty-five years of employee relations experience. Select a category to explore topics, or try an interactive scenario to test your HR knowledge.`;

export default function HRHubPage() {
  const [activeTab, setActiveTab] = useState("hiring");
  const [resourceTab, setResourceTab] = useState("topics");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingTTS, setIsLoadingTTS] = useState(false);
  const { hasFeatureAccess, loading: subLoading } = useSubscription();

  const hasBasicHR = hasFeatureAccess("sustaining_hr_hub_basic");
  const hasFullHR = hasFeatureAccess("sustaining_hr_hub_full");

  // Stop speech on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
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

      const utterance = createNaturalUtterance(addNaturalPauses(PAGE_INTRO_TTS));

      utterance.onstart = () => {
        setIsLoadingTTS(false);
        setIsSpeaking(true);
      };
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => {
        setIsLoadingTTS(false);
        setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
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
        {/* Category Header Card */}
        <Card className={cn("border-l-4", category.color.replace("text-", "border-"))}>
          <CardContent className="py-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", category.bgColor)}>
                  <category.icon className={cn("w-6 h-6", category.color)} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{category.label}</h2>
                  <p className="text-sm text-muted-foreground">{category.description}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {category.highlights.map((highlight, idx) => (
                  <Badge key={idx} variant="secondary" className="gap-1.5 text-xs">
                    <highlight.icon className="w-3 h-3" />
                    {highlight.label}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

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
                        <Badge variant="secondary" className="text-xs gap-1">
                          <Lock className="w-3 h-3" />
                          {needsUpgrade ? "Agency" : "Professional+"}
                        </Badge>
                        <Link to="/pricing">
                          <Button size="sm" variant="outline" className="gap-1.5 text-xs">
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
    <AppLayout>
      <SEOHead
        title="HR Hub - Employee Relations Best Practices"
        description="Comprehensive HR guidance for DD agencies including background checks, recruiting, investigations, and performance management with interactive decision-making scenarios."
      />

      <div className="container max-w-6xl mx-auto py-6 px-4 space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-purple-400" />
              </div>
              HR Hub
            </h1>
            <p className="text-muted-foreground mt-1">
              Employee relations best practices for DD agencies
            </p>
          </div>

          <Button
            onClick={handlePageTTS}
            disabled={isLoadingTTS}
            variant={isSpeaking ? "default" : "outline"}
            className="gap-2 shrink-0"
          >
            {isLoadingTTS ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isSpeaking ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
            {isLoadingTTS ? "Loading..." : isSpeaking ? "Stop Audio" : "Listen to Overview"}
          </Button>
        </motion.div>

        {/* Quick Reference Panel */}
        <Card className="bg-gradient-to-r from-muted/50 to-muted/30 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" />
              Quick Reference Guides
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid md:grid-cols-3 gap-4">
              {HR_QUICK_REFERENCE.map((guide, idx) => (
                <div key={idx} className="space-y-2">
                  <h5 className="text-xs font-semibold text-primary">{guide.title}</h5>
                  <ol className="space-y-1">
                    {guide.items.map((item, itemIdx) => (
                      <li key={itemIdx} className="text-xs text-muted-foreground flex items-start gap-1.5">
                        <span className="text-primary font-medium shrink-0">{itemIdx + 1}.</span>
                        {item}
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 mb-4 h-auto">
            {MAIN_CATEGORIES.map((category) => (
              <TabsTrigger 
                key={category.id} 
                value={category.id} 
                className="gap-2 py-2.5 data-[state=active]:bg-primary/10"
              >
                <category.icon className={cn("w-4 h-4", category.color)} />
                <span className="hidden sm:inline">{category.label}</span>
                <span className="sm:hidden">{category.shortLabel}</span>
              </TabsTrigger>
            ))}
            <TabsTrigger 
              value="resources" 
              className="gap-2 py-2.5 data-[state=active]:bg-amber-500/10"
            >
              <FolderOpen className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">HR Resources</span>
              <span className="sm:hidden">Resources</span>
            </TabsTrigger>
          </TabsList>

          {/* Category Content Tabs */}
          {MAIN_CATEGORIES.map((category) => (
            <TabsContent key={category.id} value={category.id} className="space-y-4">
              {renderCategoryContent(category)}
            </TabsContent>
          ))}

          {/* HR Resources Tab */}
          <TabsContent value="resources" className="space-y-4">
            <Card className="border-l-4 border-amber-400">
              <CardContent className="py-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                    <FolderOpen className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">HR Resources</h2>
                    <p className="text-sm text-muted-foreground">
                      Topic guides, interactive scenarios, forms, and templates
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Resource Sub-Tabs */}
            <Tabs value={resourceTab} onValueChange={setResourceTab}>
              <TabsList className="grid w-full grid-cols-4 mb-4">
                {RESOURCE_TABS.map((tab) => (
                  <TabsTrigger key={tab.id} value={tab.id} className="gap-2">
                    <tab.icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.shortLabel}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {/* Topic Guides */}
              <TabsContent value="topics" className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="secondary" className="text-xs">
                    {HR_HUB_TOPICS.length} Topics
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Comprehensive HR guidance across all categories
                  </span>
                </div>

                {MAIN_CATEGORIES.map((category) => (
                  <div key={category.id} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <category.icon className={cn("w-4 h-4", category.color)} />
                      <h3 className="text-sm font-semibold">{category.label}</h3>
                    </div>
                    <div className="space-y-3 pl-6">
                      {getTopicsForCategory(category.id).map((topic) => {
                        const isBasicTopic = BASIC_TOPICS.includes(topic.id);
                        const isLocked = !hasFullHR && !isBasicTopic && !hasBasicHR;

                        if (isLocked) {
                          return (
                            <Card key={topic.id} className="border-dashed border-2 border-muted-foreground/25 bg-muted/20">
                              <CardContent className="py-4">
                                <div className="flex items-center gap-3">
                                  <Lock className="w-4 h-4 text-muted-foreground" />
                                  <span className="text-sm text-muted-foreground">{topic.title}</span>
                                  <Badge variant="secondary" className="text-xs ml-auto">Locked</Badge>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        }

                        return <HRTopicCard key={topic.id} topic={topic} />;
                      })}
                    </div>
                  </div>
                ))}
              </TabsContent>

              {/* Scenarios */}
              <TabsContent value="scenarios" className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="secondary" className="text-xs">
                    {allScenarios.length} Scenarios
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Practice HR decision-making with interactive scenarios
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {allScenarios.map((scenario) => {
                    const isBasicTopic = BASIC_TOPICS.includes(scenario.topicId);
                    const isLocked = !hasFullHR && !isBasicTopic && !hasBasicHR;

                    if (isLocked) {
                      return (
                        <Card key={scenario.id} className="border-dashed border-2 border-muted-foreground/25 bg-muted/20">
                          <CardContent className="py-6">
                            <div className="flex items-center gap-3">
                              <Lock className="w-5 h-5 text-muted-foreground" />
                              <div>
                                <h4 className="font-medium text-muted-foreground text-sm">{scenario.title}</h4>
                                <p className="text-xs text-muted-foreground/80">{scenario.topicTitle}</p>
                              </div>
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
              </TabsContent>

              {/* Forms & Templates */}
              <TabsContent value="forms" className="space-y-4">
                <HRFormsTemplates />
              </TabsContent>

              {/* Separation Letters */}
              <TabsContent value="letters" className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="secondary" className="text-xs">
                    5 Templates
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Professional separation letters for various termination scenarios
                  </span>
                </div>
                <TerminationLetterTemplates />
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>

        {/* Attribution */}
        <Card className="bg-muted/30 border-dashed">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <BookOpen className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Content Inspired By</p>
                <p className="text-xs text-muted-foreground mt-1">
                  <em>"Harmony in the Hustle: Reimagining Employee Relations for the Modern Workforce"</em> by Dr. Lyman A. Montgomery, PhD.
                  The scenarios and principles in this section are adapted from Dr. Montgomery's 25+ years of employee relations experience.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
