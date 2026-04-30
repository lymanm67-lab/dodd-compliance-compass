import jsPDF from "jspdf";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
  PageBreak,
} from "docx";
import { saveAs } from "file-saver";
import type { POCPlan } from "@/types/poc";
import { PDF_BRANDING } from "@/lib/pdfBranding";

const safeFilename = (plan: POCPlan, ext: string) => {
  const agency = (plan.agency_name || "POC").replace(/[^a-z0-9-_ ]/gi, "").trim().slice(0, 40) || "POC";
  const date = plan.audit_date || new Date().toISOString().split("T")[0];
  return `${agency} — Plan of Correction (${date}).${ext}`.replace(/\s+/g, "_");
};

const fmtDate = (iso: string | null | undefined) => {
  if (!iso) return "—";
  const d = new Date(iso + (iso.length === 10 ? "T00:00:00" : ""));
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
};

// =============== PDF EXPORT ===============
export function exportPOCToPDF(plan: POCPlan) {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentW = pageW - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const drawHeader = () => {
    doc.setFillColor(PDF_BRANDING.primaryColor);
    doc.rect(0, 0, pageW, 8, "F");
    doc.setFontSize(9);
    doc.setTextColor(100);
    doc.text(PDF_BRANDING.companyName, margin, y);
    doc.text(PDF_BRANDING.website, pageW - margin, y, { align: "right" });
    y += 18;
    doc.setFontSize(20);
    doc.setTextColor(30, 58, 95);
    doc.setFont("helvetica", "bold");
    doc.text("Plan of Correction", margin, y);
    y += 22;
    doc.setFontSize(10);
    doc.setTextColor(80);
    doc.setFont("helvetica", "normal");
    doc.text("DRIVEN™ Framework + Ohio DODD Required Fields", margin, y);
    y += 16;
    doc.setDrawColor(220);
    doc.line(margin, y, pageW - margin, y);
    y += 16;
  };

  const writeLabelValue = (label: string, value: string) => {
    ensureSpace(28);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(60);
    doc.text(label.toUpperCase(), margin, y);
    y += 12;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(20);
    const lines = doc.splitTextToSize(value || "—", contentW);
    ensureSpace(lines.length * 14);
    doc.text(lines, margin, y);
    y += lines.length * 14 + 6;
  };

  const sectionHeading = (text: string) => {
    ensureSpace(36);
    y += 4;
    doc.setFillColor(245, 247, 250);
    doc.rect(margin - 6, y - 12, contentW + 12, 22, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(30, 58, 95);
    doc.text(text, margin, y + 3);
    y += 22;
  };

  drawHeader();

  // Provider info
  sectionHeading("Provider Information");
  writeLabelValue("Agency Name", plan.agency_name);
  writeLabelValue("Owner / Administrator", plan.owner_name);
  writeLabelValue("Title", plan.signer_title);
  writeLabelValue("Contact Email", plan.contact_email);

  // Audit info
  sectionHeading("Audit / Survey Information");
  writeLabelValue("Audit Date", fmtDate(plan.audit_date));
  writeLabelValue("Surveyor", plan.surveyor_name);
  writeLabelValue("Surveying Agency", plan.surveyor_agency);
  if (plan.scope_summary) writeLabelValue("Scope Summary", plan.scope_summary);

  // Findings
  plan.findings.forEach((f, i) => {
    sectionHeading(`Finding ${i + 1} of ${plan.findings.length}`);
    writeLabelValue("Citation / Tag", f.citation);
    writeLabelValue("Finding (Surveyor's wording)", f.finding_text);
    if (f.scope_severity) writeLabelValue("Scope & Severity", f.scope_severity);
    writeLabelValue("Root Cause (DRIVEN — Diagnose)", f.root_cause);
    writeLabelValue("Corrective Actions (DRIVEN — Resolve & Implement)", f.corrective_actions);
    writeLabelValue("Responsible Staff", f.responsible_staff);
    writeLabelValue("Target Completion Date", fmtDate(f.target_completion_date));
    writeLabelValue("Verification Plan (DRIVEN — Verify)", f.verification_plan);
    if (f.monitoring_frequency) writeLabelValue("Monitoring Frequency (DRIVEN — Nurture)", f.monitoring_frequency);
  });

  // Signature
  sectionHeading("Provider Certification & Signature");
  doc.setFontSize(10);
  doc.setTextColor(40);
  doc.setFont("helvetica", "normal");
  const cert =
    "I certify that the information contained in this Plan of Correction is true and accurate to the best of my knowledge, and that the corrective actions described will be implemented as stated.";
  const certLines = doc.splitTextToSize(cert, contentW);
  ensureSpace(certLines.length * 13 + 80);
  doc.text(certLines, margin, y);
  y += certLines.length * 13 + 10;

  if (plan.provider_signature) {
    try {
      doc.addImage(plan.provider_signature, "PNG", margin, y, 180, 60);
    } catch (e) {
      console.warn("Signature image failed", e);
    }
  }
  doc.setDrawColor(120);
  doc.line(margin, y + 64, margin + 220, y + 64);
  doc.setFontSize(9);
  doc.setTextColor(80);
  doc.text("Provider Signature", margin, y + 78);
  doc.text(`${plan.owner_name || "—"}, ${plan.signer_title || ""}`, margin, y + 92);
  doc.text(`Date Signed: ${fmtDate(plan.date_signed)}`, margin + 280, y + 78);

  // Footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setTextColor(140);
    doc.text(
      `${PDF_BRANDING.appNameFull} • ${PDF_BRANDING.companyName} • ${PDF_BRANDING.copyrightNotice}`,
      margin,
      pageH - 24,
    );
    doc.text(`Page ${p} of ${pageCount}`, pageW - margin, pageH - 24, { align: "right" });
  }

  doc.save(safeFilename(plan, "pdf"));
}

// =============== DOCX EXPORT ===============
const cellBorder = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const cellBorders = { top: cellBorder, bottom: cellBorder, left: cellBorder, right: cellBorder };

const labelCell = (label: string) =>
  new TableCell({
    width: { size: 2880, type: WidthType.DXA },
    borders: cellBorders,
    shading: { fill: "F2F4F7", type: ShadingType.CLEAR, color: "auto" },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({ children: [new TextRun({ text: label, bold: true, size: 20 })] })],
  });

const valueCell = (value: string) =>
  new TableCell({
    width: { size: 6480, type: WidthType.DXA },
    borders: cellBorders,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({ children: [new TextRun({ text: value || "—", size: 20 })] })],
  });

const kvTable = (rows: Array<[string, string]>) =>
  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2880, 6480],
    rows: rows.map(([k, v]) => new TableRow({ children: [labelCell(k), valueCell(v)] })),
  });

const heading = (text: string) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 320, after: 120 },
    children: [new TextRun({ text, bold: true, color: "1E3A5F", size: 26 })],
  });

const spacer = () => new Paragraph({ children: [new TextRun(" ")] });

export async function exportPOCToDOCX(plan: POCPlan) {
  const findingChildren = plan.findings.flatMap((f, i) => [
    heading(`Finding ${i + 1} of ${plan.findings.length}`),
    kvTable([
      ["Citation / Tag", f.citation],
      ["Finding (Surveyor's wording)", f.finding_text],
      ["Scope & Severity", f.scope_severity],
      ["Root Cause (DRIVEN — Diagnose)", f.root_cause],
      ["Corrective Actions (DRIVEN — Resolve & Implement)", f.corrective_actions],
      ["Responsible Staff", f.responsible_staff],
      ["Target Completion Date", fmtDate(f.target_completion_date)],
      ["Verification Plan (DRIVEN — Verify)", f.verification_plan],
      ["Monitoring Frequency (DRIVEN — Nurture)", f.monitoring_frequency],
    ]),
    spacer(),
  ]);

  const doc = new Document({
    creator: PDF_BRANDING.companyName,
    title: `Plan of Correction — ${plan.agency_name}`,
    styles: {
      default: { document: { run: { font: "Arial", size: 22 } } },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
          },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            children: [new TextRun({ text: PDF_BRANDING.companyName, bold: true, size: 18, color: "1E3A5F" })],
          }),
          new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { after: 240 },
            children: [new TextRun({ text: PDF_BRANDING.website, size: 18, color: "666666" })],
          }),
          new Paragraph({
            heading: HeadingLevel.TITLE,
            spacing: { after: 120 },
            children: [new TextRun({ text: "Plan of Correction", bold: true, size: 40, color: "1E3A5F" })],
          }),
          new Paragraph({
            spacing: { after: 240 },
            children: [
              new TextRun({
                text: "DRIVEN™ Framework + Ohio DODD Required Fields",
                italics: true,
                size: 20,
                color: "555555",
              }),
            ],
          }),

          heading("Provider Information"),
          kvTable([
            ["Agency Name", plan.agency_name],
            ["Owner / Administrator", plan.owner_name],
            ["Title", plan.signer_title],
            ["Contact Email", plan.contact_email],
          ]),

          heading("Audit / Survey Information"),
          kvTable([
            ["Audit Date", fmtDate(plan.audit_date)],
            ["Surveyor", plan.surveyor_name],
            ["Surveying Agency", plan.surveyor_agency],
            ["Scope Summary", plan.scope_summary],
          ]),

          ...findingChildren,

          heading("Provider Certification & Signature"),
          new Paragraph({
            spacing: { after: 240 },
            children: [
              new TextRun({
                text:
                  "I certify that the information contained in this Plan of Correction is true and accurate to the best of my knowledge, and that the corrective actions described will be implemented as stated.",
                size: 22,
              }),
            ],
          }),
          kvTable([
            ["Signed By", `${plan.owner_name || "—"}${plan.signer_title ? `, ${plan.signer_title}` : ""}`],
            ["Date Signed", fmtDate(plan.date_signed)],
            ["Signature", plan.provider_signature ? "(electronic signature on file — see PDF)" : "Not yet signed"],
          ]),

          new Paragraph({ children: [new PageBreak()] }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: `${PDF_BRANDING.appNameFull} • ${PDF_BRANDING.copyrightNotice}`,
                size: 16,
                color: "999999",
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, safeFilename(plan, "docx"));
}
