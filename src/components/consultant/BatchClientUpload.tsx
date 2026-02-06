import { useState, useCallback, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Upload, FileSpreadsheet, AlertTriangle, CheckCircle2, X, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { NewClientInput } from "@/hooks/useConsultantClients";

interface BatchClientUploadProps {
  onImport: (clients: NewClientInput[]) => void;
  isPending?: boolean;
}

const TARGET_FIELDS = [
  { key: "agency_name", label: "Agency Name", required: true },
  { key: "contact_first_name", label: "Contact First Name", required: false },
  { key: "contact_last_name", label: "Contact Last Name", required: false },
  { key: "contact_email", label: "Contact Email", required: false },
  { key: "contact_phone", label: "Contact Phone", required: false },
  { key: "provider_type", label: "Provider Type", required: false },
  { key: "status", label: "Status", required: false },
  { key: "pipeline_stage", label: "Pipeline Stage", required: false },
  { key: "compliance_score", label: "Compliance Score", required: false },
  { key: "revenue", label: "Monthly Revenue", required: false },
  { key: "notes", label: "Notes", required: false },
] as const;

type TargetFieldKey = (typeof TARGET_FIELDS)[number]["key"];

// Auto-match CSV headers to target fields
function autoMapHeaders(headers: string[]): Record<number, TargetFieldKey | ""> {
  const mapping: Record<number, TargetFieldKey | ""> = {};
  const aliases: Record<string, TargetFieldKey> = {
    agency: "agency_name",
    agency_name: "agency_name",
    "agency name": "agency_name",
    company: "agency_name",
    organization: "agency_name",
    org: "agency_name",
    "first name": "contact_first_name",
    first_name: "contact_first_name",
    firstname: "contact_first_name",
    "contact first name": "contact_first_name",
    contact_first_name: "contact_first_name",
    "last name": "contact_last_name",
    last_name: "contact_last_name",
    lastname: "contact_last_name",
    "contact last name": "contact_last_name",
    contact_last_name: "contact_last_name",
    surname: "contact_last_name",
    contact: "contact_first_name",
    contact_name: "contact_first_name",
    "contact name": "contact_first_name",
    name: "contact_first_name",
    "full name": "contact_first_name",
    email: "contact_email",
    contact_email: "contact_email",
    "contact email": "contact_email",
    phone: "contact_phone",
    contact_phone: "contact_phone",
    "contact phone": "contact_phone",
    telephone: "contact_phone",
    provider_type: "provider_type",
    "provider type": "provider_type",
    type: "provider_type",
    status: "status",
    stage: "pipeline_stage",
    pipeline_stage: "pipeline_stage",
    "pipeline stage": "pipeline_stage",
    compliance: "compliance_score",
    compliance_score: "compliance_score",
    "compliance score": "compliance_score",
    score: "compliance_score",
    revenue: "revenue",
    "monthly revenue": "revenue",
    income: "revenue",
    notes: "notes",
    note: "notes",
    comments: "notes",
  };

  const usedFields = new Set<TargetFieldKey>();

  headers.forEach((header, idx) => {
    const normalized = header.trim().toLowerCase();
    const match = aliases[normalized];
    if (match && !usedFields.has(match)) {
      mapping[idx] = match;
      usedFields.add(match);
    } else {
      mapping[idx] = "";
    }
  });
  return mapping;
}

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length === 0) return { headers: [], rows: [] };

  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          current += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          current += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          result.push(current.trim());
          current = "";
        } else {
          current += ch;
        }
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = parseLine(lines[0]);
  const rows = lines.slice(1).map(parseLine);
  return { headers, rows };
}

type Step = "upload" | "map" | "preview";

export function BatchClientUpload({ onImport, isPending }: BatchClientUploadProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("upload");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<Record<number, TargetFieldKey | "">>({});
  const [fileName, setFileName] = useState("");
  const [manualAgencyName, setManualAgencyName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setStep("upload");
    setHeaders([]);
    setRows([]);
    setMapping({});
    setFileName("");
    setManualAgencyName("");
  };

  const handleFile = useCallback((file: File) => {
    if (!file.name.match(/\.(csv|tsv|txt)$/i)) {
      toast.error("Please upload a CSV file");
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const { headers: h, rows: r } = parseCSV(text);
      if (h.length === 0) {
        toast.error("Could not parse any columns from the file");
        return;
      }
      setHeaders(h);
      setRows(r.filter((row) => row.some((cell) => cell.trim())));
      setMapping(autoMapHeaders(h));
      setStep("map");
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const updateMapping = (colIdx: number, field: TargetFieldKey | "") => {
    setMapping((prev) => ({ ...prev, [colIdx]: field }));
  };

  const mappedValues = Object.values(mapping);
  const hasAgencyName = mappedValues.includes("agency_name") || manualAgencyName.trim().length > 0;
  const hasAnyName = mappedValues.includes("contact_first_name") || mappedValues.includes("contact_last_name");
  const requiredMapped = hasAgencyName && hasAnyName;

  const buildClients = (): { valid: NewClientInput[]; errors: string[] } => {
    const valid: NewClientInput[] = [];
    const errors: string[] = [];

    rows.forEach((row, rowIdx) => {
      const record: Record<string, string> = {};
      Object.entries(mapping).forEach(([colIdxStr, field]) => {
        if (field) record[field] = row[Number(colIdxStr)] || "";
      });

      const firstName = record.contact_first_name?.trim() || "";
      const lastName = record.contact_last_name?.trim() || "";
      const fullName = [firstName, lastName].filter(Boolean).join(" ");

      const agencyName = record.agency_name?.trim() || manualAgencyName.trim();

      if (!agencyName || !fullName) {
        errors.push(`Row ${rowIdx + 2}: Missing agency name or contact name (need at least first or last name)`);
        return;
      }

      const client: NewClientInput = {
        agency_name: agencyName,
        contact_name: fullName,
        contact_email: record.contact_email?.trim() || undefined,
        contact_phone: record.contact_phone?.trim() || undefined,
        provider_type: record.provider_type?.trim() || "group_home",
        status: record.status?.trim() || "onboarding",
        pipeline_stage: record.pipeline_stage?.trim() || "lead",
        compliance_score: record.compliance_score ? Number(record.compliance_score) || 0 : 0,
        revenue: record.revenue ? Number(record.revenue.replace(/[$,]/g, "")) || 0 : 0,
        notes: record.notes?.trim() || undefined,
      };
      valid.push(client);
    });

    return { valid, errors };
  };

  const previewData = step === "preview" ? buildClients() : null;

  const handleImport = () => {
    if (!previewData) return;
    if (previewData.valid.length === 0) {
      toast.error("No valid rows to import");
      return;
    }
    onImport(previewData.valid);
    setOpen(false);
    reset();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <Upload className="h-4 w-4" />
          <span className="hidden sm:inline">Batch Import</span>
          <span className="sm:hidden">Import</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Batch Client Import
          </DialogTitle>
        </DialogHeader>

        {/* Step indicators */}
        <div className="flex items-center gap-2 text-xs mb-2">
          {(["upload", "map", "preview"] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-1.5">
              {i > 0 && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
              <Badge
                variant={step === s ? "default" : "outline"}
                className={cn("text-[10px] capitalize", step === s && "bg-primary")}
              >
                {i + 1}. {s}
              </Badge>
            </div>
          ))}
          {fileName && (
            <span className="ml-auto text-muted-foreground truncate max-w-[150px]">{fileName}</span>
          )}
        </div>

        {/* Step 1: Upload */}
        {step === "upload" && (
          <div
            className="border-2 border-dashed border-border rounded-lg p-10 text-center cursor-pointer hover:border-primary/50 transition-colors"
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileRef.current?.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.tsv,.txt"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
            <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="font-medium text-sm">Drop a CSV file here or click to browse</p>
            <p className="text-xs text-muted-foreground mt-1">
              Supports .csv files with headers in the first row
            </p>
            <div className="mt-4 text-left max-w-xs mx-auto">
              <p className="text-[11px] text-muted-foreground font-medium mb-1">Expected columns:</p>
              <p className="text-[10px] text-muted-foreground">
                agency_name, first_name, last_name, contact_email, contact_phone, provider_type, status, compliance_score, revenue, notes
              </p>
            </div>
          </div>
        )}

        {/* Step 2: Column Mapping */}
        {step === "map" && (
          <div className="flex-1 overflow-hidden flex flex-col gap-3">
            <p className="text-xs text-muted-foreground">
              We auto-detected {Object.values(mapping).filter(Boolean).length} of {headers.length} columns.
              Review and adjust the mapping below.
            </p>
            {!Object.values(mapping).includes("agency_name") && (
              <div className="p-3 rounded-md border border-border bg-muted/30 space-y-1.5">
                <Label htmlFor="manual-agency" className="text-xs font-medium">
                  Agency Name <span className="text-destructive">*</span>
                  <span className="text-muted-foreground font-normal ml-1">(not found in CSV)</span>
                </Label>
                <Input
                  id="manual-agency"
                  value={manualAgencyName}
                  onChange={(e) => setManualAgencyName(e.target.value)}
                  placeholder="Enter agency name for all imported clients"
                  className="h-8 text-sm"
                />
              </div>
            )}
            <ScrollArea className="flex-1 max-h-[400px]">
              <div className="space-y-2 pr-3">
                {headers.map((header, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-2 rounded-md border border-border/50 bg-muted/20"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{header}</p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        Sample: {rows[0]?.[idx] || "—"}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <Select
                      value={mapping[idx] || "__skip__"}
                      onValueChange={(v) =>
                        updateMapping(idx, v === "__skip__" ? "" : (v as TargetFieldKey))
                      }
                    >
                      <SelectTrigger className="w-[180px] h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__skip__">
                          <span className="text-muted-foreground">— Skip —</span>
                        </SelectItem>
                        {TARGET_FIELDS.map((f) => {
                          const alreadyUsed =
                            Object.entries(mapping).some(
                              ([k, v]) => v === f.key && Number(k) !== idx
                            );
                          return (
                            <SelectItem key={f.key} value={f.key} disabled={alreadyUsed}>
                              {f.label}
                              {f.required && " *"}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                    {mapping[idx] && (
                      <button
                        onClick={() => updateMapping(idx, "")}
                        className="p-0.5 hover:bg-destructive/20 rounded"
                      >
                        <X className="h-3.5 w-3.5 text-muted-foreground" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="flex items-center justify-between pt-2 border-t">
              <div className="text-xs">
                {!requiredMapped && (
                  <span className="text-destructive flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Map required fields: Agency Name + at least one name field
                  </span>
                )}
                {requiredMapped && (
                  <span className="text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {rows.length} rows ready
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={reset}>
                  Back
                </Button>
                <Button size="sm" disabled={!requiredMapped} onClick={() => setStep("preview")}>
                  Preview Import
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Preview */}
        {step === "preview" && previewData && (
          <div className="flex-1 overflow-hidden flex flex-col gap-3">
            <div className="flex items-center gap-3 text-xs">
              <Badge variant="outline" className="gap-1 text-emerald-600 border-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                {previewData.valid.length} valid
              </Badge>
              {previewData.errors.length > 0 && (
                <Badge variant="outline" className="gap-1 text-destructive border-destructive/30">
                  <AlertTriangle className="h-3 w-3" />
                  {previewData.errors.length} skipped
                </Badge>
              )}
            </div>

            {previewData.errors.length > 0 && (
              <div className="bg-destructive/5 border border-destructive/20 rounded-md p-2 max-h-[80px] overflow-y-auto">
                {previewData.errors.map((err, i) => (
                  <p key={i} className="text-[11px] text-destructive">
                    {err}
                  </p>
                ))}
              </div>
            )}

            <ScrollArea className="flex-1 max-h-[350px]">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-1.5 px-2 font-medium">#</th>
                    <th className="py-1.5 px-2 font-medium">Agency</th>
                    <th className="py-1.5 px-2 font-medium">Contact</th>
                    <th className="py-1.5 px-2 font-medium">Email</th>
                    <th className="py-1.5 px-2 font-medium">Type</th>
                    <th className="py-1.5 px-2 font-medium">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {previewData.valid.slice(0, 50).map((c, i) => (
                    <tr key={i} className="border-b border-border/30 hover:bg-muted/30">
                      <td className="py-1.5 px-2 text-muted-foreground">{i + 1}</td>
                      <td className="py-1.5 px-2 font-medium truncate max-w-[140px]">
                        {c.agency_name}
                      </td>
                      <td className="py-1.5 px-2 truncate max-w-[120px]">{c.contact_name}</td>
                      <td className="py-1.5 px-2 truncate max-w-[140px] text-muted-foreground">
                        {c.contact_email || "—"}
                      </td>
                      <td className="py-1.5 px-2">{c.provider_type}</td>
                      <td className="py-1.5 px-2">
                        {c.revenue ? `$${c.revenue.toLocaleString()}` : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {previewData.valid.length > 50 && (
                <p className="text-[10px] text-muted-foreground text-center py-2">
                  Showing first 50 of {previewData.valid.length} rows
                </p>
              )}
            </ScrollArea>

            <div className="flex items-center justify-between pt-2 border-t">
              <Button variant="outline" size="sm" onClick={() => setStep("map")}>
                Back to Mapping
              </Button>
              <Button
                size="sm"
                onClick={handleImport}
                disabled={isPending || previewData.valid.length === 0}
                className="gap-1.5"
              >
                {isPending ? "Importing..." : `Import ${previewData.valid.length} Clients`}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
