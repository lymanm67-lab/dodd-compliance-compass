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
  Volume2,
  VolumeX,
  FlaskConical,
  RefreshCw,
  GraduationCap,
  Search,
  ClipboardCheck,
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
  consultingTools,
  crossProviderCompliance,
  consultantTTSScripts,
  type ConsultantClient,
  type ConsultingScenario,
  type ConsultingPitfall,
} from "@/data/consultantDemoData";
import { ConsultantScenarioCard } from "@/components/consultant/ConsultantScenarioCard";
import { ConsultantPitfallCard } from "@/components/consultant/ConsultantPitfallCard";
import { ConsultantToolCard } from "@/components/consultant/ConsultantToolCard";
import { ConsultantComplianceHeatmap } from "@/components/consultant/ConsultantComplianceHeatmap";
import { ConsultantTTS } from "@/components/consultant/ConsultantTTS";

function getStatusBadge(status: ConsultantClient["status"]) {
  switch (status) {
    case "active":
      return <Badge className="bg-emerald-500/20 text-emerald-600 border-emerald-500/30">Active</Badge>;
    case "onboarding":
      return <Badge className="bg-amber-500/20 text-amber-600 border-amber-500/30">Onboarding</Badge>;
    case "paused":
      return <Badge className="bg-slate-500/20 text-slate-600 border-slate-500/30">Paused</Badge>;
    case "completed":
      return <Badge className="bg-blue-500/20 text-blue-600 border-blue-500/30">Completed</Badge>;
  }
}

function getScoreColor(score: number) {
  if (score >= 90) return "text-emerald-600";
  if (score >= 75) return "text-amber-600";
  return "text-red-600";
}

export default function ConsultantDashboardPage() {
  const { isDemoMode, enableDemoMode, disableDemoMode, refreshDemoData } = useDemo();
  const [activeTab, setActiveTab] = useState("overview");

  // Demo data
  const clients = isDemoMode ? demoClientPortfolio : [];
  const scenarios = consultingScenarios;
  const pitfalls = consultingPitfalls;
  const tools = consultingTools;
  const compliance = isDemoMode ? crossProviderCompliance : [];

  // Portfolio metrics
  const activeClients = clients.filter(c => c.status === "active" || c.status === "onboarding").length;
  const totalRevenue = clients.filter(c => c.status === "active").reduce((sum, c) => sum + c.revenue, 0);
  const avgCompliance = clients.length > 0
    ? Math.round(clients.reduce((sum, c) => sum + c.complianceScore, 0) / clients.length)
    : 0;
  const totalIssues = clients.reduce((sum, c) => sum + c.openIssues, 0);

  return (
    <>
      <SEOHead
        title="Consultant Dashboard | FocusOS"
        description="Cross-provider command center for DD compliance consultants"
      />
      <DemoModeBanner />
      <div className="container max-w-7xl py-4 sm:py-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
              <Briefcase className="h-7 w-7 text-cyan-500" />
              Consultant Command Center
            </h1>
            <p className="text-muted-foreground mt-1">
              Cross-provider operations hub for DD consultants
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ConsultantTTS section="dashboardIntro" />
            <Button
              variant={isDemoMode ? "default" : "outline"}
              size="sm"
              onClick={() => isDemoMode ? disableDemoMode() : enableDemoMode()}
              className={cn(isDemoMode && "bg-orange-600 hover:bg-orange-700")}
            >
              <FlaskConical className="h-4 w-4 mr-1" />
              {isDemoMode ? "Demo ON" : "Demo Mode"}
            </Button>
          </div>
        </div>

        {!isDemoMode && <DemoModeActivationTip />}

        {/* Portfolio Summary Cards */}
        {isDemoMode && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <Card className="border-cyan-500/20">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Active Clients</p>
                    <p className="text-2xl font-bold">{activeClients}</p>
                  </div>
                  <Users className="h-8 w-8 text-cyan-500/60" />
                </div>
              </CardContent>
            </Card>
            <Card className="border-emerald-500/20">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Monthly Revenue</p>
                    <p className="text-2xl font-bold">${totalRevenue.toLocaleString()}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-emerald-500/60" />
                </div>
              </CardContent>
            </Card>
            <Card className="border-amber-500/20">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Avg Compliance</p>
                    <p className={cn("text-2xl font-bold", getScoreColor(avgCompliance))}>{avgCompliance}%</p>
                  </div>
                  <Shield className="h-8 w-8 text-amber-500/60" />
                </div>
              </CardContent>
            </Card>
            <Card className="border-red-500/20">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Open Issues</p>
                    <p className="text-2xl font-bold text-red-600">{totalIssues}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-red-500/60" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto">
            <TabsTrigger value="overview" className="text-xs sm:text-sm">
              <BarChart3 className="h-3.5 w-3.5 mr-1 hidden sm:inline" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="clients" className="text-xs sm:text-sm">
              <Users className="h-3.5 w-3.5 mr-1 hidden sm:inline" />
              Clients
            </TabsTrigger>
            <TabsTrigger value="scenarios" className="text-xs sm:text-sm">
              <Lightbulb className="h-3.5 w-3.5 mr-1 hidden sm:inline" />
              Scenarios
            </TabsTrigger>
            <TabsTrigger value="pitfalls" className="text-xs sm:text-sm">
              <AlertTriangle className="h-3.5 w-3.5 mr-1 hidden sm:inline" />
              Pitfalls
            </TabsTrigger>
            <TabsTrigger value="tools" className="text-xs sm:text-sm">
              <FileText className="h-3.5 w-3.5 mr-1 hidden sm:inline" />
              Tools
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {isDemoMode ? (
              <>
                <ConsultantComplianceHeatmap data={compliance} />
                
                {/* Quick Client Status */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="h-5 w-5 text-cyan-500" />
                      Client Portfolio at a Glance
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {clients.slice(0, 5).map(client => {
                        const config = PROVIDER_TYPE_CONFIG[client.providerType];
                        const Icon = config.icon;
                        return (
                          <div key={client.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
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
              <DemoModeActivationTip />
            )}
          </TabsContent>

          {/* Clients Tab */}
          <TabsContent value="clients" className="space-y-4">
            {isDemoMode ? (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Client Portfolio</CardTitle>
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
              <DemoModeActivationTip />
            )}
          </TabsContent>

          {/* Scenarios Tab */}
          <TabsContent value="scenarios" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Consulting Scenarios</h2>
                <p className="text-sm text-muted-foreground">Practice real-world decision-making</p>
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
              <div>
                <h2 className="text-lg font-semibold">Consulting Pitfalls</h2>
                <p className="text-sm text-muted-foreground">Mistakes that can derail your consulting career</p>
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
              <div>
                <h2 className="text-lg font-semibold">Consulting Toolkit</h2>
                <p className="text-sm text-muted-foreground">
                  Professional tools for DD provider consulting — inspired by{" "}
                  <a href="https://www.focuseddriven.com" target="_blank" rel="noopener noreferrer" className="text-cyan-600 hover:underline">
                    Focused Driven
                  </a>
                </p>
              </div>
              <ConsultantTTS section="toolsIntro" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {tools.map(tool => (
                <ConsultantToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
