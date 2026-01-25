import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { DemoScenario, scenarioConfigs } from "@/components/DemoScenarios";
import { getBase64Logo } from "@/lib/pdfBranding";

interface ScenarioPDFExportProps {
  scenario: DemoScenario;
  scenarioName: string;
  className?: string;
}

export function ScenarioPDFExport({ scenario, scenarioName, className }: ScenarioPDFExportProps) {
  const handleExport = async () => {
    if (!scenario) {
      toast.error("No scenario selected");
      return;
    }

    const config = scenarioConfigs[scenario];
    if (!config) {
      toast.error("Scenario configuration not found");
      return;
    }

    try {
      toast.loading("Generating PDF...");

      const logoBase64 = await getBase64Logo();
      const currentDate = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const getStatusEmoji = (status: string) => {
        switch (status) {
          case "green": return "🟢";
          case "yellow": return "🟡";
          case "red": return "🔴";
          default: return "⚪";
        }
      };

      const domainLabels: Record<string, string> = {
        "org-structure": "Organizational Structure",
        "compliance-docs": "Compliance Documentation",
        "staff-accountability": "Staff Accountability",
        "leadership-practices": "Leadership Practices",
        "quality-excellence": "Quality Excellence",
      };

      const snapshotResultsHtml = Object.entries(config.snapshotResults)
        .map(([domain, status]) => `
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${domainLabels[domain]}</td>
            <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${getStatusEmoji(status)} ${status.charAt(0).toUpperCase() + status.slice(1)}</td>
          </tr>
        `)
        .join("");

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Demo Scenario Report - ${scenarioName}</title>
          <style>
            body {
              font-family: 'Segoe UI', system-ui, sans-serif;
              max-width: 800px;
              margin: 0 auto;
              padding: 40px;
              color: #1f2937;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 32px;
              padding-bottom: 20px;
              border-bottom: 3px solid #0a2647;
            }
            .logo { height: 50px; }
            .title {
              font-size: 28px;
              font-weight: 700;
              color: #0a2647;
              margin-bottom: 8px;
            }
            .subtitle {
              color: #6b7280;
              font-size: 14px;
            }
            .section {
              margin-bottom: 24px;
              background: #f9fafb;
              padding: 20px;
              border-radius: 8px;
            }
            .section-title {
              font-size: 18px;
              font-weight: 600;
              color: #0a2647;
              margin-bottom: 16px;
            }
            .metric-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 16px;
            }
            .metric-card {
              background: white;
              padding: 16px;
              border-radius: 8px;
              border: 1px solid #e5e7eb;
            }
            .metric-label {
              font-size: 12px;
              color: #6b7280;
              margin-bottom: 4px;
            }
            .metric-value {
              font-size: 24px;
              font-weight: 700;
              color: #0a2647;
            }
            table {
              width: 100%;
              border-collapse: collapse;
            }
            th {
              background: #0a2647;
              color: white;
              padding: 12px;
              text-align: left;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #e5e7eb;
              text-align: center;
              font-size: 12px;
              color: #6b7280;
            }
          </style>
        </head>
        <body>
          <div class="header">
            ${logoBase64 ? `<img src="${logoBase64}" class="logo" alt="Logo" />` : '<div></div>'}
            <div style="text-align: right;">
              <div class="subtitle">Demo Scenario Report</div>
              <div class="subtitle">${currentDate}</div>
            </div>
          </div>

          <h1 class="title">${scenarioName} Scenario</h1>
          <p class="subtitle">Compliance readiness overview and key metrics</p>

          <div class="section">
            <div class="section-title">Key Metrics</div>
            <div class="metric-grid">
              <div class="metric-card">
                <div class="metric-label">Days to Site Visit</div>
                <div class="metric-value">${config.siteVisitDays}</div>
              </div>
              <div class="metric-card">
                <div class="metric-label">Compliance Rate</div>
                <div class="metric-value">${config.complianceRate}%</div>
              </div>
              <div class="metric-card">
                <div class="metric-label">Site Prep Progress</div>
                <div class="metric-value">${Math.round(config.sitePrepCompletionRate * 100)}%</div>
              </div>
              <div class="metric-card">
                <div class="metric-label">Training Completion</div>
                <div class="metric-value">${Math.round(config.trainingCompletionRate * 100)}%</div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Action Items</div>
            <div class="metric-grid">
              <div class="metric-card">
                <div class="metric-label">Urgent Items</div>
                <div class="metric-value" style="color: ${config.urgentItems > 5 ? '#dc2626' : '#0a2647'}">
                  ${config.urgentItems}
                </div>
              </div>
              <div class="metric-card">
                <div class="metric-label">Warning Items</div>
                <div class="metric-value" style="color: ${config.warningItems > 5 ? '#f59e0b' : '#0a2647'}">
                  ${config.warningItems}
                </div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">SCALE Snapshot Results</div>
            <table>
              <thead>
                <tr>
                  <th>Domain</th>
                  <th style="text-align: center;">Status</th>
                </tr>
              </thead>
              <tbody>
                ${snapshotResultsHtml}
              </tbody>
            </table>
          </div>

          <div class="section">
            <div class="section-title">Report Scores</div>
            <div class="metric-grid">
              <div class="metric-card">
                <div class="metric-label">Site Prep Score</div>
                <div class="metric-value">${config.reportScores.sitePrepScore}%</div>
              </div>
              <div class="metric-card">
                <div class="metric-label">Training Score</div>
                <div class="metric-value">${config.reportScores.trainingScore}%</div>
              </div>
              <div class="metric-card">
                <div class="metric-label">Documentation Score</div>
                <div class="metric-value">${config.reportScores.documentationScore}%</div>
              </div>
              <div class="metric-card">
                <div class="metric-label">Staffing Score</div>
                <div class="metric-value">${config.reportScores.staffingScore}%</div>
              </div>
            </div>
          </div>

          <div class="footer">
            <p>Generated by Focused Driven Compliance, LLC</p>
            <p>This is a demo scenario report for demonstration purposes only.</p>
          </div>
        </body>
        </html>
      `;

      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        
        setTimeout(() => {
          printWindow.print();
        }, 500);
      }

      toast.dismiss();
      toast.success("PDF generated successfully!");
    } catch (error) {
      console.error("PDF export error:", error);
      toast.dismiss();
      toast.error("Failed to generate PDF");
    }
  };

  return (
    <Button 
      variant="outline" 
      size="sm" 
      onClick={handleExport}
      className={className}
      disabled={!scenario}
    >
      <FileDown className="h-4 w-4 mr-2" />
      Export Scenario PDF
    </Button>
  );
}
