import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { IWillTracker } from "@/components/IWillTracker";
import { TransformationMilestoneShare, useTransformationMilestones, MilestoneType } from "@/components/TransformationMilestoneShare";
import { MindsetScenarios } from "@/components/MindsetScenarios";
import { useIWillCommitments } from "@/hooks/useIWillCommitments";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { IWillTTSInstructions } from "@/components/IWillTTSInstructions";
import { MindsetFrameworkTTS } from "@/components/MindsetFrameworkTTS";
import { SelfAssessmentTTS } from "@/components/SelfAssessmentTTS";
import { ICantCycleTTS } from "@/components/ICantCycleTTS";
import { IWillFrameworkTTS } from "@/components/IWillFrameworkTTS";
import { PageTourHeader } from "@/components/PageTourHeader";
import { FloAICoach } from "@/components/FloAICoach";
import { FlaskConical } from "lucide-react";
import {
  CircleOff, 
  Target, 
  Clock, 
  DollarSign, 
  Users, 
  ShieldOff, 
  Lock,
  Compass,
  Award,
  CheckSquare,
  BookOpen,
  Zap,
  ArrowRight,
  RefreshCw,
  TrendingUp,
  Heart,
  MessageCircle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Share2
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const icantItems = [
  {
    letter: "I",
    word: "Inaction",
    phrase: "I will wait and see",
    description: "Hesitating on compliance updates, hoping issues resolve themselves before the next review.",
    doddExample: "Postponing policy updates, delaying staff training, waiting until citations force action.",
    icon: Clock
  },
  {
    letter: "C",
    word: "Cost Focus",
    phrase: "It costs too much",
    description: "Focusing only on expenses rather than the cost of non-compliance.",
    doddExample: "Skipping training investments, understaffing to save money, avoiding system upgrades.",
    icon: DollarSign
  },
  {
    letter: "A",
    word: "Authority Seeking",
    phrase: "I need permission",
    description: "Looking to others for approval instead of making necessary decisions.",
    doddExample: "Waiting for DODD guidance on every issue, not empowering supervisors to act.",
    icon: Users
  },
  {
    letter: "N",
    word: "Not Needed",
    phrase: "We do not need help",
    description: "Minimizing real problems and refusing support until crisis hits.",
    doddExample: "Dismissing consultant recommendations, ignoring warning signs, isolating from peer agencies.",
    icon: ShieldOff
  },
  {
    letter: "T",
    word: "Trust Issues",
    phrase: "We cannot change",
    description: "Believing transformation is impossible, staying stuck in old patterns.",
    doddExample: "Accepting repeat citations as inevitable, resisting new compliance approaches.",
    icon: Lock
  }
];

const iwillItems = [
  {
    letter: "I",
    word: "Intention",
    phrase: "I choose my direction",
    description: "Proactively setting compliance goals and taking ownership of outcomes.",
    doddExample: "Creating a compliance roadmap, setting review-readiness milestones, leading with purpose.",
    icon: Compass
  },
  {
    letter: "W",
    word: "Worthiness",
    phrase: "We are allowed to grow",
    description: "Believing your agency deserves excellence and can achieve it.",
    doddExample: "Investing in staff development, pursuing best practices beyond minimum requirements.",
    icon: Award
  },
  {
    letter: "I",
    word: "Integrity",
    phrase: "Actions align with beliefs",
    description: "Walking the talk—your compliance culture matches your stated values.",
    doddExample: "Following the same standards you expect from staff, transparent documentation.",
    icon: CheckSquare
  },
  {
    letter: "L",
    word: "Learning",
    phrase: "Open to feedback",
    description: "Staying curious, embracing new perspectives and continuous improvement.",
    doddExample: "Welcoming audit findings as growth opportunities, implementing peer feedback.",
    icon: BookOpen
  },
  {
    letter: "L",
    word: "Leverage",
    phrase: "Using strengths wisely",
    description: "Maximizing resources, relationships, and systems for focused impact.",
    doddExample: "Building strong SSA relationships, using technology for efficiency, partnering strategically.",
    icon: Zap
  }
];

// Demo data for transformation progress
const DEMO_ACTIVE_COMMITMENTS = [
  { id: "demo-1", statement: "I WILL implement weekly documentation audits to catch issues before surveys" },
  { id: "demo-2", statement: "I WILL create a mentorship program for new DSPs within 30 days" },
];

const DEMO_COMPLETED_COMMITMENTS = [
  { id: "demo-3", statement: "I WILL update our incident reporting policy to align with new DODD requirements" },
  { id: "demo-4", statement: "I WILL schedule quarterly mock audits for all service locations" },
  { id: "demo-5", statement: "I WILL delegate daily operations to supervisors to focus on compliance strategy" },
];

export default function MindsetFrameworkPage() {
  const { user } = useAuth();
  const { activeCommitments: realActiveCommitments, completedCommitments: realCompletedCommitments } = useIWillCommitments();
  const [showTracker, setShowTracker] = useState(false);
  const { isDemoMode } = useDemo();

  // Use demo data when in demo mode
  const activeCommitments = isDemoMode ? DEMO_ACTIVE_COMMITMENTS : realActiveCommitments;
  const completedCommitments = isDemoMode ? DEMO_COMPLETED_COMMITMENTS : realCompletedCommitments;

  // Auto-expand tracker in demo mode
  useEffect(() => {
    if (isDemoMode) {
      setShowTracker(true);
    }
  }, [isDemoMode]);
  
  // Calculate transformation progress
  const totalCommitments = activeCommitments.length + completedCommitments.length;
  const transformationProgress = totalCommitments > 0 
    ? Math.round((completedCommitments.length / totalCommitments) * 100) 
    : 0;

  // Get current milestone for sharing
  const { currentMilestone, hasFirstCommitment } = useTransformationMilestones(
    activeCommitments.length,
    completedCommitments.length
  );

  // Determine which milestone to show for sharing
  const getShareableMilestone = (): MilestoneType | null => {
    if (transformationProgress >= 100) return "transformation_100";
    if (transformationProgress >= 75) return "transformation_75";
    if (transformationProgress >= 50) return "transformation_50";
    if (transformationProgress >= 25) return "transformation_25";
    if (completedCommitments.length > 0) return "commitment_completed";
    if (hasFirstCommitment) return "first_commitment";
    return null;
  };

  const shareableMilestone = getShareableMilestone();
  
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Navigation Header */}
        <PageTourHeader routePath="/mindset" />
        
        {/* TTS Instructions for Demo Mode - Framework Overview */}
        <MindsetFrameworkTTS autoPlay={isDemoMode} />
        
        {/* TTS Instructions for I WILL Tracker */}
        <IWillTTSInstructions />

        {/* Demo Mode Activation Tip */}
        <DemoModeActivationTip
          description="sample commitments, transformation metrics, and mindset scenarios"
          className="mb-6"
        />
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Badge className="bg-accent text-accent-foreground">Leadership Framework</Badge>
            {isDemoMode && (
              <Badge variant="outline" className="border-amber-500/50 text-amber-600 bg-amber-500/10">
                <FlaskConical className="h-3 w-3 mr-1" />
                Demo Mode
              </Badge>
            )}
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
            From <span className="text-destructive">I CAN'T</span> to{" "}
            <span className="text-[hsl(var(--traffic-green))]">I WILL</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A mindset transformation framework for DODD agency leaders who are ready to break 
            free from stuck patterns and build a culture of compliance excellence.
          </p>
          {isDemoMode && (
            <p className="text-sm text-amber-600 mt-3">
              📊 Viewing sample transformation data with {completedCommitments.length} completed commitments
            </p>
          )}
        </div>

        {/* The Problem */}
        <Card className="mb-12 bg-destructive/5 border-destructive/20">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center mx-auto mb-4">
              <RefreshCw className="h-8 w-8 text-destructive" />
            </div>
            <CardTitle className="text-2xl text-destructive">The I CAN'T Cycle</CardTitle>
          <CardDescription className="text-base max-w-2xl mx-auto">
              In the I CAN'T cycle, you keep circling the same mountain—facing the same citations, 
              the same staffing struggles, the same compliance gaps year after year.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* TTS Guide for I CAN'T Cycle */}
            <ICantCycleTTS />
            
            <div className="grid md:grid-cols-5 gap-4">
              {icantItems.map((item, index) => (
                <Card key={index} className="bg-card border-destructive/30 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3">
                      <span className="text-2xl font-bold text-destructive">{item.letter}</span>
                    </div>
                    <h3 className="font-bold text-foreground mb-1">{item.word}</h3>
                    <p className="text-sm text-destructive font-medium italic mb-2">"{item.phrase}"</p>
                    <p className="text-xs text-muted-foreground mb-3">{item.description}</p>
                    <div className="bg-destructive/10 rounded-lg p-2">
                      <p className="text-xs text-destructive/80">
                        <strong>DODD Example:</strong> {item.doddExample}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-8 p-6 bg-card rounded-lg border border-destructive/20">
              <CircleOff className="h-8 w-8 text-destructive mx-auto mb-3" />
              <p className="text-muted-foreground italic">
                "Together, these habits keep you circling the same mountain—facing repeat citations, 
                struggling before every review, and never feeling truly ready."
              </p>
            </div>
          </CardContent>
        </Card>

        {/* The Arrow / Transformation */}
        <div className="flex justify-center my-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <CircleOff className="h-6 w-6 text-destructive" />
            </div>
            <ArrowRight className="h-8 w-8 text-accent animate-pulse" />
            <div className="w-12 h-12 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
            </div>
          </div>
        </div>

        {/* The Solution */}
        <Card className="mb-12 bg-[hsl(var(--traffic-green))]/5 border-[hsl(var(--traffic-green))]/20">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center mx-auto mb-4">
              <Target className="h-8 w-8 text-[hsl(var(--traffic-green))]" />
            </div>
            <CardTitle className="text-2xl text-[hsl(var(--traffic-green))]">The I WILL Framework</CardTitle>
            <CardDescription className="text-base max-w-2xl mx-auto">
              In the I WILL framework, every action moves you closer to your goals. You lead with 
              intention, grow through learning, and leverage your strengths for lasting compliance success.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* TTS Guide for I WILL Framework */}
            <IWillFrameworkTTS />
            
            <div className="grid md:grid-cols-5 gap-4">
              {iwillItems.map((item, index) => (
                <Card key={index} className="bg-card border-[hsl(var(--traffic-green))]/30 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-[hsl(var(--traffic-green))]/10 flex items-center justify-center mx-auto mb-3">
                      <span className="text-2xl font-bold text-[hsl(var(--traffic-green))]">{item.letter}</span>
                    </div>
                    <h3 className="font-bold text-foreground mb-1">{item.word}</h3>
                    <p className="text-sm text-[hsl(var(--traffic-green))] font-medium italic mb-2">"{item.phrase}"</p>
                    <p className="text-xs text-muted-foreground mb-3">{item.description}</p>
                    <div className="bg-[hsl(var(--traffic-green))]/10 rounded-lg p-2">
                      <p className="text-xs text-[hsl(var(--traffic-green))]/80">
                        <strong>DODD Action:</strong> {item.doddExample}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-8 p-6 bg-card rounded-lg border border-[hsl(var(--traffic-green))]/20">
              <TrendingUp className="h-8 w-8 text-[hsl(var(--traffic-green))] mx-auto mb-3" />
              <p className="text-muted-foreground italic">
                "When you change your inner script from I CAN'T to I WILL, you change how you show up 
                for your staff, your individuals, and your community."
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Transformation Scenarios */}
        <div className="mb-12">
          <MindsetScenarios />
        </div>

        {/* Self-Assessment */}
        <Card className="mb-12 bg-gradient-to-br from-primary/5 to-accent/5 border-accent/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-accent" />
              Where Does I CAN'T Show Up in Your Agency?
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* TTS Guide */}
            <SelfAssessmentTTS />
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-foreground mb-3">Ask yourself:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-destructive">•</span>
                    Do I delay compliance tasks hoping they will work themselves out?
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-destructive">•</span>
                    Do I focus more on what training costs than what non-compliance costs?
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-destructive">•</span>
                    Do I wait for DODD to tell me what to do instead of leading proactively?
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-destructive">•</span>
                    Do I dismiss outside help even when patterns repeat?
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-destructive">•</span>
                    Do I believe my agency just cannot change?
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-3">Transform with I WILL:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(var(--traffic-green))]">✓</span>
                    I WILL set my compliance direction before review season.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(var(--traffic-green))]">✓</span>
                    I WILL invest in my team because we are worthy of excellence.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(var(--traffic-green))]">✓</span>
                    I WILL align my actions with our stated mission and values.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(var(--traffic-green))]">✓</span>
                    I WILL stay open to feedback and new approaches.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[hsl(var(--traffic-green))]">✓</span>
                    I WILL leverage my strengths and resources strategically.
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Transformation Progress & I WILL Tracker */}
        <Card className="mb-12 bg-gradient-to-br from-[hsl(var(--traffic-green))]/5 via-accent/5 to-primary/5 border-[hsl(var(--traffic-green))]/30 overflow-hidden">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[hsl(var(--traffic-green))] to-emerald-600 flex items-center justify-center shadow-lg animate-pulse">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl flex items-center gap-2">
                    Your Transformation Journey
                  </CardTitle>
                  <CardDescription>
                    Track your I WILL commitments and measure your growth
                  </CardDescription>
                </div>
              </div>
              {(user || isDemoMode) && totalCommitments > 0 && (
                <div className="text-right hidden sm:block">
                  <div className="text-3xl font-bold text-[hsl(var(--traffic-green))]">{transformationProgress}%</div>
                  <div className="text-xs text-muted-foreground">
                    {isDemoMode ? "Demo Progress" : "Transformation"}
                  </div>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Progress Visualization */}
            {(user || isDemoMode) && totalCommitments > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">I CAN'T → I WILL Progress</span>
                  <span className="font-medium">{completedCommitments.length} of {totalCommitments} completed</span>
                </div>
                <div className="relative h-4 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-destructive via-amber-500 to-[hsl(var(--traffic-green))] transition-all duration-1000 ease-out rounded-full"
                    style={{ width: `${transformationProgress}%` }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs font-bold text-white drop-shadow-md">
                      {transformationProgress >= 50 ? "🎯 Making Progress!" : transformationProgress > 0 ? "Getting Started" : ""}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <CircleOff className="h-3 w-3 text-destructive" /> I CAN'T
                  </span>
                  <span className="flex items-center gap-1">
                    I WILL <TrendingUp className="h-3 w-3 text-[hsl(var(--traffic-green))]" />
                  </span>
                </div>
                
                {/* Share Achievement Button */}
                {shareableMilestone && !isDemoMode && (
                  <div className="pt-2">
                    <TransformationMilestoneShare 
                      milestone={shareableMilestone}
                      trigger={
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full gap-2 bg-gradient-to-r from-accent/10 to-primary/10 border-accent/30 hover:border-accent hover:bg-accent/20"
                        >
                          <Share2 className="h-4 w-4 text-accent" />
                          Share Your Transformation Progress
                        </Button>
                      }
                    />
                  </div>
                )}

                {/* Demo mode message */}
                {isDemoMode && (
                  <div className="pt-2 text-center">
                    <p className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/30 rounded-lg py-2 px-3">
                      <FlaskConical className="h-3 w-3 inline mr-1" />
                      Sample progress data shown. Sign in to track your real transformation!
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Toggle I WILL Tracker */}
            <Button 
              onClick={() => setShowTracker(!showTracker)}
              variant="outline"
              className={cn(
                "w-full gap-2 transition-all duration-300",
                showTracker && "bg-[hsl(var(--traffic-green))]/10 border-[hsl(var(--traffic-green))]/30"
              )}
            >
              <Target className={cn(
                "h-5 w-5 transition-transform duration-300",
                showTracker && "rotate-180 text-[hsl(var(--traffic-green))]"
              )} />
              {showTracker ? "Hide I WILL Tracker" : "Open I WILL Tracker"}
              {showTracker ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>

            {/* I WILL Tracker Component */}
            <div className={cn(
              "overflow-hidden transition-all duration-500 ease-in-out",
              showTracker ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
            )}>
              <div className="pt-4 border-t border-border/50">
                <IWillTracker />
              </div>
            </div>

            {/* Quick Start for Non-Users */}
            {!user && !showTracker && !isDemoMode && (
              <div className="text-center py-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">
                  Sign in to track your transformation from I CAN'T to I WILL
                </p>
                <Button asChild variant="outline" size="sm">
                  <Link to="/auth">Get Started Free</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Work With Coach Lyman CTA */}
        <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-0 overflow-hidden relative">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50"></div>
          <CardContent className="p-8 md:p-12 relative">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="flex-shrink-0">
                <div className="w-28 h-28 rounded-full bg-accent/20 flex items-center justify-center ring-4 ring-accent/30 shadow-lg">
                  <MessageCircle className="h-14 w-14 text-accent" />
                </div>
              </div>
              <div className="flex-grow text-center md:text-left">
                <Badge className="mb-3 bg-accent/20 text-accent border-accent/30">Personal Coaching</Badge>
                <h2 className="font-display text-2xl md:text-3xl font-bold mb-4">
                  Work With Dr. Lyman
                </h2>
                <p className="text-primary-foreground/90 mb-4 text-lg">
                  You do not have to stay stuck in the I CAN'T cycle. Dr. Lyman helps leaders, 
                  teams, and agencies notice their patterns, challenge old scripts, and step into 
                  I WILL with support instead of shame.
                </p>
                <p className="text-primary-foreground/70 text-sm mb-6">
                  Together you will clarify where I CAN'T shows up in your decisions, replace those 
                  excuses with I WILL language and behaviors, and design simple systems so the change 
                  lasts in real life—not just in a workshop.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                  <Button 
                    asChild
                    size="lg"
                    className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
                  >
                    <a href="https://focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="mr-2 h-5 w-5" />
                      Schedule a Consultation
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                  <Button 
                    asChild
                    size="lg"
                    className="bg-primary-foreground/10 text-primary-foreground border-2 border-primary-foreground/30 hover:bg-primary-foreground/20 transition-all duration-300"
                  >
                    <Link to="/">
                      <Target className="mr-2 h-5 w-5" />
                      Start Your Compliance Snapshot
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Links - Redesigned */}
        <div className="mt-12">
          <div className="text-center mb-8">
            <h3 className="text-xl font-display font-semibold text-foreground mb-2">
              Ready to Take Action?
            </h3>
            <p className="text-sm text-muted-foreground">
              Use these tools to shift from I CAN'T to I WILL:
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {/* Mindset Journal - Purple/Violet */}
            <Link to="/mindset/journal" className="group">
              <Card className="h-full bg-gradient-to-br from-violet-500/10 to-purple-500/10 border-violet-500/30 hover:border-violet-500/60 hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300 hover:-translate-y-2">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center mx-auto mb-3 shadow-md group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <BookOpen className="h-6 w-6 text-white group-hover:animate-bounce" />
                  </div>
                  <h4 className="font-semibold text-sm text-foreground mb-1 group-hover:text-violet-600 transition-colors">Mindset Journal</h4>
                  <p className="text-xs text-muted-foreground">Reflect & grow</p>
                </CardContent>
              </Card>
            </Link>

            {/* Printable Worksheet - Teal */}
            <Link to="/mindset/worksheet" className="group">
              <Card className="h-full bg-gradient-to-br from-teal-500/10 to-cyan-500/10 border-teal-500/30 hover:border-teal-500/60 hover:shadow-lg hover:shadow-teal-500/10 transition-all duration-300 hover:-translate-y-2">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center mx-auto mb-3 shadow-md group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300">
                    <CheckSquare className="h-6 w-6 text-white group-hover:animate-bounce" />
                  </div>
                  <h4 className="font-semibold text-sm text-foreground mb-1 group-hover:text-teal-600 transition-colors">Printable Worksheet</h4>
                  <p className="text-xs text-muted-foreground">Practice daily</p>
                </CardContent>
              </Card>
            </Link>

            {/* Site Prep - Orange */}
            <Link to="/site-prep" className="group">
              <Card className="h-full bg-gradient-to-br from-orange-500/10 to-amber-500/10 border-orange-500/30 hover:border-orange-500/60 hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-300 hover:-translate-y-2">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center mx-auto mb-3 shadow-md group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
                    <Compass className="h-6 w-6 text-white group-hover:animate-spin" style={{ animationDuration: '2s' }} />
                  </div>
                  <h4 className="font-semibold text-sm text-foreground mb-1 group-hover:text-orange-600 transition-colors">Site Prep</h4>
                  <p className="text-xs text-muted-foreground">Checklist guide</p>
                </CardContent>
              </Card>
            </Link>

            {/* Training Matrix - Blue */}
            <Link to="/training" className="group">
              <Card className="h-full bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border-blue-500/30 hover:border-blue-500/60 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300 hover:-translate-y-2">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mx-auto mb-3 shadow-md group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300">
                    <Award className="h-6 w-6 text-white group-hover:animate-bounce" />
                  </div>
                  <h4 className="font-semibold text-sm text-foreground mb-1 group-hover:text-blue-600 transition-colors">Training Matrix</h4>
                  <p className="text-xs text-muted-foreground">Track certifications</p>
                </CardContent>
              </Card>
            </Link>

            {/* POC Helper - Rose/Pink */}
            <Link to="/poc-helper" className="group">
              <Card className="h-full bg-gradient-to-br from-rose-500/10 to-pink-500/10 border-rose-500/30 hover:border-rose-500/60 hover:shadow-lg hover:shadow-rose-500/10 transition-all duration-300 hover:-translate-y-2">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center mx-auto mb-3 shadow-md group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <Target className="h-6 w-6 text-white group-hover:animate-pulse" />
                  </div>
                  <h4 className="font-semibold text-sm text-foreground mb-1 group-hover:text-rose-600 transition-colors">POC Helper</h4>
                  <p className="text-xs text-muted-foreground">Correction plans</p>
                </CardContent>
              </Card>
            </Link>

            {/* Decision Support - Emerald/Green */}
            <Link to="/decisions" className="group">
              <Card className="h-full bg-gradient-to-br from-emerald-500/10 to-green-500/10 border-emerald-500/30 hover:border-emerald-500/60 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 hover:-translate-y-2">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center mx-auto mb-3 shadow-md group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300">
                    <Zap className="h-6 w-6 text-white group-hover:animate-pulse" />
                  </div>
                  <h4 className="font-semibold text-sm text-foreground mb-1 group-hover:text-emerald-600 transition-colors">Decision Support</h4>
                  <p className="text-xs text-muted-foreground">Make better choices</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* FLO AI Coach - Focused Leadership Outcomes */}
        <FloAICoach />
      </div>
    </Layout>
  );
}
