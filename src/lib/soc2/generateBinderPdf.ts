import jsPDF from "jspdf";
import { SOC2_CONTROLS, SOC2_CATEGORIES } from "./controls";

export interface TestRunRow {
  control_id: string;
  control_category: string;
  control_name: string;
  status: string;
  notes: string | null;
  evidence_paths: string[] | null;
  auto_check_results: Record<string, { status: string; detail: string }> | null;
  tested_by_name: string | null;
  tested_at: string;
}

export interface BinderInput {
  agencyName: string;
  preparedBy: string;
  preparedAt: Date;
  testRuns: TestRunRow[]; // most-recent run per control
  evidenceImages?: Record<string, string[]>; // control_id -> base64 dataURLs of screenshots
}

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
  if (status === "pass") return "PASS";
  if (status === "fail") return "FAIL";
  if (status === "not_applicable") return "N/A";
  if (status === "in_progress") return "IN PROGRESS";
  return status.toUpperCase();
}

export async function generateSOC2BinderPdf(input: BinderInput): Promise<Blob> {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 54;

  // ───── Cover page ─────
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 200, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text("SOC 2 Type II", margin, 90);
  doc.text("Evidence Binder", margin, 125);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text("Prepared via FocusOS™ Self-Test Wizard", margin, 160);

  doc.setTextColor(15, 23, 42);
  let y = 240;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Agency:", margin, y);
  doc.setFont("helvetica", "normal");
  doc.text(input.agencyName, margin + 90, y);

  y += 22;
  doc.setFont("helvetica", "bold");
  doc.text("Prepared by:", margin, y);
  doc.setFont("helvetica", "normal");
  doc.text(input.preparedBy, margin + 90, y);

  y += 22;
  doc.setFont("helvetica", "bold");
  doc.text("Date:", margin, y);
  doc.setFont("helvetica", "normal");
  doc.text(input.preparedAt.toLocaleString(), margin + 90, y);

  // Summary stats
  y += 50;
  const passed = input.testRuns.filter(r => r.status === "pass").length;
  const failed = input.testRuns.filter(r => r.status === "fail").length;
  const na = input.testRuns.filter(r => r.status === "not_applicable").length;
  const total = SOC2_CONTROLS.length;
  const tested = input.testRuns.length;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Executive Summary", margin, y);
  y += 24;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  const summaryLines = [
    `Total controls in scope: ${total}`,
    `Controls tested: ${tested}`,
    `Passed: ${passed}`,
    `Failed: ${failed}`,
    `Not applicable: ${na}`,
    `Untested: ${total - tested}`,
  ];
  for (const line of summaryLines) {
    doc.text(line, margin, y);
    y += 18;
  }

  // ───── Table of Contents ─────
  doc.addPage();
  y = margin;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Table of Contents", margin, y);
  y += 30;
  doc.setFontSize(10);

  for (const cat of SOC2_CATEGORIES) {
    doc.setFont("helvetica", "bold");
    doc.text(cat, margin, y);
    y += 16;
    doc.setFont("helvetica", "normal");
    const catControls = SOC2_CONTROLS.filter(c => c.category === cat);
    for (const ctrl of catControls) {
      const run = input.testRuns.find(r => r.control_id === ctrl.id);
      const status = run ? statusLabel(run.status) : "UNTESTED";
      const color = run ? statusColor(run.status) : NA_COLOR;
      doc.text(`  ${ctrl.id}  ${ctrl.name}`, margin + 10, y);
      doc.setTextColor(...color);
      doc.text(status, pageWidth - margin - 80, y);
      doc.setTextColor(15, 23, 42);
      y += 14;
      if (y > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
    }
    y += 8;
  }

  // ───── Per-control sections ─────
  for (const cat of SOC2_CATEGORIES) {
    const catControls = SOC2_CONTROLS.filter(c => c.category === cat);
    doc.addPage();
    y = margin;
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 50, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text(cat, margin, 35);
    doc.setTextColor(15, 23, 42);
    y = 80;

    for (const ctrl of catControls) {
      const run = input.testRuns.find(r => r.control_id === ctrl.id);

      // Need ~200pt for a control block; new page if not enough
      if (y > pageHeight - 220) {
        doc.addPage();
        y = margin;
      }

      // Control header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(`${ctrl.id} — ${ctrl.name}`, margin, y);

      const status = run ? statusLabel(run.status) : "UNTESTED";
      const color = run ? statusColor(run.status) : NA_COLOR;
      doc.setFillColor(...color);
      doc.roundedRect(pageWidth - margin - 90, y - 12, 90, 18, 4, 4, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.text(status, pageWidth - margin - 45, y, { align: "center" });
      doc.setTextColor(15, 23, 42);

      y += 18;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      const descLines = doc.splitTextToSize(ctrl.description, pageWidth - margin * 2);
      doc.text(descLines, margin, y);
      y += descLines.length * 11 + 6;

      // Tested by / date
      if (run) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(107, 114, 128);
        doc.text(
          `Tested ${new Date(run.tested_at).toLocaleString()} by ${run.tested_by_name ?? "—"}`,
          margin,
          y,
        );
        doc.setTextColor(15, 23, 42);
        y += 14;

        // Notes
        if (run.notes) {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9);
          doc.text("Notes:", margin, y);
          y += 12;
          doc.setFont("helvetica", "normal");
          const noteLines = doc.splitTextToSize(run.notes, pageWidth - margin * 2);
          doc.text(noteLines, margin, y);
          y += noteLines.length * 11 + 4;
        }

        // Auto-check results
        if (run.auto_check_results && Object.keys(run.auto_check_results).length > 0) {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9);
          doc.text("Automated check results:", margin, y);
          y += 12;
          doc.setFont("helvetica", "normal");
          for (const [id, res] of Object.entries(run.auto_check_results)) {
            const line = `  • ${id}: ${res.status.toUpperCase()} — ${res.detail}`;
            const lines = doc.splitTextToSize(line, pageWidth - margin * 2);
            if (y + lines.length * 11 > pageHeight - margin) {
              doc.addPage();
              y = margin;
            }
            doc.text(lines, margin, y);
            y += lines.length * 11 + 2;
          }
          y += 4;
        }

        // Embedded screenshots
        const imgs = input.evidenceImages?.[ctrl.id] ?? [];
        for (const dataUrl of imgs.slice(0, 2)) {
          try {
            const imgWidth = pageWidth - margin * 2;
            const imgHeight = 220;
            if (y + imgHeight > pageHeight - margin) {
              doc.addPage();
              y = margin;
            }
            doc.setFont("helvetica", "italic");
            doc.setFontSize(8);
            doc.setTextColor(107, 114, 128);
            doc.text("Evidence screenshot:", margin, y);
            doc.setTextColor(15, 23, 42);
            y += 10;
            doc.addImage(dataUrl, "PNG", margin, y, imgWidth, imgHeight, undefined, "MEDIUM");
            y += imgHeight + 8;
          } catch {
            // skip image errors
          }
        }
      } else {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(9);
        doc.setTextColor(107, 114, 128);
        doc.text("No test recorded yet.", margin, y);
        doc.setTextColor(15, 23, 42);
        y += 14;
      }

      // Divider
      doc.setDrawColor(229, 231, 235);
      doc.line(margin, y, pageWidth - margin, y);
      y += 16;
    }
  }

  // ───── Footer attestation ─────
  doc.addPage();
  y = margin;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Attestation", margin, y);
  y += 30;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const attest = `I, ${input.preparedBy}, attest that the test results captured in this binder accurately reflect the security controls implemented for ${input.agencyName} as of ${input.preparedAt.toLocaleDateString()}. Evidence files referenced in this report are stored in the secure evidence repository and available upon auditor request.`;
  const attestLines = doc.splitTextToSize(attest, pageWidth - margin * 2);
  doc.text(attestLines, margin, y);
  y += attestLines.length * 14 + 40;

  doc.line(margin, y, margin + 240, y);
  y += 14;
  doc.setFontSize(9);
  doc.text(`${input.preparedBy}`, margin, y);
  y += 12;
  doc.text(`${input.preparedAt.toLocaleString()}`, margin, y);

  // Page numbers
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 24, { align: "right" });
    doc.text("FocusOS™ SOC 2 Evidence Binder · Confidential", margin, pageHeight - 24);
  }

  return doc.output("blob");
}
