import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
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
  FileText
} from "lucide-react";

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
  const [results, setResults] = useState<ResultsMap | null>(null);
  const [snapshotDate, setSnapshotDate] = useState<string | null>(null);

  useEffect(() => {
    const savedResults = localStorage.getItem("complianceResults");
    const savedDate = localStorage.getItem("snapshotDate");
    
    if (savedResults) {
      setResults(JSON.parse(savedResults));
    }
    if (savedDate) {
      setSnapshotDate(savedDate);
    }
  }, []);

  if (!results) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-grow flex items-center justify-center py-16 px-4">
          <Card className="max-w-md w-full text-center">
            <CardContent className="pt-8 pb-8">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                <ClipboardCheck className="h-8 w-8 text-muted-foreground" />
              </div>
              <h2 className="font-display text-2xl font-bold text-foreground mb-3">
                No Snapshot Found
              </h2>
              <p className="text-muted-foreground mb-6">
                You haven't completed a compliance snapshot yet. Take a few minutes to answer 
                the questions and get your personalized dashboard.
              </p>
              <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link to="/snapshot">
                  Start My Snapshot
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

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
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Summary Header */}
          <div className="mb-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">
                  Your Compliance Snapshot
                </h1>
                {formattedDate && (
                  <p className="text-muted-foreground flex items-center gap-2 mt-2">
                    <Calendar className="h-4 w-4" />
                    Taken on {formattedDate}
                  </p>
                )}
              </div>
              <Button asChild variant="outline">
                <Link to="/snapshot">
                  <ClipboardCheck className="mr-2 h-4 w-4" />
                  Retake Snapshot
                </Link>
              </Button>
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

      <Footer />
    </div>
  );
}
