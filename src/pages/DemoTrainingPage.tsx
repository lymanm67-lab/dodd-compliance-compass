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
} from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { useNavigate, Link } from "react-router-dom";

export default function DemoTrainingPage() {
  const { isDemoMode, toggleDemoMode, demoData, demoLoading } = useDemo();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [isToggling, setIsToggling] = useState(false);
  
  const handleToggleDemo = async () => {
    setIsToggling(true);
    await toggleDemoMode();
    // The toggleDemoMode function handles reload - state will reset after
  };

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
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="bg-muted/30 border-b border-border">
        <div className="container px-4 py-2">
          <ol className="flex items-center flex-wrap gap-1 text-sm">
            <li className="flex items-center">
              <Link
                to="/"
                className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-md hover:bg-muted"
              >
                <Home className="h-3.5 w-3.5" />
                <span>Home</span>
              </Link>
            </li>
            <ChevronRight className="h-4 w-4 text-muted-foreground mx-1 flex-shrink-0" />
            <li className="flex items-center">
              <span className="flex items-center gap-1.5 font-medium text-foreground px-2 py-1 rounded-md bg-primary/10">
                <GraduationCap className="h-3.5 w-3.5 text-primary" />
                <span>App Training Demo</span>
              </span>
            </li>
          </ol>
        </div>
      </nav>

      <div className="container py-6 space-y-6">
        {/* Header with Back Button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate(-1)}
              className="shrink-0"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <GraduationCap className="h-8 w-8 text-primary" />
                App Training Demo
              </h1>
              <p className="text-muted-foreground">
                Learn how to use the FDC Compliance Toolkit with sample data
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border">
            {(isToggling || demoLoading) ? (
              <div className="flex items-center gap-2 text-primary">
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
                />
                <Label htmlFor="demo-mode" className="cursor-pointer">
                  <span className="font-medium">Demo Mode</span>
                  <span className="block text-xs text-muted-foreground">
                    {isDemoMode ? "Showing sample data" : "Using your real data"}
                  </span>
                </Label>
              </>
            )}
          </div>
        </div>

        {/* Demo Mode Banner */}
        {isDemoMode && (
          <Card className="border-primary/50 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Play className="h-6 w-6 text-primary" />
                <div>
                  <p className="font-medium">Demo Mode Active</p>
                  <p className="text-sm text-muted-foreground">
                    You're viewing sample data to learn how the app works. Toggle off to see your real data.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="commitments">I WILL Demo</TabsTrigger>
            <TabsTrigger value="calendar">Calendar Demo</TabsTrigger>
            <TabsTrigger value="certifications">Certifications Demo</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const IconComponent = feature.icon;
                return (
                  <Card
                    key={feature.title}
                    className="cursor-pointer hover:border-primary/50 transition-colors"
                    onClick={() => navigate(feature.route)}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center justify-between text-lg">
                        <span className="flex items-center gap-2">
                          <IconComponent className="h-5 w-5 text-primary" />
                          {feature.title}
                        </span>
                        {feature.demoCount && isDemoMode && (
                          <Badge variant="secondary">{feature.demoCount} demo</Badge>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-3">
                        {feature.description}
                      </p>
                      <Button variant="ghost" size="sm" className="gap-1 p-0">
                        Explore <ChevronRight className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Quick Stats */}
            {isDemoMode && (
              <Card>
                <CardHeader>
                  <CardTitle>Demo Statistics</CardTitle>
                  <CardDescription>
                    Sample data overview showing what a typical agency might track
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <p className="text-3xl font-bold text-primary">
                        {demoData.commitments.filter((c) => c.status === "active").length}
                      </p>
                      <p className="text-sm text-muted-foreground">Active Commitments</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <p className="text-3xl font-bold text-traffic-yellow">
                        {demoData.events.filter((e) => {
                          const days = differenceInDays(parseISO(e.event_date), new Date());
                          return days <= 7 && days >= 0;
                        }).length}
                      </p>
                      <p className="text-sm text-muted-foreground">Events This Week</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <p className="text-3xl font-bold text-traffic-green">
                        {demoData.partners.length}
                      </p>
                      <p className="text-sm text-muted-foreground">Partners</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-muted/50">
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

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-4">
                <Heart className="h-10 w-10 text-primary" />
                <div>
                  <h3 className="text-lg font-semibold">Ready to Get Started?</h3>
                  <p className="text-muted-foreground">
                    Turn off demo mode and start tracking your own compliance data.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => navigate("/leader-clarity")}>
                  Start I WILL Tracker
                </Button>
                <Button onClick={() => navigate("/calendar")}>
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
