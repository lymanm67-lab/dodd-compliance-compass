// Local Forms Library — per-device storage of fillable form templates
// converted from uploaded paper forms.

export type FieldType =
  | "text" | "textarea" | "number" | "date" | "time"
  | "checkbox" | "select" | "signature";

export interface TemplateField {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string | null;
  options?: string[] | null;
  required?: boolean;
}

export interface FormTemplate {
  id: string;
  name: string;
  description?: string | null;
  fields: TemplateField[];
  source_image?: string | null;   // base64 thumbnail for reference
  created_at: string;
}

const KEY = "zions_form_templates_v1";

export function listTemplates(): FormTemplate[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as FormTemplate[]) : [];
  } catch {
    return [];
  }
}

export function saveTemplate(t: Omit<FormTemplate, "id" | "created_at"> & { id?: string }): FormTemplate {
  const all = listTemplates();
  const record: FormTemplate = {
    id: t.id ?? crypto.randomUUID(),
    name: t.name,
    description: t.description ?? null,
    fields: t.fields,
    source_image: t.source_image ?? null,
    created_at: new Date().toISOString(),
  };
  const next = [record, ...all.filter((x) => x.id !== record.id)];
  localStorage.setItem(KEY, JSON.stringify(next));
  return record;
}

export function deleteTemplate(id: string) {
  const next = listTemplates().filter((t) => t.id !== id);
  localStorage.setItem(KEY, JSON.stringify(next));
}

// Submissions (filled instances) — kept separate so templates stay reusable.
export interface FormSubmission {
  id: string;
  template_id: string;
  template_name: string;
  values: Record<string, unknown>;
  created_at: string;
}

const SUB_KEY = "zions_form_submissions_v1";

export function listSubmissions(): FormSubmission[] {
  try {
    const raw = localStorage.getItem(SUB_KEY);
    return raw ? (JSON.parse(raw) as FormSubmission[]) : [];
  } catch {
    return [];
  }
}

export function saveSubmission(s: Omit<FormSubmission, "id" | "created_at">): FormSubmission {
  const record: FormSubmission = { ...s, id: crypto.randomUUID(), created_at: new Date().toISOString() };
  const all = listSubmissions();
  localStorage.setItem(SUB_KEY, JSON.stringify([record, ...all]));
  return record;
}
