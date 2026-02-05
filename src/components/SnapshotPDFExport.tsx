import { useState, useEffect } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Printer, Eye, Loader2 } from "lucide-react";
import { 
  domains, 
  getRecommendation, 
  getChecklistByStatus,
  TrafficLight 
} from "@/complianceContent";
import { toast } from "sonner";
import { PDF_BRANDING } from "@/lib/pdfBranding";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import fdcLogo from "@/assets/fdc-logo.png";

// Convert image URL to base64 for print compatibility
const getBase64Logo = async (url: string): Promise<string> => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return url; // Fallback to original URL
  }
};

interface SnapshotPDFExportProps {
  results: Record<string, TrafficLight>;
  snapshotDate: string | null;
}

const statusLabels: Record<TrafficLight, string> = {
  green: "On Track",
  yellow: "Needs Attention",
  red: "Action Required",
};

const statusColors: Record<TrafficLight, string> = {
  green: "#22c55e",
  yellow: "#eab308",
  red: "#ef4444",
};

const priorityLabels = {
  critical: { label: "CRITICAL", color: "#ef4444", bgColor: "#fef2f2", timeline: "Immediate (0-7 days)" },
  high: { label: "HIGH", color: "#f97316", bgColor: "#fff7ed", timeline: "Urgent (1-2 weeks)" },
  medium: { label: "MEDIUM", color: "#3b82f6", bgColor: "#eff6ff", timeline: "Soon (2-4 weeks)" },
  low: { label: "LOW", color: "#22c55e", bgColor: "#f0fdf4", timeline: "Scheduled (1-3 months)" },
};

// Problem descriptions and importance for each domain
const domainProblems: Record<string, { problem: string; importance: string }> = {
  structure: {
    problem: "Missing or outdated policies, unclear organizational structure, and inadequate documentation create operational chaos and compliance vulnerabilities.",
    importance: "Surveyors check policies first. Without a solid structural foundation, every other compliance effort is built on shaky ground. This is often cited as a root cause in survey deficiencies.",
  },
  compliance: {
    problem: "Expired certifications, late MUI reporting, incomplete background checks, and billing documentation gaps put your agency's license and revenue at direct risk.",
    importance: "Compliance failures can result in immediate sanctions, recoupment of funds, and even license revocation. These issues directly threaten your ability to serve individuals.",
  },
  accountability: {
    problem: "Missing supervision logs, incomplete training records, and lack of performance documentation make it impossible to demonstrate staff competency.",
    importance: "Staff accountability is heavily scrutinized during surveys. Without documentation, you cannot prove your team is qualified to provide services—even if they are.",
  },
  leadership: {
    problem: "No succession planning, unclear vision, and poor communication structures leave your agency vulnerable when key personnel leave.",
    importance: "Leadership stability directly impacts service quality and staff retention. Agencies without leadership development struggle to grow and often face higher turnover.",
  },
  excellence: {
    problem: "ISP goals not tracked, quality improvement processes absent, and individual outcomes not measured mean you cannot demonstrate the value of your services.",
    importance: "Person-centered outcomes are the heart of what you do. Without measuring and improving them, you risk providing services that don't actually benefit individuals.",
  },
};

export function SnapshotPDFExport({ results, snapshotDate }: SnapshotPDFExportProps) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewContent, setPreviewContent] = useState("");
  const [base64Logo, setBase64Logo] = useState<string>(fdcLogo);
  const [isPrinting, setIsPrinting] = useState(false);

  // Convert logo to base64 on mount for print compatibility
  useEffect(() => {
    getBase64Logo(fdcLogo).then(setBase64Logo);
  }, []);
  const generateHTMLContent = (logoSrc: string = base64Logo) => {
    const formattedDate = snapshotDate 
      ? new Date(snapshotDate).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });

    const greenCount = Object.values(results).filter(s => s === "green").length;
    const yellowCount = Object.values(results).filter(s => s === "yellow").length;
    const redCount = Object.values(results).filter(s => s === "red").length;

    // Find most critical issue
    const criticalDomains = domains.filter(d => results[d.id] === "red");
    const mostCriticalDomain = criticalDomains.length > 0 ? criticalDomains[0] : null;

    const domainSections = domains.map(domain => {
      const status = results[domain.id] || "red";
      const recommendation = getRecommendation(domain.id, status);
      const checklist = getChecklistByStatus(domain.id, status);
      const problems = domainProblems[domain.id];
      
      const showProblemSection = status === "yellow" || status === "red";
      
      return `
        <div class="domain-card ${status}">
          <div class="domain-header">
            <div class="domain-title">
              <h3>${domain.title}</h3>
              <span class="scale-key">${domain.scaleKey} in SCALE</span>
            </div>
            <span class="status-badge ${status}">${statusLabels[status]}</span>
          </div>
          <p class="domain-description">${domain.description}</p>
          
          ${showProblemSection ? `
            <div class="problem-section">
              <div class="problem-box">
                <h4>⚠️ The Problem</h4>
                <p>${problems.problem}</p>
              </div>
              <div class="importance-box">
                <h4>💡 Why This Matters</h4>
                <p>${problems.importance}</p>
              </div>
            </div>
          ` : ''}
          
          <div class="recommendation">
            <h4>📋 Recommendation</h4>
            <p>${recommendation}</p>
          </div>
          
          <div class="checklist">
            <h4>✅ Action Items Checklist</h4>
            <table class="checklist-table">
              <thead>
                <tr>
                  <th>Priority</th>
                  <th>Action Item</th>
                  <th>Timeline</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                ${checklist.map(item => {
                  const priority = priorityLabels[item.priority];
                  return `
                    <tr class="priority-${item.priority}">
                      <td>
                        <span class="priority-badge" style="background: ${priority.bgColor}; color: ${priority.color};">
                          ${priority.label}
                        </span>
                      </td>
                      <td>${item.text}</td>
                      <td class="timeline">${priority.timeline}</td>
                      <td class="reference">${item.oacReference || '—'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          
          <div class="how-to-fix">
            <h4>🔧 How to Fix This</h4>
            <p>
              ${status === "red" 
                ? "This area requires immediate professional attention. Our compliance experts can help you develop a remediation plan that addresses these gaps before your next survey."
                : status === "yellow"
                  ? "These issues can be addressed with focused effort. Our team can provide templates, checklists, and guidance to get you back on track quickly."
                  : "Maintain your success with periodic reviews. Our experts can help you optimize and document your processes for continued compliance."
              }
            </p>
            <p class="cta-inline">
              <strong>→ Contact us for a FREE consultation to discuss your ${domain.title} challenges.</strong>
            </p>
          </div>
        </div>
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>FocusOS Snapshot Results</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            color: #1f2937;
            line-height: 1.5;
            padding: 40px;
            max-width: 900px;
            margin: 0 auto;
            background: #fff;
          }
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
          .logo { width: 50px; height: auto; }
          .company-info h1 { font-size: 14pt; color: ${PDF_BRANDING.primaryColor}; font-weight: 700; margin: 0; }
          .company-info p { font-size: 10pt; color: ${PDF_BRANDING.accentColor}; font-weight: 600; margin: 0; }
          .header-right { text-align: right; }
          .header-right h2 { font-size: 14pt; color: ${PDF_BRANDING.primaryColor}; margin: 0 0 4px 0; }
          .header-right p { font-size: 9pt; color: #6b7280; margin: 0; }
          .summary {
            display: flex;
            justify-content: center;
            gap: 30px;
            margin-bottom: 20px;
            padding: 20px;
            background: #f8fafc;
            border-radius: 8px;
          }
          .summary-item {
            display: flex;
            align-items: center;
            gap: 10px;
          }
          .summary-dot {
            width: 16px;
            height: 16px;
            border-radius: 50%;
          }
          .summary-dot.green { background: ${statusColors.green}; }
          .summary-dot.yellow { background: ${statusColors.yellow}; }
          .summary-dot.red { background: ${statusColors.red}; }
          .summary-item span {
            font-weight: 600;
            font-size: 14px;
          }
          .critical-alert {
            background: linear-gradient(135deg, #fef2f2, #fee2e2);
            border: 2px solid #ef4444;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 25px;
          }
          .critical-alert h3 {
            color: #dc2626;
            font-size: 16px;
            margin-bottom: 8px;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .critical-alert p {
            font-size: 14px;
            color: #1f2937;
            margin-bottom: 12px;
          }
          .critical-alert .cta-button {
            display: inline-block;
            background: #dc2626;
            color: white;
            padding: 10px 20px;
            border-radius: 6px;
            text-decoration: none;
            font-weight: 600;
            font-size: 14px;
          }
          .disclaimer {
            background: #fef3c7;
            border: 1px solid #f59e0b;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 25px;
            font-size: 13px;
          }
          .disclaimer strong {
            color: #d97706;
          }
          .domain-card {
            background: #fff;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 25px;
            page-break-inside: avoid;
          }
          .domain-card.green {
            border-left: 4px solid ${statusColors.green};
          }
          .domain-card.yellow {
            border-left: 4px solid ${statusColors.yellow};
          }
          .domain-card.red {
            border-left: 4px solid ${statusColors.red};
          }
          .domain-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 10px;
          }
          .domain-title h3 {
            font-size: 18px;
            color: #1f2937;
            margin-bottom: 2px;
          }
          .scale-key {
            font-size: 11px;
            color: #d69e2e;
            font-weight: 600;
            text-transform: uppercase;
          }
          .status-badge {
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            color: white;
          }
          .status-badge.green { background: ${statusColors.green}; }
          .status-badge.yellow { background: ${statusColors.yellow}; color: #1f2937; }
          .status-badge.red { background: ${statusColors.red}; }
          .domain-description {
            color: #6b7280;
            font-size: 13px;
            margin-bottom: 15px;
          }
          .problem-section {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
            margin-bottom: 15px;
          }
          .problem-box, .importance-box {
            padding: 12px;
            border-radius: 6px;
          }
          .problem-box {
            background: #fef2f2;
            border-left: 3px solid #ef4444;
          }
          .importance-box {
            background: #fef3c7;
            border-left: 3px solid #f59e0b;
          }
          .problem-box h4, .importance-box h4 {
            font-size: 12px;
            font-weight: 700;
            margin-bottom: 6px;
            color: #374151;
          }
          .problem-box p, .importance-box p {
            font-size: 12px;
            color: #4b5563;
          }
          .recommendation {
            background: #f0f9ff;
            border-radius: 6px;
            padding: 12px;
            margin-bottom: 15px;
            border-left: 3px solid #3b82f6;
          }
          .recommendation h4 {
            font-size: 12px;
            color: #1d4ed8;
            font-weight: 700;
            margin-bottom: 5px;
          }
          .recommendation p {
            font-size: 13px;
            color: #1f2937;
          }
          .checklist {
            margin-bottom: 15px;
          }
          .checklist h4 {
            font-size: 13px;
            color: #374151;
            margin-bottom: 10px;
            font-weight: 700;
          }
          .checklist-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 11px;
          }
          .checklist-table th {
            background: #f8fafc;
            padding: 8px;
            text-align: left;
            font-weight: 600;
            color: #374151;
            border-bottom: 2px solid #e5e7eb;
          }
          .checklist-table td {
            padding: 8px;
            border-bottom: 1px solid #f3f4f6;
            vertical-align: top;
          }
          .priority-badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: 700;
          }
          .timeline {
            font-size: 10px;
            color: #6b7280;
            white-space: nowrap;
          }
          .reference {
            font-size: 10px;
            color: #9ca3af;
            font-style: italic;
          }
          .how-to-fix {
            background: linear-gradient(135deg, #f0fdf4, #ecfdf5);
            border-radius: 6px;
            padding: 12px;
            border-left: 3px solid #22c55e;
          }
          .how-to-fix h4 {
            font-size: 12px;
            color: #16a34a;
            font-weight: 700;
            margin-bottom: 6px;
          }
          .how-to-fix p {
            font-size: 12px;
            color: #374151;
            margin-bottom: 8px;
          }
          .cta-inline {
            color: #1a365d;
            font-size: 12px;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
          }
          .footer h3 {
            color: #1a365d;
            font-size: 18px;
            margin-bottom: 10px;
          }
          .footer p {
            color: #6b7280;
            font-size: 13px;
            margin-bottom: 15px;
          }
          .cta-box {
            background: linear-gradient(135deg, #1a365d, #2d4a7c);
            color: white;
            padding: 25px;
            border-radius: 8px;
            margin-top: 20px;
          }
          .cta-box h4 {
            font-size: 18px;
            margin-bottom: 10px;
          }
          .cta-box p {
            font-size: 14px;
            opacity: 0.9;
            margin-bottom: 15px;
          }
          .cta-box .benefits {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-bottom: 15px;
            flex-wrap: wrap;
          }
          .cta-box .benefit {
            font-size: 12px;
            display: flex;
            align-items: center;
            gap: 5px;
          }
          .cta-box a {
            display: inline-block;
            background: #d69e2e;
            color: #1a365d;
            padding: 12px 30px;
            border-radius: 6px;
            text-decoration: none;
            font-weight: 700;
            font-size: 14px;
          }
          .cta-box .contact-info {
            margin-top: 15px;
            font-size: 13px;
            opacity: 0.9;
          }
          @media print {
            body {
              padding: 20px;
            }
            .domain-card {
              break-inside: avoid;
            }
            .cta-box a {
              color: #1a365d !important;
            }
          }
         </style>
      </head>
      <body>
        <div class="pdf-header">
          <div class="header-left">
            <img src="${logoSrc}" class="logo" alt="FDC Logo" />
            <div class="company-info">
              <h1>${PDF_BRANDING.companyName}</h1>
              <p>${PDF_BRANDING.appName}</p>
            </div>
          </div>
          <div class="header-right">
            <h2>FocusOS Snapshot Report</h2>
            <p>Generated on ${formattedDate}</p>
          </div>
        </div>

        <div class="summary">
          <div class="summary-item">
            <div class="summary-dot green"></div>
            <span>${greenCount} On Track</span>
          </div>
          <div class="summary-item">
            <div class="summary-dot yellow"></div>
            <span>${yellowCount} Needs Attention</span>
          </div>
          <div class="summary-item">
            <div class="summary-dot red"></div>
            <span>${redCount} Action Required</span>
          </div>
        </div>

        ${mostCriticalDomain ? `
          <div class="critical-alert">
            <h3>🚨 Most Critical Issue Identified: ${mostCriticalDomain.title}</h3>
            <p>${domainProblems[mostCriticalDomain.id].problem}</p>
            <p><strong>Recommended Action:</strong> Schedule a FREE consultation with our compliance experts to develop a remediation plan before this becomes a survey finding.</p>
            <a href="https://focusdrivencompliance.com/consultation" class="cta-button">Request Free Consultation →</a>
          </div>
        ` : ''}

        <div class="disclaimer">
          <strong>Important:</strong> This is not a formal review or audit. It is a conversation starter 
          so you can decide your next best move. Use it to guide discussions with your team and compliance advisors.
        </div>

        ${domainSections}

        <div class="footer">
          <h3>Ready to Turn These Insights Into Action?</h3>
          <p>Our compliance experts specialize in helping Ohio DODD agencies close gaps and build sustainable compliance systems.</p>
          
          <div class="cta-box">
            <h4>🎯 FREE Compliance Consultation</h4>
            <p>Let us analyze your most critical issues and provide a customized action plan—no obligation.</p>
            <div class="benefits">
              <span class="benefit">✓ Review your snapshot results</span>
              <span class="benefit">✓ Identify quick wins</span>
              <span class="benefit">✓ Prioritize your action items</span>
              <span class="benefit">✓ Get expert recommendations</span>
            </div>
            <a href="https://${PDF_BRANDING.website}/consultation" target="_blank">Schedule Your Free Consultation</a>
            <div class="contact-info">
              <p>📧 info@focusdrivencompliance.com | 🌐 ${PDF_BRANDING.website}</p>
            </div>
          </div>
        </div>

        <div style="margin-top: 20px; padding-top: 15px; border-top: 2px solid ${PDF_BRANDING.primaryColor}; display: flex; justify-content: space-between; font-size: 9pt; color: #666;">
          <span style="color: ${PDF_BRANDING.primaryColor}; font-weight: 600;">${PDF_BRANDING.companyName} | ${PDF_BRANDING.appName}</span>
          <span>© ${new Date().getFullYear()} All Rights Reserved</span>
        </div>
      </body>
      </html>
    `;
  };

  const handleView = async () => {
    // Ensure logo is loaded as base64
    const logo = base64Logo.startsWith('data:') ? base64Logo : await getBase64Logo(fdcLogo);
    const htmlContent = generateHTMLContent(logo);
    setPreviewContent(htmlContent);
    setIsPreviewOpen(true);
  };

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      // Ensure logo is loaded as base64 for print window
      const logo = base64Logo.startsWith('data:') ? base64Logo : await getBase64Logo(fdcLogo);
      const htmlContent = generateHTMLContent(logo);
      
      // Small delay to ensure content is ready
      await new Promise(resolve => setTimeout(resolve, 100));
      
      openPrintableContent(htmlContent, {
        title: "FocusOS Snapshot Report",
        onError: (error) => {
          console.error("Print error:", error);
          toast.error("Failed to open print dialog. Please try the Preview option instead.");
        }
      });
    } catch (error) {
      console.error("Print generation error:", error);
      toast.error("Error generating report. Please try again.");
    } finally {
      setIsPrinting(false);
    }
  };

  const handlePrintFromPreview = () => {
    const iframe = document.getElementById('pdf-preview-iframe') as HTMLIFrameElement;
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    }
  };

  return (
    <>
      <div className="flex gap-1.5">
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogTrigger asChild>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button onClick={handleView} variant="outline" size="icon" className="h-8 w-8">
                  <Eye className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Preview</TooltipContent>
            </Tooltip>
          </DialogTrigger>
          <DialogContent className="max-w-5xl h-[90vh] flex flex-col p-0">
            <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
              <div className="flex items-center justify-between">
                <DialogTitle>FocusOS Snapshot Report Preview</DialogTitle>
                <div className="flex items-center gap-2">
                  <Button onClick={handlePrintFromPreview} size="sm" className="gap-2">
                    <Printer className="h-4 w-4" />
                    Print
                  </Button>
                </div>
              </div>
            </DialogHeader>
            <div className="flex-1 overflow-hidden">
              <iframe
                id="pdf-preview-iframe"
                srcDoc={previewContent}
                className="w-full h-full border-0"
                title="PDF Preview"
              />
            </div>
          </DialogContent>
        </Dialog>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button onClick={handlePrint} variant="default" size="icon" className="h-8 w-8" disabled={isPrinting}>
              {isPrinting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Printer className="h-4 w-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{isPrinting ? "Printing..." : "Print"}</TooltipContent>
        </Tooltip>
      </div>
    </>
  );
}
