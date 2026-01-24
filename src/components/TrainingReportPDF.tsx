import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useTrainingRequirements, ComplianceGap } from "@/hooks/useTrainingRequirements";
import { format } from "date-fns";
import { Download, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PDF_BRANDING, getPDFHeader, getPDFFooter, getPDFHeaderStyles } from "@/lib/pdfBranding";

interface ReportOptions {
  includeMatrix: boolean;
  includeGaps: boolean;
  includeRequirements: boolean;
  reportType: "full" | "gaps-only" | "summary";
}

export function TrainingReportPDF() {
  const { matrixData, trainingTypes, positionRequirements } = useTrainingRequirements();
  const [isOpen, setIsOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [options, setOptions] = useState<ReportOptions>({
    includeMatrix: true,
    includeGaps: true,
    includeRequirements: true,
    reportType: "full",
  });

  const generateReport = async () => {
    setGenerating(true);
    
    try {
      const reportDate = format(new Date(), "MMMM d, yyyy");
      const fileName = `training-report-${format(new Date(), "yyyy-MM-dd")}.html`;

      // Generate HTML report
      const pdfStyles = `
        ${getPDFHeaderStyles()}
        
        body {
          font-family: system-ui, -apple-system, sans-serif;
          padding: 40px;
          max-width: 1200px;
          margin: 0 auto;
          color: #1e293b;
        }
        
        .report-title {
          font-size: 24px;
          color: ${PDF_BRANDING.primaryColor};
          margin-bottom: 4px;
        }
        
        .report-date {
          color: #64748b;
          font-size: 14px;
          margin-bottom: 24px;
        }
        
        .section {
          margin-bottom: 32px;
        }
        
        .section-title {
          font-size: 18px;
          color: ${PDF_BRANDING.primaryColor};
          border-bottom: 2px solid ${PDF_BRANDING.accentColor};
          padding-bottom: 8px;
          margin-bottom: 16px;
        }
      `;

      const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <title>Staff Training Compliance Report - ${reportDate}</title>
  <style>
    ${pdfStyles}
    
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }
    
    .summary-card {
      background: #f8fafc;
      border-radius: 8px;
      padding: 16px;
      text-align: center;
    }
    
    .summary-value {
      font-size: 28px;
      font-weight: bold;
      color: #1e3a5f;
    }
    
    .summary-label {
      font-size: 12px;
      color: #64748b;
      margin-top: 4px;
    }
    
    .summary-card.critical .summary-value { color: #dc2626; }
    .summary-card.warning .summary-value { color: #d97706; }
    .summary-card.success .summary-value { color: #16a34a; }
    
    .gap-card {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;
    }
    
    .gap-card.critical { border-left: 4px solid #dc2626; }
    .gap-card.high { border-left: 4px solid #ea580c; }
    .gap-card.medium { border-left: 4px solid #d97706; }
    .gap-card.low { border-left: 4px solid #16a34a; }
    
    .gap-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    
    .gap-name {
      font-weight: 600;
      color: #1e293b;
    }
    
    .gap-position {
      font-size: 12px;
      color: #64748b;
    }
    
    .risk-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
    }
    
    .risk-badge.critical { background: #fee2e2; color: #dc2626; }
    .risk-badge.high { background: #ffedd5; color: #ea580c; }
    .risk-badge.medium { background: #fef3c7; color: #d97706; }
    .risk-badge.low { background: #dcfce7; color: #16a34a; }
    
    .training-list {
      margin-top: 8px;
    }
    
    .training-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 4px 0;
      font-size: 13px;
    }
    
    .training-item.expired { color: #dc2626; }
    .training-item.missing { color: #64748b; }
    .training-item.expiring { color: #d97706; }
    
    .matrix-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    
    .matrix-table th,
    .matrix-table td {
      border: 1px solid #e2e8f0;
      padding: 8px;
      text-align: center;
    }
    
    .matrix-table th {
      background: #f1f5f9;
      font-weight: 600;
    }
    
    .matrix-table .staff-cell {
      text-align: left;
      font-weight: 500;
    }
    
    .status-icon {
      display: inline-block;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      text-align: center;
      line-height: 20px;
      font-size: 12px;
    }
    
    .status-icon.current { background: #dcfce7; color: #16a34a; }
    .status-icon.expiring { background: #fef3c7; color: #d97706; }
    .status-icon.expired { background: #fee2e2; color: #dc2626; }
    .status-icon.missing { background: #f1f5f9; color: #64748b; }
    
    .requirements-section {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
    }
    
    .requirement-card {
      background: #f8fafc;
      border-radius: 8px;
      padding: 16px;
    }
    
    .requirement-title {
      font-weight: 600;
      color: #1e3a5f;
      margin-bottom: 8px;
    }
    
    .requirement-list {
      font-size: 13px;
    }
    
    .requirement-item {
      padding: 4px 0;
      display: flex;
      justify-content: space-between;
    }
    
    .category-badge {
      font-size: 10px;
      padding: 2px 6px;
      border-radius: 3px;
      text-transform: uppercase;
    }
    
    .category-badge.safety { background: #dbeafe; color: #2563eb; }
    .category-badge.clinical { background: #f3e8ff; color: #9333ea; }
    .category-badge.compliance { background: #dcfce7; color: #16a34a; }
    .category-badge.core { background: #ffedd5; color: #ea580c; }
    .category-badge.empathy { background: #fce7f3; color: #db2777; }
    
    @media print {
      .gap-card { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  ${getPDFHeader("Staff Training Compliance Report", "Position Requirements & Gap Analysis")}
  
  <h1 class="report-title">Staff Training Compliance Report</h1>
  <p class="report-date">Generated on ${reportDate}</p>
  
  <!-- Summary Section -->
  <section class="section">
    <h2 class="section-title">Compliance Summary</h2>
    <div class="summary-grid">
      <div class="summary-card">
        <div class="summary-value">${matrixData.overallCompliance}%</div>
        <div class="summary-label">Overall Compliance</div>
      </div>
      <div class="summary-card success">
        <div class="summary-value">${matrixData.fullyCompliant}</div>
        <div class="summary-label">Fully Compliant</div>
      </div>
      <div class="summary-card warning">
        <div class="summary-value">${matrixData.needsAttention}</div>
        <div class="summary-label">Needs Attention</div>
      </div>
      <div class="summary-card critical">
        <div class="summary-value">${matrixData.criticalGaps}</div>
        <div class="summary-label">Critical Gaps</div>
      </div>
    </div>
  </section>
  
  ${options.includeGaps ? `
  <!-- Compliance Gaps Section -->
  <section class="section">
    <h2 class="section-title">Compliance Gaps</h2>
    ${matrixData.gaps.filter(g => g.riskLevel !== "low").map(gap => `
      <div class="gap-card ${gap.riskLevel}">
        <div class="gap-header">
          <div>
            <div class="gap-name">${gap.staffName}</div>
            <div class="gap-position">${gap.position} • ${gap.compliancePercentage}% Compliant</div>
          </div>
          <span class="risk-badge ${gap.riskLevel}">${gap.riskLevel.toUpperCase()}</span>
        </div>
        <div class="training-list">
          ${gap.expiredTrainings.map(t => `
            <div class="training-item expired">✗ ${t} (Expired)</div>
          `).join("")}
          ${gap.missingTrainings.map(t => `
            <div class="training-item missing">○ ${t} (Missing)</div>
          `).join("")}
          ${gap.expiringTrainings.map(t => `
            <div class="training-item expiring">⚠ ${t} (Expiring Soon)</div>
          `).join("")}
        </div>
      </div>
    `).join("")}
  </section>
  ` : ""}
  
  ${options.includeMatrix ? `
  <!-- Training Matrix Section -->
  <section class="section">
    <h2 class="section-title">Training Status Matrix</h2>
    <table class="matrix-table">
      <thead>
        <tr>
          <th class="staff-cell">Staff Member</th>
          ${trainingTypes.slice(0, 6).map(t => `<th>${t.name.split("/")[0]}</th>`).join("")}
          <th>Compliance</th>
        </tr>
      </thead>
      <tbody>
        ${matrixData.staffMembers.map(staff => {
          const gap = matrixData.gaps.find(g => g.staffId === staff.id);
          return `
            <tr>
              <td class="staff-cell">
                ${staff.name}<br/>
                <small style="color: #64748b;">${staff.position}</small>
              </td>
              ${trainingTypes.slice(0, 6).map(t => {
                const cell = matrixData.matrix[staff.id]?.[t.id];
                const icon = cell?.status === "current" ? "✓" 
                  : cell?.status === "expiring" ? "⚠" 
                  : cell?.status === "expired" ? "✗" 
                  : "○";
                return `<td><span class="status-icon ${cell?.status || "missing"}">${icon}</span></td>`;
              }).join("")}
              <td><strong>${gap?.compliancePercentage || 0}%</strong></td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  </section>
  ` : ""}
  
  ${options.includeRequirements ? `
  <!-- Requirements Section -->
  <section class="section">
    <h2 class="section-title">Position Training Requirements</h2>
    <div class="requirements-section">
      ${positionRequirements.map(req => {
        const reqTrainings = req.requiredTrainings
          .map(id => trainingTypes.find(t => t.id === id))
          .filter(Boolean);
        return `
          <div class="requirement-card">
            <div class="requirement-title">${req.position}</div>
            <div class="requirement-list">
              ${reqTrainings.map(t => `
                <div class="requirement-item">
                  <span>${t!.name}</span>
                  <span class="category-badge ${t!.category}">${t!.category}</span>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      }).join("")}
    </div>
  </section>
  ` : ""}
  
  ${getPDFFooter()}
</body>
</html>
      `;

      // Create and download the file
      const blob = new Blob([htmlContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success("Report generated successfully", {
        description: "Open the file in a browser and use Print to save as PDF.",
      });
      setIsOpen(false);
    } catch (error) {
      console.error("Error generating report:", error);
      toast.error("Failed to generate report");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Download className="h-4 w-4 mr-2" />
          Export Training Report
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Generate Training Report
          </DialogTitle>
          <DialogDescription>
            Create a comprehensive training compliance report for surveyors or internal use.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-4">
            <Label className="text-sm font-medium">Report Type</Label>
            <RadioGroup
              value={options.reportType}
              onValueChange={(v) => setOptions({ ...options, reportType: v as any })}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="full" id="full" />
                <Label htmlFor="full" className="font-normal">Full Report (all sections)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="gaps-only" id="gaps-only" />
                <Label htmlFor="gaps-only" className="font-normal">Gaps Only (focus on issues)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="summary" id="summary" />
                <Label htmlFor="summary" className="font-normal">Summary (quick overview)</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-4">
            <Label className="text-sm font-medium">Include Sections</Label>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includeMatrix"
                  checked={options.includeMatrix}
                  onCheckedChange={(c) => setOptions({ ...options, includeMatrix: !!c })}
                />
                <Label htmlFor="includeMatrix" className="font-normal">Training Status Matrix</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includeGaps"
                  checked={options.includeGaps}
                  onCheckedChange={(c) => setOptions({ ...options, includeGaps: !!c })}
                />
                <Label htmlFor="includeGaps" className="font-normal">Compliance Gaps</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includeRequirements"
                  checked={options.includeRequirements}
                  onCheckedChange={(c) => setOptions({ ...options, includeRequirements: !!c })}
                />
                <Label htmlFor="includeRequirements" className="font-normal">Position Requirements</Label>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={generateReport} disabled={generating}>
            {generating ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Generate Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
