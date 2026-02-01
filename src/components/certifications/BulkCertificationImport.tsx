import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Upload, Award, CheckCircle, XCircle, AlertTriangle, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface StaffMember {
  id: string;
  first_name: string;
  last_name: string;
}

interface CertificationType {
  id: string;
  name: string;
}

interface ParsedCertRow {
  staff_id: string;
  staff_name?: string;
  certification_type_id: string;
  certification_name?: string;
  issue_date: string;
  expiration_date: string;
  certificate_number?: string;
  issuing_organization?: string;
  isValid: boolean;
  errors: string[];
}

interface ImportResult {
  success: number;
  failed: number;
  errors: string[];
}

interface BulkCertificationImportProps {
  staffMembers: StaffMember[];
  certificationTypes: CertificationType[];
  onImportComplete: () => void;
}

export function BulkCertificationImport({ 
  staffMembers, 
  certificationTypes,
  onImportComplete 
}: BulkCertificationImportProps) {
  const [open, setOpen] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedCertRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const downloadTemplate = () => {
    const headers = ["staff_name", "certification_name", "issue_date", "expiration_date", "certificate_number", "issuing_organization"];
    const certNames = certificationTypes.slice(0, 3).map(c => c.name);
    const staffNames = staffMembers.slice(0, 2).map(s => `${s.first_name} ${s.last_name}`);
    
    const exampleRows = [
      [staffNames[0] || "John Doe", certNames[0] || "CPR/First Aid", "2024-01-15", "2026-01-15", "CPR-2024-001", "American Red Cross"],
      [staffNames[1] || staffNames[0] || "Jane Smith", certNames[1] || certNames[0] || "Medication Admin", "2024-02-20", "2025-02-20", "", ""],
    ];
    
    const csvContent = [headers.join(","), ...exampleRows.map(row => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "certification_import_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const matchStaff = (name: string): string | null => {
    const nameParts = name.toLowerCase().trim().split(/\s+/);
    const match = staffMembers.find(s => {
      const firstName = s.first_name.toLowerCase();
      const lastName = s.last_name.toLowerCase();
      return nameParts.some(p => firstName.includes(p) || lastName.includes(p)) ||
             `${firstName} ${lastName}`.includes(name.toLowerCase().trim());
    });
    return match?.id || null;
  };

  const matchCertType = (name: string): string | null => {
    const searchName = name.toLowerCase().trim();
    const match = certificationTypes.find(c => 
      c.name.toLowerCase().includes(searchName) || 
      searchName.includes(c.name.toLowerCase())
    );
    return match?.id || null;
  };

  const parseCSV = (text: string): ParsedCertRow[] => {
    const lines = text.trim().split("\n");
    if (lines.length < 2) return [];

    const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/"/g, ""));
    const rows: ParsedCertRow[] = [];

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

      // Match staff member
      let staffId = row.staff_id;
      const staffName = row.staff_name?.trim();
      if (!staffId && staffName) {
        staffId = matchStaff(staffName) || "";
        if (!staffId) {
          errors.push(`Staff "${staffName}" not found`);
        }
      }
      if (!staffId && !staffName) {
        errors.push("Staff member not identified");
      }

      // Match certification type
      let certTypeId = row.certification_type_id;
      const certName = row.certification_name?.trim();
      if (!certTypeId && certName) {
        certTypeId = matchCertType(certName) || "";
        if (!certTypeId) {
          errors.push(`Certification "${certName}" not found`);
        }
      }
      if (!certTypeId && !certName) {
        errors.push("Certification type not identified");
      }

      // Validate dates
      if (!row.issue_date) {
        errors.push("Issue date is required");
      } else {
        const date = new Date(row.issue_date);
        if (isNaN(date.getTime())) {
          errors.push("Invalid issue date format (use YYYY-MM-DD)");
        }
      }

      if (!row.expiration_date) {
        errors.push("Expiration date is required");
      } else {
        const date = new Date(row.expiration_date);
        if (isNaN(date.getTime())) {
          errors.push("Invalid expiration date format (use YYYY-MM-DD)");
        }
      }

      // Validate expiration is after issue
      if (row.issue_date && row.expiration_date) {
        const issueDate = new Date(row.issue_date);
        const expDate = new Date(row.expiration_date);
        if (!isNaN(issueDate.getTime()) && !isNaN(expDate.getTime()) && expDate <= issueDate) {
          errors.push("Expiration must be after issue date");
        }
      }

      rows.push({
        staff_id: staffId || "",
        staff_name: staffName,
        certification_type_id: certTypeId || "",
        certification_name: certName,
        issue_date: row.issue_date?.trim() || "",
        expiration_date: row.expiration_date?.trim() || "",
        certificate_number: row.certificate_number?.trim() || undefined,
        issuing_organization: row.issuing_organization?.trim() || undefined,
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
        const { error } = await supabase.from("staff_certifications").insert({
          staff_id: row.staff_id,
          certification_type_id: row.certification_type_id,
          issue_date: row.issue_date,
          expiration_date: row.expiration_date,
          certificate_number: row.certificate_number || null,
          issuing_organization: row.issuing_organization || null,
        });

        if (error) {
          if (error.code === "23505") {
            throw new Error("Duplicate certification for this staff member");
          }
          throw error;
        }
        success++;
      } catch (error: any) {
        failed++;
        const staffName = row.staff_name || "Unknown";
        const certName = row.certification_name || "Unknown cert";
        errors.push(`${staffName} - ${certName}: ${error.message}`);
      }

      setImportProgress(Math.round(((i + 1) / validRows.length) * 100));
    }

    setImportResult({ success, failed, errors });
    setImporting(false);

    if (success > 0) {
      toast({
        title: "Import Complete",
        description: `Successfully imported ${success} certification${success > 1 ? "s" : ""}`,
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
          <span className="hidden sm:inline">Certs</span>
          <span className="sm:hidden">Certs</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Bulk Import Certifications
          </DialogTitle>
          <DialogDescription>
            Upload a CSV file to import multiple certifications at once
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Info about available data */}
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant="secondary">
              {staffMembers.length} staff members available
            </Badge>
            <Badge variant="secondary">
              {certificationTypes.length} certification types available
            </Badge>
          </div>

          {/* Template Download */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Step 1: Download Template</CardTitle>
              <CardDescription>
                Get the CSV template pre-filled with your staff and certification types
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={downloadTemplate} className="gap-2">
                <Download className="h-4 w-4" />
                Download CSV Template
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                Staff and certifications will be matched by name automatically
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
                        <TableHead>Staff</TableHead>
                        <TableHead>Certification</TableHead>
                        <TableHead>Issued</TableHead>
                        <TableHead>Expires</TableHead>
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
                            {row.staff_name || row.staff_id?.slice(0, 8) || "Unknown"}
                          </TableCell>
                          <TableCell>{row.certification_name || "Unknown"}</TableCell>
                          <TableCell>{row.issue_date || "-"}</TableCell>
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
                    Import {validCount} Certs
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
