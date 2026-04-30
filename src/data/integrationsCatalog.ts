import {
  Receipt,
  Users,
  AlertTriangle,
  ShieldCheck,
  ClipboardList,
  Brain,
  FileSpreadsheet,
  Activity,
  type LucideIcon,
} from "lucide-react";

export type IntegrationStatus = "ready" | "manual" | "roadmap";

export interface IntegrationSystem {
  id: string;
  name: string;
  fullName: string;
  description: string;
  status: IntegrationStatus;
  icon: LucideIcon;
  exports: string[];
  workflow: string;
  eta?: string;
}

export const INTEGRATION_SYSTEMS: IntegrationSystem[] = [
  {
    id: "mars",
    name: "MARS",
    fullName: "Medicaid Administrative Reporting System",
    description: "Ohio DODD billing reconciliation and waiver claims.",
    status: "ready",
    icon: Receipt,
    exports: [
      "837P-formatted claims CSV",
      "Claims reconciliation report (billed vs. EVV logged)",
      "Variance & denial summary",
    ],
    workflow:
      "Generate the 837P file from your billing dashboard, log into MARS, navigate to Claims → Upload, and select the FocusOS export. We pre-format every field to match MARS's required schema.",
  },
  {
    id: "arc",
    name: "ARC",
    fullName: "Agency Resource Center (Provider Portal)",
    description: "Provider profile, roster, and training matrix uploads.",
    status: "ready",
    icon: Users,
    exports: [
      "Staff roster CSV (DODD-mandated columns)",
      "Training matrix PDF (current at print date)",
      "Provider attestation packet",
    ],
    workflow:
      "Export from HR Hub → Roster, then upload to ARC during your annual provider profile update. Training matrix is generated from completed certifications in your Training Academy.",
  },
  {
    id: "paws",
    name: "PAWS",
    fullName: "Provider Audit Web System",
    description: "DODD audit findings, evidence, and POC submissions.",
    status: "manual",
    icon: ClipboardList,
    exports: [
      "Plan of Correction PDF (matches PAWS field order)",
      "Evidence packet ZIP",
      "Findings response narrative",
    ],
    workflow:
      "Build your POC in /poc-builder, export the PDF, then copy each finding's response into the corresponding PAWS field. Evidence packet uploads as supporting documentation.",
  },
  {
    id: "imagineis",
    name: "ImagineIS",
    fullName: "Individual Service Plan Repository",
    description: "ISP/Service plan summaries and outcome tracking.",
    status: "manual",
    icon: Brain,
    exports: [
      "ISP service summary PDF",
      "Outcome tracking quarterly report",
      "OTS data export (14+ metrics)",
    ],
    workflow:
      "Pull the ISP summary from EHR → Care Plans, then attach to the individual's record in ImagineIS. OTS metrics export quarterly for SSA submission.",
  },
  {
    id: "evv",
    name: "EVV Aggregator",
    fullName: "Sandata / HHAeXchange",
    description: "Electronic Visit Verification visit logs.",
    status: "ready",
    icon: Activity,
    exports: [
      "Visit log CSV (Sandata-compatible)",
      "GPS check-in/check-out export",
      "Visit reconciliation vs. authorized hours",
    ],
    workflow:
      "EVV exports run automatically nightly to your aggregator, or generate on-demand from /evv. We support both Sandata and HHAeXchange field schemas.",
  },
  {
    id: "mits",
    name: "Medicaid MITS",
    fullName: "Medicaid Information Technology System",
    description: "Direct Medicaid fee-for-service claim submission format.",
    status: "ready",
    icon: FileSpreadsheet,
    exports: [
      "837P claim file",
      "EVV reconciliation packet",
      "Remittance reconciliation worksheet",
    ],
    workflow:
      "Generate 837P from /billable-services, then submit through your clearinghouse or directly via the Ohio Medicaid portal. We auto-validate HCPCS codes and modifier combinations.",
  },
  {
    id: "gatekeeper",
    name: "Gatekeeper",
    fullName: "Background Check & Registry Verification",
    description: "DODD Abuser Registry and BCI/FBI background checks.",
    status: "roadmap",
    icon: ShieldCheck,
    exports: ["Coming Q2 2026"],
    workflow:
      "Today: track expirations and upload completed checks manually in HR Hub. Roadmap: direct submission via partnership with Ohio AG's office.",
    eta: "Q2 2026",
  },
  {
    id: "bis",
    name: "BIS",
    fullName: "Behavior Intervention System",
    description: "Behavior support plans and incident pattern tracking.",
    status: "roadmap",
    icon: AlertTriangle,
    exports: ["Coming Q2 2026"],
    workflow:
      "Today: behavior plans live in EHR with structured templates. Roadmap: BIS-formatted export and incident pattern analytics.",
    eta: "Q2 2026",
  },
];

export const STATUS_META: Record<
  IntegrationStatus,
  { label: string; bg: string; text: string; border: string; ring: string }
> = {
  ready: {
    label: "Export Ready",
    bg: "bg-traffic-green/10",
    text: "text-traffic-green",
    border: "border-traffic-green/30",
    ring: "ring-traffic-green/20",
  },
  manual: {
    label: "Manual Pre-fill",
    bg: "bg-amber-500/10",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-500/30",
    ring: "ring-amber-500/20",
  },
  roadmap: {
    label: "Roadmap",
    bg: "bg-muted",
    text: "text-muted-foreground",
    border: "border-border",
    ring: "ring-border",
  },
};
