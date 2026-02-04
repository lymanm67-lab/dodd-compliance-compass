import { useState, useRef, useCallback } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDemo } from "@/contexts/DemoContext";
import {
  GraduationCap,
  Target,
  Calendar,
  Users,
  Award,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ChevronRight,
  Lightbulb,
  FileText,
  ArrowLeft,
  Map,
  Sparkles,
  FlaskConical,
  Heart,
  Volume2,
  Loader2,
  Play,
  Building2,
  Home,
  User,
  Rocket,
  RefreshCw,
  ArrowUpRight,
} from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useTourProgress } from "@/components/TourProgressBar";
import { InteractiveHighlight } from "@/components/InteractiveHighlight";
import { getTourConfigForRoute } from "@/config/pageTourTargets";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { toast } from "@/hooks/use-toast";
import { AppTrainingTTSInstructions } from "@/components/AppTrainingTTSInstructions";

const appTrainingNarration = `Welcome to the App Training Demo page. This comprehensive training environment helps you learn how to use the FDC Compliance Hub with realistic sample data.

The I WILL Commitment Tracker lets you set and monitor leadership goals using the I WILL framework. Transform limiting beliefs into actionable commitments with specific deadlines and progress tracking.

The Compliance Calendar centralizes all your important dates including site reviews, certification renewals, fire drills, and training deadlines. Color-coded urgency indicators help you prioritize what needs attention.

Accountability Partners allow you to share your commitments with trusted colleagues who can provide support and encouragement along your journey.

The Certification Tracker monitors all staff credentials, alerting you when renewals are approaching so no one falls out of compliance.

Use the Idea Evaluator to score new program concepts against DODD requirements before investing resources.

The Document Vault provides secure storage for all your compliance records, organized by category for easy retrieval during surveys.

Toggle Demo Mode on to explore each feature with pre-loaded sample data. Start the Guided Tour for a step-by-step walkthrough of all major features. Let's build compliant, thriving agencies together.`;

export default function DemoTrainingPage() {
  const { isDemoMode, toggleDemoMode, demoData } = useDemo();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const { isActive: isTourActive, startTour, completedSteps } = useTourProgress();
  
  // TTS and video state
  const [isNarrating, setIsNarrating] = useState(false);
  const [isNarrationLoading, setIsNarrationLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  
  const handleToggleDemo = async () => {
    await toggleDemoMode();
  };

  // Get page-specific tour config
  const tourConfig = getTourConfigForRoute("/demo-training");

  // TTS narration handler with video autoplay
  const handleListenToNarration = useCallback(() => {
    if (!window.speechSynthesis) {
      toast({
        title: "Not Supported",
        description: "Text-to-speech is not supported in your browser.",
        variant: "destructive",
      });
      return;
    }

    // If already narrating, stop
    if (isNarrating) {
      window.speechSynthesis.cancel();
      setIsNarrating(false);
      if (videoRef.current) {
        videoRef.current.pause();
      }
      return;
    }

    setIsNarrationLoading(true);
    window.speechSynthesis.cancel();

    const utterance = createNaturalUtterance(appTrainingNarration);
    utteranceRef.current = utterance;

    utterance.onstart = () => {
      setIsNarrationLoading(false);
      setIsNarrating(true);
      // Autoplay video when narration starts
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.muted = true;
        videoRef.current.play().catch(console.error);
      }
    };

    utterance.onend = () => {
      setIsNarrating(false);
    };

    utterance.onerror = () => {
      setIsNarrationLoading(false);
      setIsNarrating(false);
      toast({
        title: "Playback Error",
        description: "Failed to read the narration. Please try again.",
        variant: "destructive",
      });
    };

    window.speechSynthesis.speak(utterance);
  }, [isNarrating]);

  // Feature colors for visual appeal - balanced palette
  const featureColors = [
    "from-primary/20 to-purple-500/10 border-primary/30 hover:border-primary/60",
    "from-purple-500/20 to-accent/10 border-purple-500/30 hover:border-purple-500/60",
    "from-cyan-500/20 to-primary/10 border-cyan-500/30 hover:border-cyan-500/60",
    "from-traffic-green/20 to-emerald-500/10 border-traffic-green/30 hover:border-traffic-green/60",
    "from-accent/20 to-purple-400/10 border-accent/30 hover:border-accent/60",
    "from-indigo-500/20 to-cyan-500/10 border-indigo-500/30 hover:border-indigo-500/60",
  ];

  const features = [
    {
      title: "I WILL Commitment Tracker",
      description: "Track leadership commitments using the I WILL framework",
      icon: Target,
      route: "/leader-clarity",
      demoCount: demoData.commitments.length,
    },
    {
      title: "Compliance Calendar",
      description: "View all deadlines, reviews, and certifications",
      icon: Calendar,
      route: "/calendar",
      demoCount: demoData.events.length,
    },
    {
      title: "Accountability Partners",
      description: "Share commitments with colleagues for support",
      icon: Users,
      route: "/leader-clarity",
      demoCount: demoData.partners.length,
    },
    {
      title: "Certification Tracker",
      description: "Monitor staff certifications and renewals",
      icon: Award,
      route: "/certifications",
      demoCount: demoData.certifications.length,
    },
    {
      title: "Idea Evaluator",
      description: "Score new programs against DODD compliance",
      icon: Lightbulb,
      route: "/evaluate",
      demoCount: demoData.ideaEvaluations.length,
    },
    {
      title: "Document Vault",
      description: "Store and organize compliance documents",
      icon: FileText,
      route: "/documents",
      demoCount: demoData.documents.length,
    },
    {
      title: "Agency Types & Lifecycle",
      description: "Provider types with Starting, Sustaining, Succession guides",
      icon: Building2,
      route: "/provider-types",
      demoCount: 10, // 10 provider types including Home Health, NEMT, ADS, Money Manager
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "valid":
        return "bg-traffic-green/10 text-traffic-green border-traffic-green";
      case "expiring":
        return "bg-traffic-yellow/10 text-traffic-yellow border-traffic-yellow";
      case "urgent":
        return "bg-traffic-red/10 text-traffic-red border-traffic-red";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Layout>
      {/* Hero Section with Gradient - Enhanced with purple */}
      <div className="relative bg-gradient-to-br from-primary via-purple-600 to-accent overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
        <div className="container py-8 px-4 relative">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-4">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate(-1)}
                className="shrink-0 bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 sm:gap-3 mb-2">
                  <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm shrink-0">
                    <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                  </div>
                  <h1 className="text-lg sm:text-2xl md:text-3xl font-bold text-white truncate">
                    App Training Demo
                  </h1>
                </div>
                <p className="text-sm sm:text-base text-primary-foreground/80 line-clamp-2">
                  Learn how to use the FDC Compliance Toolkit with sample data
                </p>
              </div>
            </div>
            
            {/* Actions Row - Simplified */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Interactive Highlight Button - only show if tour config exists */}
              {tourConfig && (
                <InteractiveHighlight 
                  targets={tourConfig.targets}
                  featureName={tourConfig.featureName}
                />
              )}
              
              {/* Start Tour Button - Only show if not in tour */}
              {!isTourActive && (
                <Button
                  onClick={() => {
                    if (!isDemoMode) {
                      handleToggleDemo();
                    }
                    startTour();
                    navigate("/snapshot");
                  }}
                  size="sm"
                  className="gap-1.5 bg-white text-primary hover:bg-white/90"
                >
                  <Map className="h-4 w-4" />
                  Start Guided Tour
                </Button>
              )}
              
              {/* Tour Progress Indicator */}
              {isTourActive && (
                <Badge className="bg-white/20 text-white border-white/30">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Tour: {completedSteps.length}/6 pages
                </Badge>
              )}
              
            </div>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-6">

        {/* TTS Introduction for Demo Mode */}
        <AppTrainingTTSInstructions autoPlay />

        <Tabs data-demo="demo-tabs" defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-muted/50 p-1 border border-border/50 flex-wrap">
            <TabsTrigger value="overview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-purple-500 data-[state=active]:text-primary-foreground">
              Overview
            </TabsTrigger>
            <TabsTrigger value="commitments" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">
              I WILL Demo
            </TabsTrigger>
            <TabsTrigger value="calendar" className="data-[state=active]:bg-cyan-500 data-[state=active]:text-white">
              Calendar Demo
            </TabsTrigger>
            <TabsTrigger value="certifications" className="data-[state=active]:bg-traffic-green data-[state=active]:text-white">
              Certifications Demo
            </TabsTrigger>
            <TabsTrigger value="agency-types" className="data-[state=active]:bg-teal-500 data-[state=active]:text-white">
              Agency Types & Lifecycle
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div data-demo="feature-cards" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => {
                const IconComponent = feature.icon;
                const colorClass = featureColors[index % featureColors.length];
                return (
                  <Card
                    key={feature.title}
                    className={cn(
                      "cursor-pointer transition-all duration-300 bg-gradient-to-br border-2 hover:shadow-lg hover:scale-[1.02]",
                      colorClass
                    )}
                    onClick={() => navigate(feature.route)}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                        <div className="p-2 rounded-lg bg-background/50 backdrop-blur-sm shrink-0">
                          <IconComponent className="h-4 w-4 sm:h-5 sm:w-5 text-foreground" />
                        </div>
                        <span className="text-foreground truncate flex-1 min-w-0">{feature.title}</span>
                        {feature.demoCount && isDemoMode && (
                          <Badge className="bg-purple-500 text-white shrink-0 text-xs">{feature.demoCount}</Badge>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-3">
                        {feature.description}
                      </p>
                      <Button variant="secondary" size="sm" className="gap-1">
                        Explore <ChevronRight className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Quick Stats */}
            {isDemoMode && (
            <Card className="border-2 border-purple-500/20 bg-gradient-to-br from-primary/5 via-purple-500/5 to-accent/5">
                <CardHeader className="text-center sm:text-left">
                  <CardTitle className="flex items-center justify-center sm:justify-start gap-2 text-base sm:text-lg md:text-xl">
                    <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-purple-400 flex-shrink-0" />
                    Demo Statistics
                  </CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Sample data overview showing what a typical agency might track
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/10 border border-primary/30 hover:scale-105 transition-transform">
                      <p className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                        {demoData.commitments.filter((c) => c.status === "active").length}
                      </p>
                      <p className="text-sm text-muted-foreground">Active Commitments</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-gradient-to-br from-cyan-500/20 to-primary/10 border border-cyan-500/30 hover:scale-105 transition-transform">
                      <p className="text-3xl font-bold text-cyan-400">
                        {demoData.events.filter((e) => {
                          const days = differenceInDays(parseISO(e.event_date), new Date());
                          return days <= 7 && days >= 0;
                        }).length}
                      </p>
                      <p className="text-sm text-muted-foreground">Events This Week</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-gradient-to-br from-purple-500/20 to-accent/10 border border-purple-500/30 hover:scale-105 transition-transform">
                      <p className="text-3xl font-bold text-purple-400">
                        {demoData.partners.length}
                      </p>
                      <p className="text-sm text-muted-foreground">Partners</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-gradient-to-br from-traffic-red/20 to-traffic-red/5 border border-traffic-red/30 hover:scale-105 transition-transform">
                      <p className="text-3xl font-bold text-traffic-red">
                        {demoData.certifications.filter((c) => c.status === "urgent").length}
                      </p>
                      <p className="text-sm text-muted-foreground">Urgent Renewals</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* I WILL Demo Tab */}
          <TabsContent value="commitments" className="space-y-4">
            <Card>
              <CardHeader className="text-center sm:text-left">
                <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
                  <div className="text-center sm:text-left">
                    <CardTitle className="flex items-center justify-center sm:justify-start gap-2 text-base sm:text-lg md:text-xl">
                      <Target className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                      I WILL Commitments
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm">
                      Examples showing how leaders track compliance commitments
                    </CardDescription>
                  </div>
                  <Button
                    onClick={handleListenToNarration}
                    variant={isNarrating ? "destructive" : "default"}
                    className="gap-2"
                    disabled={isNarrationLoading}
                  >
                    {isNarrationLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading...
                      </>
                    ) : isNarrating ? (
                      <>
                        <Volume2 className="h-4 w-4 animate-pulse" />
                        Stop Narration
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4" />
                        Listen to Narration
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Video Walkthrough */}
                <div className="relative aspect-video rounded-lg overflow-hidden bg-black/5 border border-border/50 mb-4">
                  <video
                    ref={videoRef}
                    src="/videos/i-will-demo.mp4"
                    className="w-full h-full object-contain"
                    controls
                    playsInline
                    preload="metadata"
                  />
                </div>
                {isNarrating && (
                  <p className="text-sm text-muted-foreground mb-4 flex items-center gap-2">
                    <Volume2 className="h-4 w-4 animate-pulse text-primary" />
                    Video plays automatically while narration is active
                  </p>
                )}
                {demoData.commitments.map((commitment) => (
                  <Card key={commitment.id} className={cn(
                    commitment.status === "completed" && "opacity-70"
                  )}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <h4 className="font-medium">{commitment.intent}</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            <span className="font-medium">Why:</span> {commitment.why}
                          </p>
                        </div>
                        {commitment.status === "completed" ? (
                          <Badge className="bg-traffic-green text-white">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Complete
                          </Badge>
                        ) : (
                          <Badge variant="outline">
                            {differenceInDays(parseISO(commitment.target_date), new Date())}d left
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={commitment.progress} className="flex-1 h-2" />
                        <span className="text-sm font-medium">{commitment.progress}%</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Calendar Demo Tab */}
          <TabsContent value="calendar" className="space-y-4">
            <Card>
              <CardHeader className="text-center sm:text-left">
                <CardTitle className="flex items-center justify-center sm:justify-start gap-2 text-base sm:text-lg md:text-xl">
                  <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                  Compliance Calendar
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Track reviews, deadlines, certifications, and drills in one place
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Video Walkthrough */}
                <div className="relative aspect-video rounded-lg overflow-hidden bg-black/5 border border-border/50">
                  <video
                    src="/videos/calendar-demo.mp4"
                    className="w-full h-full object-contain"
                    controls
                    playsInline
                    preload="metadata"
                  />
                </div>
              <div className="space-y-3">
                  {demoData.events.map((event) => {
                    const daysUntil = differenceInDays(parseISO(event.event_date), new Date());
                    const isOverdue = daysUntil < 0;
                    const isUrgent = daysUntil >= 0 && daysUntil <= 7;
                    const isCompliant = daysUntil > 7;
                    
                    return (
                      <div
                        key={event.id}
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg border transition-all",
                          isOverdue && "border-traffic-red/50 bg-traffic-red/10",
                          isUrgent && "border-traffic-yellow/50 bg-traffic-yellow/5",
                          isCompliant && "border-traffic-green/50 bg-traffic-green/5"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          {isOverdue ? (
                            <AlertTriangle className="h-5 w-5 text-traffic-red" />
                          ) : isUrgent ? (
                            <Clock className="h-5 w-5 text-traffic-yellow" />
                          ) : (
                            <CheckCircle2 className="h-5 w-5 text-traffic-green" />
                          )}
                          <div>
                            <p className={cn(
                              "font-medium",
                              isOverdue && "text-traffic-red",
                              isUrgent && "text-traffic-yellow"
                            )}>{event.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {event.description}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className={cn(
                            "font-medium text-sm",
                            isOverdue && "text-traffic-red",
                            isUrgent && "text-traffic-yellow",
                            isCompliant && "text-traffic-green"
                          )}>
                            {format(parseISO(event.event_date), "MMM d")}
                          </p>
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-xs whitespace-nowrap",
                              isOverdue && "border-traffic-red/50 bg-traffic-red/10 text-traffic-red",
                              isUrgent && "border-traffic-yellow/50 bg-traffic-yellow/10 text-traffic-yellow",
                              isCompliant && "border-traffic-green/50 bg-traffic-green/10 text-traffic-green"
                            )}
                          >
                            {isOverdue ? `${Math.abs(daysUntil)}d late` : 
                             daysUntil === 0 ? "Today" : 
                             isUrgent ? `${daysUntil}d soon` : 
                             `${daysUntil}d`}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Certifications Demo Tab */}
          <TabsContent value="certifications" className="space-y-4">
            <Card>
              <CardHeader className="text-center sm:text-left">
                <CardTitle className="flex items-center justify-center sm:justify-start gap-2 text-base sm:text-lg md:text-xl">
                  <Award className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                  Staff Certifications
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Monitor expiring certifications and stay ahead of renewals
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Video Walkthrough */}
                <div className="relative aspect-video rounded-lg overflow-hidden bg-black/5 border border-border/50">
                  <video
                    src="/videos/certifications-demo.mp4"
                    className="w-full h-full object-contain"
                    controls
                    playsInline
                    preload="metadata"
                  />
                </div>
                <div className="space-y-3">
                  {demoData.certifications.map((cert, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg border gap-2"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <Award className={cn(
                          "h-5 w-5 flex-shrink-0",
                          cert.status === "valid" && "text-traffic-green",
                          cert.status === "expiring" && "text-traffic-yellow",
                          cert.status === "urgent" && "text-traffic-red"
                        )} />
                        <div className="min-w-0">
                          <p className="font-medium truncate">{cert.name}</p>
                          <p className="text-sm text-muted-foreground truncate">
                            {cert.staff_name}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 pl-8 sm:pl-0">
                        <span className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">
                          Expires: {format(parseISO(cert.expiration_date), "MMM d, yyyy")}
                        </span>
                        <Badge
                          variant="outline"
                          className={cn(getStatusColor(cert.status), "whitespace-nowrap text-xs")}
                        >
                          {cert.status === "valid" && "Valid"}
                          {cert.status === "expiring" && "Expiring"}
                          {cert.status === "urgent" && "Urgent"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Agency Types & Lifecycle Demo Tab */}
          <TabsContent value="agency-types" className="space-y-6">
            {/* Provider Types Overview */}
            <Card className="border-2 border-teal-500/30 bg-gradient-to-br from-teal-500/5 to-cyan-500/5">
              <CardHeader className="text-center sm:text-left">
                <CardTitle className="flex items-center justify-center sm:justify-start gap-2 text-base sm:text-lg md:text-xl">
                  <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-teal-500 flex-shrink-0" />
                  Provider Types & Lifecycle
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Learn how the Agency Lifecycle framework applies to each provider type
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Every DD provider follows the same three-stage lifecycle: <strong>Starting</strong> (formation & certification), 
                  <strong>Sustaining</strong> (operations & compliance), and <strong>Succession</strong> (transition planning).
                  Here's how it applies to each agency type:
                </p>
                
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {/* Group Homes */}
                  <Card className="border-[hsl(221,83%,53%)]/40 bg-[hsl(221,83%,53%)]/5 hover:shadow-lg transition-all">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Home className="h-4 w-4 text-[hsl(221,83%,53%)]" />
                        Group Homes
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                          <Rocket className="h-3 w-3 text-primary" />
                          <span className="font-medium">Starting:</span>
                          <span className="text-muted-foreground">Property, licensing, staffing plan</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <RefreshCw className="h-3 w-3 text-cyan-500" />
                          <span className="font-medium">Sustaining:</span>
                          <span className="text-muted-foreground">24/7 operations, surveys, fire drills</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <ArrowUpRight className="h-3 w-3 text-purple-500" />
                          <span className="font-medium">Succession:</span>
                          <span className="text-muted-foreground">Property transfer, resident continuity</span>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[hsl(221,83%,53%)] border-[hsl(221,83%,53%)]/50">
                        $150K-$500K+ startup
                      </Badge>
                    </CardContent>
                  </Card>

                  {/* ICF */}
                  <Card className="border-[hsl(142,71%,45%)]/40 bg-[hsl(142,71%,45%)]/5 hover:shadow-lg transition-all">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Building2 className="h-4 w-4 text-[hsl(142,71%,45%)]" />
                        ICF Facilities
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                          <Rocket className="h-3 w-3 text-primary" />
                          <span className="font-medium">Starting:</span>
                          <span className="text-muted-foreground">Medicaid certification, medical staffing</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <RefreshCw className="h-3 w-3 text-cyan-500" />
                          <span className="font-medium">Sustaining:</span>
                          <span className="text-muted-foreground">Clinical oversight, annual surveys</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <ArrowUpRight className="h-3 w-3 text-purple-500" />
                          <span className="font-medium">Succession:</span>
                          <span className="text-muted-foreground">Licensure transfer, Medicaid re-cert</span>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[hsl(142,71%,45%)] border-[hsl(142,71%,45%)]/50">
                        $300K-$1M+ startup
                      </Badge>
                    </CardContent>
                  </Card>

                  {/* Independent Providers */}
                  <Card className="border-[hsl(280,65%,60%)]/40 bg-[hsl(280,65%,60%)]/5 hover:shadow-lg transition-all">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <User className="h-4 w-4 text-[hsl(280,65%,60%)]" />
                        Independent Providers
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                          <Rocket className="h-3 w-3 text-primary" />
                          <span className="font-medium">Starting:</span>
                          <span className="text-muted-foreground">DODD cert, business registration</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <RefreshCw className="h-3 w-3 text-cyan-500" />
                          <span className="font-medium">Sustaining:</span>
                          <span className="text-muted-foreground">Documentation, billing, renewals</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <ArrowUpRight className="h-3 w-3 text-purple-500" />
                          <span className="font-medium">Succession:</span>
                          <span className="text-muted-foreground">Client transition plans</span>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[hsl(280,65%,60%)] border-[hsl(280,65%,60%)]/50">
                        $5K-$15K startup
                      </Badge>
                    </CardContent>
                  </Card>

                  {/* Agency Providers */}
                  <Card className="border-[hsl(340,75%,55%)]/40 bg-[hsl(340,75%,55%)]/5 hover:shadow-lg transition-all">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Users className="h-4 w-4 text-[hsl(340,75%,55%)]" />
                        Agency Providers
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                          <Rocket className="h-3 w-3 text-primary" />
                          <span className="font-medium">Starting:</span>
                          <span className="text-muted-foreground">LLC formation, policies, hiring</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <RefreshCw className="h-3 w-3 text-cyan-500" />
                          <span className="font-medium">Sustaining:</span>
                          <span className="text-muted-foreground">Staff management, EVV, MCO contracts</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <ArrowUpRight className="h-3 w-3 text-purple-500" />
                          <span className="font-medium">Succession:</span>
                          <span className="text-muted-foreground">Business valuation, leadership pipeline</span>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[hsl(340,75%,55%)] border-[hsl(340,75%,55%)]/50">
                        $20K-$75K startup
                      </Badge>
                    </CardContent>
                  </Card>

                  {/* Youth Housing - Highlighted */}
                  <Card className="border-[hsl(174,72%,40%)]/40 bg-[hsl(174,72%,40%)]/5 hover:shadow-lg transition-all md:col-span-2 lg:col-span-1">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-base">
                          <Heart className="h-4 w-4 text-[hsl(174,72%,40%)]" />
                          Youth Housing
                        </CardTitle>
                        <Badge className="bg-[hsl(174,72%,40%)] text-white text-xs">Specialized</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                          <Rocket className="h-3 w-3 text-primary" />
                          <span className="font-medium">Starting:</span>
                          <span className="text-muted-foreground">Bridges/ILOH cert, youth-specific training</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <RefreshCw className="h-3 w-3 text-cyan-500" />
                          <span className="font-medium">Sustaining:</span>
                          <span className="text-muted-foreground">Transition planning, outcomes tracking</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <ArrowUpRight className="h-3 w-3 text-purple-500" />
                          <span className="font-medium">Succession:</span>
                          <span className="text-muted-foreground">Program continuity, referral networks</span>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[hsl(174,72%,40%)] border-[hsl(174,72%,40%)]/50">
                        $15K-$50K startup
                      </Badge>
                    </CardContent>
                  </Card>

                  {/* Shared Living */}
                  <Card className="border-[hsl(24,95%,53%)]/40 bg-[hsl(24,95%,53%)]/5 hover:shadow-lg transition-all">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Home className="h-4 w-4 text-[hsl(24,95%,53%)]" />
                        Shared Living
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                          <Rocket className="h-3 w-3 text-primary" />
                          <span className="font-medium">Starting:</span>
                          <span className="text-muted-foreground">Home certification, family training</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <RefreshCw className="h-3 w-3 text-cyan-500" />
                          <span className="font-medium">Sustaining:</span>
                          <span className="text-muted-foreground">Monthly visits, ISP compliance</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <ArrowUpRight className="h-3 w-3 text-purple-500" />
                          <span className="font-medium">Succession:</span>
                          <span className="text-muted-foreground">Caregiver backup plans, aging support</span>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[hsl(24,95%,53%)] border-[hsl(24,95%,53%)]/50">
                        $3K-$10K startup
                      </Badge>
                    </CardContent>
                  </Card>

                  {/* Home Health */}
                  <Card className="border-[hsl(350,80%,50%)]/40 bg-[hsl(350,80%,50%)]/5 hover:shadow-lg transition-all">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Heart className="h-4 w-4 text-[hsl(350,80%,50%)]" />
                        Home Health & Home Care
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                          <Rocket className="h-3 w-3 text-primary" />
                          <span className="font-medium">Starting:</span>
                          <span className="text-muted-foreground">ODH licensing, MCO credentialing</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <RefreshCw className="h-3 w-3 text-cyan-500" />
                          <span className="font-medium">Sustaining:</span>
                          <span className="text-muted-foreground">Multi-payer billing, EVV, RN oversight</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <ArrowUpRight className="h-3 w-3 text-purple-500" />
                          <span className="font-medium">Succession:</span>
                          <span className="text-muted-foreground">MCO contract transfer, staff retention</span>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[hsl(350,80%,50%)] border-[hsl(350,80%,50%)]/50">
                        $50K-$200K startup
                      </Badge>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            {/* Agency Lifecycle Quick Guide */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5 hover:shadow-lg transition-all">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Rocket className="h-5 w-5 text-primary" />
                    Starting Your Agency
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      Business entity formation (LLC/Corp)
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      DODD provider certification
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      Staff recruitment & training
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      County Board relationships
                    </li>
                  </ul>
                  <Button variant="outline" size="sm" className="w-full gap-1" onClick={() => navigate("/agency-startup")}>
                    Explore Starting Guide <ChevronRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-cyan-500/5 hover:shadow-lg transition-all">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <RefreshCw className="h-5 w-5 text-cyan-500" />
                    Sustaining Operations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-500 shrink-0 mt-0.5" />
                      Annual compliance cycles
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-500 shrink-0 mt-0.5" />
                      Survey preparation & readiness
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-500 shrink-0 mt-0.5" />
                      Staff certification tracking
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-500 shrink-0 mt-0.5" />
                      Quality improvement processes
                    </li>
                  </ul>
                  <Button variant="outline" size="sm" className="w-full gap-1" onClick={() => navigate("/sustaining")}>
                    Explore Sustaining Guide <ChevronRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-purple-500/30 bg-gradient-to-br from-purple-500/10 to-purple-500/5 hover:shadow-lg transition-all">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <ArrowUpRight className="h-5 w-5 text-purple-500" />
                    Succession Planning
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-purple-500 shrink-0 mt-0.5" />
                      Leadership transition planning
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-purple-500 shrink-0 mt-0.5" />
                      Business valuation methods
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-purple-500 shrink-0 mt-0.5" />
                      Sale vs. closure considerations
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-purple-500 shrink-0 mt-0.5" />
                      Client transition protocols
                    </li>
                  </ul>
                  <Button variant="outline" size="sm" className="w-full gap-1" onClick={() => navigate("/succession")}>
                    Explore Succession Guide <ChevronRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Youth Housing Lifecycle Focus */}
            <Card className="border-[hsl(174,72%,40%)]/30 bg-gradient-to-br from-[hsl(174,72%,40%)]/5 to-cyan-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-[hsl(174,72%,40%)]" />
                  Youth Housing Lifecycle Spotlight
                </CardTitle>
                <CardDescription>
                  Specialized lifecycle considerations for aging-out youth services (Bridges, ILOH, OHTF, PASSPORT)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-3">
                    <h4 className="font-semibold flex items-center gap-2 text-[hsl(174,72%,40%)]">
                      <Rocket className="h-4 w-4" />
                      Starting Youth Housing Services
                    </h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      <li>• Bridges provider certification requirements</li>
                      <li>• ILOH program enrollment process</li>
                      <li>• Youth-specific staff training (trauma-informed)</li>
                      <li>• County Board youth services partnerships</li>
                      <li>• Housing First model implementation</li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h4 className="font-semibold flex items-center gap-2 text-cyan-500">
                      <RefreshCw className="h-4 w-4" />
                      Sustaining Youth Programs
                    </h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      <li>• Transition planning documentation (ages 14-21)</li>
                      <li>• Outcome tracking and reporting requirements</li>
                      <li>• Educational and employment coordination</li>
                      <li>• Independent living skills assessments</li>
                      <li>• Money manager and financial literacy support</li>
                    </ul>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button variant="default" size="sm" className="gap-1 bg-[hsl(174,72%,40%)] hover:bg-[hsl(174,72%,35%)]" onClick={() => navigate("/provider-types")}>
                    <Building2 className="h-4 w-4" />
                    Youth Housing Hub
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => navigate("/provider-types")}>
                    <FileText className="h-4 w-4" />
                    Provider Types & Funding
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Call to Action - Enhanced with purple gradient */}
        <Card className="bg-gradient-to-r from-primary/10 via-purple-500/10 to-accent/10 border-purple-500/20">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/20 to-primary/20">
                  <Heart className="h-10 w-10 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold bg-gradient-to-r from-foreground via-purple-400 to-primary bg-clip-text text-transparent">Ready to Get Started?</h3>
                  <p className="text-muted-foreground">
                    Turn off demo mode and start tracking your own compliance data.
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
                <Button variant="outline" onClick={() => navigate("/leader-clarity")} className="border-purple-500/30 hover:bg-purple-500/10 text-sm">
                  <Target className="h-4 w-4 sm:mr-1" />
                  <span className="hidden sm:inline">Start </span>I WILL
                </Button>
                <Button onClick={() => navigate("/calendar")} className="bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-500/90 text-sm">
                  <Calendar className="h-4 w-4 sm:mr-1" />
                  <span className="hidden sm:inline">Open </span>Calendar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
