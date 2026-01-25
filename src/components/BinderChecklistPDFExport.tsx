import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { PDF_BRANDING, getPDFHeader, getPDFFooter, getPDFHeaderStyles } from "@/lib/pdfBranding";

interface BinderTab {
  id: string;
  number: number;
  title: string;
  items: string[];
  tip?: string;
  warning?: string;
}

interface BinderChecklistPDFExportProps {
  binderTabs: BinderTab[];
  checkedItems: Record<string, boolean>;
}

export function BinderChecklistPDFExport({ binderTabs, checkedItems }: BinderChecklistPDFExportProps) {
  const handleExport = () => {
    const htmlContent = generatePrintableHtml();
    openPrintableContent(htmlContent, { title: "DODD Audit Binder Checklist" });
  };

  const getTabProgress = (tabId: string, items: string[]) => {
    let completed = 0;
    for (let i = 0; i < items.length; i++) {
      if (checkedItems[`${tabId}-${i}`]) completed++;
    }
    return { completed, total: items.length, percent: Math.round((completed / items.length) * 100) };
  };

  const generatePrintableHtml = (): string => {
    const totalItems = binderTabs.reduce((sum, tab) => sum + tab.items.length, 0);
    const completedItems = Object.values(checkedItems).filter(Boolean).length;
    const overallProgress = Math.round((completedItems / totalItems) * 100);

    const tabSections = binderTabs.map((tab) => {
      const progress = getTabProgress(tab.id, tab.items);
      return `
        <div style="margin-bottom: 24px; page-break-inside: avoid;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 2px solid #e2e8f0;">
            <div style="background: ${progress.percent === 100 ? '#22c55e' : '#3b82f6'}; color: white; font-weight: bold; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; border-radius: 8px; font-size: 14px;">
              ${tab.number}
            </div>
            <div style="flex: 1;">
              <h3 style="margin: 0; font-size: 16px; color: #1e293b;">${tab.title}</h3>
              <div style="font-size: 12px; color: #64748b;">${progress.completed}/${progress.total} complete (${progress.percent}%)</div>
            </div>
            ${progress.percent === 100 ? '<span style="color: #22c55e; font-size: 20px;">✓</span>' : ''}
          </div>
          
          <div style="display: flex; flex-direction: column; gap: 8px; padding-left: 48px;">
            ${tab.items.map((item, index) => {
              const isChecked = checkedItems[`${tab.id}-${index}`];
              return `
                <div style="display: flex; align-items: flex-start; gap: 10px; padding: 8px; background: ${isChecked ? '#f0fdf4' : '#f8fafc'}; border: 1px solid ${isChecked ? '#bbf7d0' : '#e2e8f0'}; border-radius: 6px;">
                  <div style="width: 18px; height: 18px; border: 2px solid ${isChecked ? '#22c55e' : '#cbd5e1'}; border-radius: 4px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; background: ${isChecked ? '#22c55e' : 'white'};">
                    ${isChecked ? '<span style="color: white; font-size: 12px; font-weight: bold;">✓</span>' : ''}
                  </div>
                  <span style="font-size: 13px; color: ${isChecked ? '#6b7280' : '#334155'}; ${isChecked ? 'text-decoration: line-through;' : ''}">${item}</span>
                </div>
              `;
            }).join('')}
          </div>
          
          ${tab.tip ? `
            <div style="margin-top: 12px; padding: 10px; background: #eff6ff; border-left: 3px solid #3b82f6; border-radius: 0 6px 6px 0; margin-left: 48px;">
              <span style="font-size: 12px; color: #1e40af;"><strong>Tip:</strong> ${tab.tip}</span>
            </div>
          ` : ''}
          
          ${tab.warning ? `
            <div style="margin-top: 12px; padding: 10px; background: #fef2f2; border-left: 3px solid #ef4444; border-radius: 0 6px 6px 0; margin-left: 48px;">
              <span style="font-size: 12px; color: #991b1b;"><strong>Warning:</strong> ${tab.warning}</span>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>DODD Audit Binder Checklist</title>
        ${getPDFHeaderStyles()}
        <style>
          @media print {
            .page-break { page-break-after: always; }
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            margin: 0;
            padding: 40px;
            color: #1e293b;
          }
        </style>
      </head>
      <body>
        ${getPDFHeader("DODD Audit Binder Checklist", "90-Day Review Preparation Guide")}
        
        <!-- Progress Summary -->
        <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 24px; border-radius: 12px; margin-bottom: 32px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h2 style="margin: 0 0 8px 0; font-size: 20px;">Overall Completion</h2>
              <p style="margin: 0; opacity: 0.9;">${completedItems} of ${totalItems} items complete</p>
            </div>
            <div style="font-size: 48px; font-weight: bold;">${overallProgress}%</div>
          </div>
          <div style="margin-top: 16px; background: rgba(255,255,255,0.2); border-radius: 8px; height: 12px; overflow: hidden;">
            <div style="background: white; height: 100%; width: ${overallProgress}%; border-radius: 8px;"></div>
          </div>
        </div>

        <!-- Quick Stats -->
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px;">
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; text-align: center;">
            <div style="font-size: 28px; font-weight: bold; color: #22c55e;">
              ${binderTabs.filter(tab => getTabProgress(tab.id, tab.items).percent === 100).length}
            </div>
            <div style="font-size: 12px; color: #166534;">Tabs Complete</div>
          </div>
          <div style="background: #fef3c7; border: 1px solid #fcd34d; border-radius: 8px; padding: 16px; text-align: center;">
            <div style="font-size: 28px; font-weight: bold; color: #f59e0b;">
              ${binderTabs.filter(tab => {
                const p = getTabProgress(tab.id, tab.items).percent;
                return p > 0 && p < 100;
              }).length}
            </div>
            <div style="font-size: 12px; color: #92400e;">In Progress</div>
          </div>
          <div style="background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; text-align: center;">
            <div style="font-size: 28px; font-weight: bold; color: #64748b;">
              ${binderTabs.filter(tab => getTabProgress(tab.id, tab.items).percent === 0).length}
            </div>
            <div style="font-size: 12px; color: #475569;">Not Started</div>
          </div>
        </div>

        <!-- Tab Checklists -->
        <h2 style="font-size: 18px; color: #1e293b; margin-bottom: 20px; padding-bottom: 8px; border-bottom: 2px solid #e2e8f0;">
          Detailed Checklist by Tab
        </h2>
        ${tabSections}

        <!-- Key Reminder -->
        <div style="margin-top: 32px; padding: 24px; background: #fef3c7; border-radius: 12px; text-align: center;">
          <p style="font-size: 14px; color: #92400e; margin: 0;">
            <strong>Key Reminder:</strong> Audits are not about perfection. They are about <em>evidence</em>, <em>consistency</em>, and <em>oversight</em>.
          </p>
        </div>

        ${getPDFFooter()}
      </body>
      </html>
    `;
  };

  return (
    <Button variant="outline" size="sm" onClick={handleExport} className="gap-2">
      <FileDown className="h-4 w-4" />
      Export Checklist
    </Button>
  );
}
