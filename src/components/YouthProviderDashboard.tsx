import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  Home,
  DollarSign,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Bell,
  Target,
  Award,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface YouthEnrollment {
  id: string;
  name: string;
  program: string;
  enrollDate: string;
  status: "active" | "transitioning" | "graduated";
  monthlyStipend: number;
  housingUnit: string;
  caseworker: string;
  nextReview: string;
}

interface FinancialSummary {
  totalMonthlyRevenue: number;
  pendingPayments: number;
  receivedThisMonth: number;
  projectedAnnual: number;
}

interface Deadline {
  id: string;
  title: string;
  date: string;
  type: "contract" | "training" | "review" | "reporting";
  priority: "high" | "medium" | "low";
}

// Demo data
const DEMO_YOUTH: YouthEnrollment[] = [
  {
    id: "1",
    name: "Alex M.",
    program: "Bridges",
    enrollDate: "2024-09-15",
    status: "active",
    monthlyStipend: 1800,
    housingUnit: "Unit A - Apartment 2B",
    caseworker: "Sarah Johnson (Franklin PCSA)",
    nextReview: "2025-03-15"
  },
  {
    id: "2",
    name: "Jordan T.",
    program: "ILOH",
    enrollDate: "2024-11-01",
    status: "active",
    monthlyStipend: 1500,
    housingUnit: "Unit B - Apartment 1A",
    caseworker: "Mike Chen (Franklin PCSA)",
    nextReview: "2025-02-01"
  },
  {
    id: "3",
    name: "Casey R.",
    program: "Bridges",
    enrollDate: "2024-06-01",
    status: "transitioning",
    monthlyStipend: 2000,
    housingUnit: "Unit A - Apartment 3C",
    caseworker: "Lisa Brown (Franklin PCSA)",
    nextReview: "2025-01-30"
  },
  {
    id: "4",
    name: "Morgan S.",
    program: "OHTF",
    enrollDate: "2024-08-20",
    status: "active",
    monthlyStipend: 1200,
    housingUnit: "Unit C - Room 1",
    caseworker: "James Wilson (OHFA)",
    nextReview: "2025-02-20"
  }
];

const DEMO_DEADLINES: Deadline[] = [
  {
    id: "1",
    title: "Bridges Contract Renewal",
    date: "2025-02-15",
    type: "contract",
    priority: "high"
  },
  {
    id: "2",
    title: "Trauma-Informed Care Training Renewal",
    date: "2025-03-01",
    type: "training",
    priority: "medium"
  },
  {
    id: "3",
    title: "Quarterly Outcomes Report - Q1",
    date: "2025-04-15",
    type: "reporting",
    priority: "medium"
  },
  {
    id: "4",
    title: "Casey R. Transition Review",
    date: "2025-01-30",
    type: "review",
    priority: "high"
  },
  {
    id: "5",
    title: "Fire Safety Inspection",
    date: "2025-02-28",
    type: "review",
    priority: "medium"
  }
];

export function YouthProviderDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [youthEnrollments] = useLocalStorage<YouthEnrollment[]>("youth-enrollments", DEMO_YOUTH);
  const [deadlines] = useLocalStorage<Deadline[]>("youth-deadlines", DEMO_DEADLINES);

  const activeYouth = youthEnrollments.filter(y => y.status === "active").length;
  const transitioningYouth = youthEnrollments.filter(y => y.status === "transitioning").length;
  const totalMonthlyRevenue = youthEnrollments
    .filter(y => y.status !== "graduated")
    .reduce((sum, y) => sum + y.monthlyStipend, 0);

  const occupancyRate = Math.round((youthEnrollments.filter(y => y.status !== "graduated").length / 6) * 100);

  const upcomingDeadlines = deadlines
    .filter(d => new Date(d.date) > new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const highPriorityCount = deadlines.filter(d => d.priority === "high" && new Date(d.date) > new Date()).length;

  const getStatusColor = (status: YouthEnrollment["status"]) => {
    switch (status) {
      case "active": return "bg-[hsl(var(--traffic-green))]";
      case "transitioning": return "bg-amber-500";
      case "graduated": return "bg-blue-500";
      default: return "bg-muted";
    }
  };

  const getPriorityColor = (priority: Deadline["priority"]) => {
    switch (priority) {
      case "high": return "text-red-500 bg-red-500/10 border-red-500/30";
      case "medium": return "text-amber-500 bg-amber-500/10 border-amber-500/30";
      case "low": return "text-blue-500 bg-blue-500/10 border-blue-500/30";
      default: return "";
    }
  };

  const getTypeIcon = (type: Deadline["type"]) => {
    switch (type) {
      case "contract": return FileText;
      case "training": return Award;
      case "review": return Users;
      case "reporting": return Target;
      default: return Calendar;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Youth Provider Dashboard</h2>
          <p className="text-muted-foreground">Monitor your youth housing program at a glance</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Bell className="h-4 w-4" />
            {highPriorityCount} Alerts
          </Button>
          <Button size="sm" className="gap-2">
            <FileText className="h-4 w-4" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Youth</p>
                <p className="text-3xl font-bold">{activeYouth}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[hsl(var(--traffic-green))]/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
              </div>
            </div>
            {transitioningYouth > 0 && (
              <p className="text-xs text-amber-500 mt-2 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {transitioningYouth} transitioning out
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                <p className="text-3xl font-bold">${totalMonthlyRevenue.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
            </div>
            <p className="text-xs text-[hsl(var(--traffic-green))] mt-2 flex items-center gap-1">
              <ArrowUpRight className="h-3 w-3" />
              Projected: ${(totalMonthlyRevenue * 12).toLocaleString()}/year
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Occupancy Rate</p>
                <p className="text-3xl font-bold">{occupancyRate}%</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <Home className="h-6 w-6 text-accent" />
              </div>
            </div>
            <Progress value={occupancyRate} className="h-2 mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Upcoming Deadlines</p>
                <p className="text-3xl font-bold">{upcomingDeadlines.length}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Calendar className="h-6 w-6 text-amber-500" />
              </div>
            </div>
            {highPriorityCount > 0 && (
              <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {highPriorityCount} high priority
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="youth">Youth Roster</TabsTrigger>
          <TabsTrigger value="deadlines">Deadlines</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Youth Quick View */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Current Youth
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {youthEnrollments.filter(y => y.status !== "graduated").slice(0, 4).map((youth) => (
                    <div key={youth.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(youth.status)}`} />
                        <div>
                          <p className="font-medium text-sm">{youth.name}</p>
                          <p className="text-xs text-muted-foreground">{youth.program} • {youth.housingUnit}</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        ${youth.monthlyStipend}/mo
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Deadlines */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Upcoming Deadlines
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {upcomingDeadlines.map((deadline) => {
                    const Icon = getTypeIcon(deadline.type);
                    const daysUntil = Math.ceil((new Date(deadline.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    
                    return (
                      <div key={deadline.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getPriorityColor(deadline.priority)}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{deadline.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(deadline.date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Badge 
                          variant={daysUntil <= 7 ? "destructive" : "secondary"}
                          className="text-xs"
                        >
                          {daysUntil} days
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Program Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" />
                  Program Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                {["Bridges", "ILOH", "OHTF", "PASSPORT"].map((program) => {
                  const count = youthEnrollments.filter(y => y.program === program && y.status !== "graduated").length;
                  const percentage = youthEnrollments.length > 0 
                    ? Math.round((count / youthEnrollments.filter(y => y.status !== "graduated").length) * 100) 
                    : 0;
                  
                  return (
                    <div key={program} className="mb-4 last:mb-0">
                      <div className="flex justify-between text-sm mb-1">
                        <span>{program}</span>
                        <span className="text-muted-foreground">{count} youth ({percentage}%)</span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="h-auto py-3 flex-col gap-1">
                  <Users className="h-5 w-5" />
                  <span className="text-xs">Add Youth</span>
                </Button>
                <Button variant="outline" className="h-auto py-3 flex-col gap-1">
                  <FileText className="h-5 w-5" />
                  <span className="text-xs">New Contract</span>
                </Button>
                <Button variant="outline" className="h-auto py-3 flex-col gap-1">
                  <DollarSign className="h-5 w-5" />
                  <span className="text-xs">Log Payment</span>
                </Button>
                <Button variant="outline" className="h-auto py-3 flex-col gap-1">
                  <Calendar className="h-5 w-5" />
                  <span className="text-xs">Schedule Review</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="youth" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Youth Roster</CardTitle>
                <Button size="sm" className="gap-2">
                  <Users className="h-4 w-4" />
                  Add Youth
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {youthEnrollments.map((youth) => (
                  <Card key={youth.id} className="bg-muted/30">
                    <CardContent className="pt-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full ${getStatusColor(youth.status)}`} />
                          <div>
                            <h3 className="font-semibold">{youth.name}</h3>
                            <p className="text-sm text-muted-foreground">{youth.housingUnit}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Program</p>
                            <p className="font-medium">{youth.program}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Monthly</p>
                            <p className="font-medium text-[hsl(var(--traffic-green))]">${youth.monthlyStipend}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Enrolled</p>
                            <p className="font-medium">{new Date(youth.enrollDate).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Next Review</p>
                            <p className="font-medium">{new Date(youth.nextReview).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <Badge className={
                          youth.status === "active" ? "bg-[hsl(var(--traffic-green))]/10 text-[hsl(var(--traffic-green))] border-[hsl(var(--traffic-green))]/30" :
                          youth.status === "transitioning" ? "bg-amber-500/10 text-amber-500 border-amber-500/30" :
                          "bg-blue-500/10 text-blue-500 border-blue-500/30"
                        }>
                          {youth.status.charAt(0).toUpperCase() + youth.status.slice(1)}
                        </Badge>
                      </div>
                      <div className="mt-3 pt-3 border-t text-sm text-muted-foreground">
                        <span className="font-medium">Caseworker:</span> {youth.caseworker}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deadlines" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>All Deadlines</CardTitle>
                <Button size="sm" variant="outline" className="gap-2">
                  <Calendar className="h-4 w-4" />
                  Add Deadline
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {deadlines
                  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                  .map((deadline) => {
                    const Icon = getTypeIcon(deadline.type);
                    const isPast = new Date(deadline.date) < new Date();
                    const daysUntil = Math.ceil((new Date(deadline.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    
                    return (
                      <div 
                        key={deadline.id} 
                        className={`flex items-center justify-between p-4 rounded-lg border ${
                          isPast ? "bg-muted/30 opacity-60" : "bg-background"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getPriorityColor(deadline.priority)}`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-medium">{deadline.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(deadline.date).toLocaleDateString("en-US", { 
                                weekday: "long", 
                                year: "numeric", 
                                month: "long", 
                                day: "numeric" 
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="secondary" className="capitalize">
                            {deadline.type}
                          </Badge>
                          {isPast ? (
                            <Badge variant="destructive">Overdue</Badge>
                          ) : (
                            <Badge variant={daysUntil <= 7 ? "destructive" : daysUntil <= 30 ? "secondary" : "outline"}>
                              {daysUntil} days
                            </Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="mt-6">
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <Card className="bg-[hsl(var(--traffic-green))]/5 border-[hsl(var(--traffic-green))]/20">
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Total Monthly Revenue</p>
                <p className="text-3xl font-bold text-[hsl(var(--traffic-green))]">
                  ${totalMonthlyRevenue.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  From {youthEnrollments.filter(y => y.status !== "graduated").length} active youth
                </p>
              </CardContent>
            </Card>
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Projected Annual</p>
                <p className="text-3xl font-bold text-primary">
                  ${(totalMonthlyRevenue * 12).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Based on current enrollments
                </p>
              </CardContent>
            </Card>
            <Card className="bg-amber-500/5 border-amber-500/20">
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Avg Per Youth</p>
                <p className="text-3xl font-bold text-amber-600">
                  ${youthEnrollments.length > 0 
                    ? Math.round(totalMonthlyRevenue / youthEnrollments.filter(y => y.status !== "graduated").length).toLocaleString() 
                    : 0}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Monthly average
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Revenue by Program</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {["Bridges", "ILOH", "OHTF", "PASSPORT"].map((program) => {
                  const programYouth = youthEnrollments.filter(y => y.program === program && y.status !== "graduated");
                  const programRevenue = programYouth.reduce((sum, y) => sum + y.monthlyStipend, 0);
                  const percentage = totalMonthlyRevenue > 0 
                    ? Math.round((programRevenue / totalMonthlyRevenue) * 100) 
                    : 0;
                  
                  return (
                    <div key={program} className="p-4 rounded-lg bg-muted/50">
                      <div className="flex justify-between items-center mb-2">
                        <div>
                          <span className="font-medium">{program}</span>
                          <span className="text-sm text-muted-foreground ml-2">({programYouth.length} youth)</span>
                        </div>
                        <span className="font-bold text-[hsl(var(--traffic-green))]">${programRevenue.toLocaleString()}/mo</span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                      <p className="text-xs text-muted-foreground mt-1">{percentage}% of total revenue</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
