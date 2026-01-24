import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Upload, FileSpreadsheet, CheckCircle, XCircle, AlertTriangle, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface ParsedRow {
  staff_id: string;
  staff_name?: string;
  training_name: string;
  completion_date: string;
  expiration_date?: string;
  notes?: string;
  certificate_url?: string;
  isValid: boolean;
  errors: string[];
}

interface ImportResult {
  success: number;
  failed: number;
  errors: string[];
}

export function BulkTrainingImport({ 
  staffMembers,
  onImportComplete 
}: { 
  staffMembers: Array<{ id: string; first_name: string; last_name: string }>;
  onImportComplete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const downloadTemplate = () => {
    const headers = ["staff_id", "staff_name", "training_name", "completion_date", "expiration_date", "notes", "certificate_url"];
    const exampleRows = [
      ["(use ID or leave blank)", "John Doe", "CPR/First Aid", "2024-01-15", "2026-01-15", "Completed at Red Cross", "https://..."],
      ["", "Jane Smith", "Medication Administration", "2024-02-20", "2025-02-20", "", ""],
    ];
    
    const csvContent = [headers.join(","), ...exampleRows.map(row => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "training_import_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const parseCSV = (text: string): ParsedRow[] => {
    const lines = text.trim().split("\n");
    if (lines.length < 2) return [];

    const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/"/g, ""));
    const rows: ParsedRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map(v => v.trim().replace(/"/g, ""));
      const row: any = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || "";
      });

      const errors: string[] = [];
      let staffId = row.staff_id;

      // If no staff_id, try to match by name
      if (!staffId && row.staff_name) {
        const nameParts = row.staff_name.toLowerCase().split(" ");
        const match = staffMembers.find(s => 
          nameParts.some(p => s.first_name.toLowerCase().includes(p) || s.last_name.toLowerCase().includes(p))
        );
        if (match) {
          staffId = match.id;
        } else {
          errors.push(`Staff "${row.staff_name}" not found`);
        }
      }

      if (!staffId) {
        errors.push("Staff member not identified");
      }

      if (!row.training_name) {
        errors.push("Training name is required");
      }

      if (!row.completion_date) {
        errors.push("Completion date is required");
      } else {
        const date = new Date(row.completion_date);
        if (isNaN(date.getTime())) {
          errors.push("Invalid completion date format (use YYYY-MM-DD)");
        }
      }

      if (row.expiration_date) {
        const date = new Date(row.expiration_date);
        if (isNaN(date.getTime())) {
          errors.push("Invalid expiration date format (use YYYY-MM-DD)");
        }
      }

      rows.push({
        staff_id: staffId,
        staff_name: row.staff_name,
        training_name: row.training_name,
        completion_date: row.completion_date,
        expiration_date: row.expiration_date || undefined,
        notes: row.notes || undefined,
        certificate_url: row.certificate_url || undefined,
        isValid: errors.length === 0,
        errors,
      });
    }

    return rows;
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const parsed = parseCSV(text);
      setParsedData(parsed);
      setImportResult(null);
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!user) return;

    const validRows = parsedData.filter(r => r.isValid);
    if (validRows.length === 0) {
      toast({
        title: "No Valid Rows",
        description: "Please fix the errors before importing",
        variant: "destructive",
      });
      return;
    }

    setImporting(true);
    setImportProgress(0);

    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    for (let i = 0; i < validRows.length; i++) {
      const row = validRows[i];
      try {
        const { error } = await supabase.from("staff_training_completions").insert({
          user_id: user.id,
          staff_id: row.staff_id,
          training_name: row.training_name,
          completion_date: row.completion_date,
          expiration_date: row.expiration_date || null,
          notes: row.notes || null,
          certificate_url: row.certificate_url || null,
        });

        if (error) throw error;
        success++;
      } catch (error: any) {
        failed++;
        errors.push(`Row ${i + 1}: ${error.message}`);
      }

      setImportProgress(Math.round(((i + 1) / validRows.length) * 100));
    }

    setImportResult({ success, failed, errors });
    setImporting(false);

    if (success > 0) {
      toast({
        title: "Import Complete",
        description: `Successfully imported ${success} training records`,
      });
      onImportComplete();
    }
  };

  const resetImport = () => {
    setParsedData([]);
    setImportResult(null);
    setImportProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const validCount = parsedData.filter(r => r.isValid).length;
  const invalidCount = parsedData.filter(r => !r.isValid).length;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Upload className="h-4 w-4" />
          Bulk Import
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Bulk Import Training Completions
          </DialogTitle>
          <DialogDescription>
            Upload a CSV file to import multiple training completion records at once
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Template Download */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Step 1: Download Template</CardTitle>
              <CardDescription>
                Get the CSV template with the correct column headers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={downloadTemplate} className="gap-2">
                <Download className="h-4 w-4" />
                Download CSV Template
              </Button>
            </CardContent>
          </Card>

          {/* File Upload */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Step 2: Upload Your File</CardTitle>
              <CardDescription>
                Fill in the template and upload it here. Staff can be matched by ID or name.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="block w-full text-sm text-muted-foreground
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-semibold
                  file:bg-primary file:text-primary-foreground
                  hover:file:bg-primary/90
                  cursor-pointer"
              />
            </CardContent>
          </Card>

          {/* Preview */}
          {parsedData.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm">Step 3: Review & Import</CardTitle>
                    <CardDescription>
                      Review the parsed data before importing
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="default" className="gap-1">
                      <CheckCircle className="h-3 w-3" />
                      {validCount} Valid
                    </Badge>
                    {invalidCount > 0 && (
                      <Badge variant="destructive" className="gap-1">
                        <XCircle className="h-3 w-3" />
                        {invalidCount} Invalid
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-md border max-h-64 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">Status</TableHead>
                        <TableHead>Staff</TableHead>
                        <TableHead>Training</TableHead>
                        <TableHead>Completed</TableHead>
                        <TableHead>Expires</TableHead>
                        <TableHead>Issues</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parsedData.map((row, index) => (
                        <TableRow key={index} className={!row.isValid ? "bg-destructive/10" : ""}>
                          <TableCell>
                            {row.isValid ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <XCircle className="h-4 w-4 text-destructive" />
                            )}
                          </TableCell>
                          <TableCell className="font-medium">
                            {row.staff_name || row.staff_id?.slice(0, 8) || "Unknown"}
                          </TableCell>
                          <TableCell>{row.training_name || "-"}</TableCell>
                          <TableCell>{row.completion_date || "-"}</TableCell>
                          <TableCell>{row.expiration_date || "-"}</TableCell>
                          <TableCell>
                            {row.errors.length > 0 && (
                              <span className="text-xs text-destructive">
                                {row.errors.join("; ")}
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {importing && (
                  <div className="space-y-2">
                    <Progress value={importProgress} />
                    <p className="text-sm text-muted-foreground text-center">
                      Importing... {importProgress}%
                    </p>
                  </div>
                )}

                {importResult && (
                  <Alert variant={importResult.failed > 0 ? "destructive" : "default"}>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Import Complete:</strong> {importResult.success} succeeded, {importResult.failed} failed
                      {importResult.errors.length > 0 && (
                        <ul className="mt-2 text-xs">
                          {importResult.errors.slice(0, 5).map((err, i) => (
                            <li key={i}>{err}</li>
                          ))}
                          {importResult.errors.length > 5 && (
                            <li>...and {importResult.errors.length - 5} more errors</li>
                          )}
                        </ul>
                      )}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={resetImport}>
                    Reset
                  </Button>
                  <Button 
                    onClick={handleImport} 
                    disabled={validCount === 0 || importing}
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Import {validCount} Records
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
