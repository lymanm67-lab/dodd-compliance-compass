import jsPDF from "jspdf";

export interface BAAData {
  agencyName: string;
  signerName: string;
  signerTitle: string;
  signerEmail: string;
  agencyAddress?: string;
  signatureMethod: "typed" | "drawn";
  signatureData: string; // typed name OR data URL
  signedAt: Date;
  templateVersion: string;
}

const SECTIONS: { heading: string; body: string }[] = [
  {
    heading: "1. Definitions",
    body:
      'Capitalized terms used but not otherwise defined in this Business Associate Agreement ("BAA") shall have the meanings ascribed under the Health Insurance Portability and Accountability Act of 1996, as amended by the HITECH Act, and the regulations at 45 C.F.R. Parts 160 and 164 (collectively, "HIPAA"). "Covered Entity" means the Provider Agency identified above. "Business Associate" means FocusOS, operated by Focused Driven LLC. "PHI" means Protected Health Information.',
  },
  {
    heading: "2. Permitted Uses and Disclosures",
    body:
      "Business Associate may use or disclose PHI only as necessary to perform the services set forth in the underlying FocusOS Subscription Agreement, as required by law, or as Covered Entity expressly authorizes in writing. Business Associate shall not use or disclose PHI in any manner that would violate HIPAA if done by Covered Entity, except for proper management and administration of Business Associate or to carry out its legal responsibilities.",
  },
  {
    heading: "3. Safeguards",
    body:
      "Business Associate shall implement administrative, physical, and technical safeguards that reasonably and appropriately protect the confidentiality, integrity, and availability of electronic PHI it creates, receives, maintains, or transmits on behalf of Covered Entity, in accordance with 45 C.F.R. §§ 164.308, 164.310, 164.312, and 164.316. This includes encryption at rest (AES-256), encryption in transit (TLS 1.3), role-based access controls, and audit logging.",
  },
  {
    heading: "4. Subcontractors",
    body:
      "Business Associate shall ensure that any subcontractor that creates, receives, maintains, or transmits PHI on its behalf agrees in writing to substantially the same restrictions and conditions that apply to Business Associate under this BAA. Current subprocessors include: Supabase (database & storage hosting), Resend (transactional email), Stripe (payment processing), and Google Cloud AI (with PHI redaction prior to model invocation). An updated list is maintained at focusosapp.com/subprocessors.",
  },
  {
    heading: "5. Reporting of Breaches & Security Incidents",
    body:
      "Business Associate shall report to Covered Entity any Use or Disclosure of PHI not provided for by this BAA, including Breaches of Unsecured PHI as required by 45 C.F.R. § 164.410, without unreasonable delay and in no case later than sixty (60) calendar days after Discovery. Reports will include the identification of each individual whose Unsecured PHI was, or is reasonably believed to have been, accessed, acquired, used, or disclosed.",
  },
  {
    heading: "6. Access, Amendment & Accounting",
    body:
      "Within fifteen (15) business days of a written request from Covered Entity, Business Associate shall make PHI available to Covered Entity, incorporate amendments to PHI, and provide an accounting of disclosures, all as necessary to enable Covered Entity to comply with 45 C.F.R. §§ 164.524, 164.526, and 164.528.",
  },
  {
    heading: "7. Internal Practices",
    body:
      "Business Associate shall make its internal practices, books, and records relating to the use and disclosure of PHI received from Covered Entity available to the Secretary of the U.S. Department of Health and Human Services for purposes of determining Covered Entity's compliance with HIPAA.",
  },
  {
    heading: "8. Term & Termination",
    body:
      "This BAA is effective as of the Signature Date below and remains in effect until the underlying FocusOS Subscription Agreement is terminated. Upon termination, Business Associate shall return or destroy all PHI received from, or created on behalf of, Covered Entity within thirty (30) days. If return or destruction is infeasible, Business Associate shall extend the protections of this BAA to such PHI and limit further uses and disclosures.",
  },
  {
    heading: "9. Indemnification & Limitation of Liability",
    body:
      "Each party shall indemnify and hold the other harmless from claims arising out of its own breach of this BAA or violation of HIPAA. The aggregate liability of either party under this BAA shall not exceed the limitation of liability set forth in the underlying FocusOS Subscription Agreement, except for liabilities arising from a party's gross negligence, willful misconduct, or breach of confidentiality obligations.",
  },
  {
    heading: "10. Miscellaneous",
    body:
      "This BAA shall be governed by the laws of the State of Ohio, without regard to conflicts of law. If any provision is held invalid, the remainder shall continue in full force. This BAA may be executed electronically under the federal E-SIGN Act and Ohio Uniform Electronic Transactions Act, and an electronic signature is deemed equivalent to a handwritten one.",
  },
];

export async function generateBAAPdf(data: BAAData): Promise<Blob> {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 54;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (h: number) => {
    if (y + h > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Business Associate Agreement", margin, y);
  y += 22;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(90);
  doc.text(
    `HIPAA-compliant BAA between FocusOS (Business Associate) and the Provider Agency named below.`,
    margin,
    y,
    { maxWidth: contentWidth }
  );
  y += 30;
  doc.setTextColor(0);

  // Parties block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Parties", margin, y);
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const parties = [
    `Business Associate: FocusOS (operated by Focused Driven LLC)`,
    `   Address: Ohio, USA  |  Contact: compliance@focusosapp.com`,
    ``,
    `Covered Entity: ${data.agencyName}`,
    data.agencyAddress ? `   Address: ${data.agencyAddress}` : ``,
    `   Authorized Signer: ${data.signerName}, ${data.signerTitle}`,
    `   Email: ${data.signerEmail}`,
  ].filter(Boolean);
  parties.forEach((line) => {
    ensureSpace(14);
    doc.text(line, margin, y);
    y += 14;
  });
  y += 10;

  // Sections
  SECTIONS.forEach((section) => {
    ensureSpace(40);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(section.heading, margin, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(section.body, contentWidth) as string[];
    lines.forEach((line) => {
      ensureSpace(13);
      doc.text(line, margin, y);
      y += 13;
    });
    y += 8;
  });

  // Signature block
  ensureSpace(160);
  y += 10;
  doc.setDrawColor(180);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Electronic Signature", margin, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    `By signing below, the authorized signer affirms they have authority to bind ${data.agencyName} to this BAA.`,
    margin,
    y,
    { maxWidth: contentWidth }
  );
  y += 24;

  if (data.signatureMethod === "drawn" && data.signatureData.startsWith("data:image")) {
    try {
      doc.addImage(data.signatureData, "PNG", margin, y, 200, 60);
    } catch {
      doc.text(`/s/ ${data.signerName}`, margin, y + 30);
    }
    y += 70;
  } else {
    doc.setFont("times", "italic");
    doc.setFontSize(20);
    doc.text(`/s/ ${data.signatureData || data.signerName}`, margin, y + 24);
    y += 50;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
  }

  doc.setDrawColor(120);
  doc.line(margin, y, margin + 240, y);
  y += 12;
  doc.setFontSize(9);
  doc.setTextColor(80);
  doc.text(`${data.signerName}, ${data.signerTitle}`, margin, y);
  y += 12;
  doc.text(`Date signed: ${data.signedAt.toLocaleString()}`, margin, y);
  y += 12;
  doc.text(`Signature method: ${data.signatureMethod === "drawn" ? "Drawn (canvas)" : "Typed (E-SIGN)"}`, margin, y);
  y += 12;
  doc.text(`Template version: ${data.templateVersion}`, margin, y);

  // Footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(140);
    doc.text(
      `FocusOS BAA  |  ${data.agencyName}  |  Page ${i} of ${pageCount}`,
      pageWidth / 2,
      pageHeight - 24,
      { align: "center" }
    );
  }

  return doc.output("blob");
}
