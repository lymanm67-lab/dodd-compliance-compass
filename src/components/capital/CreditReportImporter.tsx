import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, Plus, AlertCircle, CheckCircle, Clock, Bell, TrendingUp, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format, differenceInDays } from "date-fns";

const ACCOUNT_TYPES = ["revolving", "installment", "mortgage", "collection", "student_loan", "auto_loan", "other"];
const ACCOUNT_STATUSES = ["current", "late", "collection", "charge-off", "paid", "closed"];

const BUREAU_DETECT_PATTERNS: Record<string, RegExp[]> = {
  equifax: [/equifax/i, /eqfx/i, /EFX/i],
  experian: [/experian/i, /EXPN/i],
  transunion: [/transunion/i, /trans union/i, /TU/i],
};

function detectBureau(content: string): string | null {
  for (const [bureau, patterns] of Object.entries(BUREAU_DETECT_PATTERNS)) {
    if (patterns.some((p) => p.test(content))) return bureau;
  }
  return null;
}

export function CreditReportImporter() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [parseProgress, setParseProgress] = useState(0);
  const [selectedBureau, setSelectedBureau] = useState("auto");
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [manualForm, setManualForm] = useState({
    account_name: "", account_number: "", account_type: "revolving", account_status: "current",
    balance: "", monthly_payment: "", date_opened: "", bureau: "equifax",
  });

  const { data: reports = [] } = useQuery({
    queryKey: ["credit-reports", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase.from("credit_reports").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const { data: accounts = [] } = useQuery({
    queryKey: ["credit-accounts", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase.from("credit_accounts").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const processFile = useCallback(async (file: File) => {
    if (!user?.id) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    const validExts = ["pdf", "csv", "json", "html", "txt"];
    if (!validExts.includes(ext || "")) {
      toast.error("Supported: PDF, CSV, JSON, HTML, TXT");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      toast.error("File too large (max 20MB)");
      return;
    }

    setUploading(true);
    setParseProgress(10);

    try {
      // Read content for bureau detection
      let fileContent = "";
      if (ext !== "pdf") {
        fileContent = await file.text();
      }

      // Auto-detect bureau
      let bureau = selectedBureau !== "auto" ? selectedBureau : null;
      if (!bureau && fileContent) {
        bureau = detectBureau(fileContent);
        if (bureau) toast.info(`Auto-detected bureau: ${bureau.charAt(0).toUpperCase() + bureau.slice(1)}`);
      }
      if (!bureau) bureau = "equifax"; // fallback

      setParseProgress(25);

      // Upload file
      const path = `credit-reports/${user.id}/${Date.now()}_${file.name}`;
      const { error: storageError } = await supabase.storage.from("documents").upload(path, file);
      if (storageError) throw storageError;

      setParseProgress(40);

      // Create report record
      const { data: reportData, error: insertError } = await supabase
        .from("credit_reports")
        .insert({ user_id: user.id, bureau, file_name: file.name, file_path: path, status: "uploaded" })
        .select("id")
        .single();
      if (insertError) throw insertError;

      queryClient.invalidateQueries({ queryKey: ["credit-reports"] });
      setParseProgress(50);

      // AI parse for text-based files
      if (["csv", "json", "txt", "html"].includes(ext || "")) {
        toast.info("AI parsing in progress...");
        setParseProgress(60);

        const { data: parseResult, error: parseError } = await supabase.functions.invoke("parse-credit-report", {
          body: { report_id: reportData?.id, file_content: fileContent.substring(0, 50000), file_type: ext, bureau },
        });

        setParseProgress(90);

        if (parseError) {
          toast.error("AI parsing failed — add accounts manually");
        } else {
          toast.success(`AI extracted ${parseResult?.accounts_parsed || 0} accounts`);
          queryClient.invalidateQueries({ queryKey: ["credit-accounts"] });
        }
      } else {
        toast.info("PDF uploaded. For auto-parsing, also upload CSV/HTML export from AnnualCreditReport.com.");
      }

      setParseProgress(100);
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
      setTimeout(() => setParseProgress(0), 2000);
    }
  }, [user?.id, selectedBureau, queryClient]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const addManualAccount = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("Not authenticated");
      const { error } = await supabase.from("credit_accounts").insert({
        user_id: user.id,
        account_name: manualForm.account_name,
        account_number: manualForm.account_number || null,
        account_type: manualForm.account_type,
        account_status: manualForm.account_status,
        balance: manualForm.balance ? parseFloat(manualForm.balance) : null,
        monthly_payment: manualForm.monthly_payment ? parseFloat(manualForm.monthly_payment) : null,
        date_opened: manualForm.date_opened || null,
        bureau: manualForm.bureau,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Account added");
      queryClient.invalidateQueries({ queryKey: ["credit-accounts"] });
      setManualForm({ account_name: "", account_number: "", account_type: "revolving", account_status: "current", balance: "", monthly_payment: "", date_opened: "", bureau: "equifax" });
    },
    onError: (err: any) => toast.error(err.message),
  });

  const handleBulkCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;
    try {
      const text = await file.text();
      const lines = text.split("\n").filter((l) => l.trim());
      if (lines.length < 2) { toast.error("CSV must have header + data rows"); return; }

      const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
      const rows = lines.slice(1).map((line) => {
        const vals = line.split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
        const obj: any = {};
        headers.forEach((h, i) => { obj[h] = vals[i] || null; });
        return {
          user_id: user.id,
          account_name: obj.account_name || obj.creditor || obj.name || "Unknown",
          account_number: obj.account_number || obj.account_no || null,
          account_type: obj.account_type || obj.type || "other",
          account_status: obj.account_status || obj.status || "current",
          balance: obj.balance ? parseFloat(obj.balance.replace(/[$,]/g, "")) : null,
          monthly_payment: obj.monthly_payment ? parseFloat(obj.monthly_payment.replace(/[$,]/g, "")) : null,
          date_opened: obj.date_opened || null,
          bureau: obj.bureau || "equifax",
        };
      });

      const { error } = await supabase.from("credit_accounts").insert(rows);
      if (error) throw error;
      toast.success(`Imported ${rows.length} accounts from spreadsheet`);
      queryClient.invalidateQueries({ queryKey: ["credit-accounts"] });
      setShowBulkImport(false);
    } catch (err: any) {
      toast.error(err.message || "Import failed");
    }
  };

  // Re-upload monitoring
  const latestReport = reports[0];
  const daysSinceUpload = latestReport ? differenceInDays(new Date(), new Date(latestReport.created_at)) : null;
  const needsReupload = daysSinceUpload !== null && daysSinceUpload > 30;

  // Score tracking over time
  const reportsByMonth = reports.reduce((acc: Record<string, number>, r: any) => {
    const month = format(new Date(r.created_at), "MMM yyyy");
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Re-upload reminder */}
      {needsReupload && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="pt-4 flex items-center gap-3">
            <Bell className="h-5 w-5 text-amber-400 shrink-0" />
            <div className="flex-1">
              <div className="text-sm font-medium">Time to refresh your credit report</div>
              <div className="text-xs text-muted-foreground">Last upload was {daysSinceUpload} days ago. Re-upload to track changes and score progress.</div>
            </div>
            <label>
              <Button size="sm" asChild><span><Upload className="h-4 w-4 mr-1" /> Upload New</span></Button>
              <Input type="file" className="hidden" accept=".pdf,.csv,.json,.html,.txt" onChange={handleFileInput} />
            </label>
          </CardContent>
        </Card>
      )}

      {/* Free Credit Report Sources */}
      <Card className="border-emerald-500/20 bg-emerald-500/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            🆓 Get Your Free Credit Reports
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Download your reports for free from these sources, then upload them here for AI-powered analysis.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              {
                name: "AnnualCreditReport.com",
                desc: "Official federally mandated site — free weekly reports from all 3 bureaus",
                url: "https://www.annualcreditreport.com",
                bureaus: ["Equifax", "Experian", "TransUnion"],
                format: "PDF / HTML",
                highlight: true,
              },
              {
                name: "Credit Karma",
                desc: "Free TransUnion & Equifax reports + VantageScore updates",
                url: "https://www.creditkarma.com",
                bureaus: ["TransUnion", "Equifax"],
                format: "PDF",
                highlight: false,
              },
              {
                name: "Experian Free",
                desc: "Free Experian report + FICO Score 8 — updated monthly",
                url: "https://www.experian.com/consumer-products/free-credit-report.html",
                bureaus: ["Experian"],
                format: "PDF",
                highlight: false,
              },
              {
                name: "Equifax Core Credit",
                desc: "Free monthly Equifax report with score tracking",
                url: "https://www.equifax.com/personal/products/credit/free-credit-report/",
                bureaus: ["Equifax"],
                format: "PDF",
                highlight: false,
              },
              {
                name: "TransUnion Free",
                desc: "Free TransUnion report — can also freeze/unfreeze credit",
                url: "https://www.transunion.com/free-credit-report",
                bureaus: ["TransUnion"],
                format: "PDF",
                highlight: false,
              },
              {
                name: "Your Credit Union / Bank",
                desc: "Many credit unions (e.g., Navy Federal, PenFed, Alliant) and banks offer free FICO scores and downloadable credit reports through online banking",
                url: "",
                bureaus: ["Varies"],
                format: "PDF",
                highlight: false,
              },
            ].map((source) => (
              <div
                key={source.name}
                className={`p-3 rounded-lg border text-xs space-y-1 ${source.highlight ? "border-emerald-500/40 bg-emerald-500/10" : "border-border"}`}
              >
                <div className="font-semibold text-sm flex items-center gap-1">
                  {source.highlight && <span>⭐</span>}
                  {source.name}
                </div>
                <p className="text-muted-foreground leading-relaxed">{source.desc}</p>
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  {source.bureaus.map((b) => (
                    <Badge key={b} variant="secondary" className="text-[10px] px-1.5 py-0">{b}</Badge>
                  ))}
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">{source.format}</Badge>
                </div>
                {source.url && (
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-primary underline text-[11px] inline-block mt-1">
                    Visit Site →
                  </a>
                )}
              </div>
            ))}
          </div>
          <div className="text-[11px] text-muted-foreground bg-muted/50 p-2 rounded">
            💡 <strong>Pro Tip:</strong> Download as <strong>HTML</strong> when possible (AnnualCreditReport.com offers this) — our AI parser extracts more accounts from HTML than PDF. For credit union reports, look for "Download Report" or "Export" in your online banking portal.
          </div>
        </CardContent>
      </Card>

      {/* Upload Zone */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Upload className="h-5 w-5 text-emerald-400" />
            Upload Credit Report
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Label>Bureau (or Auto-Detect)</Label>
              <Select value={selectedBureau} onValueChange={setSelectedBureau}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">🔍 Auto-Detect</SelectItem>
                  <SelectItem value="equifax">Equifax</SelectItem>
                  <SelectItem value="experian">Experian</SelectItem>
                  <SelectItem value="transunion">TransUnion</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Source</Label>
              <Select defaultValue="bureau">
                <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bureau">Bureau Direct</SelectItem>
                  <SelectItem value="annualcreditreport">AnnualCreditReport.com</SelectItem>
                  <SelectItem value="creditkarma">Credit Karma</SelectItem>
                  <SelectItem value="creditunion">Credit Union / Bank</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
          >
            <Upload className={`h-10 w-10 mx-auto mb-3 ${dragOver ? "text-primary" : "text-muted-foreground"}`} />
            <div className="text-sm font-medium mb-1">
              {uploading ? "Processing..." : "Drag & drop your credit report here"}
            </div>
            <div className="text-xs text-muted-foreground mb-3">
              PDF, CSV, JSON, HTML, TXT — from any source above
            </div>
            {!uploading && (
              <label>
                <Button size="sm" variant="outline" asChild><span>Browse Files</span></Button>
                <Input type="file" className="hidden" accept=".pdf,.csv,.json,.html,.txt" onChange={handleFileInput} />
              </label>
            )}
          </div>

          {parseProgress > 0 && (
            <div className="space-y-1">
              <Progress value={parseProgress} className="h-2" />
              <div className="text-xs text-muted-foreground text-center">
                {parseProgress < 50 ? "Uploading..." : parseProgress < 90 ? "AI parsing accounts..." : "Complete!"}
              </div>
            </div>
          )}

          {/* Quick actions */}
          <div className="flex gap-2 flex-wrap">
            <Dialog open={showManualEntry} onOpenChange={setShowManualEntry}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline"><Plus className="h-4 w-4 mr-1" /> Manual Entry</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add Account Manually</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Account Name *</Label>
                      <Input value={manualForm.account_name} onChange={(e) => setManualForm({ ...manualForm, account_name: e.target.value })} placeholder="e.g., Chase Visa" />
                    </div>
                    <div>
                      <Label className="text-xs">Account Number</Label>
                      <Input value={manualForm.account_number} onChange={(e) => setManualForm({ ...manualForm, account_number: e.target.value })} placeholder="XXXX-1234" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Type</Label>
                      <Select value={manualForm.account_type} onValueChange={(v) => setManualForm({ ...manualForm, account_type: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{ACCOUNT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Status</Label>
                      <Select value={manualForm.account_status} onValueChange={(v) => setManualForm({ ...manualForm, account_status: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{ACCOUNT_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Balance ($)</Label>
                      <Input type="number" value={manualForm.balance} onChange={(e) => setManualForm({ ...manualForm, balance: e.target.value })} placeholder="0.00" />
                    </div>
                    <div>
                      <Label className="text-xs">Monthly Payment ($)</Label>
                      <Input type="number" value={manualForm.monthly_payment} onChange={(e) => setManualForm({ ...manualForm, monthly_payment: e.target.value })} placeholder="0.00" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Date Opened</Label>
                      <Input type="date" value={manualForm.date_opened} onChange={(e) => setManualForm({ ...manualForm, date_opened: e.target.value })} />
                    </div>
                    <div>
                      <Label className="text-xs">Bureau</Label>
                      <Select value={manualForm.bureau} onValueChange={(v) => setManualForm({ ...manualForm, bureau: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="equifax">Equifax</SelectItem>
                          <SelectItem value="experian">Experian</SelectItem>
                          <SelectItem value="transunion">TransUnion</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button onClick={() => addManualAccount.mutate()} disabled={!manualForm.account_name || addManualAccount.isPending} className="w-full">
                    Add Account
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={showBulkImport} onOpenChange={setShowBulkImport}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline"><Download className="h-4 w-4 mr-1" /> Bulk CSV Import</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Bulk Import from Spreadsheet</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p className="font-semibold">CSV Format (column headers):</p>
                    <code className="block bg-muted p-2 rounded text-[10px]">account_name,account_number,account_type,account_status,balance,monthly_payment,date_opened,bureau</code>
                    <p>Account types: {ACCOUNT_TYPES.join(", ")}</p>
                    <p>Statuses: {ACCOUNT_STATUSES.join(", ")}</p>
                  </div>
                  <Input type="file" accept=".csv" onChange={handleBulkCSV} />
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Upload History */}
      {reports.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="h-4 w-4" /> Upload History ({reports.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File</TableHead>
                  <TableHead>Bureau</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Accounts</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((r: any) => {
                  const parsedCount = (r.parsed_data as any)?.account_count || 0;
                  return (
                    <TableRow key={r.id}>
                      <TableCell className="text-sm">{r.file_name}</TableCell>
                      <TableCell className="text-xs capitalize">{r.bureau}</TableCell>
                      <TableCell>
                        <Badge variant={r.status === "parsed" ? "default" : "secondary"} className="text-xs">
                          {r.status === "parsed" ? <><CheckCircle className="h-3 w-3 mr-1" /> Parsed</> : r.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">{format(new Date(r.created_at), "MMM d, yyyy")}</TableCell>
                      <TableCell className="text-xs">{parsedCount > 0 ? `${parsedCount} extracted` : "—"}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Monitoring Stats */}
      {reports.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-cyan-400" /> Report Monitoring
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{reports.length}</div>
                <div className="text-xs text-muted-foreground">Reports Uploaded</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{accounts.length}</div>
                <div className="text-xs text-muted-foreground">Accounts Tracked</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{Object.keys(reportsByMonth).length}</div>
                <div className="text-xs text-muted-foreground">Months Monitored</div>
              </div>
            </div>
            <div className="mt-4 text-xs text-muted-foreground">
              <p className="font-semibold mb-1">💡 Tips for credit monitoring:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>Download free reports from <a href="https://www.annualcreditreport.com" target="_blank" className="text-primary underline">AnnualCreditReport.com</a> (weekly)</li>
                <li>Upload reports monthly to track account changes and dispute progress</li>
                <li>Compare account balances across uploads to verify dispute outcomes</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
