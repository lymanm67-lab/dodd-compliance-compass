import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, FileBarChart, Download, ArrowLeft, Play, Clock, Trash2, Copy } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";


const DATA_SOURCES = [
  { value: "billing_claims", label: "Billing Claims", columns: ["claim_number", "service_code", "service_date_start", "service_date_end", "billed_amount", "paid_amount", "status", "mco_name", "denial_reason"] },
  { value: "evv_visits", label: "EVV Visits", columns: ["staff_name", "client_name", "clock_in", "clock_out", "duration", "location", "status", "gps_verified"] },
  { value: "staff_certifications", label: "Staff Certifications", columns: ["staff_name", "certification_name", "issue_date", "expiry_date", "status", "is_required"] },
  { value: "compliance_events", label: "Compliance Events", columns: ["title", "event_date", "event_type", "status", "description", "is_recurring"] },
  { value: "agency_financials", label: "Financial Snapshots", columns: ["snapshot_date", "monthly_revenue", "monthly_operating_expenses", "cash_reserves", "claims_submitted", "claims_approved", "claims_denied"] },
  { value: "referral_pipeline", label: "Referral Pipeline", columns: ["client_name", "service_type", "status", "referred_date", "source", "estimated_monthly_revenue"] },
];

interface SavedReport {
  id: string;
  name: string;
  description: string | null;
  report_type: string;
  data_source: string;
  columns: string[];
  filters: Array<{ field: string; operator: string; value: string }>;
  sort_by: string | null;
  sort_direction: string;
  is_scheduled: boolean;
  schedule_frequency: string | null;
  last_run_at: string | null;
  created_at: string;
}

export default function ReportBuilderPage() {
  const { liveMode } = useLiveMode("livedemo:report-builder");
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("builder");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewRows, setPreviewRows] = useState<Record<string, any>[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Builder state
  const [reportName, setReportName] = useState("");
  const [dataSource, setDataSource] = useState("");
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("");
  const [sortDir, setSortDir] = useState("asc");
  const [reportType, setReportType] = useState("table");

  const { data: savedReports = [], isLoading } = useQuery({
    queryKey: ["custom-reports"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("custom_reports")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []).map(r => ({
        ...r,
        columns: Array.isArray(r.columns) ? r.columns : [],
        filters: Array.isArray(r.filters) ? r.filters : [],
      })) as unknown as SavedReport[];
    },
    enabled: !!user,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("custom_reports").insert({
        user_id: user!.id,
        name: reportName,
        data_source: dataSource,
        columns: selectedColumns,
        filters: [],
        sort_by: sortBy || null,
        sort_direction: sortDir,
        report_type: reportType,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["custom-reports"] });
      toast.success("Report saved");
      setReportName("");
      setDataSource("");
      setSelectedColumns([]);
      setIsDialogOpen(false);
    },
    onError: () => toast.error("Failed to save report"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("custom_reports").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["custom-reports"] });
      toast.success("Report deleted");
    },
  });

  const availableColumns = DATA_SOURCES.find(ds => ds.value === dataSource)?.columns || [];

  const toggleColumn = (col: string) => {
    setSelectedColumns(prev => prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]);
  };

  const handlePreview = async () => {
    if (!dataSource || selectedColumns.length === 0) return;
    setPreviewLoading(true);
    setPreviewOpen(true);
    try {
      let query = supabase.from(dataSource as any).select(selectedColumns.join(","));
      if (sortBy) query = query.order(sortBy, { ascending: sortDir === "asc" });
      const { data, error } = await query.limit(25);
      if (error) throw error;
      setPreviewRows((data as any[]) || []);
    } catch (err: any) {
      toast.error(err?.message || "Preview failed");
      setPreviewRows([]);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleExportCSV = (report: SavedReport) => {
    const headers = report.columns.join(",");
    const csvContent = `${headers}\nSample data export - connect to live data for actual results`;
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.name.replace(/\s+/g, "_")}_${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported as CSV");
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:report-builder" />
      </div>
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Report Builder</h1>
          <p className="text-muted-foreground">Create custom reports from your agency data</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <FileBarChart className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{savedReports.length}</p><p className="text-xs text-muted-foreground">Saved Reports</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Play className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{DATA_SOURCES.length}</p><p className="text-xs text-muted-foreground">Data Sources</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Download className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">CSV/PDF</p><p className="text-xs text-muted-foreground">Export Formats</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Clock className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">Auto</p><p className="text-xs text-muted-foreground">Scheduled Reports</p></div>
        </CardContent></Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="builder">Build Report</TabsTrigger>
          <TabsTrigger value="saved">Saved Reports ({savedReports.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="builder" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>New Report</CardTitle>
              <CardDescription>Select a data source and choose the columns you want to include</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Report Name *</Label>
                  <Input value={reportName} onChange={e => setReportName(e.target.value)} placeholder="e.g. Monthly Claims Summary" />
                </div>
                <div className="space-y-2">
                  <Label>Data Source *</Label>
                  <Select value={dataSource} onValueChange={v => { setDataSource(v); setSelectedColumns([]); setSortBy(""); }}>
                    <SelectTrigger><SelectValue placeholder="Choose a data source" /></SelectTrigger>
                    <SelectContent>
                      {DATA_SOURCES.map(ds => <SelectItem key={ds.value} value={ds.value}>{ds.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {dataSource && (
                <>
                  <div className="space-y-3">
                    <Label>Columns to Include</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {availableColumns.map(col => (
                        <div key={col} className="flex items-center gap-2 p-2 rounded-md border hover:bg-muted/50 cursor-pointer" onClick={() => toggleColumn(col)}>
                          <Checkbox checked={selectedColumns.includes(col)} />
                          <span className="text-sm capitalize">{col.replace(/_/g, " ")}</span>
                        </div>
                      ))}
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setSelectedColumns([...availableColumns])}>Select All</Button>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Sort By</Label>
                      <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                        <SelectContent>
                          {selectedColumns.map(col => <SelectItem key={col} value={col}>{col.replace(/_/g, " ")}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Direction</Label>
                      <Select value={sortDir} onValueChange={setSortDir}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="asc">Ascending</SelectItem>
                          <SelectItem value="desc">Descending</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Report Type</Label>
                      <Select value={reportType} onValueChange={setReportType}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="table">Table</SelectItem>
                          <SelectItem value="summary">Summary</SelectItem>
                          <SelectItem value="chart">Chart</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" disabled={!dataSource || selectedColumns.length === 0} onClick={handlePreview}>
                  <Play className="h-4 w-4 mr-2" />Preview
                </Button>
                <Button disabled={!reportName || !dataSource || selectedColumns.length === 0 || saveMutation.isPending} onClick={() => saveMutation.mutate()}>
                  {saveMutation.isPending ? "Saving..." : "Save Report"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="saved">
          <Card>
            <CardContent className="pt-6">
              {savedReports.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FileBarChart className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p className="text-lg font-medium">No saved reports</p>
                  <p className="text-sm">Build your first custom report above.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Report Name</TableHead>
                      <TableHead>Data Source</TableHead>
                      <TableHead>Columns</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="w-[120px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {savedReports.map(report => (
                      <TableRow key={report.id}>
                        <TableCell className="font-medium">{report.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {DATA_SOURCES.find(ds => ds.value === report.data_source)?.label || report.data_source}
                          </Badge>
                        </TableCell>
                        <TableCell>{report.columns.length} fields</TableCell>
                        <TableCell><Badge variant="secondary">{report.report_type}</Badge></TableCell>
                        <TableCell className="text-sm text-foreground">{format(new Date(report.created_at), "MMM d, yyyy")}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => handleExportCSV(report)} title="Export CSV">
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(report.id)} title="Delete">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-5xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Preview — {DATA_SOURCES.find(d => d.value === dataSource)?.label}</DialogTitle>
          </DialogHeader>
          <div className="overflow-auto flex-1">
            {previewLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading preview…</div>
            ) : previewRows.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p className="font-medium">No data found</p>
                <p className="text-sm">Add records to this data source to see results.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    {selectedColumns.map(col => (
                      <TableHead key={col} className="capitalize">{col.replace(/_/g, " ")}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previewRows.map((row, i) => (
                    <TableRow key={i}>
                      {selectedColumns.map(col => (
                        <TableCell key={col} className="text-sm">
                          {row[col] === null || row[col] === undefined ? "—" : String(row[col])}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
          <p className="text-xs text-muted-foreground pt-2 border-t">Showing up to 25 rows. Save & export for full results.</p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
