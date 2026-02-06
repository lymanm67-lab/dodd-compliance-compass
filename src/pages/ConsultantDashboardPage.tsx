import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Briefcase,
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ChevronRight,
  BarChart3,
  FileText,
  Target,
  Shield,
  DollarSign,
  Lightbulb,
  FlaskConical,
  GraduationCap,
  Search,
  ClipboardCheck,
  Compass,
  Rocket,
  BookOpen,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PROVIDER_TYPE_CONFIG, type ServiceProviderTypeId } from "@/constants/providerTypes";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeBanner } from "@/components/DemoModeBanner";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { SEOHead } from "@/components/SEOHead";
import {
  demoClientPortfolio,
  consultingScenarios,
  consultingPitfalls,
  crossProviderCompliance,
  type ConsultantClient,
} from "@/data/consultantDemoData";
import { consultantToolkitCategories } from "@/data/consultantToolkitData";
import { ConsultantScenarioCard } from "@/components/consultant/ConsultantScenarioCard";
import { ConsultantPitfallCard } from "@/components/consultant/ConsultantPitfallCard";
import { ConsultantToolkitCategory } from "@/components/consultant/ConsultantToolkitCategory";
import { ConsultantComplianceHeatmap } from "@/components/consultant/ConsultantComplianceHeatmap";
import { ConsultantTTS } from "@/components/consultant/ConsultantTTS";
import { motion } from "framer-motion";

function getStatusBadge(status: ConsultantClient["status"]) {
  switch (status) {
    case "active":
      return <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">Active</Badge>;
    case "onboarding":
      return <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">Onboarding</Badge>;
    case "paused":
      return <Badge className="bg-slate-500/20 text-slate-400 border-slate-500/30">Paused</Badge>;
    case "completed":
      return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">Completed</Badge>;
  }
}

function getScoreColor(score: number) {
  if (score >= 90) return "text-emerald-500";
  if (score >= 75) return "text-amber-500";
  return "text-red-500";
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.4 },
  }),
};

const metricCards = [
  { label: "Active Clients", icon: Users, color: "text-cyan-400", bg: "from-cyan-500/20 to-cyan-500/5", border: "border-cyan-500/30" },
  { label: "Monthly Revenue", icon: DollarSign, color: "text-emerald-400", bg: "from-emerald-500/20 to-emerald-500/5", border: "border-emerald-500/30" },
  { label: "Avg Compliance", icon: Shield, color: "text-amber-400", bg: "from-amber-500/20 to-amber-500/5", border: "border-amber-500/30" },
  { label: "Open Issues", icon: AlertTriangle, color: "text-red-400", bg: "from-red-500/20 to-red-500/5", border: "border-red-500/30" },
];

const quickActions = [
  { label: "Compliance Heatmap", desc: "Cross-provider compliance overview", icon: BarChart3, color: "text-purple-400", bg: "bg-purple-500/10" },
  { label: "Consulting Scenarios", desc: "Practice real-world decisions", icon: Lightbulb, color: "text-amber-400", bg: "bg-amber-500/10" },
  { label: "Pitfall Library", desc: "Avoid common consulting mistakes", icon: AlertTriangle, color: "text-red-400", bg: "bg-red-500/10" },
  { label: "Toolkit", desc: "Professional templates & frameworks", icon: Wrench, color: "text-cyan-400", bg: "bg-cyan-500/10" },
];

export default function ConsultantDashboardPage() {
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();
  const [activeTab, setActiveTab] = useState("overview");

  const clients = isDemoMode ? demoClientPortfolio : [];
  const scenarios = consultingScenarios;
  const pitfalls = consultingPitfalls;
  const compliance = isDemoMode ? crossProviderCompliance : [];

  const activeClients = clients.filter(c => c.status === "active" || c.status === "onboarding").length;
  const totalRevenue = clients.filter(c => c.status === "active").reduce((sum, c) => sum + c.revenue, 0);
  const avgCompliance = clients.length > 0
    ? Math.round(clients.reduce((sum, c) => sum + c.complianceScore, 0) / clients.length)
    : 0;
  const totalIssues = clients.reduce((sum, c) => sum + c.openIssues, 0);
  const metricValues = [
    activeClients.toString(),
    `$${totalRevenue.toLocaleString()}`,
    `${avgCompliance}%`,
    totalIssues.toString(),
  ];

  return (
    <>
      <SEOHead
        title="Consultant Hub | FocusOS"
        description="Cross-provider operations hub for DD compliance consultants"
      />
      <DemoModeBanner />
      <div className="container max-w-7xl py-4 sm:py-6 space-y-6">
        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative overflow-hidden rounded-xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 via-background to-purple-500/5 p-5 sm:p-7"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/30 to-purple-500/20 border border-cyan-500/30">
                <Briefcase className="h-7 w-7 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Consultant Hub
                </h1>
                <p className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-sm">
                  <Compass className="h-3.5 w-3.5 text-cyan-500" />
                  Cross-provider operations hub for HCBS consultants
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ConsultantTTS section="dashboardIntro" />
              <Button
                variant={isDemoMode ? "default" : "outline"}
                size="sm"
                onClick={() => isDemoMode ? disableDemoMode() : enableDemoMode()}
                className={cn(
                  isDemoMode && "bg-orange-600 hover:bg-orange-700",
                  !isDemoMode && "border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                )}
              >
                <FlaskConical className="h-4 w-4 mr-1" />
                {isDemoMode ? "Demo ON" : "Demo Mode"}
              </Button>
            </div>
          </div>
        </motion.div>

        {!isDemoMode && <DemoModeActivationTip />}

        {/* Metric Cards */}
        {isDemoMode && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {metricCards.map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  custom={i}
                  initial="hidden"
                  animate="visible"
                  variants={fadeUp}
                >
                  <Card className={cn("overflow-hidden", card.border)}>
                    <CardContent className="pt-4 pb-3 px-4 relative">
                      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50", card.bg)} />
                      <div className="relative flex items-center justify-between">
                        <div>
                          <p className="text-xs text-muted-foreground">{card.label}</p>
                          <p className={cn(
                            "text-2xl font-bold mt-0.5",
                            card.label === "Avg Compliance" && getScoreColor(avgCompliance),
                            card.label === "Open Issues" && totalIssues > 0 && "text-red-500"
                          )}>
                            {metricValues[i]}
                          </p>
                        </div>
                        <div className={cn("p-2 rounded-lg bg-background/50 backdrop-blur-sm")}>
                          <Icon className={cn("h-6 w-6", card.color)} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Non-demo quick actions */}
        {!isDemoMode && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {quickActions.map((action, i) => {
              const Icon = action.icon;
              return (
                <motion.div
                  key={action.label}
                  custom={i}
                  initial="hidden"
                  animate="visible"
                  variants={fadeUp}
                >
                  <Card
                    className="cursor-pointer hover:border-cyan-500/30 transition-all hover:shadow-lg hover:shadow-cyan-500/5"
                    onClick={() => setActiveTab(
                      action.label === "Compliance Heatmap" ? "overview" :
                      action.label === "Consulting Scenarios" ? "scenarios" :
                      action.label === "Pitfall Library" ? "pitfalls" : "tools"
                    )}
                  >
                    <CardContent className="pt-4 pb-3 px-4">
                      <div className={cn("p-2 rounded-lg w-fit mb-2", action.bg)}>
                        <Icon className={cn("h-5 w-5", action.color)} />
                      </div>
                      <p className="font-medium text-sm">{action.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{action.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto">
            <TabsTrigger value="overview" className="text-xs sm:text-sm gap-1.5">
              <BarChart3 className="h-3.5 w-3.5 text-purple-400" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="clients" className="text-xs sm:text-sm gap-1.5">
              <Users className="h-3.5 w-3.5 text-cyan-400" />
              Clients
            </TabsTrigger>
            <TabsTrigger value="scenarios" className="text-xs sm:text-sm gap-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
              Scenarios
            </TabsTrigger>
            <TabsTrigger value="pitfalls" className="text-xs sm:text-sm gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
              Pitfalls
            </TabsTrigger>
            <TabsTrigger value="tools" className="text-xs sm:text-sm gap-1.5">
              <Wrench className="h-3.5 w-3.5 text-emerald-400" />
              Tools
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {isDemoMode ? (
              <>
                <ConsultantComplianceHeatmap data={compliance} />
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="h-5 w-5 text-cyan-400" />
                      Client Portfolio at a Glance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {clients.slice(0, 5).map(client => {
                        const config = PROVIDER_TYPE_CONFIG[client.providerType];
                        const Icon = config.icon;
                        return (
                          <div key={client.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border">
                            <div className={cn("p-1.5 rounded-md", config.bgColor)}>
                              <Icon className={cn("h-4 w-4", config.color)} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{client.agencyName}</p>
                              <p className="text-xs text-muted-foreground">{config.shortLabel} • {client.contactName}</p>
                            </div>
                            <div className="text-right">
                              <p className={cn("text-sm font-semibold", getScoreColor(client.complianceScore))}>
                                {client.complianceScore}%
                              </p>
                              {client.openIssues > 0 && (
                                <p className="text-xs text-red-500">{client.openIssues} issues</p>
                              )}
                            </div>
                            {getStatusBadge(client.status)}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="border-dashed border-muted-foreground/20">
                <CardContent className="py-12 text-center space-y-3">
                  <div className="mx-auto p-3 rounded-full bg-cyan-500/10 w-fit">
                    <Rocket className="h-8 w-8 text-cyan-400" />
                  </div>
                  <h3 className="font-semibold text-lg">Activate Demo Mode to explore</h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    See a fully populated consultant portfolio with compliance heatmaps, client tracking, and analytics.
                  </p>
                  <Button
                    onClick={enableDemoMode}
                    className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 mt-2"
                  >
                    <FlaskConical className="h-4 w-4 mr-1.5" />
                    Enable Demo Mode
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Clients Tab */}
          <TabsContent value="clients" className="space-y-4">
            {isDemoMode ? (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="h-5 w-5 text-cyan-400" />
                    Client Portfolio
                  </CardTitle>
                  <CardDescription>All consulting engagements and their current status</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="w-full">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Agency</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-center">Score</TableHead>
                          <TableHead className="text-center">Issues</TableHead>
                          <TableHead className="text-right">Revenue</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {clients.map(client => {
                          const config = PROVIDER_TYPE_CONFIG[client.providerType];
                          return (
                            <TableRow key={client.id}>
                              <TableCell>
                                <div>
                                  <p className="font-medium text-sm">{client.agencyName}</p>
                                  <p className="text-xs text-muted-foreground">{client.contactName}</p>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className={cn("text-xs", config.color, config.borderColor)}>
                                  {config.shortLabel}
                                </Badge>
                              </TableCell>
                              <TableCell>{getStatusBadge(client.status)}</TableCell>
                              <TableCell className="text-center">
                                <span className={cn("font-semibold", getScoreColor(client.complianceScore))}>
                                  {client.complianceScore}%
                                </span>
                              </TableCell>
                              <TableCell className="text-center">
                                {client.openIssues > 0 ? (
                                  <Badge variant="destructive" className="text-xs">{client.openIssues}</Badge>
                                ) : (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" />
                                )}
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                ${client.revenue.toLocaleString()}/mo
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                  <Separator className="my-4" />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{clients.length} total clients</span>
                    <span className="font-medium text-foreground">
                      Portfolio Total: ${clients.filter(c => c.status === "active").reduce((s, c) => s + c.revenue, 0).toLocaleString()}/mo
                    </span>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-dashed border-muted-foreground/20">
                <CardContent className="py-12 text-center space-y-3">
                  <div className="mx-auto p-3 rounded-full bg-cyan-500/10 w-fit">
                    <Users className="h-8 w-8 text-cyan-400" />
                  </div>
                  <h3 className="font-semibold text-lg">No clients yet</h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    Enable Demo Mode to see a sample client portfolio with compliance scores and revenue tracking.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Scenarios Tab */}
          <TabsContent value="scenarios" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-500/10">
                  <Lightbulb className="h-5 w-5 text-amber-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Consulting Scenarios</h2>
                  <p className="text-sm text-muted-foreground">Practice real-world decision-making</p>
                </div>
              </div>
              <ConsultantTTS section="scenariosIntro" />
            </div>
            <div className="grid gap-4">
              {scenarios.map(scenario => (
                <ConsultantScenarioCard key={scenario.id} scenario={scenario} />
              ))}
            </div>
          </TabsContent>

          {/* Pitfalls Tab */}
          <TabsContent value="pitfalls" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-red-500/10">
                  <AlertTriangle className="h-5 w-5 text-red-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Consulting Pitfalls</h2>
                  <p className="text-sm text-muted-foreground">Mistakes that can derail your consulting career</p>
                </div>
              </div>
              <ConsultantTTS section="pitfallsIntro" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {pitfalls.map(pitfall => (
                <ConsultantPitfallCard key={pitfall.id} pitfall={pitfall} />
              ))}
            </div>
          </TabsContent>

          {/* Tools Tab */}
          <TabsContent value="tools" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/10">
                  <Wrench className="h-5 w-5 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Professional Consulting Toolkit</h2>
                  <p className="text-sm text-muted-foreground">
                    7 essential categories for HCBS consulting excellence — powered by{" "}
                    <a href="https://www.focuseddriven.com" target="_blank" rel="noopener noreferrer" className="text-cyan-500 hover:underline">
                      Focused Driven
                    </a>
                  </p>
                </div>
              </div>
              <ConsultantTTS section="toolsIntro" />
            </div>

            {/* Closing insight banner */}
            <Card className="border-cyan-500/20 bg-gradient-to-r from-cyan-500/5 via-background to-purple-500/5">
              <CardContent className="py-3 px-4">
                <p className="text-xs text-muted-foreground italic leading-relaxed">
                  "The most effective HCBS consultants do not sell rules. They sell peace of mind, structure, and confidence. 
                  If an agency owner can sleep better, walk into a review calm, and know exactly where their risks are — you are no longer an expense. You are an asset."
                </p>
              </CardContent>
            </Card>

            <div className="space-y-3">
              {consultantToolkitCategories.map((category) => (
                <ConsultantToolkitCategory key={category.id} category={category} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
