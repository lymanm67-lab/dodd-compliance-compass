import { Button } from "@/components/ui/button";
import { Download, FileText } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import type { CaseStudy } from "@/data/caseStudies";
import { PDF_BRANDING, getPDFHeaderStyles } from "@/lib/pdfBranding";
import fdcLogo from "@/assets/fdc-logo.png";

interface CaseStudyPDFExportProps {
  caseStudy: CaseStudy;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
}

export function CaseStudyPDFExport({ caseStudy, variant = "outline", size = "default" }: CaseStudyPDFExportProps) {
  const generatePDF = () => {
    // Create HTML content for the PDF
    const content = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${caseStudy.agency} - Case Study</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #1a1a2e; padding: 40px; max-width: 800px; margin: 0 auto; }
    .pdf-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 15px;
      border-bottom: 3px solid ${PDF_BRANDING.primaryColor};
      margin-bottom: 25px;
    }
    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .logo { width: 45px; height: auto; }
    .company-info h1 { font-size: 12pt; color: ${PDF_BRANDING.primaryColor}; font-weight: 700; margin: 0; }
    .company-info p { font-size: 9pt; color: ${PDF_BRANDING.accentColor}; font-weight: 600; margin: 0; }
    .case-header { background: linear-gradient(135deg, ${PDF_BRANDING.primaryColor} 0%, #2d4a7c 100%); color: white; padding: 30px; margin-bottom: 25px; border-radius: 8px; }
    .badge { display: inline-block; background: ${PDF_BRANDING.accentColor}; color: ${PDF_BRANDING.primaryColor}; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; margin-bottom: 10px; }
    .case-header h2 { font-size: 24px; margin-bottom: 10px; }
    .meta { display: flex; gap: 20px; font-size: 14px; opacity: 0.9; margin-bottom: 20px; }
    .quote { font-style: italic; font-size: 18px; border-left: 4px solid ${PDF_BRANDING.accentColor}; padding-left: 20px; margin: 20px 0; }
    .person { display: flex; align-items: center; gap: 15px; margin-top: 20px; }
    .avatar { width: 50px; height: 50px; border-radius: 50%; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: bold; }
    .section { margin: 30px 0; }
    .section-title { font-size: 20px; font-weight: 600; margin-bottom: 15px; color: ${PDF_BRANDING.primaryColor}; border-bottom: 2px solid ${PDF_BRANDING.accentColor}; padding-bottom: 8px; }
    .card { background: #f8f9fa; border-radius: 8px; padding: 20px; margin-bottom: 15px; }
    .card-red { background: #fef2f2; border-left: 4px solid #ef4444; }
    .card-green { background: #f0fdf4; border-left: 4px solid #22c55e; }
    .metrics-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
    .metric { padding: 15px; border-radius: 8px; }
    .metric-value { font-size: 24px; font-weight: bold; }
    .metric-label { font-size: 12px; color: #666; text-transform: uppercase; }
    .metric-desc { font-size: 13px; color: #888; margin-top: 5px; }
    .improvement { display: inline-block; background: #22c55e; color: white; padding: 2px 8px; border-radius: 4px; font-size: 11px; margin-left: 10px; }
    .timeline { position: relative; padding-left: 30px; }
    .timeline-item { position: relative; padding-bottom: 20px; }
    .timeline-item::before { content: ''; position: absolute; left: -24px; top: 6px; width: 12px; height: 12px; border-radius: 50%; background: ${PDF_BRANDING.primaryColor}; }
    .timeline-item::after { content: ''; position: absolute; left: -19px; top: 20px; width: 2px; height: calc(100% - 10px); background: #ddd; }
    .timeline-item:last-child::after { display: none; }
    .timeline-phase { font-weight: 600; color: ${PDF_BRANDING.primaryColor}; }
    .timeline-duration { display: inline-block; background: #e5e7eb; padding: 2px 8px; border-radius: 4px; font-size: 12px; margin-left: 10px; }
    .tools { display: flex; flex-wrap: wrap; gap: 8px; }
    .tool-badge { background: #e5e7eb; padding: 6px 12px; border-radius: 4px; font-size: 13px; }
    .results-list { list-style: none; }
    .results-list li { padding: 8px 0; padding-left: 25px; position: relative; }
    .results-list li::before { content: '✓'; position: absolute; left: 0; color: #22c55e; font-weight: bold; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid ${PDF_BRANDING.primaryColor}; display: flex; justify-content: space-between; font-size: 12px; color: #888; }
    .footer-brand { color: ${PDF_BRANDING.primaryColor}; font-weight: 600; }
    .cta { background: linear-gradient(135deg, ${PDF_BRANDING.primaryColor} 0%, #2d4a7c 100%); color: white; padding: 30px; border-radius: 8px; text-align: center; margin-top: 30px; }
    .cta h3 { margin-bottom: 10px; }
    .cta-btn { display: inline-block; background: ${PDF_BRANDING.accentColor}; color: ${PDF_BRANDING.primaryColor}; padding: 12px 24px; border-radius: 6px; font-weight: 600; text-decoration: none; margin-top: 15px; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="pdf-header">
    <div class="header-left">
      <img src="${fdcLogo}" class="logo" alt="FDC Logo" />
      <div class="company-info">
        <h1>${PDF_BRANDING.companyName}</h1>
        <p>${PDF_BRANDING.appName}</p>
      </div>
    </div>
  </div>

  <div class="case-header">
    <span class="badge">CASE STUDY</span>
    <h2>${caseStudy.agency}</h2>
    <div class="meta">
      <span>📍 ${caseStudy.location}</span>
      <span>🏢 ${caseStudy.industry}</span>
      <span>👥 ${caseStudy.agencySize}</span>
    </div>
    <div class="quote">"${caseStudy.quote}"</div>
    <div class="person">
      <div class="avatar">${caseStudy.name.charAt(0)}</div>
      <div>
        <strong>${caseStudy.name}</strong><br>
        <span style="opacity: 0.8">${caseStudy.role}</span>
      </div>
    </div>
  </div>

  <div class="section">
    <h2 class="section-title">Key Results</h2>
    <ul class="results-list">
      ${caseStudy.keyResults.map(result => `<li>${result}</li>`).join('')}
    </ul>
  </div>

  <div class="section">
    <h2 class="section-title">The Challenge</h2>
    <div class="card card-red">
      <p>${caseStudy.challenge}</p>
    </div>
  </div>

  <div class="section">
    <h2 class="section-title">The Solution</h2>
    <div class="card card-green">
      <p>${caseStudy.solution}</p>
    </div>
  </div>

  <div class="section">
    <h2 class="section-title">Before & After Comparison</h2>
    <div class="metrics-grid">
      <div>
        <h3 style="color: #ef4444; margin-bottom: 10px;">Before</h3>
        ${caseStudy.beforeMetrics.map(m => `
          <div class="metric card-red metric">
            <div class="metric-value" style="color: #ef4444;">${m.value}</div>
            <div class="metric-label">${m.label}</div>
            <div class="metric-desc">${m.description}</div>
          </div>
        `).join('')}
      </div>
      <div>
        <h3 style="color: #22c55e; margin-bottom: 10px;">After</h3>
        ${caseStudy.afterMetrics.map(m => `
          <div class="metric card-green metric">
            <div class="metric-value" style="color: #22c55e;">${m.value}<span class="improvement">${m.improvement}</span></div>
            <div class="metric-label">${m.label}</div>
            <div class="metric-desc">${m.description}</div>
          </div>
        `).join('')}
      </div>
    </div>
  </div>

  <div class="section">
    <h2 class="section-title">Implementation Timeline</h2>
    <div class="timeline">
      ${caseStudy.timeline.map(phase => `
        <div class="timeline-item">
          <span class="timeline-phase">${phase.phase}</span>
          <span class="timeline-duration">${phase.duration}</span>
          <p style="margin-top: 5px; color: #666;">${phase.description}</p>
        </div>
      `).join('')}
    </div>
  </div>

  <div class="section">
    <h2 class="section-title">Tools Used</h2>
    <div class="tools">
      ${caseStudy.toolsUsed.map(tool => `<span class="tool-badge">${tool}</span>`).join('')}
    </div>
  </div>

  <div class="cta">
    <h3>Ready to Write Your Success Story?</h3>
    <p>Start your free Compliance Snapshot today and see where your agency stands.</p>
    <a href="https://${PDF_BRANDING.website}" class="cta-btn">Get Started Free →</a>
  </div>

  <div class="footer">
    <span class="footer-brand">${PDF_BRANDING.companyName} | ${PDF_BRANDING.appName}</span>
    <span>© ${new Date().getFullYear()} • This case study represents actual client results. Individual results may vary.</span>
  </div>
</body>
</html>`;

    // Open in new window for printing/saving as PDF
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(content);
      printWindow.document.close();
      
      // Auto-trigger print dialog after content loads
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
        }, 250);
      };
      
      toast({
        title: "PDF Ready",
        description: "Use your browser's Print dialog to save as PDF (Ctrl/Cmd + P).",
      });
    } else {
      toast({
        title: "Popup Blocked",
        description: "Please allow popups to download the PDF.",
        variant: "destructive",
      });
    }
  };

  return (
    <Button variant={variant} size={size} onClick={generatePDF} className="gap-2">
      <Download className="h-4 w-4" />
      Download PDF
    </Button>
  );
}
