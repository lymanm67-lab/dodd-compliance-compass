import { Button } from "@/components/ui/button";
import { domains, getRecommendation, getChecklistByDomain, type TrafficLight } from "@/complianceContent";
import { Download, FileText } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { PDF_BRANDING, getPDFHeaderStyles, getPDFHeader, getPDFFooter } from "@/lib/pdfBranding";

interface PDFExportProps {
  results: Record<string, TrafficLight>;
  leadName?: string;
  agencyName?: string;
}

export function PDFExport({ results, leadName, agencyName }: PDFExportProps) {
  const generatePDF = () => {
    // Create printable HTML content
    const content = generatePrintableContent(results, leadName, agencyName);
    
    // Open print dialog with the content
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast({
        title: "Popup Blocked",
        description: "Please allow popups to download your report.",
        variant: "destructive",
      });
      return;
    }

    printWindow.document.write(content);
    printWindow.document.close();
    
    // Wait for content to load then print
    printWindow.onload = () => {
      printWindow.print();
    };
  };

  return (
    <Button variant="outline" onClick={generatePDF} className="gap-2">
      <Download className="w-4 h-4" />
      Download Report
    </Button>
  );
}

function generatePrintableContent(
  results: Record<string, TrafficLight>,
  leadName?: string,
  agencyName?: string
): string {
  const date = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const greenCount = Object.values(results).filter(r => r === "green").length;
  const yellowCount = Object.values(results).filter(r => r === "yellow").length;
  const redCount = Object.values(results).filter(r => r === "red").length;

  const statusColors = {
    green: '#22c55e',
    yellow: '#eab308',
    red: '#ef4444',
  };

  // Watermark styles
  const watermarkStyles = `
    .watermark {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(${PDF_BRANDING.watermark.rotation}deg);
      font-size: ${PDF_BRANDING.watermark.fontSize};
      color: ${PDF_BRANDING.watermark.color};
      opacity: ${PDF_BRANDING.watermark.opacity};
      pointer-events: none;
      white-space: nowrap;
      z-index: -1;
    }
    .watermark-subtext {
      font-size: 24px;
      display: block;
      text-align: center;
    }
  `;

  const domainSections = domains.map(domain => {
    const status = results[domain.id];
    const recommendation = getRecommendation(domain.id, status);
    const checklist = getChecklistByDomain(domain.id);

    return `
      <div class="domain-section">
        <div class="domain-header" style="border-left: 4px solid ${statusColors[status]}; padding-left: 12px;">
          <h3 style="margin: 0; display: flex; align-items: center; gap: 8px;">
            ${domain.title}
            <span class="status-badge" style="background: ${statusColors[status]}20; color: ${statusColors[status]}; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 600;">
              ${status === 'green' ? 'On Track' : status === 'yellow' ? 'Needs Attention' : 'At Risk'}
            </span>
          </h3>
          <p style="color: #666; margin: 4px 0 0 0; font-size: 12px;">${domain.scaleKey} in SCALE</p>
        </div>
        
        <div class="recommendation" style="background: ${statusColors[status]}10; border-left: 3px solid ${statusColors[status]}; padding: 12px; margin: 12px 0;">
          <strong>Recommendation:</strong>
          <p style="margin: 4px 0 0 0;">${recommendation}</p>
        </div>

        <div class="checklist">
          <strong>Action Items:</strong>
          <ul style="margin: 8px 0; padding-left: 20px;">
            ${checklist.slice(0, 4).map(item => `
              <li style="margin: 4px 0;">
                <span>${item.text}</span>
                ${item.oacReference ? `<span style="color: #666; font-size: 11px;"> (${item.oacReference})</span>` : ''}
              </li>
            `).join('')}
          </ul>
        </div>
      </div>
    `;
  }).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Compliance Snapshot Report - ${agencyName || 'Your Agency'}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          max-width: 800px; 
          margin: 0 auto; 
          padding: 40px;
          color: #333;
          line-height: 1.6;
        }
        ${watermarkStyles}
        ${getPDFHeaderStyles()}
        .meta { 
          color: #666; 
          margin-top: 16px;
          font-size: 14px;
          text-align: center;
        }
        .summary { 
          display: flex; 
          justify-content: center; 
          gap: 24px; 
          margin: 24px 0;
          padding: 20px;
          background: #f8f9fa;
          border-radius: 8px;
        }
        .summary-item { 
          text-align: center;
          padding: 12px 24px;
        }
        .summary-item .count { 
          font-size: 32px; 
          font-weight: bold;
        }
        .summary-item .label { 
          font-size: 12px; 
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .domain-section { 
          margin: 24px 0; 
          padding: 16px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          page-break-inside: avoid;
        }
        .cta {
          background: ${PDF_BRANDING.primaryColor};
          color: white;
          padding: 20px;
          border-radius: 8px;
          text-align: center;
          margin-top: 32px;
        }
        .cta h3 { margin: 0 0 8px 0; }
        .cta p { margin: 0; opacity: 0.9; }
        @media print {
          body { padding: 20px; }
          .domain-section { break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="watermark">
        ${PDF_BRANDING.watermark.text}
        <span class="watermark-subtext">${PDF_BRANDING.watermark.subtext}</span>
      </div>
      ${getPDFHeader("Compliance Snapshot Results", agencyName || "Your Agency")}
      
      <div class="meta">
        ${leadName ? `<div>Prepared for: ${leadName}</div>` : ''}
        <div>Date: ${date}</div>
      </div>

      <h2 style="text-align: center; color: #1a365d;">Compliance Snapshot Results</h2>
      
      <div class="summary">
        <div class="summary-item">
          <div class="count" style="color: ${statusColors.green};">${greenCount}</div>
          <div class="label">On Track</div>
        </div>
        <div class="summary-item">
          <div class="count" style="color: ${statusColors.yellow};">${yellowCount}</div>
          <div class="label">Needs Attention</div>
        </div>
        <div class="summary-item">
          <div class="count" style="color: ${statusColors.red};">${redCount}</div>
          <div class="label">At Risk</div>
        </div>
      </div>

      <h3 style="color: #1a365d; margin-top: 32px;">Domain Analysis</h3>
      ${domainSections}

      <div class="cta">
        <h3>Ready to Take Action?</h3>
        <p>Contact Focused Driven Compliance Advisors for personalized support.</p>
        <p style="margin-top: 8px; font-size: 14px;">${PDF_BRANDING.website}</p>
      </div>

      ${getPDFFooter()}
      <p style="text-align: center; color: #666; font-size: 11px; margin-top: 10px;">This assessment is for informational purposes. Always consult with compliance professionals for specific guidance.</p>
      <p style="text-align: center; color: #999; font-size: 9px; margin-top: 5px;">${PDF_BRANDING.trademarkNotice}</p>
    </body>
    </html>
  `;
}
