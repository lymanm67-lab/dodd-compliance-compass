import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FeatureTour, useFeatureTour } from "@/components/FeatureTour";
import { FeaturedToolsSection } from "@/components/FeaturedToolsSection";
import { PlanComparisonWidget } from "@/components/PlanComparisonWidget";
import { ContentSyncWidget } from "@/components/ContentSyncWidget";
import { DashboardOnboardingChecklist } from "@/components/DashboardOnboardingChecklist";
import { DashboardTourPrompt } from "@/components/DashboardTourPrompt";
import { FreeFeaturesTour } from "@/components/FreeFeaturesTour";
import { DODDTrainingCalendar } from "@/components/DODDTrainingCalendar";
import { useDemo, demoSnapshotResults } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { 
  domains, 
  getRecommendation,
  TrafficLight 
} from "@/complianceContent";
import { 
  Building2, 
  Shield, 
  Users, 
  Crown, 
  Star,
  ClipboardCheck,
  Phone,
  UserCircle,
  ArrowRight,
  Calendar,
  AlertTriangle,
  CalendarDays,
  Target,
  GraduationCap,
  FolderOpen,
  FileText,
  Sparkles,
  Play,
  Printer,
  BookOpen,
  DollarSign,
  Gavel,
  Bell,
  TrendingUp,
} from "lucide-react";
import { SnapshotPDFExport } from "@/components/SnapshotPDFExport";

const iconMap: Record<string, React.ElementType> = {
  Structure: Building2,
  Compliance: Shield,
  Accountability: Users,
  Leadership: Crown,
  Excellence: Star,
};

const statusConfig = {
  green: {
    label: "On Track",
    bgClass: "bg-[hsl(var(--traffic-green))]/10",
    textClass: "text-[hsl(var(--traffic-green))]",
    borderClass: "border-[hsl(var(--traffic-green))]/30",
    badgeClass: "bg-[hsl(var(--traffic-green))] text-white",
    meaning: "This area is well-documented and functioning. Keep it up!",
  },
  yellow: {
    label: "Needs Attention",
    bgClass: "bg-[hsl(var(--traffic-yellow))]/10",
    textClass: "text-[hsl(var(--traffic-yellow))]",
    borderClass: "border-[hsl(var(--traffic-yellow))]/30",
    badgeClass: "bg-[hsl(var(--traffic-yellow))] text-foreground",
    meaning: "Some gaps exist. Prioritize improvements before your next survey.",
  },
  red: {
    label: "Action Required",
    bgClass: "bg-[hsl(var(--traffic-red))]/10",
    textClass: "text-[hsl(var(--traffic-red))]",
    borderClass: "border-[hsl(var(--traffic-red))]/30",
    badgeClass: "bg-[hsl(var(--traffic-red))] text-white",
    meaning: "Critical gaps identified. Address these areas promptly.",
  },
};

type ResultsMap = Record<string, TrafficLight>;

export default function DashboardPage() {
  const navigate = useNavigate();
  const [results, setResults] = useState<ResultsMap | null>(null);
  const [snapshotDate, setSnapshotDate] = useState<string | null>(null);
  const [isShowingDemoData, setIsShowingDemoData] = useState(false);
  const [showDemoGlow, setShowDemoGlow] = useState(false);
  const [showFreeFeaturesTour, setShowFreeFeaturesTour] = useState(false);
  const { showTour, startTour, endTour } = useFeatureTour();
  const { isDemoMode } = useDemo();
  const { settings } = useDemoSettings();

  useEffect(() => {
    const savedResults = localStorage.getItem("complianceResults");
    const savedDate = localStorage.getItem("snapshotDate");
    
    // Handle "db-synced" marker which indicates data is in database, not localStorage
    if (savedResults && savedResults !== "db-synced") {
      try {
        setResults(JSON.parse(savedResults));
        setIsShowingDemoData(false);
      } catch (e) {
        console.warn("Failed to parse complianceResults:", e);
        // Fall through to demo data check
        if (isDemoMode && settings.showSnapshot) {
          setResults(demoSnapshotResults as ResultsMap);
          setIsShowingDemoData(true);
          setShowDemoGlow(true);
          const timer = setTimeout(() => setShowDemoGlow(false), 3000);
          return () => clearTimeout(timer);
        }
      }
    } else if (isDemoMode && settings.showSnapshot) {
      setResults(demoSnapshotResults as ResultsMap);
      setIsShowingDemoData(true);
      // Show glow effect
      setShowDemoGlow(true);
      const timer = setTimeout(() => setShowDemoGlow(false), 3000);
      return () => clearTimeout(timer);
    }
    if (savedDate) {
      setSnapshotDate(savedDate);
    } else if (isDemoMode && settings.showSnapshot) {
      setSnapshotDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
    }
  }, [isDemoMode, settings.showSnapshot]);

  const handleStartFreeFeaturesTour = () => {
    setShowFreeFeaturesTour(true);
  };

  const handleEndFreeFeaturesTour = () => {
    setShowFreeFeaturesTour(false);
    localStorage.setItem("free-features-tour-complete", "true");
  };

  if (!results) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <PageSEOConfig page="dashboard" />
        {showTour && <FeatureTour onComplete={endTour} onSkip={endTour} />}
        {showFreeFeaturesTour && (
          <FreeFeaturesTour 
            onComplete={handleEndFreeFeaturesTour} 
            onClose={handleEndFreeFeaturesTour} 
          />
        )}
        <DashboardTourPrompt onStartTour={handleStartFreeFeaturesTour} />
        <main className="flex-grow py-12 px-4">
          <div className="container mx-auto max-w-4xl">
            {/* Onboarding Checklist */}
            <div className="mb-8">
              <DemoModeActivationTip
                description="sample compliance snapshots and operational metrics"
                className="mb-6"
              />
              <DashboardOnboardingChecklist />
            </div>

            {/* Welcome Section */}
            <div className="text-center mb-10">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <Shield className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
              </div>
              <h1 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-2 sm:mb-3">
                FocusOS Command Center
              </h1>
              <p className="text-xs sm:text-sm md:text-base text-muted-foreground max-w-2xl mx-auto">
                Take a compliance snapshot or explore features
              </p>
            </div>

            {/* Featured Tools Section */}
            <FeaturedToolsSection />

            {/* Primary CTA */}
            <Card className="bg-gradient-hero text-primary-foreground mb-8">
              <CardContent className="py-8 text-center">
                <ClipboardCheck className="h-12 w-12 mx-auto mb-4 opacity-90" />
                <h2 className="font-display text-2xl font-bold mb-3">
                  Start With Your Compliance Snapshot
                </h2>
                <p className="text-primary-foreground/80 mb-6 max-w-md mx-auto">
                  Answer a few questions to get a personalized view of your compliance status across 5 key domains.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                    <Link to="/snapshot">
                      Start Free Snapshot
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg" 
                    onClick={startTour}
                    className="bg-primary-foreground/10 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/20"
                  >
                    <Play className="mr-2 h-4 w-4" />
                    Take Feature Tour
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick Links Grid */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-foreground">Explore Features</h2>
                <Button variant="ghost" size="sm" onClick={startTour} className="gap-2 text-muted-foreground">
                  <Sparkles className="h-4 w-4" />
                  Feature Tour
                </Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <Link to="/calendar" className="group">
                  <Card className="h-full transition-all hover:shadow-md hover:border-primary/50">
                    <CardContent className="p-5 text-center">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                        <CalendarDays className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-1">Compliance Calendar</h3>
                      <p className="text-xs text-muted-foreground">Track deadlines & events</p>
                    </CardContent>
                  </Card>
                </Link>
                <Link to="/leader-clarity" className="group">
                  <Card className="h-full transition-all hover:shadow-md hover:border-primary/50">
                    <CardContent className="p-5 text-center">
                      <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                        <Target className="h-6 w-6 text-purple-500" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-1">I WILL Tracker</h3>
                      <p className="text-xs text-muted-foreground">Set & achieve goals</p>
                    </CardContent>
                  </Card>
                </Link>
                <Link to="/certifications" className="group">
                  <Card className="h-full transition-all hover:shadow-md hover:border-primary/50">
                    <CardContent className="p-5 text-center">
                      <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                        <GraduationCap className="h-6 w-6 text-green-500" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-1">Certifications</h3>
                      <p className="text-xs text-muted-foreground">Manage staff training</p>
                    </CardContent>
                  </Card>
                </Link>
                <Link to="/documents" className="group">
                  <Card className="h-full transition-all hover:shadow-md hover:border-primary/50">
                    <CardContent className="p-5 text-center">
                      <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                        <FolderOpen className="h-6 w-6 text-orange-500" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-1">Document Vault</h3>
                      <p className="text-xs text-muted-foreground">Store & organize files</p>
                    </CardContent>
                  </Card>
                </Link>
                <Link to="/poc-helper" className="group">
                  <Card className="h-full transition-all hover:shadow-md hover:border-primary/50">
                    <CardContent className="p-5 text-center">
                      <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                        <FileText className="h-6 w-6 text-red-500" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-1">POC Helper</h3>
                      <p className="text-xs text-muted-foreground">Create correction plans</p>
                    </CardContent>
                  </Card>
                </Link>
                <Link to="/demo-training" className="group">
                  <Card className="h-full transition-all hover:shadow-md hover:border-primary/50">
                    <CardContent className="p-5 text-center">
                      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                        <Sparkles className="h-6 w-6 text-accent" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-1">Demo Training</h3>
                      <p className="text-xs text-muted-foreground">Learn how to use app</p>
                    </CardContent>
                  </Card>
                </Link>
              </div>
            </div>

            {/* Additional Feature Cards - Row 1 */}
            <div className="grid md:grid-cols-2 gap-4 mb-8">
              <Link to="/billable-services" className="group">
                <Card className="h-full transition-all hover:shadow-lg hover:border-primary/50 bg-gradient-to-br from-green-500/5 to-emerald-500/10">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-green-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <DollarSign className="h-7 w-7 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground mb-1 flex items-center gap-2">
                          FocusOS Billing Center
                          <Badge className="bg-green-500/20 text-green-700 text-xs">Pro</Badge>
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Track claims, analyze denials with AI, and maximize your revenue
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            Revenue tracking
                          </span>
                          <span className="flex items-center gap-1">
                            <Gavel className="h-3 w-3" />
                            Appeals workflow
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              </Link>

              <Link to="/dodd-changes" className="group">
                <Card className="h-full transition-all hover:shadow-lg hover:border-primary/50 bg-gradient-to-br from-amber-500/5 to-orange-500/10">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Bell className="h-7 w-7 text-amber-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground mb-1 flex items-center gap-2">
                          DODD Rule Changes
                          <Badge className="bg-amber-500/20 text-amber-700 text-xs">Live</Badge>
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Stay updated on the latest regulatory changes and requirements
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Impact alerts
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Effective dates
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* DODD Training Calendar */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="h-5 w-5 text-primary" />
                <h2 className="font-display text-xl font-bold text-foreground">Upcoming DODD Training</h2>
              </div>
              <DODDTrainingCalendar />
            </div>

            {/* Additional Feature Cards - Row 2 */}
            <div className="grid md:grid-cols-2 gap-4 mb-8">
              <Link to="/training-matrix" className="group">
                <Card className="h-full transition-all hover:shadow-lg hover:border-primary/50 bg-gradient-to-br from-purple-500/5 to-violet-500/10">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-purple-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <GraduationCap className="h-7 w-7 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground mb-1">Training Requirements Matrix</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Track staff training requirements and certifications in one place
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            Staff tracking
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Expiration alerts
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              </Link>

              <Link to="/site-prep" className="group">
                <Card className="h-full transition-all hover:shadow-lg hover:border-primary/50 bg-gradient-to-br from-primary/5 to-accent/10">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <ClipboardCheck className="h-7 w-7 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground mb-1">Site Visit Preparation</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Get ready for your next DODD site visit with guided checklists
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            Checklists
                          </span>
                          <span className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            Progress tracking
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* Content Sync Widget */}
            <div className="mb-8">
              <ContentSyncWidget />
            </div>

            {/* Plan Comparison Widget */}
            <div className="mb-8">
              <PlanComparisonWidget />
            </div>

            {/* Help Section */}
            <Card className="bg-muted/30">
              <CardContent className="py-6">
                <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
                  <div className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                    <Phone className="h-7 w-7 text-accent" />
                  </div>
                  <div className="flex-grow">
                    <h3 className="font-semibold text-foreground mb-1">Need Help Getting Started?</h3>
                    <p className="text-sm text-muted-foreground">
                      Our compliance advisors are ready to guide you through the process.
                    </p>
                  </div>
                  <Button asChild variant="outline">
                    <a href="https://focuseddrivencompliance.com" target="_blank" rel="noopener noreferrer">
                      Request Consultation
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  // Rest of the component for when results exist...

  const greenCount = Object.values(results).filter(s => s === "green").length;
  const yellowCount = Object.values(results).filter(s => s === "yellow").length;
  const redCount = Object.values(results).filter(s => s === "red").length;

  const formattedDate = snapshotDate 
    ? new Date(snapshotDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PageSEOConfig page="dashboard" />
      {showTour && <FeatureTour onComplete={endTour} onSkip={endTour} />}
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Demo Data Indicator */}
          {isShowingDemoData && (
            <DemoDataIndicator 
              show={true} 
              label="Viewing sample snapshot results" 
              className="mb-6"
              showGlow={showDemoGlow}
            />
          )}
          
          {/* Summary Header */}
          <div className="mb-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <h1 className="font-display text-xl sm:text-2xl md:text-4xl font-bold text-foreground whitespace-nowrap">
                  Compliance Snapshot
                </h1>
                {formattedDate && (
                  <p className="text-muted-foreground flex items-center gap-2 mt-2">
                    <Calendar className="h-4 w-4" />
                    Taken on {formattedDate}
                  </p>
                )}
              </div>
              <div className="flex gap-3">
                <SnapshotPDFExport results={results} snapshotDate={snapshotDate} />
                <Button asChild variant="outline">
                  <Link to="/snapshot">
                    <ClipboardCheck className="mr-2 h-4 w-4" />
                    Retake Snapshot
                  </Link>
                </Button>
              </div>
            </div>
            
            <Card className="bg-muted/30 border-border">
              <CardContent className="py-6">
                <div className="flex items-start gap-3 mb-4">
                  <AlertTriangle className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                  <p className="text-muted-foreground">
                    <strong className="text-foreground">Important:</strong> This is not a formal review or audit. 
                    It is a conversation starter so you can decide your next best move. Use it to guide 
                    discussions with your team and compliance advisors.
                  </p>
                </div>
                
                <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-[hsl(var(--traffic-green))]" />
                    <span className="text-sm font-medium">{greenCount} On Track</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-[hsl(var(--traffic-yellow))]" />
                    <span className="text-sm font-medium">{yellowCount} Needs Attention</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-[hsl(var(--traffic-red))]" />
                    <span className="text-sm font-medium">{redCount} Action Required</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Links */}
          <div className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">Quick Links</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <Button asChild variant="outline" className="h-auto py-4 flex-col gap-2">
                <Link to="/calendar">
                  <CalendarDays className="h-5 w-5 text-primary" />
                  <span className="text-xs">Calendar</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-4 flex-col gap-2">
                <Link to="/leader-clarity">
                  <Target className="h-5 w-5 text-purple-500" />
                  <span className="text-xs">I WILL</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-4 flex-col gap-2">
                <Link to="/certifications">
                  <GraduationCap className="h-5 w-5 text-green-500" />
                  <span className="text-xs">Certifications</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-4 flex-col gap-2">
                <Link to="/documents">
                  <FolderOpen className="h-5 w-5 text-orange-500" />
                  <span className="text-xs">Documents</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-4 flex-col gap-2">
                <Link to="/poc-helper">
                  <FileText className="h-5 w-5 text-blue-500" />
                  <span className="text-xs">POC Helper</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-4 flex-col gap-2">
                <Link to="/demo-training">
                  <GraduationCap className="h-5 w-5 text-accent" />
                  <span className="text-xs">Demo Training</span>
                </Link>
              </Button>
            </div>
          </div>

          {/* Domain Cards Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {domains.map(domain => {
              const status = results[domain.id] || "red";
              const config = statusConfig[status];
              const Icon = iconMap[domain.scaleKey] || Building2;
              const recommendation = getRecommendation(domain.id, status);
              
              return (
                <Card 
                  key={domain.id} 
                  className={`${config.bgClass} border ${config.borderClass} transition-all hover:shadow-lg`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-card flex items-center justify-center">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{domain.title}</CardTitle>
                          <CardDescription className="text-xs font-semibold text-accent">
                            {domain.scaleKey}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge className={config.badgeClass}>
                        {config.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-foreground mb-1">
                        What this means:
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {config.meaning}
                      </p>
                    </div>
                    
                    <div className="pt-3 border-t border-border/50">
                      <p className="text-sm font-medium text-foreground mb-1">
                        Recommendation:
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {recommendation}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* CTA Sections */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Talk With Advisors */}
            <Card className="bg-gradient-hero text-primary-foreground">
              <CardContent className="py-8 text-center">
                <div className="w-14 h-14 rounded-full bg-primary-foreground/20 flex items-center justify-center mx-auto mb-4">
                  <Phone className="h-7 w-7 text-primary-foreground" />
                </div>
                <h3 className="font-display text-xl font-bold mb-3">
                  Talk With Focused Driven Compliance Advisors
                </h3>
                <p className="text-primary-foreground/80 mb-6">
                  Get expert guidance on closing your compliance gaps. 
                  Schedule a no-pressure strategy call to discuss your snapshot results.
                </p>
                <Button 
                  asChild 
                  className="bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  <a 
                    href="https://focuseddrivencompliance.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    Request A Strategy Call
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>

            {/* Grow Your Leaders */}
            <Card className="bg-card border-accent/30">
              <CardContent className="py-8 text-center">
                <div className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                  <UserCircle className="h-7 w-7 text-accent" />
                </div>
                <h3 className="font-display text-xl font-bold text-foreground mb-3">
                  Grow Your Leaders
                </h3>
                <p className="text-muted-foreground mb-6">
                  Leadership style and decision-making shape your compliance culture. 
                  Discover how your team leads and communicates with the 5 Persona Types Assessment.
                </p>
                <Button 
                  asChild 
                  variant="outline"
                  className="border-accent text-accent hover:bg-accent/10"
                >
                  <a 
                    href="https://drlymanmontgomery.involve.me/fmmpa" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    Take The 5 Persona Types Assessment
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
