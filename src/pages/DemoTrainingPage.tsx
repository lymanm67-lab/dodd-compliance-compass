import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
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
  Play,
  ChevronRight,
  Lightbulb,
  FileText,
  Heart,
  Home,
  ArrowLeft,
  Loader2,
  Map,
  Sparkles,
  Eye,
} from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { useNavigate, Link } from "react-router-dom";
import { useTourProgress, StartTourButton } from "@/components/TourProgressBar";
import { InteractiveHighlight } from "@/components/InteractiveHighlight";

export default function DemoTrainingPage() {
  const { isDemoMode, toggleDemoMode, demoData, demoLoading } = useDemo();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [isToggling, setIsToggling] = useState(false);
  const { isActive: isTourActive, startTour, progress: tourProgress, completedSteps } = useTourProgress();
  
  const handleToggleDemo = async () => {
    setIsToggling(true);
    await toggleDemoMode();
    // The toggleDemoMode function handles reload - state will reset after
  };

  // Demo page highlight targets
  const demoPageHighlights = [
    { selector: "[data-demo='feature-cards']", title: "Feature Cards", description: "Click any card to explore that feature with sample data loaded." },
    { selector: "[data-demo='demo-toggle']", title: "Demo Mode Toggle", description: "Turn demo mode on/off to switch between sample and real data." },
    { selector: "[data-demo='demo-tabs']", title: "Demo Tabs", description: "Explore different demo categories: Commitments, Calendar, and Certifications." },
  ];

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
    },
    {
      title: "Document Vault",
      description: "Store and organize compliance documents",
      icon: FileText,
      route: "/documents",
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
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-xl bg-white/20 backdrop-blur-sm">
                    <GraduationCap className="h-8 w-8 text-white" />
                  </div>
                  <h1 className="text-3xl font-bold text-white">
                    App Training Demo
                  </h1>
                </div>
                <p className="text-primary-foreground/80">
                  Learn how to use the FDC Compliance Toolkit with sample data
                </p>
              </div>
            </div>
            
            {/* Actions Row */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Interactive Highlight Button */}
              <InteractiveHighlight 
                targets={demoPageHighlights}
                featureName="Demo Training"
              />
              
              {/* Start Tour Button */}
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
              
              {/* Demo Toggle - Enhanced visual feedback */}
              <div 
                data-demo="demo-toggle" 
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg backdrop-blur-sm border transition-all duration-300",
                  isDemoMode 
                    ? "bg-emerald-500/30 border-emerald-400/50 ring-2 ring-emerald-400/30 shadow-lg shadow-emerald-500/20" 
                    : "bg-white/10 border-white/20"
                )}
              >
                {(isToggling || demoLoading) ? (
                  <div className="flex items-center gap-2 text-white">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm font-medium">
                      {isDemoMode ? "Disabling..." : "Loading demo data..."}
                    </span>
                  </div>
                ) : (
                  <>
                    <Switch
                      id="demo-mode"
                      checked={isDemoMode}
                      onCheckedChange={handleToggleDemo}
                      disabled={isToggling || demoLoading}
                      className={cn(
                        isDemoMode && "data-[state=checked]:bg-emerald-500"
                      )}
                    />
                    <Label htmlFor="demo-mode" className="cursor-pointer text-white">
                      <span className="font-medium flex items-center gap-1.5">
                        {isDemoMode && <Sparkles className="h-3.5 w-3.5 text-emerald-300 animate-pulse" />}
                        Demo Mode {isDemoMode ? "ON" : "OFF"}
                      </span>
                      <span className={cn(
                        "block text-xs",
                        isDemoMode ? "text-emerald-200" : "text-white/70"
                      )}>
                        {isDemoMode ? "✓ Showing sample data" : "Using your real data"}
                      </span>
                    </Label>
                    {isDemoMode && (
                      <Badge className="bg-emerald-500 text-white border-0 animate-pulse ml-2">
                        ACTIVE
                      </Badge>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {/* Demo Mode Banner */}
        {isDemoMode && (
          <Card className="border-emerald-500/50 bg-gradient-to-r from-emerald-500/10 to-cyan-500/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-emerald-500/20">
                  <Play className="h-5 w-5 text-emerald-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">Demo Mode Active</p>
                  <p className="text-sm text-muted-foreground">
                    You're viewing sample data to learn how the app works. Toggle off to see your real data.
                  </p>
                </div>
                <Badge variant="outline" className="border-emerald-500/50 text-emerald-400">
                  <Eye className="h-3 w-3 mr-1" />
                  Sample Data
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs data-demo="demo-tabs" defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-muted/50 p-1 border border-border/50">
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
                      <CardTitle className="flex items-center justify-between text-lg">
                        <span className="flex items-center gap-2">
                          <div className="p-2 rounded-lg bg-background/50 backdrop-blur-sm">
                            <IconComponent className="h-5 w-5 text-foreground" />
                          </div>
                          <span className="text-foreground">{feature.title}</span>
                        </span>
                        {feature.demoCount && isDemoMode && (
                          <Badge className="bg-purple-500 text-white">{feature.demoCount} demo</Badge>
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
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-purple-400" />
                    Demo Statistics
                  </CardTitle>
                  <CardDescription>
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
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" />
                  Sample I WILL Commitments
                </CardTitle>
                <CardDescription>
                  These examples show how leaders track their compliance commitments
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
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
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Sample Compliance Calendar
                </CardTitle>
                <CardDescription>
                  Track reviews, deadlines, certifications, and drills in one place
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {demoData.events.map((event) => {
                    const daysUntil = differenceInDays(parseISO(event.event_date), new Date());
                    const isUrgent = daysUntil <= 7;
                    return (
                      <div
                        key={event.id}
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg border",
                          isUrgent && "border-traffic-yellow/50 bg-traffic-yellow/5"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          {isUrgent ? (
                            <AlertTriangle className="h-5 w-5 text-traffic-yellow" />
                          ) : (
                            <Clock className="h-5 w-5 text-muted-foreground" />
                          )}
                          <div>
                            <p className="font-medium">{event.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {event.description}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">
                            {format(parseISO(event.event_date), "MMM d")}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {daysUntil === 0 ? "Today" : `${daysUntil} days`}
                          </p>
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
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  Sample Staff Certifications
                </CardTitle>
                <CardDescription>
                  Monitor expiring certifications and stay ahead of renewals
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {demoData.certifications.map((cert, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex items-center gap-3">
                        <Award className={cn(
                          "h-5 w-5",
                          cert.status === "valid" && "text-traffic-green",
                          cert.status === "expiring" && "text-traffic-yellow",
                          cert.status === "urgent" && "text-traffic-red"
                        )} />
                        <div>
                          <p className="font-medium">{cert.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {cert.staff_name}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                          Expires: {format(parseISO(cert.expiration_date), "MMM d, yyyy")}
                        </span>
                        <Badge
                          variant="outline"
                          className={getStatusColor(cert.status)}
                        >
                          {cert.status === "valid" && "Valid"}
                          {cert.status === "expiring" && "Expiring Soon"}
                          {cert.status === "urgent" && "Urgent"}
                        </Badge>
                      </div>
                    </div>
                  ))}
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
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => navigate("/leader-clarity")} className="border-purple-500/30 hover:bg-purple-500/10">
                  Start I WILL Tracker
                </Button>
                <Button onClick={() => navigate("/calendar")} className="bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-500/90">
                  Open Calendar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
