import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Briefcase, Users, MapPin, Bus, FileCheck, Plus, 
  ChevronRight, TrendingUp, AlertTriangle, CheckCircle2,
  ClipboardList, ExternalLink, Calendar, BarChart3
} from "lucide-react";
import { format } from "date-fns";
import { OTS_DEMO_INDIVIDUALS, OTS_DEMO_REPORTS } from "@/data/otsDemoData";
import { OTSDemoContent } from "@/components/ots/OTSDemoContent";
import { OTSTTSNavigation } from "@/components/ots/OTSTTSNavigation";

// PPCE Status options per DODD OTS
const PPCE_OPTIONS = [
  { value: "career_exploration", label: "Career Exploration", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  { value: "job_search", label: "Job Search", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400" },
  { value: "job_development", label: "Job Development", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
  { value: "employed_integrated", label: "Employed — Integrated", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  { value: "employed_sheltered", label: "Employed — Sheltered", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
  { value: "self_employed", label: "Self-Employed", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" },
  { value: "not_in_employment_services", label: "Not in Employment Services", color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" },
  { value: "not_assessed", label: "Not Assessed", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
];

const JOB_TYPES = [
  { value: "individual_competitive", label: "Individual Competitive" },
  { value: "group_supported", label: "Group Supported" },
  { value: "sheltered", label: "Sheltered Workshop" },
  { value: "self_employment", label: "Self-Employment" },
  { value: "enclave", label: "Enclave" },
];

const COMMUNITY_LEVELS = [
  { value: "regularly", label: "Regularly (3+ times/week)" },
  { value: "sometimes", label: "Sometimes (1-2 times/week)" },
  { value: "rarely", label: "Rarely (few times/month)" },
  { value: "none", label: "None" },
];

const DAY_SERVICE_TYPES = [
  { value: "adult_day", label: "Adult Day Support" },
  { value: "vocational_habilitation", label: "Vocational Habilitation" },
  { value: "community_based", label: "Community-Based Day" },
  { value: "none", label: "No Day Services" },
];

const TRANSPORT_TYPES = [
  { value: "independent", label: "Independent (drives self)" },
  { value: "public_transit", label: "Public Transit" },
  { value: "agency_provided", label: "Agency Provided" },
  { value: "family", label: "Family/Natural Support" },
  { value: "other", label: "Other" },
];

function getCurrentQuarter(): string {
  const now = new Date();
  const q = Math.ceil((now.getMonth() + 1) / 3);
  return `${now.getFullYear()}-Q${q}`;
}

export default function OTSTrackingPage() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [selectedIndividual, setSelectedIndividual] = useState<any>(null);
  const [newName, setNewName] = useState("");
  const [newMedicaidId, setNewMedicaidId] = useState("");
  const [newCountyBoard, setNewCountyBoard] = useState("");

  // Report form state
  const [reportForm, setReportForm] = useState({
    reporting_period: getCurrentQuarter(),
    ppce_status: "not_assessed",
    is_employed: false,
    job_type: "",
    employer_name: "",
    avg_hours_per_week: "",
    avg_wage_per_hour: "",
    job_coach_support: false,
    community_participation: "none",
    volunteer_hours: "",
    day_service_type: "",
    day_service_provider: "",
    day_service_hours_per_week: "",
    transportation_type: "",
    transportation_barrier: false,
    notes: "",
  });

  // Fetch individuals
  const { data: individuals = [], isLoading: loadingIndividuals } = useQuery({
    queryKey: ["ots-individuals", user?.id, isDemoMode],
    queryFn: async () => {
      if (isDemoMode) return OTS_DEMO_INDIVIDUALS;
      if (!user) return [];
      const { data, error } = await supabase
        .from("ots_individuals")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "active")
        .order("individual_name");
      if (error) throw error;
      return data || [];
    },
    enabled: !!user || isDemoMode,
  });

  // Fetch all reports
  const { data: reports = [] } = useQuery({
    queryKey: ["ots-reports", user?.id, isDemoMode],
    queryFn: async () => {
      if (isDemoMode) return OTS_DEMO_REPORTS;
      if (!user) return [];
      const { data, error } = await supabase
        .from("ots_reports")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user || isDemoMode,
  });

  // Add individual
  const addIndividual = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("ots_individuals").insert({
        user_id: user.id,
        individual_name: newName,
        medicaid_id: newMedicaidId || null,
        county_board: newCountyBoard || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ots-individuals"] });
      setAddDialogOpen(false);
      setNewName("");
      setNewMedicaidId("");
      setNewCountyBoard("");
      toast({ title: "Individual added", description: "Ready for OTS reporting." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  // Submit report
  const submitReport = useMutation({
    mutationFn: async () => {
      if (!user || !selectedIndividual) throw new Error("Missing data");
      const { error } = await supabase.from("ots_reports").insert({
        user_id: user.id,
        individual_id: selectedIndividual.id,
        reporting_period: reportForm.reporting_period,
        ppce_status: reportForm.ppce_status,
        is_employed: reportForm.is_employed,
        job_type: reportForm.job_type || null,
        employer_name: reportForm.employer_name || null,
        avg_hours_per_week: reportForm.avg_hours_per_week ? Number(reportForm.avg_hours_per_week) : null,
        avg_wage_per_hour: reportForm.avg_wage_per_hour ? Number(reportForm.avg_wage_per_hour) : null,
        job_coach_support: reportForm.job_coach_support,
        community_participation: reportForm.community_participation,
        volunteer_hours: reportForm.volunteer_hours ? Number(reportForm.volunteer_hours) : 0,
        day_service_type: reportForm.day_service_type || null,
        day_service_provider: reportForm.day_service_provider || null,
        day_service_hours_per_week: reportForm.day_service_hours_per_week ? Number(reportForm.day_service_hours_per_week) : null,
        transportation_type: reportForm.transportation_type || null,
        transportation_barrier: reportForm.transportation_barrier,
        notes: reportForm.notes || null,
        submission_status: "draft",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ots-reports"] });
      setReportDialogOpen(false);
      setSelectedIndividual(null);
      toast({ title: "OTS Report saved", description: "Marked as draft. Review and submit when ready." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  // Mark report as ready/submitted
  const updateReportStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const updates: any = { submission_status: status };
      if (status === "submitted") updates.submitted_at = new Date().toISOString();
      const { error } = await supabase.from("ots_reports").update(updates).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ots-reports"] });
      toast({ title: "Status updated" });
    },
  });

  // Dashboard stats
  const currentQuarter = getCurrentQuarter();
  const currentReports = reports.filter((r: any) => r.reporting_period === currentQuarter);
  const employedCount = currentReports.filter((r: any) => r.is_employed).length;
  const submittedCount = currentReports.filter((r: any) => r.submission_status === "submitted").length;
  const draftCount = currentReports.filter((r: any) => r.submission_status === "draft").length;
  const missingCount = individuals.length - currentReports.length;
  const completionPct = individuals.length > 0 ? Math.round((currentReports.length / individuals.length) * 100) : 0;

  const getPpceLabel = (val: string) => PPCE_OPTIONS.find(o => o.value === val)?.label || val;
  const getPpceColor = (val: string) => PPCE_OPTIONS.find(o => o.value === val)?.color || "";

  const openReportDialog = (individual: any) => {
    setSelectedIndividual(individual);
    setReportForm({
      reporting_period: getCurrentQuarter(),
      ppce_status: "not_assessed",
      is_employed: false,
      job_type: "",
      employer_name: "",
      avg_hours_per_week: "",
      avg_wage_per_hour: "",
      job_coach_support: false,
      community_participation: "none",
      volunteer_hours: "",
      day_service_type: "",
      day_service_provider: "",
      day_service_hours_per_week: "",
      transportation_type: "",
      transportation_barrier: false,
      notes: "",
    });
    setReportDialogOpen(true);
  };

  return (
    <>
      <Helmet>
        <title>OTS Preparation | Outcome Tracking System</title>
        <meta name="description" content="Prepare DODD Outcome Tracking System reports — track PPCE status, employment, community engagement, and day services." />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ClipboardList className="h-6 w-6 text-primary" />
              OTS Preparation Module
            </h1>
            <p className="text-muted-foreground mt-1">
              Prepare your DODD Outcome Tracking System reports before submission
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <a href="https://ots.ohioemploymentfirst.org" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-1" />
                Open OTS Portal
              </a>
            </Button>
            {!isDemoMode && (
            <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="h-4 w-4 mr-1" /> Add Individual</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Individual for OTS Tracking</DialogTitle>
                  <DialogDescription>Enter the individual's details to begin tracking their outcomes.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <div>
                    <Label>Full Name *</Label>
                    <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="First Last" />
                  </div>
                  <div>
                    <Label>Medicaid ID</Label>
                    <Input value={newMedicaidId} onChange={e => setNewMedicaidId(e.target.value)} placeholder="Optional" />
                  </div>
                  <div>
                    <Label>County Board</Label>
                    <Input value={newCountyBoard} onChange={e => setNewCountyBoard(e.target.value)} placeholder="e.g. Franklin County" />
                  </div>
                  <Button onClick={() => addIndividual.mutate()} disabled={!newName.trim() || addIndividual.isPending} className="w-full">
                    {addIndividual.isPending ? "Adding…" : "Add Individual"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            )}
          </div>
        </div>

        {/* TTS Navigation */}
        <OTSTTSNavigation activeTab={activeTab} />

        {/* Demo Content */}
        <OTSDemoContent />

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex-wrap h-auto gap-1">
            <TabsTrigger value="dashboard"><BarChart3 className="h-4 w-4 mr-1" /> Dashboard</TabsTrigger>
            <TabsTrigger value="individuals"><Users className="h-4 w-4 mr-1" /> Individuals</TabsTrigger>
            <TabsTrigger value="reports"><FileCheck className="h-4 w-4 mr-1" /> Reports</TabsTrigger>
            <TabsTrigger value="guide"><Briefcase className="h-4 w-4 mr-1" /> OTS Guide</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6 text-center">
                  <div className="text-3xl font-bold text-primary">{individuals.length}</div>
                  <p className="text-sm text-muted-foreground mt-1">Individuals</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <div className="text-3xl font-bold text-green-600">{employedCount}</div>
                  <p className="text-sm text-muted-foreground mt-1">Employed</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <div className="text-3xl font-bold text-blue-600">{submittedCount}</div>
                  <p className="text-sm text-muted-foreground mt-1">Submitted ({currentQuarter})</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <div className={`text-3xl font-bold ${missingCount > 0 ? "text-destructive" : "text-green-600"}`}>
                    {missingCount}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Missing Reports</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{currentQuarter} Reporting Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Progress value={completionPct} className="flex-1 h-3" />
                  <span className="text-sm font-medium w-12 text-right">{completionPct}%</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  {currentReports.length} of {individuals.length} individuals have reports for this quarter.
                  {missingCount > 0 && (
                    <span className="text-destructive font-medium"> {missingCount} still need reporting.</span>
                  )}
                </p>
              </CardContent>
            </Card>

            {/* PPCE Distribution */}
            {currentReports.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    PPCE Status Distribution
                  </CardTitle>
                  <CardDescription>Path to Community Employment breakdown for {currentQuarter}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {PPCE_OPTIONS.map(opt => {
                      const count = currentReports.filter((r: any) => r.ppce_status === opt.value).length;
                      if (count === 0) return null;
                      return (
                        <Badge key={opt.value} className={`${opt.color} text-xs`}>
                          {opt.label}: {count}
                        </Badge>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Individuals Tab */}
          <TabsContent value="individuals" className="space-y-3 mt-4">
            {loadingIndividuals ? (
              <p className="text-muted-foreground text-center py-8">Loading…</p>
            ) : individuals.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium mb-2">No individuals added yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Add the individuals you serve to start tracking their OTS outcomes.
                  </p>
                  <Button onClick={() => setAddDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-1" /> Add First Individual
                  </Button>
                </CardContent>
              </Card>
            ) : (
              individuals.map((ind: any) => {
                const latestReport = reports.find((r: any) => r.individual_id === ind.id);
                const hasCurrentReport = latestReport?.reporting_period === currentQuarter;
                return (
                  <Card key={ind.id} className="hover:bg-muted/50 transition-colors">
                    <CardContent className="py-4 flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-medium">{ind.individual_name}</h4>
                          {ind.medicaid_id && (
                            <span className="text-xs text-muted-foreground">ID: {ind.medicaid_id}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-1 flex-wrap">
                          {ind.county_board && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3 w-3" /> {ind.county_board}
                            </span>
                          )}
                          {latestReport ? (
                            <Badge className={getPpceColor(latestReport.ppce_status)} variant="secondary">
                              {getPpceLabel(latestReport.ppce_status)}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">No reports yet</Badge>
                          )}
                          {hasCurrentReport ? (
                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-[10px]">
                              <CheckCircle2 className="h-3 w-3 mr-1" /> {currentQuarter} done
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="text-[10px]">
                              <AlertTriangle className="h-3 w-3 mr-1" /> Needs {currentQuarter} report
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Button size="sm" variant={hasCurrentReport ? "outline" : "default"} onClick={() => openReportDialog(ind)}>
                        <ClipboardList className="h-4 w-4 mr-1" />
                        {hasCurrentReport ? "New Report" : "Report"}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-3 mt-4">
            {reports.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileCheck className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium mb-2">No reports yet</h3>
                  <p className="text-sm text-muted-foreground">
                    Create OTS reports from the Individuals tab.
                  </p>
                </CardContent>
              </Card>
            ) : (
              reports.map((r: any) => {
                const ind = individuals.find((i: any) => i.id === r.individual_id);
                return (
                  <Card key={r.id}>
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-medium">{ind?.individual_name || "Unknown"}</h4>
                            <Badge variant="outline">{r.reporting_period}</Badge>
                            <Badge className={
                              r.submission_status === "submitted" 
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                : r.submission_status === "ready"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                            }>
                              {r.submission_status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 mt-1 flex-wrap text-xs text-muted-foreground">
                            <Badge className={getPpceColor(r.ppce_status)} variant="secondary">
                              PPCE: {getPpceLabel(r.ppce_status)}
                            </Badge>
                            {r.is_employed && (
                              <span className="flex items-center gap-1">
                                <Briefcase className="h-3 w-3" /> 
                                {r.employer_name || "Employed"} 
                                {r.avg_wage_per_hour && ` — $${r.avg_wage_per_hour}/hr`}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" /> {format(new Date(r.created_at), "MMM d, yyyy")}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          {r.submission_status === "draft" && (
                            <Button size="sm" variant="outline" onClick={() => updateReportStatus.mutate({ id: r.id, status: "ready" })}>
                              Mark Ready
                            </Button>
                          )}
                          {r.submission_status === "ready" && (
                            <Button size="sm" onClick={() => updateReportStatus.mutate({ id: r.id, status: "submitted" })}>
                              <CheckCircle2 className="h-4 w-4 mr-1" /> Mark Submitted
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>

          {/* OTS Guide Tab */}
          <TabsContent value="guide" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-primary" />
                  What is the Outcome Tracking System (OTS)?
                </CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm dark:prose-invert max-w-none">
                <p>
                  The <strong>Outcome Tracking System (OTS)</strong> is DODD's statewide application that captures how people 
                  receiving developmental disabilities services are spending their days. It replaced the Employment First OTS in October 2019.
                </p>
                <h4>What OTS Tracks</h4>
                <ul>
                  <li><strong>Employment</strong> — People's Place on the Path to Community Employment (PPCE), job type, wages, hours</li>
                  <li><strong>Community Engagement</strong> — Participation in community activities, volunteering</li>
                  <li><strong>Day Services</strong> — Type of day program, provider, hours per week</li>
                  <li><strong>Transportation</strong> — How individuals get to services, barriers</li>
                </ul>
                <h4>PPCE Status Categories</h4>
                <div className="flex flex-wrap gap-2 not-prose">
                  {PPCE_OPTIONS.map(opt => (
                    <Badge key={opt.value} className={`${opt.color} text-xs`}>{opt.label}</Badge>
                  ))}
                </div>
                <h4 className="mt-4">How This Module Helps</h4>
                <ul>
                  <li>Track each individual's employment and community outcomes <strong>before</strong> entering into the official OTS portal</li>
                  <li>Identify individuals missing quarterly reports</li>
                  <li>Monitor PPCE trends across your agency</li>
                  <li>Prepare data so OTS submission is fast and accurate</li>
                </ul>
                <h4>Resources</h4>
                <ul>
                  <li>
                    <a href="https://ots.ohioemploymentfirst.org" target="_blank" rel="noopener noreferrer" className="text-primary">
                      OTS Portal ↗
                    </a>
                  </li>
                  <li>
                    <a href="https://ots.ohioemploymentfirst.org/resources" target="_blank" rel="noopener noreferrer" className="text-primary">
                      OTS Training Resources ↗
                    </a>
                  </li>
                  <li>
                    <a href="https://ohioemploymentfirst.org/outcome-tracking-system" target="_blank" rel="noopener noreferrer" className="text-primary">
                      Employment First — OTS Overview ↗
                    </a>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Report Dialog */}
      <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>OTS Report — {selectedIndividual?.individual_name}</DialogTitle>
            <DialogDescription>Record this individual's employment, community engagement, and day services data.</DialogDescription>
          </DialogHeader>
          <div className="space-y-5 mt-2">
            {/* Period */}
            <div>
              <Label>Reporting Period</Label>
              <Input value={reportForm.reporting_period} onChange={e => setReportForm(f => ({ ...f, reporting_period: e.target.value }))} placeholder="2026-Q1" />
            </div>

            {/* PPCE */}
            <div>
              <Label className="font-semibold">PPCE Status *</Label>
              <p className="text-xs text-muted-foreground mb-1">Path to Community Employment</p>
              <Select value={reportForm.ppce_status} onValueChange={v => setReportForm(f => ({ ...f, ppce_status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PPCE_OPTIONS.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Employment */}
            <Card className="border-dashed">
              <CardHeader className="py-3 px-4">
                <CardTitle className="text-sm flex items-center gap-2"><Briefcase className="h-4 w-4" /> Employment</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Switch checked={reportForm.is_employed} onCheckedChange={v => setReportForm(f => ({ ...f, is_employed: v }))} />
                  <Label>Currently Employed</Label>
                </div>
                {reportForm.is_employed && (
                  <>
                    <div>
                      <Label>Job Type</Label>
                      <Select value={reportForm.job_type} onValueChange={v => setReportForm(f => ({ ...f, job_type: v }))}>
                        <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                        <SelectContent>
                          {JOB_TYPES.map(j => <SelectItem key={j.value} value={j.value}>{j.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Employer Name</Label>
                      <Input value={reportForm.employer_name} onChange={e => setReportForm(f => ({ ...f, employer_name: e.target.value }))} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Avg Hours/Week</Label>
                        <Input type="number" value={reportForm.avg_hours_per_week} onChange={e => setReportForm(f => ({ ...f, avg_hours_per_week: e.target.value }))} />
                      </div>
                      <div>
                        <Label>Avg Wage/Hour ($)</Label>
                        <Input type="number" step="0.01" value={reportForm.avg_wage_per_hour} onChange={e => setReportForm(f => ({ ...f, avg_wage_per_hour: e.target.value }))} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={reportForm.job_coach_support} onCheckedChange={v => setReportForm(f => ({ ...f, job_coach_support: v }))} />
                      <Label>Receives Job Coach Support</Label>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Community Engagement */}
            <Card className="border-dashed">
              <CardHeader className="py-3 px-4">
                <CardTitle className="text-sm flex items-center gap-2"><Users className="h-4 w-4" /> Community Engagement</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-3">
                <div>
                  <Label>Participation Level</Label>
                  <Select value={reportForm.community_participation} onValueChange={v => setReportForm(f => ({ ...f, community_participation: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {COMMUNITY_LEVELS.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Volunteer Hours (this quarter)</Label>
                  <Input type="number" value={reportForm.volunteer_hours} onChange={e => setReportForm(f => ({ ...f, volunteer_hours: e.target.value }))} />
                </div>
              </CardContent>
            </Card>

            {/* Day Services */}
            <Card className="border-dashed">
              <CardHeader className="py-3 px-4">
                <CardTitle className="text-sm flex items-center gap-2"><Calendar className="h-4 w-4" /> Day Services</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-3">
                <div>
                  <Label>Day Service Type</Label>
                  <Select value={reportForm.day_service_type} onValueChange={v => setReportForm(f => ({ ...f, day_service_type: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                    <SelectContent>
                      {DAY_SERVICE_TYPES.map(d => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Provider Name</Label>
                  <Input value={reportForm.day_service_provider} onChange={e => setReportForm(f => ({ ...f, day_service_provider: e.target.value }))} />
                </div>
                <div>
                  <Label>Hours per Week</Label>
                  <Input type="number" value={reportForm.day_service_hours_per_week} onChange={e => setReportForm(f => ({ ...f, day_service_hours_per_week: e.target.value }))} />
                </div>
              </CardContent>
            </Card>

            {/* Transportation */}
            <Card className="border-dashed">
              <CardHeader className="py-3 px-4">
                <CardTitle className="text-sm flex items-center gap-2"><Bus className="h-4 w-4" /> Transportation</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-3">
                <div>
                  <Label>Transportation Type</Label>
                  <Select value={reportForm.transportation_type} onValueChange={v => setReportForm(f => ({ ...f, transportation_type: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                    <SelectContent>
                      {TRANSPORT_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={reportForm.transportation_barrier} onCheckedChange={v => setReportForm(f => ({ ...f, transportation_barrier: v }))} />
                  <Label>Transportation is a barrier</Label>
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            <div>
              <Label>Notes</Label>
              <Textarea value={reportForm.notes} onChange={e => setReportForm(f => ({ ...f, notes: e.target.value }))} placeholder="Any additional context for this reporting period…" rows={3} />
            </div>

            <Button onClick={() => submitReport.mutate()} disabled={submitReport.isPending} className="w-full">
              {submitReport.isPending ? "Saving…" : "Save OTS Report (Draft)"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
