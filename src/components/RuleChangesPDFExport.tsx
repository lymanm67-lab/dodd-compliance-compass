import { Button } from "@/components/ui/button";
import { FileDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { getPDFHeader, getPDFFooter, getPDFHeaderStyles, PDF_BRANDING } from "@/lib/pdfBranding";

interface RuleChange {
  rule_number: string;
  title: string;
  effective_date: string;
  category: string;
  old_text: string;
  new_text: string;
  change_type: "added" | "modified" | "removed";
  impact: "high" | "medium" | "low";
  summary: string;
}

interface RuleChangesPDFExportProps {
  changes: RuleChange[];
  year?: string;
}

export function RuleChangesPDFExport({ changes, year = "2025-2026" }: RuleChangesPDFExportProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "high": return "#dc2626";
      case "medium": return "#f59e0b";
      case "low": return "#6b7280";
      default: return "#6b7280";
    }
  };

  const getChangeTypeLabel = (type: string) => {
    switch (type) {
      case "added": return "NEW RULE";
      case "modified": return "MODIFIED";
      case "removed": return "REMOVED";
      default: return type.toUpperCase();
    }
  };

  const generatePDF = () => {
    setIsGenerating(true);

    try {
      // Group changes by category
      const grouped = changes.reduce((acc, change) => {
        if (!acc[change.category]) acc[change.category] = [];
        acc[change.category].push(change);
        return acc;
      }, {} as Record<string, RuleChange[]>);

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Ohio DODD Rule Changes ${year}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; color: #1f2937; }
            .content { max-width: 800px; margin: 0 auto; }
            ${getPDFHeaderStyles()}
            .rule-card {
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              padding: 16px;
              margin-bottom: 16px;
              page-break-inside: avoid;
            }
            .rule-header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 12px;
              flex-wrap: wrap;
              gap: 8px;
            }
            .rule-number {
              font-family: monospace;
              font-weight: bold;
              color: #2563eb;
              font-size: 14px;
            }
            .rule-title {
              font-weight: 600;
              font-size: 14px;
              margin-top: 4px;
            }
            .impact-badge {
              padding: 2px 8px;
              border-radius: 9999px;
              font-size: 10px;
              font-weight: 600;
              text-transform: uppercase;
            }
            .change-type {
              padding: 2px 8px;
              background: #f3f4f6;
              border-radius: 4px;
              font-size: 10px;
              font-weight: 500;
            }
            .effective-date {
              font-size: 11px;
              color: #6b7280;
            }
            .summary-box {
              background: #f9fafb;
              padding: 10px;
              border-radius: 6px;
              margin-bottom: 12px;
              font-size: 12px;
            }
            .comparison-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 12px;
            }
            .old-text, .new-text {
              padding: 10px;
              border-radius: 6px;
              font-size: 11px;
              line-height: 1.5;
            }
            .old-text {
              background: #fef2f2;
              border: 1px solid #fecaca;
            }
            .new-text {
              background: #f0fdf4;
              border: 1px solid #bbf7d0;
            }
            .text-label {
              font-size: 10px;
              font-weight: 600;
              margin-bottom: 6px;
              text-transform: uppercase;
            }
            .old-text .text-label { color: #dc2626; }
            .new-text .text-label { color: #16a34a; }
            .category-header {
              background: #1e40af;
              color: white;
              padding: 10px 16px;
              border-radius: 6px;
              margin: 24px 0 16px 0;
              font-weight: 600;
            }
            .stats-grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 12px;
              margin-bottom: 24px;
            }
            .stat-card {
              text-align: center;
              padding: 12px;
              background: #f3f4f6;
              border-radius: 8px;
            }
            .stat-value {
              font-size: 24px;
              font-weight: bold;
            }
            .stat-label {
              font-size: 11px;
              color: #6b7280;
            }
            .source-link {
              color: #2563eb;
              font-size: 10px;
            }
            @media print {
              .comparison-grid {
                grid-template-columns: 1fr 1fr;
              }
            }
          </style>
        </head>
        <body>
          ${getPDFHeader(`Ohio DODD Administrative Rule Changes`, `Effective ${year}`)}
          
          <div class="content">
            <!-- Statistics -->
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-value">${changes.length}</div>
                <div class="stat-label">Total Changes</div>
              </div>
              <div class="stat-card">
                <div class="stat-value" style="color: #dc2626;">${changes.filter(c => c.impact === "high").length}</div>
                <div class="stat-label">High Impact</div>
              </div>
              <div class="stat-card">
                <div class="stat-value" style="color: #f59e0b;">${changes.filter(c => c.impact === "medium").length}</div>
                <div class="stat-label">Medium Impact</div>
              </div>
              <div class="stat-card">
                <div class="stat-value" style="color: #16a34a;">${changes.filter(c => c.change_type === "added").length}</div>
                <div class="stat-label">New Rules</div>
              </div>
            </div>

            ${Object.entries(grouped).map(([category, categoryChanges]) => `
              <div class="category-header">${category} (${categoryChanges.length} changes)</div>
              ${categoryChanges.map(change => `
                <div class="rule-card">
                  <div class="rule-header">
                    <div>
                      <span class="rule-number">${change.rule_number}</span>
                      <div class="rule-title">${change.title}</div>
                    </div>
                    <div style="text-align: right;">
                      <span class="impact-badge" style="background: ${getImpactColor(change.impact)}20; color: ${getImpactColor(change.impact)};">
                        ${change.impact} impact
                      </span>
                      <span class="change-type">${getChangeTypeLabel(change.change_type)}</span>
                      <div class="effective-date">Effective: ${new Date(change.effective_date).toLocaleDateString()}</div>
                    </div>
                  </div>
                  
                  <div class="summary-box">
                    <strong>Summary:</strong> ${change.summary}
                  </div>

                  <div class="comparison-grid">
                    <div class="old-text">
                      <div class="text-label">Previous Language</div>
                      ${change.old_text}
                    </div>
                    <div class="new-text">
                      <div class="text-label">New Language</div>
                      ${change.new_text}
                    </div>
                  </div>

                  <div style="margin-top: 10px;">
                    <span class="source-link">
                      Source: codes.ohio.gov/ohio-administrative-code/rule-${change.rule_number}
                    </span>
                  </div>
                </div>
              `).join('')}
            `).join('')}
          </div>

          ${getPDFFooter()}
        </body>
        </html>
      `;

      openPrintableContent(htmlContent, {
        title: `DODD Rule Changes ${year}`,
        onError: (error) => toast.error(error),
      });

      toast.success("PDF ready for download/print");
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Button 
      variant="outline" 
      size="sm" 
      onClick={generatePDF} 
      disabled={isGenerating || changes.length === 0}
      className="gap-2"
    >
      {isGenerating ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <FileDown className="w-4 h-4" />
      )}
      Export Rule Changes PDF
    </Button>
  );
}
