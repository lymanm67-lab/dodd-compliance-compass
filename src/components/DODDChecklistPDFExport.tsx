import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { openPrintableContent } from "@/lib/pdfExportUtils";

interface ChecklistItem {
  id: string;
  text: string;
  priority: "critical" | "high" | "medium";
  oacReference?: string;
}

interface ChecklistCategory {
  title: string;
  description: string;
  items: ChecklistItem[];
}

interface DODDChecklistPDFExportProps {
  categories: Record<string, ChecklistCategory>;
  checkedItems: Record<string, boolean>;
  agencyName?: string;
}

export function DODDChecklistPDFExport({
  categories,
  checkedItems,
  agencyName = "Your Agency",
}: DODDChecklistPDFExportProps) {
  const handleExport = () => {
    const totalItems = Object.values(categories).flatMap((cat) => cat.items).length;
    const completedItems = Object.keys(checkedItems).filter((id) => checkedItems[id]).length;
    const completionPercentage = Math.round((completedItems / totalItems) * 100);

    const priorityStyles: Record<string, { bg: string; color: string }> = {
      critical: { bg: "#fee2e2", color: "#991b1b" },
      high: { bg: "#fef3c7", color: "#92400e" },
      medium: { bg: "#e5e7eb", color: "#374151" },
    };

    const categoryHtml = Object.entries(categories)
      .map(([key, category]) => {
        const categoryItems = category.items;
        const categoryCompleted = categoryItems.filter((item) => checkedItems[item.id]).length;
        const categoryPercentage = Math.round((categoryCompleted / categoryItems.length) * 100);

        const itemsHtml = categoryItems
          .map((item) => {
            const isChecked = checkedItems[item.id];
            const style = priorityStyles[item.priority];
            return `
              <tr style="border-bottom: 1px solid #e5e7eb;">
                <td style="padding: 12px; width: 40px; text-align: center;">
                  ${isChecked 
                    ? '<span style="color: #16a34a; font-size: 18px;">✓</span>' 
                    : '<span style="color: #d1d5db; font-size: 14px;">☐</span>'
                  }
                </td>
                <td style="padding: 12px; ${isChecked ? 'text-decoration: line-through; color: #9ca3af;' : ''}">
                  ${item.text}
                  ${item.oacReference ? `<br><small style="color: #6b7280;">${item.oacReference}</small>` : ''}
                </td>
                <td style="padding: 12px; text-align: center;">
                  <span style="background: ${style.bg}; color: ${style.color}; padding: 2px 8px; border-radius: 4px; font-size: 11px; text-transform: uppercase;">
                    ${item.priority}
                  </span>
                </td>
              </tr>
            `;
          })
          .join("");

        return `
          <div style="page-break-inside: avoid; margin-bottom: 24px;">
            <div style="background: #f8fafc; padding: 16px; border-radius: 8px 8px 0 0; border: 1px solid #e2e8f0;">
              <h3 style="margin: 0 0 8px 0; color: #1e3a5f; font-size: 16px;">${category.title}</h3>
              <p style="margin: 0 0 8px 0; color: #64748b; font-size: 13px;">${category.description}</p>
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="flex: 1; background: #e2e8f0; border-radius: 4px; height: 8px;">
                  <div style="background: #16a34a; border-radius: 4px; height: 8px; width: ${categoryPercentage}%;"></div>
                </div>
                <span style="font-weight: bold; color: #16a34a;">${categoryPercentage}%</span>
              </div>
            </div>
            <table style="width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; border-top: none;">
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>
          </div>
        `;
      })
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>DODD Compliance Checklist - ${agencyName}</title>
        <style>
          @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 24px; max-width: 900px; margin: 0 auto; color: #1e293b; line-height: 1.5; }
          .header { text-align: center; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 3px solid #1e3a5f; }
          .header h1 { color: #1e3a5f; margin: 0 0 8px 0; font-size: 24px; }
          .header p { color: #64748b; margin: 0; }
          .summary { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 32px; }
          .summary-card { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; text-align: center; }
          .summary-card h4 { margin: 0 0 4px 0; color: #64748b; font-size: 12px; text-transform: uppercase; }
          .summary-card .value { font-size: 28px; font-weight: bold; color: #1e3a5f; }
          .summary-card .value.green { color: #16a34a; }
          .footer { margin-top: 32px; text-align: center; color: #94a3b8; font-size: 12px; border-top: 1px solid #e2e8f0; padding-top: 16px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>DODD Compliance Checklist</h1>
          <p>${agencyName} | Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        <div class="summary">
          <div class="summary-card">
            <h4>Total Items</h4>
            <div class="value">${totalItems}</div>
          </div>
          <div class="summary-card">
            <h4>Completed</h4>
            <div class="value green">${completedItems}</div>
          </div>
          <div class="summary-card">
            <h4>Completion Rate</h4>
            <div class="value green">${completionPercentage}%</div>
          </div>
          <div class="summary-card">
            <h4>Categories</h4>
            <div class="value">${Object.keys(categories).length}</div>
          </div>
        </div>

        ${categoryHtml}

        <div class="footer">
          <p>This checklist is based on DODD Form 004 (Compliance Review Tool) and Ohio Administrative Code requirements.</p>
          <p>Generated by DODD Compliance Compass | dodd-compliance-compass.lovable.app</p>
        </div>
      </body>
      </html>
    `;

    openPrintableContent(html, { title: `DODD-Compliance-Checklist-${new Date().toISOString().split('T')[0]}` });
  };

  return (
    <Button onClick={handleExport} variant="outline" className="gap-2">
      <FileDown className="w-4 h-4" />
      Export All to PDF
    </Button>
  );
}
