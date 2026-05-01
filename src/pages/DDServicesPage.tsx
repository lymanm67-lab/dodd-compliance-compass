import { useState } from "react";
import { Layout } from "@/components/Layout";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { TextToSpeech } from "@/components/TextToSpeech";
import { 
  FileText, 
  DollarSign, 
  Flower2,
  BookOpen,
  ArrowRight,
  Sparkles,
  Briefcase,
  Home,
  Heart,
  Shield,
  Star,
  Lightbulb,
  Users,
  Target,
  CheckCircle2,
  FlaskConical,
  RefreshCw
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { toast } from "sonner";
import { DemoDataBadge } from "@/components/DemoDataBadge";

// Waiver summary data
const WAIVER_SUMMARY = [
  {
    id: "io",
    name: "Individual Options (IO)",
    description: "Most comprehensive waiver for individuals with significant support needs",
    annualCap: "No annual cap",
    color: "bg-blue-500",
  },
  {
    id: "levelOne",
    name: "Level One",
    description: "For individuals needing moderate support who live with family",
    annualCap: "$10,000/year",
    color: "bg-green-500",
  },
  {
    id: "self",
    name: "SELF Waiver",
    description: "Maximum choice and control with self-direction",
    annualCap: "Individual budget",
    color: "bg-purple-500",
  },
  {
    id: "selfEmpowered",
    name: "Self-Empowered Life Funding",
    description: "Streamlined option for individuals with lower support needs",
    annualCap: "Up to $5,000/year",
    color: "bg-amber-500",
  },
];

// Billable categories
const BILLABLE_CATEGORIES = [
  { name: "Personal Care", services: 8, icon: "🏠" },
  { name: "Employment", services: 5, icon: "💼" },
  { name: "Transportation", services: 3, icon: "🚗" },
  { name: "Day Services", services: 4, icon: "☀️" },
  { name: "Respite", services: 3, icon: "🌙" },
  { name: "Remote Support", services: 2, icon: "📱" },
];

// LifeCourse domains with detailed content
const LIFECOURSE_DOMAINS = [
  { 
    id: "daily-life",
    name: "Daily Life & Employment", 
    icon: Briefcase, 
    emoji: "💼",
    color: "bg-blue-500/10",
    textColor: "text-blue-500",
    borderColor: "border-blue-500/30",
    description: "Routines, daily activities, work, and meaningful contribution",
    questions: [
      "What does a good day look like?",
      "What activities bring meaning and purpose?",
      "What are aspirations for work or volunteering?",
      "What supports are needed for daily routines?"
    ],
    examples: [
      "Morning routines that support independence",
      "Competitive integrated employment goals",
      "Volunteer opportunities in the community",
      "Technology for task management"
    ],
    demoData: {
      individual: "Marcus T.",
      goals: ["Obtain part-time job at grocery store", "Learn to use public transit independently"],
      supports: ["Job coach 10 hrs/week", "Travel training twice weekly"],
      progress: "Interview scheduled for Feb 15th"
    }
  },
  { 
    id: "community-living",
    name: "Community Living", 
    icon: Home, 
    emoji: "🏠",
    color: "bg-green-500/10",
    textColor: "text-green-500",
    borderColor: "border-green-500/30",
    description: "Where and how one lives, housing options, and daily living supports",
    questions: [
      "Where does the person want to live?",
      "Who do they want to live with?",
      "What supports are needed at home?",
      "How can the home environment be optimized?"
    ],
    examples: [
      "Independent living with remote support",
      "Shared living arrangements",
      "Home modifications for accessibility",
      "Smart home technology"
    ],
    demoData: {
      individual: "Sarah M.",
      goals: ["Move into own apartment by June", "Learn meal preparation skills"],
      supports: ["Homemaker services 15 hrs/week", "Remote monitoring overnight"],
      progress: "Apartment applications submitted to 3 complexes"
    }
  },
  { 
    id: "social",
    name: "Social & Spirituality", 
    icon: Heart, 
    emoji: "💜",
    color: "bg-pink-500/10",
    textColor: "text-pink-500",
    borderColor: "border-pink-500/30",
    description: "Relationships, friendships, faith, and personal connections",
    questions: [
      "Who are the important people in their life?",
      "How do they connect with others?",
      "What community groups bring meaning?",
      "How are spiritual needs met?"
    ],
    examples: [
      "Peer support groups and friendships",
      "Faith community involvement",
      "Social clubs and hobby groups",
      "Dating and relationship support"
    ],
    demoData: {
      individual: "James R.",
      goals: ["Join church youth group", "Make 2 new friends this quarter"],
      supports: ["Community integration 8 hrs/week", "Social skills coaching"],
      progress: "Attended 3 church events, connected with peer mentor"
    }
  },
  { 
    id: "health",
    name: "Healthy Living", 
    icon: Shield, 
    emoji: "❤️",
    color: "bg-red-500/10",
    textColor: "text-red-500",
    borderColor: "border-red-500/30",
    description: "Physical, mental, and emotional wellness",
    questions: [
      "What are their health goals?",
      "How do they manage healthcare?",
      "What mental health supports are needed?",
      "How is wellness promoted daily?"
    ],
    examples: [
      "Regular medical appointments",
      "Mental health counseling access",
      "Exercise and nutrition programs",
      "Stress management strategies"
    ],
    demoData: {
      individual: "Emily K.",
      goals: ["Lose 15 lbs through exercise", "Manage anxiety without medication increase"],
      supports: ["Nursing services monthly", "Counseling bi-weekly"],
      progress: "Lost 8 lbs, anxiety scores improved 20%"
    }
  },
  { 
    id: "safety",
    name: "Safety & Security", 
    icon: Shield, 
    emoji: "🛡️",
    color: "bg-amber-500/10",
    textColor: "text-amber-500",
    borderColor: "border-amber-500/30",
    description: "Being safe, feeling secure, and crisis prevention",
    questions: [
      "What makes them feel safe?",
      "What are potential safety concerns?",
      "How are emergencies handled?",
      "What crisis prevention is in place?"
    ],
    examples: [
      "Emergency response planning",
      "Behavioral crisis prevention",
      "Financial safety and protection",
      "Abuse prevention education"
    ],
    demoData: {
      individual: "David L.",
      goals: ["Learn to call 911 independently", "Identify 3 trusted adults"],
      supports: ["Safety skills training weekly", "Behavior support plan active"],
      progress: "Successfully completed emergency drill, updated crisis plan"
    }
  },
  { 
    id: "citizenship",
    name: "Citizenship & Advocacy", 
    icon: Star, 
    emoji: "⭐",
    color: "bg-purple-500/10",
    textColor: "text-purple-500",
    borderColor: "border-purple-500/30",
    description: "Rights, self-advocacy, community participation, voting",
    questions: [
      "How do they exercise their rights?",
      "What advocacy support is needed?",
      "How are they involved in decisions?",
      "What civic activities interest them?"
    ],
    examples: [
      "Self-advocacy training",
      "Voting participation",
      "Speaking at public events",
      "Joining advocacy organizations"
    ],
    demoData: {
      individual: "Angela P.",
      goals: ["Register to vote", "Attend county board meeting"],
      supports: ["Self-advocacy group monthly", "Rights education quarterly"],
      progress: "Registered to vote, attended first public meeting in January"
    }
  }
];

// Demo mode content component for LifeCourse domains
function DemoModeContent({ domain }: { domain: typeof LIFECOURSE_DOMAINS[0] }) {
  const { isDemoMode } = useDemo();
  
  if (!isDemoMode) return null;
  
  return (
    <div className="p-4 rounded-lg bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/30">
      <DemoDataBadge className="mb-4" />
      <div className="flex items-center gap-2 mb-3">
        <Badge className="bg-emerald-500 text-white">Demo Mode</Badge>
        <span className="text-sm font-medium">Sample Individual Data</span>
      </div>
      
      <div className="space-y-3">
        <div>
          <span className="text-xs text-muted-foreground">Individual:</span>
          <p className="font-semibold text-foreground">{domain.demoData.individual}</p>
        </div>
        
        <div>
          <span className="text-xs text-muted-foreground">Goals:</span>
          <ul className="mt-1">
            {domain.demoData.goals.map((goal, idx) => (
              <li key={idx} className="text-sm flex items-center gap-2">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                {goal}
              </li>
            ))}
          </ul>
        </div>
        
        <div>
          <span className="text-xs text-muted-foreground">Current Supports:</span>
          <ul className="mt-1">
            {domain.demoData.supports.map((support, idx) => (
              <li key={idx} className="text-sm flex items-center gap-2">
                <Users className="h-3 w-3 text-blue-500" />
                {support}
              </li>
            ))}
          </ul>
        </div>
        
        <div className="pt-2 border-t border-emerald-500/20">
          <span className="text-xs text-muted-foreground">Progress Update:</span>
          <p className="text-sm text-emerald-600 font-medium">{domain.demoData.progress}</p>
        </div>
      </div>
    </div>
  );
}

export default function DDServicesPage() {
  const [activeTab, setActiveTab] = useState("waivers");
  const { isDemoMode, enableDemoMode, disableDemoMode, refreshDemoData } = useDemo();

  const handleDemoToggle = (enabled: boolean) => {
    if (enabled) {
      enableDemoMode();
      toast.success("Demo mode activated with sample individual data");
    } else {
      disableDemoMode();
    }
  };

  return (
    <Layout>
      <SEOHead
        title="DD Services Guide | Waivers, Billables & LifeCourse"
        description="Comprehensive guide to Ohio DD services including waiver comparison, billable services, and the LifeCourse framework for person-centered planning."
      />

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Hero Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="bg-gradient-to-br from-primary/10 via-accent/5 to-emerald-500/10 rounded-2xl p-6 md:p-8 border border-primary/20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-primary/20">
                  <BookOpen className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold whitespace-nowrap">DD Services Guide</h1>
                  <p className="text-xs sm:text-sm text-foreground">Waivers, Billables & LifeCourse</p>
                </div>
              </div>
              
              {/* Demo Mode Toggle */}
              {!isDemoMode && (
                <div className="flex items-center gap-2 p-2 rounded-lg border bg-muted/30">
                  <FlaskConical className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground hidden sm:inline">Demo</span>
                  <Switch 
                    checked={isDemoMode} 
                    onCheckedChange={handleDemoToggle}
                    className="data-[state=checked]:bg-emerald-500"
                  />
                </div>
              )}
            </div>
            <p className="text-muted-foreground max-w-2xl">
              Everything you need to understand Ohio's developmental disabilities service system, 
              from waiver eligibility to billable services and person-centered planning.
            </p>
          </div>
        </motion.div>

        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="LifeCourse planning domains and sample individual profiles"
          className="mb-6"
        />

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-lg">
            <TabsTrigger value="waivers" className="gap-2">
              <FileText className="h-4 w-4" />
              Waivers
            </TabsTrigger>
            <TabsTrigger value="billables" className="gap-2">
              <DollarSign className="h-4 w-4" />
              Billables
            </TabsTrigger>
            <TabsTrigger value="lifecourse" className="gap-2">
              <Flower2 className="h-4 w-4" />
              LifeCourse
            </TabsTrigger>
          </TabsList>

          {/* Waivers Tab */}
          <TabsContent value="waivers" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              {WAIVER_SUMMARY.map((waiver, idx) => (
                <motion.div
                  key={waiver.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="h-full hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-12 rounded-full ${waiver.color}`} />
                        <div>
                          <CardTitle className="text-lg">{waiver.name}</CardTitle>
                          <Badge variant="outline" className="mt-1">{waiver.annualCap}</Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-foreground">{waiver.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <span className="font-medium">Need detailed comparison?</span>
                  </div>
                  <Button asChild variant="outline">
                    <Link to="/waiver-comparison">
                      Full Comparison Tool <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Billables Tab */}
          <TabsContent value="billables" className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {BILLABLE_CATEGORIES.map((category, idx) => (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Link to={`/billable-services?category=${encodeURIComponent(category.name)}`}>
                    <Card className="hover:shadow-lg transition-all hover:border-primary/30 cursor-pointer h-full">
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                          <span className="text-3xl">{category.icon}</span>
                          <div>
                            <h3 className="font-semibold">{category.name}</h3>
                            <p className="text-sm text-foreground">{category.services} services</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>

            <Card className="bg-emerald-500/5 border-emerald-500/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <DollarSign className="h-5 w-5 text-emerald-600" />
                    <span className="font-medium">Explore revenue opportunities</span>
                  </div>
                  <Button asChild variant="outline">
                    <Link to="/billable-services">
                      Full Services Guide <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* LifeCourse Tab */}
          <TabsContent value="lifecourse" className="space-y-6">
            <Card className="bg-gradient-to-br from-pink-500/5 to-purple-500/5 border-purple-500/20">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Flower2 className="h-5 w-5 text-purple-500" />
                      Charting the LifeCourse Framework
                    </CardTitle>
                    <CardDescription className="mt-2">
                      A person-centered framework for life planning across all stages and domains. 
                      Click each domain to explore discovery questions, examples, and sample data.
                    </CardDescription>
                  </div>
                  <TextToSpeech 
                    text="Charting the LifeCourse Framework. A person-centered framework for life planning across all stages and domains. This framework helps individuals and families explore six key life domains: Daily Life and Employment, Community Living, Social and Spirituality, Healthy Living, Safety and Security, and Citizenship and Advocacy. Click each domain to explore discovery questions, examples, and sample individual planning data."
                  />
                </div>
              </CardHeader>
            </Card>

            <Accordion type="single" collapsible className="space-y-3">
              {LIFECOURSE_DOMAINS.map((domain, idx) => {
                const Icon = domain.icon;
                return (
                  <AccordionItem 
                    key={domain.id} 
                    value={domain.id}
                    className={`border rounded-lg ${domain.borderColor} overflow-hidden`}
                  >
                    <AccordionTrigger className={`px-4 py-3 hover:no-underline ${domain.color}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${domain.color}`}>
                          <Icon className={`h-5 w-5 ${domain.textColor}`} />
                        </div>
                        <div className="text-left">
                          <span className="font-semibold text-foreground">{domain.name}</span>
                          <p className="text-xs text-muted-foreground font-normal">{domain.description}</p>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4 pt-2 space-y-4">
                      {/* TTS for this domain */}
                      <div className="flex justify-end">
                        <TextToSpeech 
                          text={`${domain.name}. ${domain.description}. Discovery Questions: ${domain.questions.join(". ")}. Examples include: ${domain.examples.join(", ")}.`}
                          variant="button"
                          label="Listen to Domain"
                        />
                      </div>
                      
                      {/* Discovery Questions */}
                      <div className="p-3 rounded-lg bg-muted/50">
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <Lightbulb className="h-4 w-4 text-amber-500" />
                          Discovery Questions
                        </h4>
                        <ul className="space-y-1">
                          {domain.questions.map((q, qIdx) => (
                            <li key={qIdx} className="text-sm text-foreground flex items-start gap-2">
                              <span className="text-primary">•</span> {q}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Examples */}
                      <div className="p-3 rounded-lg bg-muted/50">
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <Target className="h-4 w-4 text-emerald-500" />
                          Examples
                        </h4>
                        <ul className="space-y-1">
                          {domain.examples.map((ex, exIdx) => (
                            <li key={exIdx} className="text-sm text-foreground flex items-start gap-2">
                              <span className="text-emerald-500">•</span> {ex}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Demo Data - only show in demo mode */}
                      <DemoModeContent domain={domain} />
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>

            <Card className="bg-purple-500/5 border-purple-500/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <Flower2 className="h-5 w-5 text-purple-500" />
                    <span className="font-medium">Explore all planning tools</span>
                  </div>
                  <Button asChild variant="outline">
                    <Link to="/lifecourse">
                      Full LifeCourse Guide <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
