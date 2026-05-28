import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save } from "lucide-react";
import { toast } from "sonner";
import type { FormTemplate } from "@/lib/zions/formTemplates";
import { saveSubmission } from "@/lib/zions/formTemplates";

interface Props {
  template: FormTemplate;
  onSaved?: () => void;
}

export function DynamicFormRenderer({ template, onSaved }: Props) {
  const [values, setValues] = useState<Record<string, any>>({});
  const set = (k: string, v: any) => setValues((p) => ({ ...p, [k]: v }));

  const submit = () => {
    const missing = template.fields.filter((f) => f.required && !values[f.key]);
    if (missing.length) {
      toast.error(`Missing: ${missing.map((m) => m.label).join(", ")}`);
      return;
    }
    saveSubmission({ template_id: template.id, template_name: template.name, values });
    toast.success("Form saved to submissions.");
    setValues({});
    onSaved?.();
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">{template.name}</h3>
        {template.description && <p className="text-sm text-slate-600">{template.description}</p>}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {template.fields.map((f) => (
          <div key={f.key} className={f.type === "textarea" ? "md:col-span-2" : ""}>
            <Label className="text-sm">
              {f.label}{f.required && <span className="text-rose-500 ml-0.5">*</span>}
            </Label>
            {f.type === "textarea" ? (
              <Textarea
                placeholder={f.placeholder ?? ""}
                value={values[f.key] ?? ""}
                onChange={(e) => set(f.key, e.target.value)}
              />
            ) : f.type === "checkbox" ? (
              <div className="flex items-center gap-2 pt-2">
                <Checkbox
                  checked={!!values[f.key]}
                  onCheckedChange={(v) => set(f.key, !!v)}
                />
                <span className="text-sm text-slate-700">{f.placeholder || "Yes"}</span>
              </div>
            ) : f.type === "select" && f.options?.length ? (
              <Select value={values[f.key] ?? ""} onValueChange={(v) => set(f.key, v)}>
                <SelectTrigger><SelectValue placeholder={f.placeholder ?? "Select…"} /></SelectTrigger>
                <SelectContent>
                  {f.options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
            ) : (
              <Input
                type={f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "time" ? "time" : "text"}
                placeholder={f.placeholder ?? ""}
                value={values[f.key] ?? ""}
                onChange={(e) => set(f.key, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-end pt-2">
        <Button onClick={submit} className="gap-2"><Save className="h-4 w-4" /> Save submission</Button>
      </div>
    </div>
  );
}
