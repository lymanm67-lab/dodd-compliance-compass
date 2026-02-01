import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Upload, FileSpreadsheet, CheckCircle, XCircle, AlertTriangle, Download, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface ParsedStaffRow {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  position?: string;
  hire_date?: string;
  status: string;
  isValid: boolean;
  errors: string[];
}

interface ImportResult {
  success: number;
  failed: number;
  errors: string[];
}

interface BulkStaffImportProps {
  onImportComplete: () => void;
}

export function BulkStaffImport({ onImportComplete }: BulkStaffImportProps) {
  const [open, setOpen] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedStaffRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const downloadTemplate = () => {
    const headers = ["first_name", "last_name", "email", "phone", "position", "hire_date", "status"];
    const exampleRows = [
      ["John", "Doe", "john.doe@agency.com", "555-123-4567", "DSP", "2024-01-15", "active"],
      ["Jane", "Smith", "jane.smith@agency.com", "555-987-6543", "Supervisor", "2023-06-01", "active"],
      ["Bob", "Wilson", "", "", "Driver", "2024-03-10", "active"],
    ];
    
    const csvContent = [headers.join(","), ...exampleRows.map(row => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "staff_import_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const parseCSV = (text: string): ParsedStaffRow[] => {
    const lines = text.trim().split("\n");
    if (lines.length < 2) return [];

    const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/"/g, ""));
    const rows: ParsedStaffRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      // Handle CSV values that might contain commas within quotes
      const values: string[] = [];
      let current = "";
      let inQuotes = false;
      
      for (const char of lines[i]) {
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(current.trim().replace(/"/g, ""));
          current = "";
        } else {
          current += char;
        }
      }
      values.push(current.trim().replace(/"/g, ""));

      const row: Record<string, string> = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || "";
      });

      const errors: string[] = [];

      // Validate required fields
      if (!row.first_name?.trim()) {
        errors.push("First name is required");
      }
      if (!row.last_name?.trim()) {
        errors.push("Last name is required");
      }

      // Validate email format if provided
      if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
        errors.push("Invalid email format");
      }

      // Validate date format if provided
      if (row.hire_date) {
        const date = new Date(row.hire_date);
        if (isNaN(date.getTime())) {
          errors.push("Invalid hire date format (use YYYY-MM-DD)");
        }
      }

      // Validate status
      const validStatuses = ["active", "inactive", "on_leave", "terminated"];
      const status = row.status?.toLowerCase() || "active";
      if (!validStatuses.includes(status)) {
        errors.push(`Invalid status. Use: ${validStatuses.join(", ")}`);
      }

      rows.push({
        first_name: row.first_name?.trim() || "",
        last_name: row.last_name?.trim() || "",
        email: row.email?.trim() || undefined,
        phone: row.phone?.trim() || undefined,
        position: row.position?.trim() || undefined,
        hire_date: row.hire_date?.trim() || undefined,
        status: status,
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
        const { error } = await supabase.from("staff_members").insert({
          user_id: user.id,
          first_name: row.first_name,
          last_name: row.last_name,
          email: row.email || null,
          phone: row.phone || null,
          position: row.position || null,
          hire_date: row.hire_date || null,
          status: row.status,
        });

        if (error) throw error;
        success++;
      } catch (error: any) {
        failed++;
        errors.push(`${row.first_name} ${row.last_name}: ${error.message}`);
      }

      setImportProgress(Math.round(((i + 1) / validRows.length) * 100));
    }

    setImportResult({ success, failed, errors });
    setImporting(false);

    if (success > 0) {
      toast({
        title: "Import Complete",
        description: `Successfully imported ${success} staff member${success > 1 ? "s" : ""}`,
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
        <Button variant="outline" size="sm" className="gap-1 whitespace-nowrap text-xs h-8 px-2">
          <Upload className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">Staff</span>
          <span className="sm:hidden">Staff</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Bulk Import Staff Members
          </DialogTitle>
          <DialogDescription>
            Upload a CSV file to import multiple staff members at once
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
              <p className="text-xs text-muted-foreground mt-2">
                Required: first_name, last_name | Optional: email, phone, position, hire_date, status
              </p>
            </CardContent>
          </Card>

          {/* File Upload */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Step 2: Upload Your File</CardTitle>
              <CardDescription>
                Fill in the template and upload it here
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
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Position</TableHead>
                        <TableHead>Hire Date</TableHead>
                        <TableHead>Issues</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parsedData.map((row, index) => (
                        <TableRow key={index} className={!row.isValid ? "bg-destructive/10" : ""}>
                          <TableCell>
                            {row.isValid ? (
                              <CheckCircle className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                            ) : (
                              <XCircle className="h-4 w-4 text-destructive" />
                            )}
                          </TableCell>
                          <TableCell className="font-medium">
                            {row.first_name} {row.last_name}
                          </TableCell>
                          <TableCell>{row.email || "-"}</TableCell>
                          <TableCell>{row.position || "-"}</TableCell>
                          <TableCell>{row.hire_date || "-"}</TableCell>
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
                    Import {validCount} Staff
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
