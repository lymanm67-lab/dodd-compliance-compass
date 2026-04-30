export interface POCFinding {
  id: string;
  citation: string;
  finding_text: string;
  scope_severity: string;
  // DRIVEN: Diagnose
  root_cause: string;
  // DRIVEN: Resolve / Implement — corrective actions
  corrective_actions: string;
  // Ohio DODD required fields
  responsible_staff: string;
  target_completion_date: string;
  // DRIVEN: Verify / Nurture
  verification_plan: string;
  monitoring_frequency: string;
}

export interface POCPlan {
  id?: string;
  user_id?: string;
  agency_name: string;
  owner_name: string;
  signer_title: string;
  contact_email: string;
  audit_date: string;
  surveyor_name: string;
  surveyor_agency: string;
  scope_summary: string;
  findings: POCFinding[];
  provider_signature: string | null;
  date_signed: string | null;
  status: "draft" | "signed" | "submitted";
  created_at?: string;
  updated_at?: string;
}

export const emptyFinding = (): POCFinding => ({
  id: crypto.randomUUID(),
  citation: "",
  finding_text: "",
  scope_severity: "",
  root_cause: "",
  corrective_actions: "",
  responsible_staff: "",
  target_completion_date: "",
  verification_plan: "",
  monitoring_frequency: "",
});

export const emptyPOC = (): POCPlan => ({
  agency_name: "",
  owner_name: "",
  signer_title: "Owner / Administrator",
  contact_email: "",
  audit_date: "",
  surveyor_name: "",
  surveyor_agency: "Ohio Department of Developmental Disabilities (DODD)",
  scope_summary: "",
  findings: [emptyFinding()],
  provider_signature: null,
  date_signed: null,
  status: "draft",
});
