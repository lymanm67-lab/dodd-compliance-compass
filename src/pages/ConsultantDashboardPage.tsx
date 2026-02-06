import { useState, useMemo } from "react";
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
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  Shield,
  DollarSign,
  FlaskConical,
  Compass,
  Rocket,
  Lightbulb,
  AlertOctagon,
  Wrench,
  Calculator,
  FileText,
  Kanban,
  GitBranch,
  Activity,
  Target,
  Pencil,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { PROVIDER_TYPE_CONFIG, type ServiceProviderTypeId } from "@/constants/providerTypes";
import { useDemo } from "@/contexts/DemoContext";
import { DemoModeBanner } from "@/components/DemoModeBanner";

import { SEOHead } from "@/components/SEOHead";
import {
  demoClientPortfolio,
  crossProviderCompliance,
  consultingScenarios,
  consultingPitfalls,
  consultingTools,
  type ConsultantClient,
} from "@/data/consultantDemoData";
import { ConsultantComplianceHeatmap } from "@/components/consultant/ConsultantComplianceHeatmap";
import { ConsultantTTS } from "@/components/consultant/ConsultantTTS";
import { ConsultantScenarioCard } from "@/components/consultant/ConsultantScenarioCard";
import { ConsultantPitfallCard } from "@/components/consultant/ConsultantPitfallCard";
import { ConsultantToolCard } from "@/components/consultant/ConsultantToolCard";
import { ConsultantCalculator } from "@/components/consultant/ConsultantCalculator";
import { ConsultantProposalGenerator } from "@/components/consultant/ConsultantProposalGenerator";
import { ComplianceScoreCalculator } from "@/components/consultant/ComplianceScoreCalculator";
import { consultantToolkitCategories } from "@/data/consultantToolkitData";
import { ConsultantToolkitCategory } from "@/components/consultant/ConsultantToolkitCategory";
import { AddClientDialog } from "@/components/consultant/AddClientDialog";
import { BatchClientUpload } from "@/components/consultant/BatchClientUpload";
import { ClientPipelineView } from "@/components/consultant/ClientPipelineView";
import { ClientDetailSheet } from "@/components/consultant/ClientDetailSheet";
import { useConsultantClients, type ConsultantClientRecord } from "@/hooks/useConsultantClients";
import { motion } from "framer-motion";

function getStatusBadge(status: ConsultantClient["status"]) {
  const labels: Record<string, { short: string; full: string; cls: string }> = {
    active: { short: "Act", full: "Active", cls: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
    onboarding: { short: "Onb", full: "Onboarding", cls: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
    paused: { short: "Psd", full: "Paused", cls: "bg-slate-500/20 text-slate-400 border-slate-500/30" },
    completed: { short: "Done", full: "Completed", cls: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  };
  const l = labels[status] || labels.active;
  return (
    <>
      <span className="hidden sm:inline"><Badge className={l.cls}>{l.full}</Badge></span>
      <Tooltip>
        <TooltipTrigger asChild className="sm:hidden">
          <span><Badge className={l.cls}>{l.short}</Badge></span>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">{l.full}</TooltipContent>
      </Tooltip>
    </>
  );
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
  { label: "Compliance Heatmap", desc: "Cross-provider compliance overview", icon: BarChart3, color: "text-purple-400", bg: "bg-purple-500/10", tab: "overview" },
  { label: "Client Portfolio", desc: "Manage all consulting engagements", icon: Users, color: "text-cyan-400", bg: "bg-cyan-500/10", tab: "clients" },
];

export default function ConsultantDashboardPage() {
  const { isDemoMode, enableDemoMode, disableDemoMode } = useDemo();
  const [activeTab, setActiveTab] = useState("overview");
  const { clients: dbClients, isLoading: clientsLoading, addClient, updateClient, deleteClient, batchAddClients } = useConsultantClients();
  const [selectedClient, setSelectedClient] = useState<ConsultantClientRecord | null>(null);
  const [showPipeline, setShowPipeline] = useState(false);

  const clients = isDemoMode ? demoClientPortfolio : [];

  // Derive compliance heatmap from real DB clients when not in demo mode
  const realCompliance = useMemo(() => {
    if (dbClients.length === 0) return [];
    const grouped = dbClients.reduce<Record<string, { scores: number[]; issues: number }>>((acc, c) => {
      if (!acc[c.provider_type]) acc[c.provider_type] = { scores: [], issues: 0 };
      acc[c.provider_type].scores.push(c.compliance_score);
      acc[c.provider_type].issues += c.open_issues;
      return acc;
    }, {});
    return Object.entries(grouped).map(([providerType, { scores, issues }]) => ({
      providerType: providerType as ServiceProviderTypeId,
      totalAgencies: scores.length,
      avgComplianceScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      commonIssues: issues > 0 ? [`${issues} open issue${issues > 1 ? "s" : ""}`] : [],
      upcomingDeadlines: 0,
    }));
  }, [dbClients]);

  const compliance = isDemoMode ? crossProviderCompliance : realCompliance;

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
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={isDemoMode ? "default" : "outline"}
                    size="icon"
                    onClick={() => isDemoMode ? disableDemoMode() : enableDemoMode()}
                    className={cn(
                      "h-8 w-8 lg:w-auto lg:px-3",
                      isDemoMode && "bg-orange-600 hover:bg-orange-700",
                      !isDemoMode && "border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                    )}
                  >
                    <FlaskConical className="h-4 w-4 lg:mr-1" />
                    <span className="hidden lg:inline text-sm">{isDemoMode ? "Demo ON" : "Demo Mode"}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="lg:hidden"><p>{isDemoMode ? "Exit Demo" : "Demo Mode"}</p></TooltipContent>
              </Tooltip>
            </div>
          </div>
        </motion.div>

        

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


        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="h-auto flex flex-wrap lg:inline-flex lg:flex-nowrap w-full lg:w-auto gap-1 p-1">
              <TabsTrigger value="overview" className="flex-1 lg:flex-none text-xs lg:text-sm gap-1.5 px-2 lg:px-3" title="Overview">
                <BarChart3 className="h-3.5 w-3.5 text-purple-400" />
                <span className="hidden lg:inline">Overview</span>
              </TabsTrigger>
              <TabsTrigger value="clients" className="flex-1 lg:flex-none text-xs lg:text-sm gap-1.5 px-2 lg:px-3" title="CRM">
                <Users className="h-3.5 w-3.5 text-cyan-400" />
                <span className="hidden lg:inline">CRM</span>
              </TabsTrigger>
              <TabsTrigger value="scenarios" className="flex-1 lg:flex-none text-xs lg:text-sm gap-1.5 px-2 lg:px-3" title="Scenarios">
                <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden lg:inline">Scenarios</span>
              </TabsTrigger>
              <TabsTrigger value="pitfalls" className="flex-1 lg:flex-none text-xs lg:text-sm gap-1.5 px-2 lg:px-3" title="Pitfalls">
                <AlertOctagon className="h-3.5 w-3.5 text-red-400" />
                <span className="hidden lg:inline">Pitfalls</span>
              </TabsTrigger>
              <TabsTrigger value="tools" className="flex-1 lg:flex-none text-xs lg:text-sm gap-1.5 px-2 lg:px-3" title="Tools">
                <Wrench className="h-3.5 w-3.5 text-emerald-400" />
                <span className="hidden lg:inline">Tools</span>
              </TabsTrigger>
              <TabsTrigger value="calculator" className="flex-1 lg:flex-none text-xs lg:text-sm gap-1.5 px-2 lg:px-3" title="Calculator">
                <Calculator className="h-3.5 w-3.5 text-cyan-400" />
                <span className="hidden lg:inline">Calc</span>
              </TabsTrigger>
              <TabsTrigger value="proposals" className="flex-1 lg:flex-none text-xs lg:text-sm gap-1.5 px-2 lg:px-3" title="Proposals">
                <FileText className="h-3.5 w-3.5 text-purple-400" />
                <span className="hidden lg:inline">Proposals</span>
              </TabsTrigger>
            </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {compliance.length > 0 && (
              <ConsultantComplianceHeatmap data={compliance} />
            )}
            {isDemoMode ? (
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
            ) : compliance.length === 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {quickActions.map((action, i) => {
                  const Icon = action.icon;
                  return (
                    <Card key={action.label} className="cursor-pointer hover:border-cyan-500/30 transition-all hover:shadow-lg hover:shadow-cyan-500/5" onClick={() => setActiveTab(action.tab)}>
                      <CardContent className="pt-4 pb-3 px-4">
                        <div className={cn("p-2 rounded-lg w-fit mb-2", action.bg)}>
                          <Icon className={cn("h-5 w-5", action.color)} />
                        </div>
                        <p className="font-medium text-sm">{action.label}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{action.desc}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : null}
          </TabsContent>

          {/* Clients Tab */}
          <TabsContent value="clients" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="h-5 w-5 text-cyan-400 flex-shrink-0" />
                      Client Portfolio
                    </CardTitle>
                    <CardDescription className="truncate">All consulting engagements and their current status</CardDescription>
                  </div>
                   <div className="flex items-center gap-1.5 flex-shrink-0">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant={showPipeline ? "default" : "outline"}
                          className="h-8 gap-1.5 text-xs px-2 lg:px-3"
                          onClick={() => setShowPipeline(!showPipeline)}
                        >
                          <Kanban className="h-3.5 w-3.5" />
                          <span className="hidden lg:inline">Pipeline</span>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent className="md:hidden">Pipeline</TooltipContent>
                    </Tooltip>
                    <BatchClientUpload onImport={(clients) => batchAddClients.mutate(clients)} isPending={batchAddClients.isPending} />
                    <AddClientDialog onAdd={(input) => addClient.mutate(input)} isPending={addClient.isPending} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {showPipeline && dbClients.length > 0 ? (
                  <ClientPipelineView
                    clients={dbClients}
                    onSelectClient={(c) => setSelectedClient(c)}
                  />
                ) : (dbClients.length > 0 || clients.length > 0) ? (
                  <>
                    <ScrollArea className="w-full">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Agency</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead className="hidden lg:table-cell">Type</TableHead>
                            <TableHead className="hidden md:table-cell">
                              <span className="hidden lg:inline">Stage</span>
                              <Tooltip><TooltipTrigger asChild className="inline lg:hidden"><span><GitBranch className="h-3.5 w-3.5" /></span></TooltipTrigger><TooltipContent>Stage</TooltipContent></Tooltip>
                            </TableHead>
                            <TableHead className="hidden md:table-cell">
                              <span className="hidden lg:inline">Status</span>
                              <Tooltip><TooltipTrigger asChild className="inline lg:hidden"><span><Activity className="h-3.5 w-3.5" /></span></TooltipTrigger><TooltipContent>Status</TooltipContent></Tooltip>
                            </TableHead>
                            <TableHead className="hidden md:table-cell text-center">
                              <span className="hidden lg:inline">Score</span>
                              <Tooltip><TooltipTrigger asChild className="inline lg:hidden"><span><Target className="h-3.5 w-3.5 mx-auto" /></span></TooltipTrigger><TooltipContent>Score</TooltipContent></Tooltip>
                            </TableHead>
                            <TableHead className="hidden md:table-cell text-center">
                              <span className="hidden lg:inline">Issues</span>
                              <Tooltip><TooltipTrigger asChild className="inline lg:hidden"><span><AlertTriangle className="h-3.5 w-3.5 mx-auto" /></span></TooltipTrigger><TooltipContent>Issues</TooltipContent></Tooltip>
                            </TableHead>
                            <TableHead className="hidden md:table-cell text-right">
                              <span className="hidden lg:inline">Revenue</span>
                              <Tooltip><TooltipTrigger asChild className="inline lg:hidden"><span><DollarSign className="h-3.5 w-3.5 ml-auto" /></span></TooltipTrigger><TooltipContent>Revenue</TooltipContent></Tooltip>
                            </TableHead>
                            <TableHead className="w-10"></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {dbClients.map(client => {
                            const config = PROVIDER_TYPE_CONFIG[client.provider_type as keyof typeof PROVIDER_TYPE_CONFIG] || Object.values(PROVIDER_TYPE_CONFIG)[0];
                            return (
                              <TableRow
                                key={client.id}
                                className="cursor-pointer hover:bg-muted/50"
                                onClick={() => setSelectedClient(client)}
                              >
                                <TableCell>
                                  <p className="font-medium text-sm">{client.agency_name}</p>
                                </TableCell>
                                <TableCell>
                                  <p className="text-sm text-muted-foreground">{client.contact_name}</p>
                                </TableCell>
                                <TableCell className="hidden lg:table-cell">
                                  <Badge variant="outline" className={cn("text-xs", config.color, config.borderColor)}>
                                    {config.shortLabel}
                                  </Badge>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">
                                  <Badge variant="outline" className="text-xs capitalize">
                                    {(client as any).pipeline_stage || "lead"}
                                  </Badge>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">{getStatusBadge(client.status as ConsultantClient["status"])}</TableCell>
                                <TableCell className="hidden md:table-cell text-center">
                                  <span className={cn("font-semibold", getScoreColor(client.compliance_score))}>
                                    {client.compliance_score}%
                                  </span>
                                </TableCell>
                                <TableCell className="hidden md:table-cell text-center">
                                  {client.open_issues > 0 ? (
                                    <Badge variant="destructive" className="text-xs">{client.open_issues}</Badge>
                                  ) : (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" />
                                  )}
                                </TableCell>
                                <TableCell className="hidden md:table-cell text-right font-medium">
                                  ${Number(client.revenue).toLocaleString()}/mo
                                </TableCell>
                                <TableCell>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); setSelectedClient(client); }}>
                                        <Pencil className="h-3.5 w-3.5" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Edit client</TooltipContent>
                                  </Tooltip>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                          {isDemoMode && clients.map(client => {
                            const config = PROVIDER_TYPE_CONFIG[client.providerType];
                            return (
                              <TableRow key={client.id} className="opacity-70">
                                <TableCell>
                                  <p className="font-medium text-sm">{client.agencyName}</p>
                                </TableCell>
                                <TableCell>
                                  <p className="text-sm text-muted-foreground">{client.contactName}</p>
                                </TableCell>
                                <TableCell className="hidden lg:table-cell">
                                  <Badge variant="outline" className={cn("text-xs", config.color, config.borderColor)}>
                                    {config.shortLabel}
                                  </Badge>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">
                                  <Badge variant="outline" className="text-xs">Demo</Badge>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">{getStatusBadge(client.status)}</TableCell>
                                <TableCell className="hidden md:table-cell text-center">
                                  <span className={cn("font-semibold", getScoreColor(client.complianceScore))}>
                                    {client.complianceScore}%
                                  </span>
                                </TableCell>
                                <TableCell className="hidden md:table-cell text-center">
                                  {client.openIssues > 0 ? (
                                    <Badge variant="destructive" className="text-xs">{client.openIssues}</Badge>
                                  ) : (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" />
                                  )}
                                </TableCell>
                                <TableCell className="hidden md:table-cell text-right font-medium">
                                  ${client.revenue.toLocaleString()}/mo
                                </TableCell>
                                <TableCell>
                                  <span className="h-7 w-7 inline-flex items-center justify-center opacity-40">
                                    <Pencil className="h-3.5 w-3.5" />
                                  </span>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                    <Separator className="my-4" />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{dbClients.length + (isDemoMode ? clients.length : 0)} total clients</span>
                    </div>
                  </>
                ) : (
                  <div className="py-10 text-center space-y-3">
                    <div className="mx-auto p-3 rounded-full bg-cyan-500/10 w-fit">
                      <Users className="h-8 w-8 text-cyan-400" />
                    </div>
                    <h3 className="font-semibold text-lg">No clients yet</h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">
                      Add your first client using the button above, or enable Demo Mode to see sample data.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <ClientDetailSheet
              client={selectedClient}
              open={!!selectedClient}
              onClose={() => setSelectedClient(null)}
              onUpdate={(id, updates) => updateClient.mutate({ id, updates })}
            />
          </TabsContent>

          {/* Scenarios Tab */}
          <TabsContent value="scenarios" className="space-y-4">
            <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-start gap-2">
                  <Lightbulb className="h-5 w-5 text-amber-400 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">Real-World Consulting Scenarios</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Practice decision-making with situations every HCBS consultant encounters. Choose wisely—only one response reflects best practice.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className="space-y-3">
              {consultingScenarios.map((scenario) => (
                <ConsultantScenarioCard key={scenario.id} scenario={scenario} />
              ))}
            </div>
          </TabsContent>

          {/* Pitfalls Tab */}
          <TabsContent value="pitfalls" className="space-y-4">
            <Card className="border-red-500/20 bg-gradient-to-br from-red-500/5 to-transparent">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-start gap-2">
                  <AlertOctagon className="h-5 w-5 text-red-400 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">Pitfall Library</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Career-threatening mistakes consultants make. Each includes real-world examples, red flags, and prevention strategies.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className="space-y-3">
              {consultingPitfalls.map((pitfall) => (
                <ConsultantPitfallCard key={pitfall.id} pitfall={pitfall} />
              ))}
            </div>
          </TabsContent>

          {/* Tools Tab */}
          <TabsContent value="tools" className="space-y-4">
            <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-transparent">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-start gap-2">
                  <Wrench className="h-5 w-5 text-emerald-400 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">Professional Toolkit</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      32 tools across 7 categories—from diagnostics to revenue. Build once, license many times.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 7-category toolkit */}
            <div className="space-y-3">
              {consultantToolkitCategories.map((category) => (
                <ConsultantToolkitCategory key={category.id} category={category} />
              ))}
            </div>

            {/* Additional templates */}
            <Separator />
            <h3 className="font-semibold text-sm text-muted-foreground">Additional Templates & Frameworks</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {consultingTools.map((tool) => (
                <ConsultantToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </TabsContent>

          {/* Calculator Tab */}
          <TabsContent value="calculator" className="space-y-4">
            <Card className="border-cyan-500/20 bg-gradient-to-br from-cyan-500/5 to-transparent">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-start gap-2">
                  <Calculator className="h-5 w-5 text-cyan-400 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">Consultant Revenue Calculator</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Model your consulting revenue, capacity utilization, and profitability. Stop trading hours for dollars.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <ConsultantCalculator />
            <ComplianceScoreCalculator />
          </TabsContent>

          {/* Proposals Tab */}
          <TabsContent value="proposals" className="space-y-4">
            <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-transparent">
              <CardContent className="pt-4 pb-3 px-4">
                <div className="flex items-start gap-2">
                  <FileText className="h-5 w-5 text-purple-400 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">Proposal Generator</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Build professional consulting proposals in minutes. Add services, set pricing, preview, and send—all from one place.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <ConsultantProposalGenerator />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
