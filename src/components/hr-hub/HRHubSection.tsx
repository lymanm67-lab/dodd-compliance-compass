import { useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Shield,
  FileText,
  Search,
  TrendingUp,
  AlertCircle,
  BookOpen,
  ChevronRight,
  ChevronDown,
  Lock,
  Sparkles,
  FolderArchive,
  ExternalLink,
  Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HRTopicCard } from "./HRTopicCard";
import { HR_HUB_TOPICS, HR_DEMO_SCENARIOS, HR_QUICK_REFERENCE } from "@/data/hrHubData";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

interface HRHubSectionProps {
  isDemo?: boolean;
  limitedAccess?: boolean;
}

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
    id: "engagement",
    label: "Staff Engagement",
    topics: ["staff-engagement"],
    icon: <TrendingUp className="w-4 h-4" />
  },
  {
    id: "compliance",
    label: "Policies & Procedures",
    topics: ["hr-policies", "sop-creation", "termination"],
    icon: <Shield className="w-4 h-4" />
  },
  {
    id: "records",
    label: "Records & Files",
    topics: ["file-management"],
    icon: <FolderArchive className="w-4 h-4" />
  }
];

export function HRHubSection({ isDemo, limitedAccess = false }: HRHubSectionProps) {
  const [activeCategory, setActiveCategory] = useState("hiring");

  const currentCategory = TOPIC_CATEGORIES.find(c => c.id === activeCategory);
  const filteredTopics = HR_HUB_TOPICS.filter(
    topic => currentCategory?.topics.includes(topic.id)
  );

  return (
    <div className="space-y-6">
      {/* Dashboard Stats - Demo Only */}
      {isDemo && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-5 gap-3"
        >
          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-muted-foreground">Background Checks</span>
              </div>
              <p className="text-2xl font-bold">{HR_DEMO_SCENARIOS["background-checks"].pendingChecks}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border-emerald-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-muted-foreground">Recruiting</span>
              </div>
              <p className="text-2xl font-bold">{HR_DEMO_SCENARIOS["recruiting"].applicantsInPipeline}</p>
              <p className="text-xs text-muted-foreground">In Pipeline</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border-amber-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Search className="w-4 h-4 text-amber-500" />
                <span className="text-xs text-muted-foreground">Investigations</span>
              </div>
              <p className="text-2xl font-bold">{HR_DEMO_SCENARIOS["investigations"].openCases}</p>
              <p className="text-xs text-muted-foreground">Open Cases</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-muted-foreground">Active PIPs</span>
              </div>
              <p className="text-2xl font-bold">{HR_DEMO_SCENARIOS["discipline"].activePIPs}</p>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                <span className="text-xs text-muted-foreground">Compliance</span>
              </div>
              <p className="text-2xl font-bold">{HR_DEMO_SCENARIOS["documentation"].complianceRate}%</p>
              <Progress value={HR_DEMO_SCENARIOS["documentation"].complianceRate} className="h-1.5 mt-1" />
            </CardContent>
          </Card>
        </motion.div>
      )}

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
            {HR_QUICK_REFERENCE.filter(g => g.title !== "Record Retention Requirements").map((guide, idx) => (
              <div key={idx} className="space-y-2">
                <h5 className="text-xs font-semibold text-primary">{guide.title}</h5>
                <ol className="space-y-1">
                  {guide.items.map((item, itemIdx) => {
                    const isObject = typeof item === 'object';
                    const text = isObject ? item.text : item;
                    
                    return (
                      <li key={itemIdx} className="text-xs text-muted-foreground flex items-start gap-1.5">
                        <span className="text-primary font-medium shrink-0">{itemIdx + 1}.</span>
                        <span>{text}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Record Retention Requirements - Dedicated Card */}
      {HR_QUICK_REFERENCE.filter(g => g.title === "Record Retention Requirements").map((guide, idx) => (
        <Card key={idx} className="bg-gradient-to-r from-amber-500/5 to-orange-500/5 border-amber-500/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <FolderArchive className="w-4 h-4 text-amber-600" />
              {guide.title}
              {guide.references && guide.references.length > 0 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0 ml-1">
                        <Info className="w-3.5 h-3.5 text-amber-600" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-xs bg-popover border">
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-foreground">References</p>
                        {guide.references.map((ref, refIdx) => (
                          <a
                            key={refIdx}
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-amber-600 transition-colors"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span>{ref.label}</span>
                          </a>
                        ))}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <ol className="space-y-2">
              {guide.items.map((item, itemIdx) => {
                const isObject = typeof item === 'object';
                const text = isObject ? item.text : item;
                
                return (
                  <li key={itemIdx} className="text-sm text-foreground flex items-start gap-2">
                    <span className="text-amber-600 font-bold shrink-0 min-w-[20px]">{itemIdx + 1}.</span>
                    <span className="font-medium">{text}</span>
                  </li>
                );
              })}
            </ol>
            {guide.note && (
              <p className="text-[10px] text-muted-foreground/80 italic border-t border-border/50 pt-2">{guide.note}</p>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Category Tabs */}
      <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
        <TabsList className="flex flex-wrap h-auto gap-1 w-full mb-4 sm:grid sm:grid-cols-5">
          {TOPIC_CATEGORIES.map((category) => (
            <TabsTrigger
              key={category.id}
              value={category.id}
              className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[60px] gap-1"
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
                const isLocked = limitedAccess && !BASIC_TOPICS.includes(topic.id);
                
                if (isLocked) {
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
                              Agency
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
                
                return <HRTopicCard key={topic.id} topic={topic} isDemo={isDemo} />;
              })}
          </TabsContent>
        ))}
      </Tabs>

      {/* External HR Resource */}
      <Card className="bg-gradient-to-r from-orange-500/10 to-amber-500/5 border-orange-500/20">
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <ExternalLink className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium">Need Full-Service HR Support?</p>
              <p className="text-xs text-muted-foreground mt-1">
                Visit <a href="https://www.focusoshr.com" target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline font-medium">FocusOSHR™</a> for comprehensive HR solutions, compliance guidance, and employee relations support specifically designed for Ohio HCBS providers.
              </p>
            </div>
            <Button size="sm" variant="outline" className="shrink-0 gap-1.5 text-xs" asChild>
              <a href="https://www.focusoshr.com" target="_blank" rel="noopener noreferrer">
                Visit FocusOSHR™
                <ExternalLink className="w-3 h-3" />
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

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
  );
}
