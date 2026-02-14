import { PDF_BRANDING, getPDFHeaderStyles } from "@/lib/pdfBranding";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { format } from "date-fns";
import fdcLogo from "@/assets/fdc-logo.png";
import { toast } from "sonner";

interface DigestData {
  ready_score: number;
  summary?: string;
  risk_areas?: any[];
  missing_evidence?: any[];
  recommendations?: any[];
  stats?: any;
  generated_at?: string;
}

function severityBadge(severity: string) {
  const colors: Record<string, string> = {
    critical: `background: ${PDF_BRANDING.redColor}; color: white;`,
    high: "background: #f97316; color: white;",
    medium: `background: ${PDF_BRANDING.yellowColor}; color: #1a1a1a;`,
    low: "background: #3b82f6; color: white;",
    info: "background: #94a3b8; color: white;",
  };
  return `<span style="display:inline-block;padding:2px 8px;border-radius:4px;font-size:9pt;font-weight:600;${colors[severity] || colors.info}">${severity.toUpperCase()}</span>`;
}

function priorityBadge(priority: string) {
  const colors: Record<string, string> = {
    high: `background: ${PDF_BRANDING.redColor}; color: white;`,
    medium: `background: ${PDF_BRANDING.yellowColor}; color: #1a1a1a;`,
    low: "background: #3b82f6; color: white;",
  };
  return `<span style="display:inline-block;padding:2px 8px;border-radius:4px;font-size:9pt;font-weight:600;${colors[priority] || colors.low}">${priority.toUpperCase()}</span>`;
}

function scoreColor(score: number) {
  if (score >= 80) return PDF_BRANDING.greenColor;
  if (score >= 60) return PDF_BRANDING.yellowColor;
  if (score >= 40) return "#f97316";
  return PDF_BRANDING.redColor;
}

export function exportEvidencePacketPDF(digest: DigestData) {
  if (!digest) {
    toast.error("No scan data to export. Run a scan first.");
    return;
  }

  const now = new Date();
  const risks = digest.risk_areas || [];
  const evidence = digest.missing_evidence || [];
  const recommendations = digest.recommendations || [];
  const stats = digest.stats || {};
  const moduleScores = stats.moduleScores || {};
  const dataSourceInfo = stats.dataSourceInfo || {};

  const riskRows = risks.map((r: any, i: number) => `
    <tr style="border-bottom:1px solid #e5e7eb;">
      <td style="padding:8px;text-align:center;">${i + 1}</td>
      <td style="padding:8px;">${severityBadge(r.severity || "medium")}</td>
      <td style="padding:8px;font-size:9pt;">${r.finding || "—"}</td>
      <td style="padding:8px;font-size:8pt;color:#666;">${r.source || "—"}</td>
      <td style="padding:8px;font-size:8pt;color:#666;">${r.ruleReference || "—"}</td>
      <td style="padding:8px;font-size:8pt;">${r.confidence ? `${Math.round(r.confidence * 100)}%` : "—"}</td>
      <td style="padding:8px;font-size:8pt;">${r.draftFix || "—"}</td>
    </tr>
  `).join("");

  const evidenceRows = evidence.map((e: any, i: number) => `
    <tr style="border-bottom:1px solid #e5e7eb;">
      <td style="padding:8px;text-align:center;">${i + 1}</td>
      <td style="padding:8px;font-size:9pt;">${e.item || "—"}</td>
      <td style="padding:8px;">${priorityBadge(e.priority || "medium")}</td>
      <td style="padding:8px;font-size:8pt;color:#666;">${e.source || "—"}</td>
      <td style="padding:8px;font-size:8pt;color:#666;">${e.ruleReference || "—"}</td>
      <td style="padding:8px;font-size:8pt;">${e.suggestedAction || "—"}</td>
    </tr>
  `).join("");

  const moduleCards = Object.entries(moduleScores).map(([key, mod]: [string, any]) => `
    <div style="flex:1;min-width:140px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:12px;text-align:center;">
      <div style="font-size:10pt;font-weight:600;color:${PDF_BRANDING.primaryColor};text-transform:capitalize;margin-bottom:6px;">${key}</div>
      <div style="font-size:20pt;font-weight:700;color:${scoreColor(mod.score || 0)};">${mod.score || 0}%</div>
      <div style="font-size:8pt;color:#666;margin-top:4px;">${mod.issues || 0} issue${(mod.issues || 0) !== 1 ? "s" : ""}</div>
      ${mod.detail ? `<div style="font-size:7pt;color:#999;margin-top:4px;">${mod.detail}</div>` : ""}
    </div>
  `).join("");

  const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Audit Readiness Evidence Packet</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, sans-serif; color: #1a1a1a; padding: 30px; max-width: 1100px; margin: 0 auto; }
    ${getPDFHeaderStyles()}
    @media print {
      body { padding: 15px; }
      .page-break { page-break-before: always; }
      table { page-break-inside: auto; }
      tr { page-break-inside: avoid; }
    }
    .watermark {
      position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%) rotate(${PDF_BRANDING.watermark.rotation}deg);
      font-size: ${PDF_BRANDING.watermark.fontSize}; color: ${PDF_BRANDING.watermark.color};
      opacity: ${PDF_BRANDING.watermark.opacity}; pointer-events: none; z-index: 0; white-space: nowrap;
    }
    h2 { color: ${PDF_BRANDING.primaryColor}; font-size: 14pt; margin: 20px 0 10px; border-bottom: 2px solid ${PDF_BRANDING.primaryColor}; padding-bottom: 6px; }
    h3 { color: ${PDF_BRANDING.primaryColor}; font-size: 11pt; margin: 14px 0 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 9pt; margin-bottom: 16px; }
    th { background: ${PDF_BRANDING.primaryColor}; color: white; padding: 8px; text-align: left; font-size: 8pt; font-weight: 600; }
    td { vertical-align: top; }
    .summary-box { background: #f0f4f8; border-left: 4px solid ${PDF_BRANDING.primaryColor}; padding: 14px 18px; border-radius: 0 8px 8px 0; margin: 16px 0; }
  </style>
</head>
<body>
  <div class="watermark">${PDF_BRANDING.watermark.text}</div>

  <!-- Header -->
  <div class="pdf-header">
    <div class="header-left">
      <img src="${fdcLogo}" class="logo" alt="FDC Logo" />
      <div class="company-info">
        <h1>${PDF_BRANDING.companyName}</h1>
        <p class="app-name">${PDF_BRANDING.appName}</p>
      </div>
    </div>
    <div class="header-right">
      <h2 style="border:none;margin:0;padding:0;">Audit Readiness Evidence Packet</h2>
      <p>Generated: ${format(now, "MMMM d, yyyy 'at' h:mm a")}</p>
    </div>
  </div>

  <!-- Executive Summary -->
  <h2>Executive Summary</h2>
  <div style="display:flex;align-items:center;gap:24px;margin-bottom:16px;">
    <div style="text-align:center;">
      <div style="font-size:36pt;font-weight:800;color:${scoreColor(digest.ready_score)};">${digest.ready_score}%</div>
      <div style="font-size:10pt;color:#666;">Audit Ready Score</div>
    </div>
    <div class="summary-box" style="flex:1;">
      <p style="font-size:10pt;line-height:1.5;">${digest.summary || "No summary available."}</p>
    </div>
  </div>

  <!-- Quick Stats -->
  <div style="display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap;">
    <div style="flex:1;min-width:100px;background:${PDF_BRANDING.primaryColor};color:white;border-radius:8px;padding:12px;text-align:center;">
      <div style="font-size:18pt;font-weight:700;">${risks.length}</div>
      <div style="font-size:8pt;opacity:0.85;">Risk Findings</div>
    </div>
    <div style="flex:1;min-width:100px;background:${PDF_BRANDING.redColor};color:white;border-radius:8px;padding:12px;text-align:center;">
      <div style="font-size:18pt;font-weight:700;">${risks.filter((r: any) => r.severity === "critical" || r.severity === "high").length}</div>
      <div style="font-size:8pt;opacity:0.85;">Critical/High</div>
    </div>
    <div style="flex:1;min-width:100px;background:${PDF_BRANDING.accentColor};color:white;border-radius:8px;padding:12px;text-align:center;">
      <div style="font-size:18pt;font-weight:700;">${evidence.length}</div>
      <div style="font-size:8pt;opacity:0.85;">Missing Evidence</div>
    </div>
    <div style="flex:1;min-width:100px;background:${PDF_BRANDING.greenColor};color:white;border-radius:8px;padding:12px;text-align:center;">
      <div style="font-size:18pt;font-weight:700;">${stats.totalItems || 0}</div>
      <div style="font-size:8pt;opacity:0.85;">Items Reviewed</div>
    </div>
  </div>

  <!-- Module Scores -->
  ${Object.keys(moduleScores).length > 0 ? `
    <h2>Module Readiness Scores</h2>
    <div style="display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap;">
      ${moduleCards}
    </div>
  ` : ""}

  <!-- Data Sources -->
  ${dataSourceInfo.liveModules?.length > 0 ? `
    <div style="font-size:8pt;color:#666;margin-bottom:20px;">
      <strong>Live data:</strong> ${(dataSourceInfo.liveModules || []).join(", ")}
      ${dataSourceInfo.demoModules?.length > 0 ? ` | <strong>Demo/sample data:</strong> ${dataSourceInfo.demoModules.join(", ")}` : ""}
    </div>
  ` : ""}

  <!-- Risk Findings -->
  ${risks.length > 0 ? `
    <div class="page-break"></div>
    <h2>Risk Findings (${risks.length})</h2>
    <table>
      <thead>
        <tr>
          <th style="width:30px;">#</th>
          <th style="width:70px;">Severity</th>
          <th>Finding</th>
          <th style="width:80px;">Source</th>
          <th style="width:90px;">Rule Ref</th>
          <th style="width:60px;">Conf.</th>
          <th style="min-width:150px;">Corrective Action</th>
        </tr>
      </thead>
      <tbody>${riskRows}</tbody>
    </table>
  ` : ""}

  <!-- Missing Evidence -->
  ${evidence.length > 0 ? `
    <h2>Missing Evidence Checklist (${evidence.length})</h2>
    <table>
      <thead>
        <tr>
          <th style="width:30px;">#</th>
          <th>Evidence Item</th>
          <th style="width:70px;">Priority</th>
          <th style="width:80px;">Source</th>
          <th style="width:90px;">Rule Ref</th>
          <th style="min-width:150px;">Suggested Action</th>
        </tr>
      </thead>
      <tbody>${evidenceRows}</tbody>
    </table>
  ` : ""}

  <!-- Recommendations -->
  ${recommendations.length > 0 ? `
    <h2>Recommendations</h2>
    <ol style="padding-left:20px;font-size:9pt;line-height:1.6;">
      ${recommendations.map((r: string) => `<li style="margin-bottom:6px;">${r}</li>`).join("")}
    </ol>
  ` : ""}

  <!-- Footer -->
  <div style="margin-top:40px;padding-top:15px;border-top:2px solid ${PDF_BRANDING.primaryColor};font-size:8pt;color:#666;">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;">
      <div>
        <div style="color:${PDF_BRANDING.primaryColor};font-weight:600;">${PDF_BRANDING.companyName} | ${PDF_BRANDING.appName}</div>
        <div style="font-size:7pt;color:#999;max-width:400px;margin-top:4px;">${PDF_BRANDING.trademarkNotice}</div>
      </div>
      <div style="text-align:right;">
        <div>${format(now, "MMMM d, yyyy")}</div>
        <div style="font-size:7pt;color:#999;margin-top:2px;">${PDF_BRANDING.copyrightNotice}</div>
      </div>
    </div>
    <div style="text-align:center;margin-top:10px;font-size:7pt;color:#bbb;">${PDF_BRANDING.proprietaryNotice}</div>
  </div>
</body>
</html>`;

  openPrintableContent(htmlContent, {
    title: "Audit Readiness Evidence Packet",
    onError: (error) => toast.error(`PDF export failed: ${error}`),
  });

  toast.success("Evidence Packet PDF opened for print/download");
}
