import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ConsultingClientAdmin } from "@/components/ConsultingClientAdmin";
import { SEOReviewAlert, SEOMaintenanceCard } from "@/components/admin/SEOReviewAlert";
import { DODDChangesAdmin } from "@/components/admin/DODDChangesAdmin";
import { AdminInviteManager } from "@/components/admin/AdminInviteManager";
import { CoachingPDFManager } from "@/components/admin/CoachingPDFManager";
import { TrainingVideosAdmin } from "@/components/admin/TrainingVideosAdmin";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { 
  Users, 
  Download, 
  Search, 
  Mail, 
  Building2,
  Calendar,
  ArrowUpDown,
  Send,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Circle,
  LogOut,
  BarChart3,
  TrendingUp,
  Filter,
  Globe,
  FileText
} from "lucide-react";

interface Lead {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  agency_name: string;
  job_title: string | null;
  phone: string | null;
  created_at: string;
  assessmentResults?: AssessmentResult[];
}

interface AssessmentResult {
  id: string;
  domain_id: string;
  status: string;
  created_at: string;
}

type StatusFilter = "all" | "green" | "yellow" | "red" | "no-results";

export default function AdminPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [sendingEmail, setSendingEmail] = useState<string | null>(null);

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out successfully");
    navigate("/");
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      
      const { data: leadsData, error: leadsError } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });

      if (leadsError) throw leadsError;

      const { data: resultsData, error: resultsError } = await supabase
        .from("assessment_results")
        .select("*");

      if (resultsError) throw resultsError;

      const leadsWithResults = (leadsData || []).map(lead => ({
        ...lead,
        assessmentResults: (resultsData || []).filter(r => r.lead_id === lead.id),
      }));

      setLeads(leadsWithResults);
    } catch (error: any) {
      console.error("Error fetching leads:", error);
      toast.error("Failed to load leads");
    } finally {
      setLoading(false);
    }
  };

  const getOverallStatus = (results: AssessmentResult[] | undefined): StatusFilter => {
    if (!results || results.length === 0) return "no-results";
    
    const hasRed = results.some(r => r.status === "red");
    const hasYellow = results.some(r => r.status === "yellow");
    
    if (hasRed) return "red";
    if (hasYellow) return "yellow";
    return "green";
  };

  const filteredLeads = useMemo(() => {
    let filtered = leads;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(lead =>
        lead.first_name.toLowerCase().includes(query) ||
        lead.last_name.toLowerCase().includes(query) ||
        lead.email.toLowerCase().includes(query) ||
        lead.agency_name.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(lead => getOverallStatus(lead.assessmentResults) === statusFilter);
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });

    return filtered;
  }, [leads, searchQuery, statusFilter, sortOrder]);

  const sendFollowUpEmail = async (lead: Lead) => {
    try {
      setSendingEmail(lead.id);
      
      const status = getOverallStatus(lead.assessmentResults);
      const results = lead.assessmentResults || [];
      
      const greenCount = results.filter(r => r.status === "green").length;
      const yellowCount = results.filter(r => r.status === "yellow").length;
      const redCount = results.filter(r => r.status === "red").length;

      const response = await supabase.functions.invoke("send-notification", {
        body: {
          to: lead.email,
          firstName: lead.first_name,
          type: status === "no-results" ? "followup" : "results",
          data: {
            greenCount,
            yellowCount,
            redCount,
            agencyName: lead.agency_name,
          },
        },
      });

      if (response.error) throw response.error;

      toast.success(`Email sent to ${lead.email}`);
    } catch (error: any) {
      console.error("Error sending email:", error);
      toast.error(`Failed to send email: ${error.message}`);
    } finally {
      setSendingEmail(null);
    }
  };

  const exportToCSV = () => {
    const headers = ["First Name", "Last Name", "Email", "Agency", "Job Title", "Phone", "Status", "Date"];
    
    const rows = filteredLeads.map(lead => [
      lead.first_name,
      lead.last_name,
      lead.email,
      lead.agency_name,
      lead.job_title || "",
      lead.phone || "",
      getOverallStatus(lead.assessmentResults),
      new Date(lead.created_at).toLocaleDateString(),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `leads-export-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();

    toast.success("Leads exported successfully");
  };

  const statusBadge = (status: StatusFilter) => {
    switch (status) {
      case "green":
        return (
          <Badge className="bg-[hsl(var(--traffic-green))] text-white">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            On Track
          </Badge>
        );
      case "yellow":
        return (
          <Badge className="bg-[hsl(var(--traffic-yellow))] text-foreground">
            <Circle className="h-3 w-3 mr-1" />
            Needs Attention
          </Badge>
        );
      case "red":
        return (
          <Badge className="bg-[hsl(var(--traffic-red))] text-white">
            <AlertCircle className="h-3 w-3 mr-1" />
            Action Required
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-muted-foreground">
            No Results
          </Badge>
        );
    }
  };

  const stats = useMemo(() => {
    const total = leads.length;
    const withResults = leads.filter(l => l.assessmentResults && l.assessmentResults.length > 0).length;
    const greenLeads = leads.filter(l => getOverallStatus(l.assessmentResults) === "green").length;
    const yellowLeads = leads.filter(l => getOverallStatus(l.assessmentResults) === "yellow").length;
    const redLeads = leads.filter(l => getOverallStatus(l.assessmentResults) === "red").length;
    
    return { total, withResults, greenLeads, yellowLeads, redLeads };
  }, [leads]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">
                Admin Command Center
              </h1>
              <p className="text-muted-foreground mt-1">
                Logged in as {user?.email}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={fetchLeads} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button onClick={exportToCSV} disabled={filteredLeads.length === 0}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              <Button variant="outline" onClick={handleSignOut} className="text-destructive hover:text-destructive">
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>

          {/* SEO Review Alert */}
          <SEOReviewAlert />

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.total}</p>
                    <p className="text-xs text-muted-foreground">Total Leads</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[hsl(var(--traffic-green))]/10 flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 text-[hsl(var(--traffic-green))]" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.greenLeads}</p>
                    <p className="text-xs text-muted-foreground">On Track</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[hsl(var(--traffic-yellow))]/10 flex items-center justify-center">
                    <Circle className="h-5 w-5 text-[hsl(var(--traffic-yellow))]" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.yellowLeads}</p>
                    <p className="text-xs text-muted-foreground">Needs Attention</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[hsl(var(--traffic-red))]/10 flex items-center justify-center">
                    <AlertCircle className="h-5 w-5 text-[hsl(var(--traffic-red))]" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.redLeads}</p>
                    <p className="text-xs text-muted-foreground">Action Required</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.withResults}</p>
                    <p className="text-xs text-muted-foreground">Completed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            <Link to="/admin/analytics">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <TrendingUp className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">Consultation Analytics</p>
                      <p className="text-xs text-muted-foreground">View consultation data</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link to="/admin/leads">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <p className="font-semibold">Lead Management</p>
                      <p className="text-xs text-muted-foreground">Detailed lead view</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link to="/admin/ab-testing">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                      <BarChart3 className="h-5 w-5 text-secondary-foreground" />
                    </div>
                    <div>
                      <p className="font-semibold">A/B Testing</p>
                      <p className="text-xs text-muted-foreground">Experiment results & stats</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link to="/admin/funnel">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-violet-500/10 flex items-center justify-center">
                      <Filter className="h-5 w-5 text-violet-400" />
                    </div>
                    <div>
                      <p className="font-semibold">Conversion Funnel</p>
                      <p className="text-xs text-muted-foreground">Track drop-off & optimize</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link to="/admin/email-analytics">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer border-emerald-500/30">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                      <Mail className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-semibold">Email Analytics</p>
                      <p className="text-xs text-muted-foreground">Opens, clicks & A/B tests</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link to="/admin/expansion">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer border-sky-500/30">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-sky-500/10 flex items-center justify-center">
                      <Globe className="h-5 w-5 text-sky-400" />
                    </div>
                    <div>
                      <p className="font-semibold">Multi-State Expansion</p>
                      <p className="text-xs text-muted-foreground">Manage state rollout & waitlists</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link to="/admin/landing-pages">
              <Card className="hover:border-primary/50 transition-colors cursor-pointer border-purple-500/30">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-purple-400" />
                    </div>
                    <div>
                      <p className="font-semibold">SEO Landing Pages</p>
                      <p className="text-xs text-muted-foreground">Provider-specific pages & keywords</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by name, email, or agency..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="green">On Track</SelectItem>
                    <SelectItem value="yellow">Needs Attention</SelectItem>
                    <SelectItem value="red">Action Required</SelectItem>
                    <SelectItem value="no-results">No Results</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                >
                  <ArrowUpDown className="h-4 w-4 mr-2" />
                  {sortOrder === "desc" ? "Newest First" : "Oldest First"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Leads Table */}
          <Card>
            <CardHeader>
              <CardTitle>Leads ({filteredLeads.length})</CardTitle>
              <CardDescription>
                View and manage all compliance snapshot leads
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-12">
                  <RefreshCw className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                  <p className="text-muted-foreground mt-4">Loading leads...</p>
                </div>
              ) : filteredLeads.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground/50" />
                  <p className="text-muted-foreground mt-4">No leads found</p>
                  <p className="text-sm text-muted-foreground">
                    {searchQuery || statusFilter !== "all"
                      ? "Try adjusting your filters"
                      : "Leads will appear here when users complete the assessment"}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Agency</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLeads.map((lead) => (
                        <TableRow key={lead.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">
                                {lead.first_name} {lead.last_name}
                              </p>
                              {lead.job_title && (
                                <p className="text-xs text-muted-foreground">
                                  {lead.job_title}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <a 
                              href={`mailto:${lead.email}`} 
                              className="text-primary hover:underline flex items-center gap-1"
                            >
                              <Mail className="h-3 w-3" />
                              {lead.email}
                            </a>
                          </TableCell>
                          <TableCell>{lead.agency_name}</TableCell>
                          <TableCell>
                            {statusBadge(getOverallStatus(lead.assessmentResults))}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              {new Date(lead.created_at).toLocaleDateString()}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => sendFollowUpEmail(lead)}
                              disabled={sendingEmail === lead.id}
                            >
                              {sendingEmail === lead.id ? (
                                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                              ) : (
                                <Send className="h-3 w-3 mr-1" />
                              )}
                              Send Email
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Admin Invitations */}
          <AdminInviteManager />

          {/* Coaching Training PDFs */}
          <CoachingPDFManager />

          {/* Consulting Clients Section */}
          <ConsultingClientAdmin />

          {/* Training Videos Admin */}
          <TrainingVideosAdmin />

          {/* DODD Changes Admin */}
          <DODDChangesAdmin />
        </div>
      </main>
    </div>
  );
}
