import jsPDF from "jspdf";
import { SOC2_CONTROLS, SOC2_CATEGORIES } from "./controls";
import type { TestRunRow } from "./generateBinderPdf";

export interface BAARecord {
  agency_name: string;
  signer_name: string;
  signer_title: string;
  signer_email: string;
  signed_at: string;
  signature_method: string;
  ip_address?: string | null;
  template_version?: string | null;
  attestation_accepted?: boolean | null;
  id?: string;
}

export interface AuditorPackInput {
  agencyName: string;
  preparedBy: string;
  preparedAt: Date;
  baa: BAARecord | null;
  testRuns: TestRunRow[];
  evidenceImages?: Record<string, string[]>;
}

const HIPAA_CONTROLS = [
  { label: "Encryption at Rest", detail: "AES-256 on all PHI columns" },
  { label: "Encryption in Transit", detail: "TLS 1.3 enforced on all connections" },
  { label: "Access Controls", detail: "Role-based (owner, qa_lead, dsp, admin) + Row-Level Security" },
  { label: "Audit Logging", detail: "Immutable trail on all PHI access (WITH CHECK false triggers)" },
  { label: "Data Minimization", detail: "SSN/Medicaid IDs stripped before AI processing" },
  { label: "Breach Notification", detail: "60-day HHS notification process documented" },
];

const PASS_COLOR: [number, number, number] = [22, 163, 74];
const FAIL_COLOR: [number, number, number] = [220, 38, 38];
const NA_COLOR: [number, number, number] = [107, 114, 128];
const INFO_COLOR: [number, number, number] = [37, 99, 235];

function statusColor(status: string): [number, number, number] {
  if (status === "pass") return PASS_COLOR;
  if (status === "fail") return FAIL_COLOR;
  if (status === "not_applicable") return NA_COLOR;
  return INFO_COLOR;
}

function statusLabel(status: string): string {
  if (status === "pass") return "EVIDENCE COLLECTED";
  if (status === "fail") return "REMEDIATION IN PROGRESS";
  if (status === "not_applicable") return "N/A";
  if (status === "in_progress") return "IN PROGRESS";
  return status.toUpperCase();
}

/**
 * Generates a single PDF intended to be shared with auditors / payers.
 * Contains: cover, HIPAA Safeguards summary, signed BAA details, SOC 2 control evidence pages.
 * NOTE: SOC 2 progress percentages are intentionally NOT included anywhere in this document.
 */
export async function generateAuditorPackPdf(input: AuditorPackInput): Promise<Blob> {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 54;
  const contentWidth = pageWidth - margin * 2;

  const newPageIfNeeded = (currentY: number, neededHeight: number): number => {
    if (currentY + neededHeight > pageHeight - margin) {
      doc.addPage();
      return margin;
    }
    return currentY;
  };

  // ───────── Cover ─────────
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 220, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text("Compliance & Security", margin, 95);
  doc.text("Auditor Pack", margin, 130);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text("Prepared via FocusOS\u2122 Security & Compliance Center", margin, 165);

  doc.setTextColor(15, 23, 42);
  let y = 260;
  const drawLabelValue = (label: string, value: string) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(label, margin, y);
    doc.setFont("helvetica", "normal");
    doc.text(value, margin + 110, y);
    y += 22;
  };
  drawLabelValue("Agency:", input.agencyName);
  drawLabelValue("Prepared by:", input.preparedBy);
  drawLabelValue("Date:", input.preparedAt.toLocaleString());

  y += 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Contents of this document", margin, y);
  y += 22;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  const toc = [
    "1.  HIPAA Safeguards (45 CFR §164) — implementation summary",
    "2.  Business Associate Agreement (BAA) — signature record",
    "3.  SOC 2 Type II — evidence binder (per-control test results)",
  ];
  for (const line of toc) {
    doc.text(line, margin, y);
    y += 18;
  }

  y += 24;
  doc.setFontSize(9);
  doc.setTextColor(107, 114, 128);
  const note = doc.splitTextToSize(
    "This document is provided for audit and partner due-diligence purposes. " +
    "It contains a snapshot of the controls FocusOS\u2122 has implemented as a Business Associate. " +
    "For the agency's own HIPAA Risk Analysis, refer to the agency's internal compliance program.",
    contentWidth,
  );
  doc.text(note, margin, y);
  doc.setTextColor(15, 23, 42);

  // ───────── Section 1: HIPAA Safeguards ─────────
  doc.addPage();
  y = margin;
  doc.setFillColor(22, 163, 74);
  doc.rect(0, 0, pageWidth, 60, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("1. HIPAA Safeguards", margin, 40);
  doc.setTextColor(15, 23, 42);
  y = 90;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Status: 100% Implemented", margin, y);
  y += 20;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const hipaaIntro = doc.splitTextToSize(
    "All Administrative, Physical, and Technical Safeguards required by 45 CFR §164 (the HIPAA Security Rule) " +
    "are active across the FocusOS\u2122 platform. The following control inventory summarizes the technical " +
    "safeguards in production.",
    contentWidth,
  );
  doc.text(hipaaIntro, margin, y);
  y += hipaaIntro.length * 12 + 12;

  for (const ctrl of HIPAA_CONTROLS) {
    y = newPageIfNeeded(y, 50);
    doc.setDrawColor(220, 220, 220);
    doc.setFillColor(240, 253, 244);
    doc.roundedRect(margin, y, contentWidth, 42, 4, 4, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(22, 101, 52);
    doc.text(`\u2713 ${ctrl.label}`, margin + 12, y + 17);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(55, 65, 81);
    const detailLines = doc.splitTextToSize(ctrl.detail, contentWidth - 24);
    doc.text(detailLines, margin + 12, y + 32);
    doc.setTextColor(15, 23, 42);
    y += 52;
  }

  // ───────── Section 2: BAA ─────────
  doc.addPage();
  y = margin;
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageWidth, 60, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("2. Business Associate Agreement", margin, 40);
  doc.setTextColor(15, 23, 42);
  y = 90;

  if (!input.baa) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(11);
    doc.setTextColor(107, 114, 128);
    doc.text("No countersigned BAA on file at the time this pack was generated.", margin, y);
    doc.setTextColor(15, 23, 42);
  } else {
    const b = input.baa;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(22, 101, 52);
    doc.text(`\u2713 BAA on file — signed ${new Date(b.signed_at).toLocaleDateString()}`, margin, y);
    doc.setTextColor(15, 23, 42);
    y += 24;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const intro = doc.splitTextToSize(
      "FocusOS\u2122 (the Business Associate) and the Covered Entity below have executed a Business " +
      "Associate Agreement compliant with 45 CFR §164.504(e). Signature audit trail follows.",
      contentWidth,
    );
    doc.text(intro, margin, y);
    y += intro.length * 12 + 14;

    const baaRows: Array<[string, string]> = [
      ["Covered Entity (Agency):", b.agency_name],
      ["Signer name:", b.signer_name],
      ["Signer title:", b.signer_title],
      ["Signer email:", b.signer_email],
      ["Signed at:", new Date(b.signed_at).toLocaleString()],
      ["Signature method:", b.signature_method === "drawn" ? "Drawn (handwritten)" : "Typed"],
      ["IP address (capture):", b.ip_address || "Not recorded"],
      ["Template version:", b.template_version || "v1"],
      ["Attestation accepted:", b.attestation_accepted ? "Yes" : "No"],
      ["Agreement ID:", b.id || "—"],
    ];

    doc.setFontSize(10);
    for (const [label, value] of baaRows) {
      y = newPageIfNeeded(y, 22);
      doc.setFont("helvetica", "bold");
      doc.text(label, margin, y);
      doc.setFont("helvetica", "normal");
      const valueLines = doc.splitTextToSize(value, contentWidth - 180);
      doc.text(valueLines, margin + 180, y);
      y += Math.max(16, valueLines.length * 12) + 4;
    }
  }

  // ───────── Section 3: SOC 2 Evidence Binder (no percentages) ─────────
  doc.addPage();
  y = margin;
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 60, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("3. SOC 2 Type II — Evidence Binder", margin, 40);
  doc.setTextColor(15, 23, 42);
  y = 90;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const soc2Intro = doc.splitTextToSize(
    "FocusOS\u2122 is preparing for SOC 2 Type II certification. The following pages list each control in scope " +
    "with its most recent test result and any captured evidence. Controls with no recorded test are marked " +
    "as such; remediation work is tracked internally and made available to auditors during the audit window.",
    contentWidth,
  );
  doc.text(soc2Intro, margin, y);
  y += soc2Intro.length * 12 + 16;

  // Per-category control list — status badges only, NO percentages
  for (const cat of SOC2_CATEGORIES) {
    const catControls = SOC2_CONTROLS.filter(c => c.category === cat);
    y = newPageIfNeeded(y, 60);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y - 14, contentWidth, 22, "F");
    doc.text(cat, margin + 8, y);
    y += 20;

    for (const ctrl of catControls) {
      const run = input.testRuns.find(r => r.control_id === ctrl.id);
      y = newPageIfNeeded(y, 90);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(`${ctrl.id} \u2014 ${ctrl.name}`, margin, y);

      const label = run ? statusLabel(run.status) : "PENDING TEST";
      const color = run ? statusColor(run.status) : NA_COLOR;
      doc.setFillColor(...color);
      doc.roundedRect(pageWidth - margin - 160, y - 12, 160, 18, 4, 4, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.text(label, pageWidth - margin - 80, y, { align: "center" });
      doc.setTextColor(15, 23, 42);
      y += 16;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      const descLines = doc.splitTextToSize(ctrl.description, contentWidth);
      doc.text(descLines, margin, y);
      y += descLines.length * 11 + 4;

      if (run) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(107, 114, 128);
        doc.text(
          `Tested ${new Date(run.tested_at).toLocaleString()} by ${run.tested_by_name ?? "Account owner"}`,
          margin,
          y,
        );
        doc.setTextColor(15, 23, 42);
        y += 12;

        if (run.notes) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(9);
          const notesLines = doc.splitTextToSize(`Notes: ${run.notes}`, contentWidth);
          y = newPageIfNeeded(y, notesLines.length * 11 + 4);
          doc.text(notesLines, margin, y);
          y += notesLines.length * 11 + 4;
        }

        // Embed up to 2 evidence images per control
        const imgs = input.evidenceImages?.[ctrl.id] ?? [];
        for (const dataUrl of imgs.slice(0, 2)) {
          y = newPageIfNeeded(y, 180);
          try {
            doc.addImage(dataUrl, "PNG", margin, y, 200, 140, undefined, "FAST");
            y += 150;
          } catch {
            // skip unreadable image
          }
        }
      }

      y += 10;
    }
    y += 6;
  }

  // ───────── Footer on every page ─────────
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text(
      `FocusOS\u2122 Auditor Pack \u00B7 ${input.agencyName} \u00B7 Generated ${input.preparedAt.toLocaleDateString()}`,
      margin,
      pageHeight - 24,
    );
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 24, { align: "right" });
  }

  return doc.output("blob");
}
