import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Heart, 
  Brain,
  ArrowRight,
  Sparkles,
  TrendingUp,
  RefreshCw,
  FlaskConical
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useIWillCommitments } from "@/hooks/useIWillCommitments";
import { QuickResetCards } from "@/components/leadership/QuickResetCard";
import { LeadershipTTSInstructions } from "@/components/LeadershipTTSInstructions";
import { LeadershipHubTTS } from "@/components/leadership/LeadershipHubTTS";
import { useDemo } from "@/contexts/DemoContext";
import { DemoDataBadge } from "@/components/DemoDataBadge";

const IWILL_LETTERS = [
  { letter: "I", word: "Intention", color: "from-blue-500 to-blue-600" },
  { letter: "W", word: "Worthiness", color: "from-pink-500 to-rose-600" },
  { letter: "I", word: "Integrity", color: "from-green-500 to-emerald-600" },
  { letter: "L", word: "Learning", color: "from-purple-500 to-violet-600" },
  { letter: "L", word: "Leverage", color: "from-amber-500 to-orange-600" },
];

// Demo data for Leadership Hub
const DEMO_ACTIVE_COMMITMENTS = [
  { id: "demo-1", statement: "I WILL hold weekly 15-minute check-ins with each supervisor" },
  { id: "demo-2", statement: "I WILL delegate daily scheduling to team leads" },
];

const DEMO_COMPLETED_COMMITMENTS = [
  { id: "demo-3", statement: "I WILL establish morning self-care routine before work" },
  { id: "demo-4", statement: "I WILL create boundaries around after-hours emails" },
  { id: "demo-5", statement: "I WILL practice gratitude journaling 3x per week" },
];

export default function LeadershipPage() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const { activeCommitments: realActiveCommitments, completedCommitments: realCompletedCommitments } = useIWillCommitments();
  const [activeTab, setActiveTab] = useState("mindset");

  // Use demo data when in demo mode
  const activeCommitments = isDemoMode ? DEMO_ACTIVE_COMMITMENTS : realActiveCommitments;
  const completedCommitments = isDemoMode ? DEMO_COMPLETED_COMMITMENTS : realCompletedCommitments;

  const totalCommitments = activeCommitments.length + completedCommitments.length;
  const transformationProgress = totalCommitments > 0 
    ? Math.round((completedCommitments.length / totalCommitments) * 100) 
    : 0;

  return (
    <Layout>
      <DemoDataBadge className="mb-4" />
      <SEOHead
        title="Leadership Hub | Mindset & Self-Care"
        description="Leadership development tools for DD agency leaders including mindset transformation, self-care practices, and the I WILL framework."
      />

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Hero Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="bg-gradient-to-br from-pink-500/10 via-purple-500/5 to-blue-500/10 rounded-2xl p-6 md:p-8 border border-pink-500/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600">
                <Heart className="h-8 w-8 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold whitespace-nowrap">Leadership Hub</h1>
                  {isDemoMode && (
                    <Badge variant="outline" className="border-amber-500/50 text-amber-600 bg-amber-500/10">
                      <FlaskConical className="h-3 w-3 mr-1" />
                      Demo
                    </Badge>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-foreground">Mindset Transformation & Self-Care</p>
              </div>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              Transform from "I CAN'T" to "I WILL" with tools designed for agency leaders 
              who want to lead with clarity, compassion, and confidence.
            </p>
            {isDemoMode && (
              <p className="text-sm text-amber-600 mt-3">
                📊 Viewing sample data with {completedCommitments.length} completed commitments ({transformationProgress}% progress)
              </p>
            )}
          </div>
        </motion.div>

        {/* Leadership Hub TTS Audio Guide */}
        <LeadershipHubTTS autoPlay={false} />

        {/* Demo Mode TTS Instructions */}
        <LeadershipTTSInstructions autoPlay={false} />

        {/* Progress Card */}
        {(user || isDemoMode) && totalCommitments > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-green-500" />
                    <span className="font-semibold">
                      {isDemoMode ? "Sample Transformation Progress" : "Your Transformation Progress"}
                    </span>
                    {isDemoMode && (
                      <Badge variant="outline" className="text-[10px] border-amber-500/50 text-amber-600">
                        <FlaskConical className="h-2.5 w-2.5 mr-1" />
                        Demo
                      </Badge>
                    )}
                  </div>
                  <Badge className="bg-green-500 text-white">{transformationProgress}%</Badge>
                </div>
                <Progress value={transformationProgress} className="h-3" />
                <p className="text-sm text-foreground mt-2">
                  {completedCommitments.length} of {totalCommitments} commitments completed
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Quick Reset Actions */}
        <div className="mb-8">
          <QuickResetCards />
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full max-w-md sm:grid sm:grid-cols-2">
            <TabsTrigger value="mindset" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[90px] gap-1">
              <Brain className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Mindset
            </TabsTrigger>
            <TabsTrigger value="selfcare" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[90px] gap-1">
              <Heart className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
              Self-Care
            </TabsTrigger>
          </TabsList>

          {/* Mindset Tab */}
          <TabsContent value="mindset" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="flex">
                    <span className="text-red-500 line-through">I CAN'T</span>
                    <ArrowRight className="mx-2 h-5 w-5 text-muted-foreground" />
                    <span className="text-green-500">I WILL</span>
                  </div>
                </CardTitle>
                <CardDescription>
                  Transform limiting beliefs into empowering actions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2 mb-6">
                  {IWILL_LETTERS.map((item, idx) => (
                    <div key={idx} className="text-center">
                      <div className={`w-10 h-10 mx-auto rounded-full bg-gradient-to-br ${item.color} flex items-center justify-center text-white font-bold`}>
                        {item.letter}
                      </div>
                      <p className="text-xs mt-1 text-muted-foreground">{item.word}</p>
                    </div>
                  ))}
                </div>
                <Button asChild className="w-full">
                  <Link to="/mindset">
                    Explore Full Framework <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Transformation Cycle */}
            <Card className="bg-muted/50">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center gap-6">
                  <div className="text-center">
                    <RefreshCw className="h-8 w-8 text-red-500 mx-auto mb-2" />
                    <p className="text-sm font-medium text-red-500">I CAN'T Cycle</p>
                    <p className="text-xs text-muted-foreground">Circling the mountain</p>
                  </div>
                  <ArrowRight className="h-6 w-6 text-primary animate-pulse" />
                  <div className="text-center">
                    <TrendingUp className="h-8 w-8 text-green-500 mx-auto mb-2" />
                    <p className="text-sm font-medium text-green-500">I WILL Growth</p>
                    <p className="text-xs text-muted-foreground">Moving forward</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Self-Care Tab */}
          <TabsContent value="selfcare" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-pink-500" />
                  Leader Self-Care Toolkit
                </CardTitle>
                <CardDescription>
                  Your well-being enables you to serve others better
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-4 mb-6">
                  {[
                    { name: "Physical Wellness", icon: "❤️", color: "bg-red-500/10" },
                    { name: "Mental Clarity", icon: "🧠", color: "bg-purple-500/10" },
                    { name: "Emotional Balance", icon: "☀️", color: "bg-yellow-500/10" },
                    { name: "Healthy Boundaries", icon: "🛡️", color: "bg-blue-500/10" },
                  ].map((category) => (
                    <div key={category.name} className={`p-4 rounded-lg ${category.color} flex items-center gap-3`}>
                      <span className="text-2xl">{category.icon}</span>
                      <span className="font-medium">{category.name}</span>
                    </div>
                  ))}
                </div>
                <Button asChild className="w-full">
                  <Link to="/leader-clarity">
                    Open Self-Care Toolkit <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Daily Affirmation */}
            <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/20">
              <CardContent className="pt-6 text-center">
                <Sparkles className="h-8 w-8 text-purple-500 mx-auto mb-3" />
                <p className="text-lg font-medium italic text-foreground">
                  "I lead with clarity and compassion. My well-being enables me to serve others better."
                </p>
                <p className="text-sm text-foreground mt-2">Today's Affirmation</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
