import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle, 
  AlertTriangle, 
  Download,
  RefreshCcw,
  Info,
  Clock,
  MapPin,
  User,
  Calendar
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";

// Supported EVV vendors
const evvVendors = [
  { id: "sandata", name: "Sandata (Ohio's Aggregator)", format: "CSV" },
  { id: "therap", name: "Therap", format: "CSV" },
  { id: "hhaexchange", name: "HHAeXchange", format: "CSV" },
  { id: "caretime", name: "CareTime", format: "CSV" },
  { id: "clearcare", name: "ClearCare/WellSky", format: "CSV" },
  { id: "medisked", name: "MediSked", format: "CSV" },
  { id: "other", name: "Other (Generic CSV)", format: "CSV" },
];

interface EVVRecord {
  id: string;
  staffName: string;
  clientName: string;
  serviceDate: string;
  checkIn: string;
  checkOut: string;
  location: string;
  serviceType: string;
  verified: boolean;
  importedAt: string;
  vendor: string;
}

interface ImportResult {
  total: number;
  success: number;
  warnings: number;
  errors: number;
  records: EVVRecord[];
}

export function EVVVendorImport() {
  const [selectedVendor, setSelectedVendor] = useState<string>("");
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [evvRecords, setEvvRecords] = useLocalStorage<EVVRecord[]>("evv-imported-records", []);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadTemplate = () => {
    const template = `staff_name,client_name,service_date,check_in_time,check_out_time,location,service_type,verified
"John Smith","Jane Doe","2024-01-15","09:00","12:00","123 Main St, Columbus OH","HPC - Homemaker Personal Care","true"
"Mary Johnson","Bob Wilson","2024-01-15","13:00","17:00","456 Oak Ave, Columbus OH","Respite","true"`;
    
    const blob = new Blob([template], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `evv-import-template-${selectedVendor || "generic"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Template downloaded!");
  };

  const parseCSV = (text: string): EVVRecord[] => {
    const lines = text.trim().split("\n");
    if (lines.length < 2) return [];
    
    const records: EVVRecord[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map(v => v.replace(/"/g, "").trim());
      if (values.length >= 7) {
        records.push({
          id: `evv-${Date.now()}-${i}`,
          staffName: values[0] || "Unknown",
          clientName: values[1] || "Unknown",
          serviceDate: values[2] || new Date().toISOString().split("T")[0],
          checkIn: values[3] || "00:00",
          checkOut: values[4] || "00:00",
          location: values[5] || "Not specified",
          serviceType: values[6] || "Unknown",
          verified: values[7]?.toLowerCase() === "true",
          importedAt: new Date().toISOString(),
          vendor: selectedVendor || "other",
        });
      }
    }
    
    return records;
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!selectedVendor) {
      toast.error("Please select an EVV vendor first");
      return;
    }

    setImporting(true);
    setImportProgress(0);

    try {
      const text = await file.text();
      
      // Simulate progress for better UX
      for (let i = 0; i <= 60; i += 10) {
        setImportProgress(i);
        await new Promise(r => setTimeout(r, 100));
      }

      const records = parseCSV(text);
      
      setImportProgress(80);
      await new Promise(r => setTimeout(r, 200));

      // Calculate results
      const warnings = records.filter(r => !r.verified).length;
      const errors = 0; // In real implementation, validate against existing claims

      const result: ImportResult = {
        total: records.length,
        success: records.length - errors,
        warnings,
        errors,
        records,
      };

      setImportProgress(100);
      setImportResult(result);

      // Add to stored records
      setEvvRecords(prev => [...records, ...prev].slice(0, 500)); // Keep last 500

      toast.success(`Imported ${result.success} EVV records successfully!`);
    } catch (error) {
      console.error("Import error:", error);
      toast.error("Failed to import file. Please check the format.");
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const clearImportedRecords = () => {
    setEvvRecords([]);
    setImportResult(null);
    toast.success("Cleared all imported EVV records");
  };

  const stats = {
    total: evvRecords.length,
    verified: evvRecords.filter(r => r.verified).length,
    unverified: evvRecords.filter(r => !r.verified).length,
    todayImports: evvRecords.filter(r => 
      new Date(r.importedAt).toDateString() === new Date().toDateString()
    ).length,
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-lg">EVV Vendor Import</CardTitle>
              <CardDescription>
                Import EVV records from your vendor to match with claims
              </CardDescription>
            </div>
          </div>
          {evvRecords.length > 0 && (
            <Button variant="outline" size="sm" onClick={clearImportedRecords}>
              <RefreshCcw className="w-4 h-4 mr-2" />
              Clear All
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stats */}
        {evvRecords.length > 0 && (
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-2xl font-bold text-foreground">{stats.total}</div>
              <div className="text-xs text-muted-foreground">Total Records</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-green-500/10">
              <div className="text-2xl font-bold text-green-600">{stats.verified}</div>
              <div className="text-xs text-muted-foreground">Verified</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-yellow-500/10">
              <div className="text-2xl font-bold text-yellow-600">{stats.unverified}</div>
              <div className="text-xs text-muted-foreground">Unverified</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-blue-500/10">
              <div className="text-2xl font-bold text-blue-600">{stats.todayImports}</div>
              <div className="text-xs text-muted-foreground">Today</div>
            </div>
          </div>
        )}

        {/* Import Form */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>EVV Vendor</Label>
            <Select value={selectedVendor} onValueChange={setSelectedVendor}>
              <SelectTrigger>
                <SelectValue placeholder="Select your EVV vendor" />
              </SelectTrigger>
              <SelectContent>
                {evvVendors.map((vendor) => (
                  <SelectItem key={vendor.id} value={vendor.id}>
                    <div className="flex items-center gap-2">
                      <span>{vendor.name}</span>
                      <Badge variant="secondary" className="text-xs">{vendor.format}</Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Import File</Label>
            <div className="flex gap-2">
              <Input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx"
                onChange={handleFileUpload}
                disabled={importing || !selectedVendor}
                className="flex-1"
              />
              <Button
                variant="outline"
                onClick={downloadTemplate}
                disabled={!selectedVendor}
              >
                <Download className="w-4 h-4 mr-2" />
                Template
              </Button>
            </div>
          </div>
        </div>

        {/* Progress */}
        {importing && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Importing records...</span>
              <span>{importProgress}%</span>
            </div>
            <Progress value={importProgress} />
          </div>
        )}

        {/* Import Result */}
        {importResult && !importing && (
          <Alert className={importResult.errors > 0 ? "border-destructive" : "border-green-500"}>
            <CheckCircle className="w-4 h-4" />
            <AlertTitle>Import Complete</AlertTitle>
            <AlertDescription>
              <div className="flex gap-4 mt-2">
                <span className="text-green-600">{importResult.success} imported</span>
                {importResult.warnings > 0 && (
                  <span className="text-yellow-600">{importResult.warnings} unverified</span>
                )}
                {importResult.errors > 0 && (
                  <span className="text-destructive">{importResult.errors} errors</span>
                )}
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Instructions */}
        <Alert>
          <Info className="w-4 h-4" />
          <AlertTitle>How EVV Import Works</AlertTitle>
          <AlertDescription className="text-sm space-y-1">
            <p>1. Export your EVV visit data from your vendor's system as CSV</p>
            <p>2. Select your EVV vendor above and upload the file</p>
            <p>3. Records will be matched against your pending claims</p>
            <p>4. Review discrepancies in the EVV Matcher tab before submitting to MITS</p>
          </AlertDescription>
        </Alert>

        {/* Recent Records Preview */}
        {evvRecords.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-sm flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              Recent Imported Records
            </h4>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        Staff
                      </div>
                    </TableHead>
                    <TableHead>
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        Client
                      </div>
                    </TableHead>
                    <TableHead>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Date
                      </div>
                    </TableHead>
                    <TableHead>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Time
                      </div>
                    </TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {evvRecords.slice(0, 5).map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.staffName}</TableCell>
                      <TableCell>{record.clientName}</TableCell>
                      <TableCell>{record.serviceDate}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {record.checkIn} - {record.checkOut}
                      </TableCell>
                      <TableCell>
                        {record.verified ? (
                          <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Verified
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Unverified
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {evvRecords.length > 5 && (
              <p className="text-xs text-muted-foreground text-center">
                Showing 5 of {evvRecords.length} records
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
