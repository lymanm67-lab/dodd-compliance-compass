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
  ClipboardList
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

const TOPIC_CATEGORIES = [
  {
    id: "hiring",
    label: "Hiring & Onboarding",
    topics: ["background-checks", "recruiting", "interviewing"],
    icon: <Users className="w-4 h-4" />
  },
  {
    id: "management",
    label: "Performance Management",
    topics: ["investigations", "due-process", "documentation"],
    icon: <FileText className="w-4 h-4" />
  },
  {
    id: "compliance",
    label: "Policies & Procedures",
    topics: ["hr-policies", "sop-creation", "termination"],
    icon: <Shield className="w-4 h-4" />
  }
];

const PAGE_INTRO_TTS = `Welcome to the HR Hub, your comprehensive resource for human resources best practices in developmental disabilities services. This section covers everything from background checks and recruiting, to workplace investigations and proper documentation. Each topic includes real-world scenarios where you can practice decision-making, plus expert guidance from Dr. Lyman Montgomery's twenty-five years of employee relations experience. Select a category to explore topics, or try an interactive scenario to test your HR knowledge.`;

export default function HRHubPage() {
  const [activeTab, setActiveTab] = useState<"topics" | "scenarios" | "forms" | "templates">("topics");
  const [activeCategory, setActiveCategory] = useState("hiring");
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

  const currentCategory = TOPIC_CATEGORIES.find(c => c.id === activeCategory);

  // Get all scenarios for the interactive tab
  const allScenarios = HR_HUB_TOPICS.flatMap(topic => 
    topic.scenarios.map(scenario => ({
      ...scenario,
      topicId: topic.id,
      topicTitle: topic.title
    }))
  );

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
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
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
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "topics" | "scenarios" | "forms" | "templates")}>
          <TabsList className="grid w-full grid-cols-4 mb-4">
            <TabsTrigger value="topics" className="gap-2">
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Topic Guides</span>
              <span className="sm:hidden">Guides</span>
            </TabsTrigger>
            <TabsTrigger value="scenarios" className="gap-2">
              <PlayCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Scenarios</span>
              <span className="sm:hidden">Scenarios</span>
            </TabsTrigger>
            <TabsTrigger value="forms" className="gap-2">
              <ClipboardList className="w-4 h-4" />
              <span className="hidden sm:inline">Forms & Templates</span>
              <span className="sm:hidden">Forms</span>
            </TabsTrigger>
            <TabsTrigger value="templates" className="gap-2">
              <UserMinus className="w-4 h-4" />
              <span className="hidden sm:inline">Separation Letters</span>
              <span className="sm:hidden">Letters</span>
            </TabsTrigger>
          </TabsList>

          {/* Topics Tab */}
          <TabsContent value="topics" className="space-y-4">
            <Tabs value={activeCategory} onValueChange={setActiveCategory}>
              <TabsList className="grid w-full grid-cols-3 mb-4">
                {TOPIC_CATEGORIES.map((category) => (
                  <TabsTrigger
                    key={category.id}
                    value={category.id}
                    className="flex items-center gap-2 text-xs sm:text-sm"
                  >
                    {category.icon}
                    <span className="hidden sm:inline">{category.label}</span>
                    <span className="sm:hidden">{category.label.split(' ')[0]}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {TOPIC_CATEGORIES.map((category) => (
                <TabsContent key={category.id} value={category.id} className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {HR_HUB_TOPICS.filter(t => category.topics.includes(t.id)).length} Topics
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {category.label} best practices and scenarios
                    </span>
                  </div>

                  {HR_HUB_TOPICS
                    .filter(topic => category.topics.includes(topic.id))
                    .map((topic) => {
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
                </TabsContent>
              ))}
            </Tabs>
          </TabsContent>

          {/* Interactive Scenarios Tab */}
          <TabsContent value="scenarios" className="space-y-6">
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
                const topic = HR_HUB_TOPICS.find(t => t.id === scenario.topicId);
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

          {/* Forms & Templates Tab */}
          <TabsContent value="forms" className="space-y-4">
            <HRFormsTemplates />
          </TabsContent>

          {/* Termination Letter Templates Tab */}
          <TabsContent value="templates" className="space-y-4">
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
