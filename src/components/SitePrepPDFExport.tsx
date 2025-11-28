import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { complianceDomains, sitePrepItems, type SitePrepItemState, type SitePrepStatus } from "@/complianceModels";

interface SitePrepPDFExportProps {
  states: SitePrepItemState[];
}

export function SitePrepPDFExport({ states }: SitePrepPDFExportProps) {
  const getItemStatus = (itemId: string): SitePrepStatus => {
    return states.find(s => s.itemId === itemId)?.status || "not_started";
  };

  const generatePDF = () => {
    const date = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const doneCount = states.filter(s => s.status === "done").length;
    const inProgressCount = states.filter(s => s.status === "in_progress").length;
    const totalItems = sitePrepItems.length;
    const readinessPercent = Math.round((doneCount / totalItems) * 100);

    const statusColors = {
      done: { bg: "#dcfce7", text: "#166534", label: "Complete" },
      in_progress: { bg: "#fef9c3", text: "#854d0e", label: "In Progress" },
      not_started: { bg: "#f3f4f6", text: "#6b7280", label: "Not Started" },
    };

    const domainSections = complianceDomains.map(domain => {
      const domainItems = sitePrepItems.filter(item => item.domainId === domain.id);
      const domainComplete = domainItems.filter(item => getItemStatus(item.id) === "done").length;

      return `
        <div class="domain-section">
          <div class="domain-header">
            <h3>${domain.name}</h3>
            <span class="domain-progress">${domainComplete}/${domainItems.length} complete</span>
          </div>
          <p class="domain-desc">${domain.description}</p>
          
          <table class="items-table">
            <thead>
              <tr>
                <th style="width: 60%;">Item</th>
                <th style="width: 20%;">Status</th>
                <th style="width: 20%;">Notes</th>
              </tr>
            </thead>
            <tbody>
              ${domainItems.map(item => {
                const status = getItemStatus(item.id);
                const colors = statusColors[status];
                return `
                  <tr>
                    <td>
                      <div class="item-text">${item.text}</div>
                      ${item.hint ? `<div class="item-hint">${item.hint}</div>` : ""}
                    </td>
                    <td>
                      <span class="status-badge" style="background: ${colors.bg}; color: ${colors.text};">
                        ${colors.label}
                      </span>
                    </td>
                    <td class="notes-cell"></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      `;
    }).join("");

    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Site Visit Preparation Checklist</title>
        <style>
          * { box-sizing: border-box; }
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            max-width: 850px; 
            margin: 0 auto; 
            padding: 40px;
            color: #333;
            line-height: 1.5;
            font-size: 12px;
          }
          .header { 
            text-align: center; 
            margin-bottom: 30px;
            border-bottom: 3px solid #1a365d;
            padding-bottom: 20px;
          }
          .header h1 { 
            color: #1a365d; 
            margin: 0;
            font-size: 24px;
          }
          .header .subtitle { 
            color: #d69e2e; 
            font-weight: 600;
            font-size: 14px;
            letter-spacing: 1px;
            margin-top: 4px;
          }
          .meta { 
            color: #666; 
            margin-top: 12px;
            font-size: 12px;
          }
          .summary { 
            display: flex; 
            justify-content: center; 
            gap: 20px; 
            margin: 20px 0;
            padding: 16px;
            background: #f8f9fa;
            border-radius: 8px;
          }
          .summary-item { 
            text-align: center;
            padding: 8px 20px;
          }
          .summary-item .count { 
            font-size: 28px; 
            font-weight: bold;
          }
          .summary-item .label { 
            font-size: 11px; 
            color: #666;
            text-transform: uppercase;
          }
          .domain-section { 
            margin: 24px 0; 
            page-break-inside: avoid;
          }
          .domain-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #1a365d;
            color: white;
            padding: 10px 16px;
            border-radius: 6px 6px 0 0;
          }
          .domain-header h3 {
            margin: 0;
            font-size: 14px;
          }
          .domain-progress {
            font-size: 12px;
            color: #d69e2e;
          }
          .domain-desc {
            background: #f0f4f8;
            margin: 0;
            padding: 8px 16px;
            font-size: 11px;
            color: #666;
            border-left: 1px solid #e2e8f0;
            border-right: 1px solid #e2e8f0;
          }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            border: 1px solid #e2e8f0;
          }
          .items-table th {
            background: #f8fafc;
            padding: 8px 12px;
            text-align: left;
            font-size: 11px;
            font-weight: 600;
            border-bottom: 2px solid #e2e8f0;
          }
          .items-table td {
            padding: 10px 12px;
            border-bottom: 1px solid #e2e8f0;
            vertical-align: top;
          }
          .item-text {
            font-size: 12px;
          }
          .item-hint {
            font-size: 10px;
            color: #666;
            margin-top: 4px;
          }
          .status-badge {
            display: inline-block;
            padding: 3px 8px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: 600;
          }
          .notes-cell {
            min-height: 40px;
          }
          .footer { 
            margin-top: 40px; 
            padding-top: 20px; 
            border-top: 1px solid #e2e8f0;
            text-align: center;
            color: #666;
            font-size: 10px;
          }
          .risk-note {
            background: #fef3c7;
            border-left: 4px solid #d97706;
            padding: 12px 16px;
            margin: 20px 0;
            font-size: 11px;
          }
          @media print {
            body { padding: 20px; }
            .domain-section { break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Focused Driven Compliance</h1>
          <div class="subtitle">SITE VISIT PREPARATION CHECKLIST</div>
          <div class="meta">
            <div>Generated: ${date}</div>
          </div>
        </div>

        <div class="summary">
          <div class="summary-item">
            <div class="count" style="color: ${readinessPercent >= 80 ? "#16a34a" : readinessPercent >= 50 ? "#ca8a04" : "#dc2626"};">
              ${readinessPercent}%
            </div>
            <div class="label">Readiness</div>
          </div>
          <div class="summary-item">
            <div class="count" style="color: #16a34a;">${doneCount}</div>
            <div class="label">Complete</div>
          </div>
          <div class="summary-item">
            <div class="count" style="color: #ca8a04;">${inProgressCount}</div>
            <div class="label">In Progress</div>
          </div>
          <div class="summary-item">
            <div class="count" style="color: #6b7280;">${totalItems - doneCount - inProgressCount}</div>
            <div class="label">Not Started</div>
          </div>
        </div>

        <div class="risk-note">
          <strong>Why this matters:</strong> This checklist helps identify gaps before DODD arrives. 
          Incomplete items aren't just missing checkboxes — they represent potential citations, liability risks, 
          and opportunities to improve quality of care.
        </div>

        ${domainSections}

        <div class="footer">
          <p>© ${new Date().getFullYear()} Focused Driven Compliance</p>
          <p>This checklist is for self-assessment purposes. Always consult official OAC guidance for specific requirements.</p>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast({
        title: "Popup Blocked",
        description: "Please allow popups to download your checklist.",
        variant: "destructive",
      });
      return;
    }

    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.print();
    };
  };

  return (
    <Button variant="outline" onClick={generatePDF} className="gap-2">
      <Download className="w-4 h-4" />
      Export PDF
    </Button>
  );
}
