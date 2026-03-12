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
import { Upload, FileText, Plus, CheckCircle, Bell, TrendingUp, Download, ExternalLink, Zap, Info } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format, differenceInDays } from "date-fns";

const ACCOUNT_TYPES = ["revolving", "installment", "mortgage", "collection", "student_loan", "auto_loan", "other"];
const ACCOUNT_STATUSES = ["current", "late", "collection", "charge-off", "paid", "closed"];

const BUREAU_DETECT_CONTENT: Record<string, RegExp[]> = {
  equifax: [/equifax/i, /eqfx/i, /EFX/i],
  experian: [/experian/i, /EXPN/i],
  transunion: [/transunion/i, /trans union/i, /TU/i],
};

const BUREAU_DETECT_FILENAME: Record<string, RegExp[]> = {
  equifax: [/equifax/i, /eqfx/i, /efx/i],
  experian: [/experian/i, /expn/i, /exp_report/i],
  transunion: [/transunion/i, /trans_union/i, /tu_report/i],
};

function detectBureauFromFilename(filename: string): string | null {
  for (const [bureau, patterns] of Object.entries(BUREAU_DETECT_FILENAME)) {
    if (patterns.some((p) => p.test(filename))) return bureau;
  }
  return null;
}

function detectBureauFromContent(content: string): string | null {
  for (const [bureau, patterns] of Object.entries(BUREAU_DETECT_CONTENT)) {
    if (patterns.some((p) => p.test(content))) return bureau;
  }
  return null;
}

const FREE_REPORT_SOURCES = [
  {
    name: "AnnualCreditReport.com",
    desc: "Official federally mandated site — free weekly reports from all 3 bureaus. The gold standard for free reports.",
    url: "https://www.annualcreditreport.com",
    bureaus: ["Equifax", "Experian", "TransUnion"],
    formats: "PDF / HTML",
    highlight: true,
    steps: [
      "Visit AnnualCreditReport.com and click \"Request your free credit reports\"",
      "Complete identity verification (name, SSN, DOB, address)",
      "Select all 3 bureaus or one at a time",
      "Choose \"Download\" or \"Print\" — select HTML for best AI parsing",
      "Save the file and upload it here",
    ],
  },
  {
    name: "Credit Karma",
    desc: "Free TransUnion & Equifax reports updated weekly, plus VantageScore 3.0 tracking.",
    url: "https://www.creditkarma.com",
    bureaus: ["TransUnion", "Equifax"],
    formats: "PDF",
    highlight: false,
    steps: [
      "Log in to Credit Karma (free account)",
      "Go to \"Credit Reports\" in the menu",
      "Select TransUnion or Equifax tab",
      "Click the download/print icon to save as PDF",
      "Upload the PDF here",
    ],
  },
  {
    name: "Experian Free",
    desc: "Free Experian report + FICO Score 8, updated monthly. Includes dark web monitoring.",
    url: "https://www.experian.com/consumer-products/free-credit-report.html",
    bureaus: ["Experian"],
    formats: "PDF",
    highlight: false,
    steps: [
      "Create a free Experian account",
      "Navigate to \"My Credit Report\"",
      "Click \"View Report\" then \"Download\" or use browser print-to-PDF",
      "Upload the PDF here",
    ],
  },
  {
    name: "Equifax Core Credit",
    desc: "Free monthly Equifax report with VantageScore 3.0 and score change alerts.",
    url: "https://www.equifax.com/personal/products/credit/free-credit-report/",
    bureaus: ["Equifax"],
    formats: "PDF",
    highlight: false,
    steps: [
      "Sign up for free myEquifax account",
      "Go to \"Get My Free Credit Report\"",
      "Download or print the report as PDF",
      "Upload the file here",
    ],
  },
  {
    name: "TransUnion Free",
    desc: "Free TransUnion report with credit lock features and identity monitoring.",
    url: "https://www.transunion.com/free-credit-report",
    bureaus: ["TransUnion"],
    formats: "PDF",
    highlight: false,
    steps: [
      "Create a free TransUnion account",
      "Navigate to \"View Credit Report\"",
      "Download or print-to-PDF",
      "Upload the file here",
    ],
  },
  {
    name: "NerdWallet",
    desc: "Free TransUnion credit report and VantageScore with weekly updates and financial recommendations.",
    url: "https://www.nerdwallet.com/lp/free-credit-score",
    bureaus: ["TransUnion"],
    formats: "PDF",
    highlight: false,
    steps: [
      "Sign up for a free NerdWallet account",
      "Go to \"Credit Score\" section",
      "Click \"View full report\" for detailed TransUnion data",
      "Use browser print-to-PDF to save",
      "Upload the PDF here",
    ],
  },
  {
    name: "Credit Union / Bank Portal",
    desc: "Most credit unions (Navy Federal, PenFed, Alliant, USAA) and major banks (Chase, BofA, Discover, Capital One) provide free FICO scores and downloadable reports through online banking.",
    url: "",
    bureaus: ["Varies"],
    formats: "PDF",
    highlight: false,
    steps: [
      "Log into your credit union or bank's online portal",
      "Look for \"Credit Score\", \"Credit Report\", or \"FICO Score\" section",
      "Download or export the report (usually PDF)",
      "If no download option, use browser print → Save as PDF",
      "Upload the file here",
    ],
  },
];

export function CreditReportImporter() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [parseProgress, setParseProgress] = useState(0);
  const [selectedBureau, setSelectedBureau] = useState("auto");
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [expandedSource, setExpandedSource] = useState<string | null>(null);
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
      let fileContent = "";
      if (ext !== "pdf") {
        fileContent = await file.text();
      }

      // Auto-detect bureau: filename first, then content
      let bureau = selectedBureau !== "auto" ? selectedBureau : null;
      if (!bureau) {
        bureau = detectBureauFromFilename(file.name);
        if (bureau) {
          toast.info(`Auto-detected bureau from filename: ${bureau.charAt(0).toUpperCase() + bureau.slice(1)}`);
        }
      }
      if (!bureau && fileContent) {
        bureau = detectBureauFromContent(fileContent);
        if (bureau) toast.info(`Auto-detected bureau from content: ${bureau.charAt(0).toUpperCase() + bureau.slice(1)}`);
      }
      if (!bureau) bureau = "equifax";

      setParseProgress(25);

      const path = `credit-reports/${user.id}/${Date.now()}_${file.name}`;
      const { error: storageError } = await supabase.storage.from("documents").upload(path, file);
      if (storageError) throw storageError;

      setParseProgress(40);

      const { data: reportData, error: insertError } = await supabase
        .from("credit_reports")
        .insert({ user_id: user.id, bureau, file_name: file.name, file_path: path, status: "uploaded" })
        .select("id")
        .single();
      if (insertError) throw insertError;

      queryClient.invalidateQueries({ queryKey: ["credit-reports"] });
      setParseProgress(50);

      // Always invoke AI parsing — edge function handles PDF via storage download
      toast.info("AI parsing in progress...");
      setParseProgress(60);

      const { data: parseResult, error: parseError } = await supabase.functions.invoke("parse-credit-report", {
        body: { 
          report_id: reportData?.id, 
          file_content: fileContent?.substring(0, 50000) || "", 
          file_type: ext, 
          bureau,
          file_path: path,
        },
      });

      setParseProgress(90);

      if (parseError) {
        console.error("Parse error:", parseError);
        toast.error("AI parsing failed — you can add accounts manually");
      } else if (parseResult?.accounts_parsed > 0) {
        toast.success(`AI extracted ${parseResult.accounts_parsed} accounts`);
        queryClient.invalidateQueries({ queryKey: ["credit-accounts"] });
      } else {
        toast.warning("No accounts found — try uploading HTML or CSV format from AnnualCreditReport.com for better results");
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

  const latestReport = reports[0];
  const daysSinceUpload = latestReport ? differenceInDays(new Date(), new Date(latestReport.created_at)) : null;
  const needsReupload = daysSinceUpload !== null && daysSinceUpload > 30;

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

      {/* Quick Upload Banner */}
      <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-sm font-semibold">Quick Upload — Auto Bureau Detection</div>
                <div className="text-xs text-muted-foreground">
                  Drop any credit report file and we'll detect the bureau from the filename and content automatically.
                </div>
              </div>
            </div>
            <label className="shrink-0">
              <Button size="sm" asChild>
                <span><Upload className="h-4 w-4 mr-1" /> Upload Report</span>
              </Button>
              <Input type="file" className="hidden" accept=".pdf,.csv,.json,.html,.txt" onChange={handleFileInput} />
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="w-full grid grid-cols-4">
          <TabsTrigger value="upload" className="text-xs"><Upload className="h-3 w-3 mr-1" /> Upload</TabsTrigger>
          <TabsTrigger value="free-reports" className="text-xs"><ExternalLink className="h-3 w-3 mr-1" /> Get Free Reports</TabsTrigger>
          <TabsTrigger value="manual" className="text-xs"><Plus className="h-3 w-3 mr-1" /> Manual / Bulk</TabsTrigger>
          <TabsTrigger value="history" className="text-xs"><FileText className="h-3 w-3 mr-1" /> History</TabsTrigger>
        </TabsList>

        {/* Upload Tab */}
        <TabsContent value="upload" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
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
                      <SelectItem value="auto">🔍 Auto-Detect from filename & content</SelectItem>
                      <SelectItem value="equifax">Equifax</SelectItem>
                      <SelectItem value="experian">Experian</SelectItem>
                      <SelectItem value="transunion">TransUnion</SelectItem>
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
                  Supports PDF, CSV, JSON, HTML, TXT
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
                    {parseProgress < 25 ? "Detecting bureau..." : parseProgress < 50 ? "Uploading..." : parseProgress < 90 ? "AI parsing accounts..." : "Complete!"}
                  </div>
                </div>
              )}

              {/* Step-by-step instructions */}
              <Card className="bg-muted/30 border-muted">
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-center gap-2 mb-3">
                    <Info className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">How to Upload</span>
                  </div>
                  <ol className="text-xs text-muted-foreground space-y-2 list-decimal pl-5">
                    <li><strong>Get your report</strong> — Use the "Get Free Reports" tab to download from any free source</li>
                    <li><strong>Save as HTML or PDF</strong> — HTML gives the best AI parsing results; PDF works too</li>
                    <li><strong>Name your file clearly</strong> — Include the bureau name (e.g., <code className="bg-muted px-1 rounded text-[10px]">equifax_report_2026.html</code>) for automatic detection</li>
                    <li><strong>Drop or browse</strong> — Drag the file above or click "Browse Files"</li>
                    <li><strong>AI parses automatically</strong> — We extract accounts, balances, statuses, and payment history</li>
                    <li><strong>Review extracted accounts</strong> — Check the Credit Overview tab for parsed results</li>
                  </ol>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Get Free Reports Tab */}
        <TabsContent value="free-reports" className="space-y-4 mt-4">
          <Card className="border-emerald-500/20 bg-emerald-500/5">
            <CardContent className="pt-4 pb-3">
              <div className="text-sm font-semibold mb-1">🆓 All reports below are 100% free — no credit card required</div>
              <div className="text-xs text-muted-foreground">
                Download your reports, then switch to the "Upload" tab to import them for AI-powered analysis.
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {FREE_REPORT_SOURCES.map((source) => {
              const isExpanded = expandedSource === source.name;
              return (
                <Card key={source.name} className={source.highlight ? "border-emerald-500/40 bg-emerald-500/5" : ""}>
                  <CardContent className="pt-4 pb-3">
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm">
                            {source.highlight && "⭐ "}{source.name}
                          </span>
                          {source.bureaus.map((b) => (
                            <Badge key={b} variant="secondary" className="text-[10px] px-1.5 py-0">{b}</Badge>
                          ))}
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">{source.formats}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{source.desc}</p>

                        {/* Expandable steps */}
                        <button
                          onClick={() => setExpandedSource(isExpanded ? null : source.name)}
                          className="text-xs text-primary mt-2 flex items-center gap-1 hover:underline"
                        >
                          {isExpanded ? "Hide steps ▲" : "Show step-by-step instructions ▼"}
                        </button>

                        {isExpanded && (
                          <ol className="text-xs text-muted-foreground mt-2 space-y-1.5 list-decimal pl-5 bg-muted/30 rounded-lg p-3">
                            {source.steps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ol>
                        )}
                      </div>

                      <div className="shrink-0">
                        {source.url ? (
                          <a href={source.url} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="outline" className="text-xs">
                              <ExternalLink className="h-3 w-3 mr-1" /> Visit
                            </Button>
                          </a>
                        ) : (
                          <Badge variant="secondary" className="text-[10px]">Check your portal</Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card className="bg-muted/30">
            <CardContent className="pt-3 pb-3">
              <div className="text-[11px] text-muted-foreground">
                💡 <strong>Pro Tip:</strong> Download as <strong>HTML</strong> when possible (AnnualCreditReport.com offers this) — our AI parser extracts more accounts from HTML than PDF. Name files with the bureau name (e.g., <code className="bg-muted px-1 rounded">experian_march_2026.html</code>) for automatic detection.
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Manual / Bulk Tab */}
        <TabsContent value="manual" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Plus className="h-4 w-4" /> Manual Account Entry
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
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
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Download className="h-4 w-4" /> Bulk CSV Import
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-xs text-muted-foreground space-y-2">
                  <p>Import multiple accounts at once from a spreadsheet. Use this CSV column format:</p>
                  <code className="block bg-muted p-2 rounded text-[10px] overflow-x-auto">account_name,account_number,account_type,account_status,balance,monthly_payment,date_opened,bureau</code>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div><strong>Account types:</strong> {ACCOUNT_TYPES.join(", ")}</div>
                    <div><strong>Statuses:</strong> {ACCOUNT_STATUSES.join(", ")}</div>
                  </div>
                </div>
                <label className="block">
                  <Button variant="outline" className="w-full" asChild>
                    <span><Download className="h-4 w-4 mr-1" /> Choose CSV File</span>
                  </Button>
                  <Input type="file" accept=".csv" className="hidden" onChange={handleBulkCSV} />
                </label>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-4 mt-4">
          {reports.length > 0 ? (
            <>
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
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p className="text-sm">No reports uploaded yet. Use the Upload or Get Free Reports tab to get started.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
