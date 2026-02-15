import { useState, useRef } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { validateCSV, IMPORT_VALIDATION_RULES } from "@/lib/csvValidation";
import {
  Upload,
  FileSpreadsheet,
  Users,
  ShieldCheck,
  Download,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  X,
  FileText,
} from "lucide-react";

type ImportType = "clients" | "staff" | "certifications" | "consultant_clients";

interface ImportResult {
  total: number;
  success: number;
  errors: string[];
}

const templates: Record<ImportType, { headers: string[]; sample: string[][] }> = {
  clients: {
    headers: ["first_name", "last_name", "medicaid_id", "date_of_birth", "phone", "address", "city", "state", "zip_code"],
    sample: [["Jane", "Doe", "OH12345678", "1985-03-15", "614-555-0100", "123 Main St", "Columbus", "OH", "43215"]],
  },
  staff: {
    headers: ["first_name", "last_name", "employee_id", "email", "phone", "hire_date", "hourly_rate"],
    sample: [["John", "Smith", "EMP001", "john@example.com", "614-555-0200", "2024-01-15", "18.50"]],
  },
  certifications: {
    headers: ["staff_name", "certification_name", "issue_date", "expiration_date", "certification_number"],
    sample: [["John Smith", "CPR/First Aid", "2024-06-01", "2026-06-01", "CERT-12345"]],
  },
  consultant_clients: {
    headers: ["agency_name", "contact_name", "contact_email", "contact_phone", "provider_type", "status", "pipeline_stage", "compliance_score", "revenue", "notes"],
    sample: [["Sunrise Care Services", "Jane Smith", "jane@sunrise.com", "614-555-0300", "group_home", "active", "contracted", "85", "3500", "Existing client since 2023"]],
  },
};

function downloadTemplate(type: ImportType) {
  const template = templates[type];
  const csv = [template.headers.join(","), ...template.sample.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `focusos_${type}_template.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function parseCSV(text: string): string[][] {
  return text
    .trim()
    .split("\n")
    .map((line) =>
      line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""))
    );
}

export default function BulkImportPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<ImportType>("clients");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string[][] | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setResult(null);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const rows = parseCSV(text);
      setPreview(rows.slice(0, 6)); // headers + 5 rows
    };
    reader.readAsText(f);
  };

  const handleImport = async () => {
    if (!user || !file) return;

    // Run validation first
    const text = await file.text();
    const rows = parseCSV(text);
    const headers = rows[0];
    const dataRows = rows.slice(1).filter((r) => r.some((c) => c));
    
    const validation = validateCSV(headers, dataRows, activeTab);
    if (validation.totalErrors > 0) {
      const allErrors = validation.rowResults.flatMap(r => r.errors);
      setResult({ total: dataRows.length, success: 0, errors: allErrors.slice(0, 20) });
      toast.error(`${validation.totalErrors} validation errors found — fix them before importing`);
      return;
    }
    if (validation.totalWarnings > 0) {
      toast.warning(`${validation.totalWarnings} warnings found — proceeding with import`);
    }

    setImporting(true);
    setResult(null);

    try {
      let success = 0;
      const errors: string[] = [];

      for (let i = 0; i < dataRows.length; i++) {
        const row = dataRows[i];
        try {
          const record: Record<string, string> = {};
          headers.forEach((h, idx) => {
            record[h] = row[idx] || "";
          });

          if (activeTab === "clients") {
            const { error } = await supabase.from("evv_clients").insert({
              user_id: user.id,
              first_name: record.first_name,
              last_name: record.last_name,
              medicaid_id: record.medicaid_id || null,
              date_of_birth: record.date_of_birth || null,
              phone: record.phone || null,
              address: record.address || null,
              city: record.city || null,
              state: record.state || null,
              zip_code: record.zip_code || null,
            });
            if (error) throw error;
          } else if (activeTab === "staff") {
            const { error } = await supabase.from("evv_caregivers").insert({
              user_id: user.id,
              first_name: record.first_name,
              last_name: record.last_name,
              employee_id: record.employee_id || null,
              email: record.email || null,
              phone: record.phone || null,
              hire_date: record.hire_date || null,
              hourly_rate: record.hourly_rate ? parseFloat(record.hourly_rate) : null,
            });
            if (error) throw error;
          } else if (activeTab === "certifications") {
            // Insert into certification types if needed
            const { error } = await supabase.from("compliance_events").insert({
              user_id: user.id,
              title: `${record.staff_name} - ${record.certification_name}`,
              event_date: record.expiration_date || new Date().toISOString().split("T")[0],
              event_type: "certification",
              description: `Cert #${record.certification_number || "N/A"}, Issued: ${record.issue_date || "N/A"}`,
              status: "upcoming",
            });
            if (error) throw error;
          } else if (activeTab === "consultant_clients") {
            const { error } = await supabase.from("consultant_client_records").insert({
              user_id: user.id,
              agency_name: record.agency_name,
              contact_name: record.contact_name,
              contact_email: record.contact_email || null,
              contact_phone: record.contact_phone || null,
              provider_type: record.provider_type || "group_home",
              status: record.status || "active",
              pipeline_stage: record.pipeline_stage || "lead",
              compliance_score: record.compliance_score ? parseInt(record.compliance_score) : 0,
              revenue: record.revenue ? parseFloat(record.revenue) : 0,
              notes: record.notes || null,
            });
            if (error) throw error;
          }
          success++;
        } catch (err: any) {
          errors.push(`Row ${i + 2}: ${err.message || "Unknown error"}`);
        }
      }

      setResult({ total: dataRows.length, success, errors });
      if (success > 0) toast.success(`Imported ${success} records successfully`);
      if (errors.length > 0) toast.error(`${errors.length} rows had errors`);
    } catch (err) {
      toast.error("Import failed");
    }

    setImporting(false);
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const tabConfig: Record<ImportType, { icon: React.ElementType; label: string; color: string }> = {
    clients: { icon: Users, label: "Clients", color: "from-blue-500 to-indigo-600" },
    staff: { icon: Users, label: "Staff", color: "from-emerald-500 to-teal-600" },
    certifications: { icon: ShieldCheck, label: "Certifications", color: "from-purple-500 to-violet-600" },
    consultant_clients: { icon: FileSpreadsheet, label: "Consulting", color: "from-cyan-500 to-blue-600" },
  };

  return (
    <Layout>
      <div className="py-6 px-4">
        <PageSEOConfig page="bulkImport" />
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
              <FileSpreadsheet className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Bulk Import</h1>
              <p className="text-sm text-muted-foreground">Import clients, staff, and certifications from CSV files</p>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as ImportType); clearFile(); }}>
            <TabsList className="grid grid-cols-4 w-full mb-4">
              {(Object.entries(tabConfig) as [ImportType, typeof tabConfig.clients][]).map(([key, cfg]) => (
                <TabsTrigger key={key} value={key} className="gap-1.5">
                  <cfg.icon className="h-4 w-4" />
                  {cfg.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {(["clients", "staff", "certifications", "consultant_clients"] as ImportType[]).map((type) => (
              <TabsContent key={type} value={type} className="space-y-4">
                {/* Download Template */}
                <Card className="border-0 shadow-md">
                  <CardContent className="py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">Step 1: Download Template</p>
                        <p className="text-xs text-muted-foreground">Fill in the CSV template with your data</p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => downloadTemplate(type)} className="gap-1.5">
                        <Download className="h-4 w-4" />
                        Template
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Upload */}
                <Card className="border-0 shadow-md">
                  <CardContent className="py-4">
                    <p className="text-sm font-medium text-foreground mb-3">Step 2: Upload Your File</p>
                    {!file ? (
                      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg p-8 cursor-pointer hover:border-primary/50 transition-colors">
                        <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">Click to upload CSV file</p>
                        <input ref={fileRef} type="file" accept=".csv" onChange={handleFile} className="hidden" />
                      </label>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-primary" />
                            <span className="text-sm text-foreground">{file.name}</span>
                          </div>
                          <Button variant="ghost" size="icon" onClick={clearFile} className="h-7 w-7">
                            <X className="h-4 w-4" />
                          </Button>
                        </div>

                        {preview && (
                          <ScrollArea className="max-h-[200px] border rounded-lg">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="bg-muted">
                                  {preview[0]?.map((h, i) => (
                                    <th key={i} className="p-2 text-left font-medium text-foreground">{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {preview.slice(1).map((row, i) => (
                                  <tr key={i} className="border-t">
                                    {row.map((cell, j) => (
                                      <td key={j} className="p-2 text-muted-foreground">{cell}</td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </ScrollArea>
                        )}

                        <Button onClick={handleImport} disabled={importing} className="w-full gap-2">
                          {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                          {importing ? "Importing..." : `Import ${tabConfig[type].label}`}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Results */}
                {result && (
                  <Card className="border-0 shadow-md">
                    <CardContent className="py-4 space-y-3">
                      <div className="flex items-center gap-3">
                        {result.errors.length === 0 ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        ) : (
                          <AlertTriangle className="h-5 w-5 text-amber-500" />
                        )}
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {result.success}/{result.total} records imported
                          </p>
                          <Progress value={(result.success / result.total) * 100} className="h-2 mt-1" />
                        </div>
                      </div>
                      {result.errors.length > 0 && (
                        <ScrollArea className="max-h-[150px]">
                          <div className="space-y-1">
                            {result.errors.map((err, i) => (
                              <p key={i} className="text-xs text-destructive">{err}</p>
                            ))}
                          </div>
                        </ScrollArea>
                      )}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
