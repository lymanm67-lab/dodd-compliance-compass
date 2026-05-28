import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Upload, FileSpreadsheet, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export type ParsedEmployee = {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  department?: string;
  position?: string;
  hireDate?: string;
  location?: string;
  role?: string;
};

const HEADER_MAP: Record<string, keyof ParsedEmployee> = {
  "first name": "firstName", "firstname": "firstName", "first": "firstName", "given name": "firstName",
  "last name": "lastName", "lastname": "lastName", "last": "lastName", "surname": "lastName", "family name": "lastName",
  "name": "firstName", "full name": "firstName", "employee name": "firstName", "employee": "firstName",
  "email": "email", "e-mail": "email", "email address": "email",
  "phone": "phone", "phone number": "phone", "mobile": "phone", "cell": "phone",
  "department": "department", "dept": "department", "team": "department",
  "position": "position", "title": "position", "job title": "position", "job": "position",
  "role": "role",
  "hire date": "hireDate", "start date": "hireDate", "hired": "hireDate", "date hired": "hireDate",
  "location": "location", "office": "location", "site": "location",
};

function normalizeRow(row: Record<string, any>): ParsedEmployee | null {
  const out: ParsedEmployee = { firstName: "", lastName: "" };
  for (const k of Object.keys(row)) {
    const key = String(k).trim().toLowerCase();
    const mapped = HEADER_MAP[key];
    if (!mapped) continue;
    const v = row[k];
    if (v === null || v === undefined || v === "") continue;
    (out as any)[mapped] = String(v).trim();
  }
  // Split "Full Name" into first/last if last is blank
  if (out.firstName && !out.lastName && out.firstName.includes(" ")) {
    const parts = out.firstName.split(/\s+/);
    out.firstName = parts[0];
    out.lastName = parts.slice(1).join(" ");
  }
  if (!out.firstName && !out.lastName) return null;
  if (!out.position && out.role) out.position = out.role;
  return out;
}

export function UploadRosterButton({
  onImport,
  variant = "outline",
  size = "default",
  label = "Upload Roster",
}: {
  onImport: (rows: ParsedEmployee[]) => void;
  variant?: "outline" | "default" | "ghost" | "secondary";
  size?: "sm" | "default" | "lg";
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<ParsedEmployee[] | null>(null);
  const [filename, setFilename] = useState("");

  const handleFile = async (file: File) => {
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, any>>(ws, { defval: "" });
      const rows = json.map(normalizeRow).filter(Boolean) as ParsedEmployee[];
      if (rows.length === 0) {
        toast.error("No employee rows found. Expected columns: First Name, Last Name, Email, Phone, Department, Position, Hire Date, Location.");
        return;
      }
      setFilename(file.name);
      setPreview(rows);
    } catch (e) {
      console.error(e);
      toast.error("Could not parse file. Use .xlsx, .xls, or .csv");
    }
  };

  const confirm = () => {
    if (!preview) return;
    onImport(preview);
    toast.success(`Imported ${preview.length} employee${preview.length === 1 ? "" : "s"}`);
    setPreview(null);
    setFilename("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
      <Button type="button" variant={variant} size={size} onClick={() => inputRef.current?.click()}>
        <Upload className="h-4 w-4 mr-2" />
        {label}
      </Button>

      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-emerald-500" />
              Preview Roster Import
            </DialogTitle>
            <DialogDescription>
              {filename} — {preview?.length ?? 0} rows detected. Review before importing.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[50vh] overflow-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 sticky top-0">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Name</th>
                  <th className="px-3 py-2 text-left font-medium">Email</th>
                  <th className="px-3 py-2 text-left font-medium">Department</th>
                  <th className="px-3 py-2 text-left font-medium">Position</th>
                </tr>
              </thead>
              <tbody>
                {preview?.slice(0, 100).map((r, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-3 py-1.5">{r.firstName} {r.lastName}</td>
                    <td className="px-3 py-1.5 text-muted-foreground">{r.email || "—"}</td>
                    <td className="px-3 py-1.5 text-muted-foreground">{r.department || "—"}</td>
                    <td className="px-3 py-1.5 text-muted-foreground">{r.position || r.role || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {preview && preview.length > 100 && (
              <p className="text-xs text-muted-foreground p-2">…and {preview.length - 100} more</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPreview(null)}>Cancel</Button>
            <Button onClick={confirm}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Import {preview?.length ?? 0}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
