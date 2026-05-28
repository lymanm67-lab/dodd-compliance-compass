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
const SEED_KEY = "zions_form_templates_seeded_v2";

const sigFields: TemplateField[] = [
  { key: "employee_name", label: "Employee full name", type: "text", required: true },
  { key: "employee_initials", label: "Initials", type: "text", required: true },
  { key: "signed_date", label: "Date", type: "date", required: true },
  { key: "signature", label: "Signature", type: "signature", required: true },
];

const SEED_TEMPLATES: FormTemplate[] = [
  {
    id: "seed-abuse-mui",
    name: "Abuse, Neglect & MUI/UI Reporting Acknowledgment (OAC 5123-17-02)",
    description: "Acknowledgment of duty to report abuse, neglect, exploitation, and MUI/UI events per OAC 5123-17-02.",
    fields: [
      ...sigFields,
      { key: "training_date", label: "MUI/UI training completion date", type: "date", required: true },
    ],
    source_image: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "seed-code-of-ethics",
    name: "Code of Ethics / DSP Code of Conduct",
    description: "NADSP Code of Ethics and Zion's Caregivers DSP Code of Conduct acknowledgment.",
    fields: sigFields,
    source_image: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "seed-mandated-reporter",
    name: "Mandated Reporter Acknowledgment",
    description: "Acknowledgment of Ohio mandated reporter duties for children, adults with DD, and older adults.",
    fields: sigFields,
    source_image: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "seed-confidentiality",
    name: "Confidentiality Agreement (Individual & Family Info)",
    description: "Separate from HIPAA — covers all information about individuals served and their families.",
    fields: sigFields,
    source_image: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "seed-drug-free",
    name: "Drug-Free Workplace Policy",
    description: "Agreement to remain free from alcohol, illegal drugs, and misused prescriptions while on duty.",
    fields: [
      ...sigFields,
      { key: "consent_testing", label: "I consent to reasonable-suspicion and post-incident testing", type: "checkbox", required: true },
    ],
    source_image: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "seed-person-centered",
    name: "Person-Centered Philosophy & Rights of Individuals Served",
    description: "Commitment to honor each individual's rights, choices, ISP outcomes, and freedom from restraint.",
    fields: sigFields,
    source_image: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "seed-incident-response",
    name: "Incident Response & Emergency Procedures",
    description: "Review of medical, fire, severe weather, missing-person, and vehicle accident response procedures.",
    fields: [
      ...sigFields,
      { key: "drill_date", label: "Most recent emergency drill date", type: "date" },
    ],
    source_image: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "seed-social-media",
    name: "Social Media & Electronic Communications Policy",
    description: "No posting of photos/info about individuals served; agency communications on approved channels only.",
    fields: sigFields,
    source_image: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "seed-tb-screening",
    name: "Tuberculosis (TB) Screening Attestation",
    description: "Attestation of completed TB screening (PPD, IGRA, or symptom questionnaire).",
    fields: [
      ...sigFields,
      { key: "screening_type", label: "Screening type", type: "select", options: ["PPD skin test", "IGRA blood test", "Symptom questionnaire", "Chest X-ray"], required: true },
      { key: "screening_date", label: "Screening date", type: "date", required: true },
      { key: "result", label: "Result", type: "select", options: ["Negative", "Positive — cleared by provider", "Pending"], required: true },
    ],
    source_image: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "seed-bci-consent",
    name: "Background Check / BCI Consent & Disclosure (OAC 5123-2-02)",
    description: "Consent to BCI/FBI checks, registry checks, rap-back monitoring, and disclosure of new arrests within 14 days.",
    fields: [
      ...sigFields,
      { key: "dob", label: "Date of birth", type: "date", required: true },
      { key: "ssn_last4", label: "SSN (last 4)", type: "text", placeholder: "1234", required: true },
      { key: "prior_disclosure", label: "Any prior arrests/charges/convictions to disclose?", type: "textarea" },
      { key: "consent", label: "I consent to BCI, FBI, registry, and rap-back checks", type: "checkbox", required: true },
    ],
    source_image: null,
    created_at: new Date().toISOString(),
  },
];

function ensureSeeded() {
  try {
    if (localStorage.getItem(SEED_KEY)) return;
    const existing = listTemplatesRaw();
    const existingIds = new Set(existing.map((t) => t.id));
    const merged = [
      ...SEED_TEMPLATES.filter((t) => !existingIds.has(t.id)),
      ...existing,
    ];
    localStorage.setItem(KEY, JSON.stringify(merged));
    localStorage.setItem(SEED_KEY, "1");
  } catch { /* ignore */ }
}

function listTemplatesRaw(): FormTemplate[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as FormTemplate[]) : [];
  } catch {
    return [];
  }
}

export function listTemplates(): FormTemplate[] {
  ensureSeeded();
  return listTemplatesRaw();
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
