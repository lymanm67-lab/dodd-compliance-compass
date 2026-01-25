import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, FileSpreadsheet, Loader2, Download, X, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Claim {
  id: string;
  serviceDate: string;
  submittedDate: string;
  clientName: string;
  serviceType: string;
  amount: number;
  units: number;
  status: "pending" | "paid" | "denied" | "suspended";
  denialReason?: string;
  evvMatched: boolean;
  isDemo?: boolean;
}

interface ParsedClaim {
  clientName: string;
  serviceDate: string;
  serviceType: string;
  amount: number;
  units: number;
  status: string;
  isValid: boolean;
  errors: string[];
}

const VALID_STATUSES = ["pending", "paid", "denied", "suspended"];

interface ClaimsCSVImportProps {
  onImportComplete?: () => void;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
}

export function ClaimsCSVImport({ 
  onImportComplete, 
  variant = "outline",
  size = "default" 
}: ClaimsCSVImportProps) {
  const [claims, setClaims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [isOpen, setIsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedClaims, setParsedClaims] = useState<ParsedClaim[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parseCSV = (text: string): ParsedClaim[] => {
    const lines = text.trim().split("\n");
    if (lines.length < 2) return [];

    const parsed: ParsedClaim[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map(v => v.replace(/"/g, "").trim());
      const errors: string[] = [];

      const clientName = values[0] || "";
      const serviceDate = values[1] || "";
      const serviceType = values[2] || "HPC - Homemaker Personal Care";
      const amount = parseFloat(values[3]) || 0;
      const units = parseInt(values[4]) || 1;
      const status = (values[5] || "pending").toLowerCase();

      if (!clientName) errors.push("Missing client name");
      if (!serviceDate) errors.push("Missing service date");
      if (amount <= 0) errors.push("Invalid amount");
      if (!VALID_STATUSES.includes(status)) errors.push("Invalid status");

      parsed.push({
        clientName,
        serviceDate,
        serviceType,
        amount,
        units,
        status,
        isValid: errors.length === 0,
        errors,
      });
    }

    return parsed;
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      toast.error("Please select a CSV file");
      return;
    }

    setIsProcessing(true);
    setFileName(file.name);

    try {
      const text = await file.text();
      const parsed = parseCSV(text);
      setParsedClaims(parsed);

      if (parsed.length === 0) {
        toast.error("No valid data found in CSV");
      }
    } catch (error) {
      toast.error("Failed to read CSV file");
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleImport = () => {
    const validClaims = parsedClaims.filter(c => c.isValid);
    
    if (validClaims.length === 0) {
      toast.error("No valid claims to import");
      return;
    }

    const newClaims: Claim[] = validClaims.map(c => ({
      id: crypto.randomUUID(),
      serviceDate: c.serviceDate,
      submittedDate: new Date().toISOString().split("T")[0],
      clientName: c.clientName,
      serviceType: c.serviceType,
      amount: c.amount,
      units: c.units,
      status: c.status as Claim["status"],
      evvMatched: true,
      isDemo: false, // User-imported data is NOT demo data
    }));

    setClaims([...newClaims, ...claims]);
    toast.success(`Imported ${validClaims.length} claims successfully`);
    
    // Reset state
    setParsedClaims([]);
    setFileName(null);
    setIsOpen(false);
    onImportComplete?.();
  };

  const downloadTemplate = () => {
    const headers = "Client Name,Service Date,Service Type,Amount,Units,Status";
    const sample = `John Doe,2025-01-15,HPC - Homemaker Personal Care,150.00,4,pending
Jane Smith,2025-01-16,Respite - In-Home,200.00,8,paid
Bob Johnson,2025-01-17,Adult Day Support,175.50,6,pending`;
    
    const csv = `${headers}\n${sample}`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "claims_template.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Template downloaded");
  };

  const validCount = parsedClaims.filter(c => c.isValid).length;
  const invalidCount = parsedClaims.filter(c => !c.isValid).length;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size={size} className="gap-2">
          <Upload className="h-4 w-4" />
          Import CSV
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Import Claims from CSV
          </DialogTitle>
          <DialogDescription>
            Upload a CSV file with your billing claims. Download the template for the correct format.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Template Download */}
          <Button
            variant="outline"
            size="sm"
            onClick={downloadTemplate}
            className="w-full gap-2"
          >
            <Download className="h-4 w-4" />
            Download CSV Template
          </Button>

          {/* File Upload */}
          <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="hidden"
            />
            {isProcessing ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Processing...</p>
              </div>
            ) : fileName ? (
              <div className="flex flex-col items-center gap-2">
                <FileSpreadsheet className="h-8 w-8 text-primary" />
                <p className="text-sm font-medium">{fileName}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFileName(null);
                    setParsedClaims([]);
                  }}
                  className="gap-1"
                >
                  <X className="h-3 w-3" />
                  Remove
                </Button>
              </div>
            ) : (
              <div
                className="cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  Click to select a CSV file
                </p>
              </div>
            )}
          </div>

          {/* Preview */}
          {parsedClaims.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Preview</p>
                <div className="flex gap-2">
                  {validCount > 0 && (
                    <Badge variant="secondary" className="bg-accent/50">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      {validCount} valid
                    </Badge>
                  )}
                  {invalidCount > 0 && (
                    <Badge variant="destructive">
                      {invalidCount} errors
                    </Badge>
                  )}
                </div>
              </div>
              
              <ScrollArea className="h-32 rounded-md border p-2">
                <div className="space-y-1">
                  {parsedClaims.slice(0, 10).map((claim, idx) => (
                    <div
                      key={idx}
                      className={`text-xs p-2 rounded ${
                        claim.isValid ? "bg-accent/30" : "bg-destructive/10"
                      }`}
                    >
                      <span className="font-medium">{claim.clientName || "Unknown"}</span>
                      {" - "}${claim.amount.toFixed(2)}
                      {!claim.isValid && (
                        <span className="text-destructive ml-2">
                          ({claim.errors.join(", ")})
                        </span>
                      )}
                    </div>
                  ))}
                  {parsedClaims.length > 10 && (
                    <p className="text-xs text-muted-foreground text-center pt-1">
                      +{parsedClaims.length - 10} more rows
                    </p>
                  )}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* Import Button */}
          {parsedClaims.length > 0 && validCount > 0 && (
            <Button onClick={handleImport} className="w-full gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Import {validCount} Claim{validCount !== 1 ? "s" : ""}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
