import jsPDF from "jspdf";

const TRUST_CENTER_URL = "https://trust.lovable.dev";
const PLATFORM_ENTITY = "Lovable AB";
const APP_VENDOR = "Focused Driven Compliance Advisors, LLC";
const SUPPORT_EMAIL = "info@focuseddriven.com";

export function generateSecuritySummaryPdf(opts?: { agencyName?: string }) {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 54;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const writeWrapped = (
    text: string,
    size = 10,
    style: "normal" | "bold" = "normal",
    lineGap = 4
  ) => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, pageW - margin * 2);
    lines.forEach((line: string) => {
      ensureSpace(size + lineGap);
      doc.text(line, margin, y);
      y += size + lineGap;
    });
  };

  // Header bar
  doc.setFillColor(15, 27, 61); // navy
  doc.rect(0, 0, pageW, 70, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("FocusOS™ Security & Compliance Summary", margin, 32);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    `Generated ${new Date().toLocaleDateString()}  •  Prepared by ${APP_VENDOR}`,
    margin,
    52
  );
  doc.setTextColor(0, 0, 0);
  y = 100;

  if (opts?.agencyName) {
    writeWrapped(`Prepared for: ${opts.agencyName}`, 11, "bold");
    y += 6;
  }

  // Intro
  writeWrapped(
    "FocusOS is a HIPAA-first compliance platform for Home- and Community-Based Services (HCBS) providers. This document summarizes the security posture of the underlying infrastructure and the application-layer safeguards built into FocusOS.",
    10
  );
  y += 8;

  // Section: Platform Certifications
  writeWrapped("Platform Infrastructure Certifications", 14, "bold");
  y += 4;
  writeWrapped(
    `FocusOS is built and hosted on the Lovable Cloud platform, operated by ${PLATFORM_ENTITY}. The platform holds the following independent third-party certifications:`,
    10
  );
  y += 6;

  const certs = [
    {
      name: "SOC 2 Type II",
      detail:
        "Independently audited controls covering Security, Availability, and Confidentiality Trust Services Criteria, evaluated over an audit period (not point-in-time).",
    },
    {
      name: "ISO/IEC 27001",
      detail:
        "International standard for Information Security Management Systems (ISMS), certifying the platform's risk-based security program.",
    },
    {
      name: "GDPR Compliant",
      detail:
        "EU General Data Protection Regulation compliance, including regional data residency options (US, EU, Australia) and Data Processing Agreements (DPA) on request.",
    },
  ];

  certs.forEach((c) => {
    writeWrapped(`• ${c.name}`, 11, "bold");
    writeWrapped(c.detail, 10);
    y += 4;
  });

  y += 4;
  writeWrapped(
    `Audited Entity: ${PLATFORM_ENTITY} (Stockholm, Sweden) — the operator of the Lovable Cloud platform that hosts FocusOS.`,
    10,
    "bold"
  );
  y += 6;
  writeWrapped(
    `Trust Center & Report Access: ${TRUST_CENTER_URL}`,
    10,
    "bold"
  );
  writeWrapped(
    "Your security or compliance team can request the full SOC 2 Type II report, ISO 27001 certificate, DPA, and current subprocessor list directly through the Trust Center after signing a standard NDA.",
    10
  );
  y += 10;

  // Section: Roadmap to FocusOS-branded SOC 2
  ensureSpace(40);
  writeWrapped("Roadmap to a FocusOS-Branded SOC 2 Audit", 14, "bold");
  y += 4;
  writeWrapped(
    "SOC 2 audits primarily evaluate infrastructure controls (data centers, encryption, key management, backups, change management, incident response) — roughly 90% of which live at the platform layer. By building on Lovable Cloud (SOC 2 Type II + ISO 27001 audited under Lovable AB), FocusOS inherits and operates within those audited controls today. This is the same shared-responsibility model used by SaaS vendors who reference their cloud provider's SOC reports.",
    10
  );
  y += 6;
  writeWrapped(
    "We will pursue an independent FocusOS-branded SOC 2 audit as enterprise demand warrants — tied to a milestone rather than a fixed date so the audit investment is funded by recurring revenue and does not force a price increase on existing customers:",
    10
  );
  y += 4;
  writeWrapped("• Today: Operating under Lovable Cloud's audited SOC 2 Type II + ISO 27001 controls.", 10);
  writeWrapped("• Feb / Mar 2026: SaaS platform release across Agency and Enterprise tiers.", 10);
  writeWrapped("• Trigger milestone: 100 paying agencies on Agency or Enterprise tier — begin formal readiness assessment, then Type I followed by Type II.", 10);
  y += 6;

  // Section: App-Layer Safeguards
  ensureSpace(40);
  writeWrapped("FocusOS Application-Layer Safeguards", 14, "bold");
  y += 4;
  const safeguards = [
    "256-bit AES encryption at rest and TLS 1.2+ in transit for all PHI.",
    "Mandatory HIPAA digital acknowledgment gate before any user can access client data.",
    "Row-Level Security (RLS) enforced at the database layer — agencies cannot access another provider's records.",
    "Comprehensive audit logging of every read, edit, and deletion of sensitive records (timestamp, user ID, action).",
    "Role-Based Access Control (owner, QA lead, DSP, admin) enforced server-side, not in the browser.",
    "JWT-validated edge functions with tenant isolation enforcement.",
    "Append-only audit log tables with WITH CHECK (false) RLS policies — tamper-evident.",
    "Customer data is never sold, shared, or used to train AI models.",
  ];
  safeguards.forEach((s) => {
    writeWrapped(`• ${s}`, 10);
  });
  y += 8;

  // Section: How This Protects Your Agency
  ensureSpace(40);
  writeWrapped("How This Protects Your Agency", 14, "bold");
  y += 4;
  writeWrapped(
    "When a county board, MCO, DODD surveyor, or enterprise referral source asks how you protect client data, you can present this summary plus the platform's SOC 2 Type II and ISO 27001 reports as third-party-verified evidence. This satisfies most vendor security questionnaires and reduces your liability exposure by demonstrating that infrastructure-layer risk is managed by an audited provider.",
    10
  );
  y += 8;

  // Section: HIPAA Posture
  ensureSpace(40);
  writeWrapped("HIPAA Posture", 14, "bold");
  y += 4;
  writeWrapped(
    "FocusOS implements HIPAA Technical Safeguards (45 C.F.R. § 164.312) including encryption, unique user identification, automatic logoff, audit controls, and integrity controls. A signed Business Associate Agreement (BAA) is available on request. Breach notification protocols meet the requirements of 45 C.F.R. § 164.410.",
    10
  );
  y += 10;

  // Footer / Contact
  ensureSpace(60);
  doc.setDrawColor(200);
  doc.line(margin, y, pageW - margin, y);
  y += 14;
  writeWrapped("Document Requests", 12, "bold");
  writeWrapped(
    `For BAAs, DPAs, or additional security documentation, contact ${SUPPORT_EMAIL}. For platform-level audit reports (SOC 2 Type II, ISO 27001), visit ${TRUST_CENTER_URL}.`,
    10
  );
  y += 6;
  writeWrapped(
    "This summary is provided for informational purposes and does not constitute a warranty. Certifications listed are held by the platform provider and verifiable through their Trust Center.",
    8
  );

  // Page numbers
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120);
    doc.text(
      `FocusOS Security Summary  •  Page ${i} of ${pageCount}`,
      pageW / 2,
      pageH - 20,
      { align: "center" }
    );
  }

  const filename = `FocusOS-Security-Summary-${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
}
