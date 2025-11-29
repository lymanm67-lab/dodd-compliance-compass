import { Button } from "@/components/ui/button";
import { FileDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface EvaluationResult {
  overallStatus: "green" | "yellow" | "red";
  overallScore: number;
  summary: string;
  dimensions: {
    complianceRisk: { score: number; label: string; explanation: string };
    operationalCapacity: { score: number; label: string; explanation: string };
    financialReality: { score: number; label: string; explanation: string };
    documentationLoad: { score: number; label: string; explanation: string };
    leadershipImpact: { score: number; label: string; explanation: string };
  };
  actionItems: {
    fixFirst: { title: string; description: string };
    monitoringStep: { title: string; description: string };
    trainingGap: { title: string; description: string };
  };
  recommendedCTA: "strategy_call" | "checklist" | "course";
}

interface SavedIdea {
  id: string;
  idea_name: string;
  idea_category: string;
  description: string;
  form_data: Record<string, unknown>;
  result: EvaluationResult | null;
  status: string;
  created_at: string;
  updated_at: string;
}

interface IdeaPDFExportProps {
  idea: SavedIdea;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
}

const IDEA_CATEGORY_LABELS: Record<string, string> = {
  new_service: "Add a new service",
  expand_county: "Expand to a new county",
  staffing_change: "Change staffing model",
  new_program_location: "New program/location",
  citation_response: "Citation response",
};

const getStatusLabel = (status: string | undefined) => {
  switch (status) {
    case "green": return "Looking Good";
    case "yellow": return "Proceed With Caution";
    case "red": return "High Risk";
    default: return "Not Evaluated";
  }
};

const getStatusColor = (status: string | undefined) => {
  switch (status) {
    case "green": return "#22c55e";
    case "yellow": return "#eab308";
    case "red": return "#ef4444";
    default: return "#6b7280";
  }
};

export function IdeaPDFExport({ idea, variant = "outline", size = "sm" }: IdeaPDFExportProps) {
  const [generating, setGenerating] = useState(false);

  const generatePDF = async () => {
    setGenerating(true);
    
    try {
      const statusColor = getStatusColor(idea.result?.overallStatus);
      const statusLabel = getStatusLabel(idea.result?.overallStatus);
      const categoryLabel = IDEA_CATEGORY_LABELS[idea.idea_category] || idea.idea_category;
      const date = new Date(idea.created_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>${idea.idea_name} - Idea Evaluation Report</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              line-height: 1.6; 
              color: #1f2937; 
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }
            .header { 
              background: linear-gradient(135deg, #1e3a8a, #3b82f6); 
              color: white; 
              padding: 30px; 
              border-radius: 12px;
              margin-bottom: 30px;
            }
            .header h1 { font-size: 28px; margin-bottom: 8px; }
            .header .meta { opacity: 0.9; font-size: 14px; }
            .status-badge {
              display: inline-block;
              background: ${statusColor};
              color: white;
              padding: 8px 20px;
              border-radius: 20px;
              font-weight: 600;
              margin-top: 15px;
            }
            .section { 
              background: #f8fafc; 
              border: 1px solid #e2e8f0;
              border-radius: 8px; 
              padding: 24px; 
              margin-bottom: 20px;
            }
            .section h2 { 
              color: #1e3a8a; 
              font-size: 18px; 
              margin-bottom: 16px;
              padding-bottom: 8px;
              border-bottom: 2px solid #e2e8f0;
            }
            .summary { font-size: 16px; line-height: 1.8; }
            .dimensions { display: grid; gap: 16px; }
            .dimension {
              background: white;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              padding: 16px;
            }
            .dimension-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 8px;
            }
            .dimension-name { font-weight: 600; color: #1e3a8a; }
            .dimension-score {
              font-weight: 700;
              font-size: 18px;
            }
            .score-green { color: #22c55e; }
            .score-yellow { color: #eab308; }
            .score-red { color: #ef4444; }
            .dimension-explanation { font-size: 14px; color: #4b5563; }
            .action-items { display: grid; gap: 12px; }
            .action-item {
              background: white;
              border-left: 4px solid #f59e0b;
              padding: 16px;
            }
            .action-item h3 { color: #1e3a8a; font-size: 14px; margin-bottom: 4px; }
            .action-item p { font-size: 14px; color: #4b5563; }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e2e8f0;
              color: #6b7280;
              font-size: 12px;
            }
            .info-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 16px;
            }
            .info-item {
              background: white;
              padding: 12px;
              border-radius: 6px;
            }
            .info-label { font-size: 12px; color: #6b7280; text-transform: uppercase; }
            .info-value { font-weight: 600; color: #1f2937; }
            @media print {
              body { padding: 20px; }
              .section { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${idea.idea_name}</h1>
            <div class="meta">${categoryLabel} • Created ${date}</div>
            <div class="status-badge">${statusLabel}${idea.result?.overallScore ? ` (${idea.result.overallScore}/10)` : ''}</div>
          </div>

          <div class="section">
            <h2>Description</h2>
            <p class="summary">${idea.description}</p>
          </div>

          ${idea.result ? `
            <div class="section">
              <h2>AI Evaluation Summary</h2>
              <p class="summary">${idea.result.summary}</p>
            </div>

            <div class="section">
              <h2>Dimension Scores</h2>
              <div class="dimensions">
                ${Object.entries(idea.result.dimensions).map(([key, dim]) => `
                  <div class="dimension">
                    <div class="dimension-header">
                      <span class="dimension-name">${key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</span>
                      <span class="dimension-score ${dim.score >= 7 ? 'score-green' : dim.score >= 4 ? 'score-yellow' : 'score-red'}">${dim.score}/10</span>
                    </div>
                    <div class="dimension-explanation">${dim.explanation}</div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="section">
              <h2>Recommended Action Items</h2>
              <div class="action-items">
                <div class="action-item">
                  <h3>🔧 Fix First</h3>
                  <p><strong>${idea.result.actionItems.fixFirst.title}</strong><br>${idea.result.actionItems.fixFirst.description}</p>
                </div>
                <div class="action-item">
                  <h3>📊 Monitoring Step</h3>
                  <p><strong>${idea.result.actionItems.monitoringStep.title}</strong><br>${idea.result.actionItems.monitoringStep.description}</p>
                </div>
                <div class="action-item">
                  <h3>📚 Training Gap</h3>
                  <p><strong>${idea.result.actionItems.trainingGap.title}</strong><br>${idea.result.actionItems.trainingGap.description}</p>
                </div>
              </div>
            </div>
          ` : `
            <div class="section">
              <h2>Evaluation Status</h2>
              <p>This idea has not been evaluated yet. Run an AI evaluation to get detailed scores and recommendations.</p>
            </div>
          `}

          <div class="footer">
            <p><strong>FDC SCALE App</strong> - Focused Driven Compliance Advisors</p>
            <p>Generated on ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
            <p>© ${new Date().getFullYear()} Focused Driven Compliance. All rights reserved.</p>
          </div>
        </body>
        </html>
      `;

      // Create blob and download
      const blob = new Blob([htmlContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      
      // Open in new window for printing
      const printWindow = window.open(url, "_blank");
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
        };
      }
      
      toast.success("PDF ready for printing");
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={generatePDF}
      disabled={generating}
    >
      {generating ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <>
          <FileDown className="h-4 w-4 mr-2" />
          Export PDF
        </>
      )}
    </Button>
  );
}
