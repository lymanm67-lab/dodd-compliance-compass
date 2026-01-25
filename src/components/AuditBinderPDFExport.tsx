import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { PDF_BRANDING, getPDFHeader, getPDFFooter, getPDFHeaderStyles } from "@/lib/pdfBranding";

interface BinderTab {
  number: number;
  title: string;
  items: string[];
}

const binderTabs: BinderTab[] = [
  {
    number: 1,
    title: "Audit Notice and Scope",
    items: ["Audit notification letter or email", "Scope of review document", "Review schedule and timelines", "List of rules being reviewed", "Auditor contact information"]
  },
  {
    number: 2,
    title: "Agency Profile and Licensing",
    items: ["Current DODD Provider Certification", "Provider Agreement (fully executed)", "Agency organizational chart", "Agency contact list", "Service locations list", "Current service offerings"]
  },
  {
    number: 3,
    title: "Policies and Procedures",
    items: ["Policy index or table of contents", "Policies aligned to reviewed rules", "Policy approval dates", "Evidence of annual review", "Policy acknowledgement forms"]
  },
  {
    number: 4,
    title: "Individual Files (Sampled)",
    items: ["Demographics sheet", "Current ISP", "ISP signatures and dates", "Service documentation aligned to ISP", "Rights forms", "Incident history if applicable"]
  },
  {
    number: 5,
    title: "ISP Development & Implementation",
    items: ["ISP development process description", "Evidence of participation", "Documentation showing services match ISP goals", "Staff awareness of ISP requirements"]
  },
  {
    number: 6,
    title: "Incident, MUI, and UI Documentation",
    items: ["Incident log", "MUI and UI reports", "Timelines showing when incidents were reported", "Follow up documentation", "Corrective actions"]
  },
  {
    number: 7,
    title: "Rights and Due Process",
    items: ["Rights restriction assessments", "Approved restrictions", "Due process documentation", "Monitoring records", "Review dates"]
  },
  {
    number: 8,
    title: "Staffing and Human Resources",
    items: ["Staff roster", "Background check documentation", "Training records", "Credentials and certifications", "Orientation documentation"]
  },
  {
    number: 9,
    title: "Training and Competency",
    items: ["Training matrix", "Required training completion records", "Sign in sheets or certificates", "Ongoing training documentation", "Competency evaluations"]
  },
  {
    number: 10,
    title: "Billing and Service Delivery",
    items: ["Billing policies", "Service logs", "Alignment between billing and documentation", "Internal checks or audits", "Corrective actions if errors were found"]
  },
  {
    number: 11,
    title: "Quality Assurance and Oversight",
    items: ["Internal monitoring tools", "Quality assurance reviews", "Corrective action plans", "Follow up documentation", "Continuous improvement efforts"]
  },
  {
    number: 12,
    title: "Previous Findings and Corrections",
    items: ["Prior audit reports", "Plans of correction", "Evidence of implementation", "Monitoring of corrective actions"]
  },
  {
    number: 13,
    title: "Attestations and Explanations",
    items: ["Written explanations for missing documents", "Attestation statements if applicable", "Supporting evidence", "Leadership sign off"]
  }
];

export function AuditBinderPDFExport() {
  const handleExport = () => {
    const htmlContent = generatePrintableHtml();
    openPrintableContent(htmlContent, { title: "DODD Audit Binder Dividers" });
  };

  const generatePrintableHtml = (): string => {
    const tabDividers = binderTabs.map((tab, index) => `
      <div class="divider-page" style="page-break-after: always; padding: 40px; min-height: 100vh; box-sizing: border-box;">
        <!-- Tab Header -->
        <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 30px; border-radius: 12px; margin-bottom: 30px;">
          <div style="display: flex; align-items: center; gap: 20px;">
            <div style="background: white; color: #1e40af; font-size: 48px; font-weight: bold; width: 80px; height: 80px; display: flex; align-items: center; justify-content: center; border-radius: 12px;">
              ${tab.number}
            </div>
            <div>
              <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 2px; opacity: 0.8; margin-bottom: 4px;">Tab ${tab.number} of 13</div>
              <h1 style="font-size: 28px; font-weight: bold; margin: 0;">${tab.title}</h1>
            </div>
          </div>
        </div>

        <!-- Checklist -->
        <div style="background: #f8fafc; border: 2px solid #e2e8f0; border-radius: 12px; padding: 24px;">
          <h2 style="font-size: 16px; color: #475569; margin: 0 0 16px 0; text-transform: uppercase; letter-spacing: 1px;">Documents Required</h2>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            ${tab.items.map(item => `
              <div style="display: flex; align-items: flex-start; gap: 12px; padding: 12px; background: white; border: 1px solid #e2e8f0; border-radius: 8px;">
                <div style="width: 24px; height: 24px; border: 2px solid #cbd5e1; border-radius: 4px; flex-shrink: 0;"></div>
                <span style="font-size: 14px; color: #334155; line-height: 1.5;">${item}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Notes Section -->
        <div style="margin-top: 24px; border: 2px dashed #cbd5e1; border-radius: 12px; padding: 20px; min-height: 120px;">
          <h3 style="font-size: 14px; color: #64748b; margin: 0 0 8px 0;">Notes / Missing Items:</h3>
          <div style="border-bottom: 1px solid #e2e8f0; margin: 16px 0;"></div>
          <div style="border-bottom: 1px solid #e2e8f0; margin: 16px 0;"></div>
          <div style="border-bottom: 1px solid #e2e8f0; margin: 16px 0;"></div>
        </div>

        ${index === binderTabs.length - 1 ? '' : ''}
      </div>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>DODD Audit Binder Dividers</title>
        ${getPDFHeaderStyles()}
        <style>
          @media print {
            .divider-page {
              page-break-after: always;
            }
            .divider-page:last-child {
              page-break-after: avoid;
            }
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            margin: 0;
            padding: 0;
            color: #1e293b;
          }
        </style>
      </head>
      <body>
        <!-- Cover Page -->
        <div style="page-break-after: always; padding: 60px 40px; min-height: 100vh; box-sizing: border-box; display: flex; flex-direction: column;">
          ${getPDFHeader("DODD Audit Binder", "Tab Divider Templates")}
          
          <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; text-align: center;">
            <h1 style="font-size: 42px; color: #1e40af; margin: 0 0 16px 0;">DODD Audit Binder</h1>
            <h2 style="font-size: 24px; color: #475569; font-weight: normal; margin: 0 0 40px 0;">Tab Divider Templates</h2>
            
            <div style="background: #f1f5f9; border-radius: 12px; padding: 30px; max-width: 500px; margin: 0 auto;">
              <h3 style="font-size: 16px; color: #334155; margin: 0 0 16px 0;">This binder contains 13 tabs:</h3>
              <div style="text-align: left; font-size: 14px; color: #475569; line-height: 1.8;">
                ${binderTabs.map(tab => `<div>Tab ${tab.number}: ${tab.title}</div>`).join('')}
              </div>
            </div>
          </div>

          <div style="text-align: center; color: #64748b; font-size: 12px;">
            <p style="margin: 0;">90-Day Review Preparation Guide</p>
            <p style="margin: 8px 0 0 0;">Generated on ${new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <!-- How to Use Page -->
        <div style="page-break-after: always; padding: 40px; min-height: 100vh; box-sizing: border-box;">
          <h2 style="font-size: 24px; color: #1e40af; margin: 0 0 24px 0;">How to Use This Binder</h2>
          
          <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 20px; border-radius: 0 8px 8px 0; margin-bottom: 24px;">
            <ul style="margin: 0; padding-left: 20px; line-height: 2; color: #1e40af;">
              <li>One master binder (or digital folder) per audit</li>
              <li>Clearly labeled tabs</li>
              <li>Documents in the order listed</li>
              <li>No loose papers</li>
              <li>Everything dated, signed, and current</li>
              <li><strong>If a document does not exist, include a written explanation instead of leaving the section empty</strong></li>
            </ul>
          </div>

          <h3 style="font-size: 18px; color: #334155; margin: 24px 0 16px 0;">Final Pre-Audit Checklist</h3>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            ${["All documents are current", "All samples match audit request", "No conflicting dates", "No blank sections without explanation", "Binder mirrors the audit tool order"].map(item => `
              <div style="display: flex; align-items: center; gap: 12px; padding: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
                <div style="width: 24px; height: 24px; border: 2px solid #cbd5e1; border-radius: 4px; flex-shrink: 0;"></div>
                <span style="font-size: 14px; color: #334155;">${item}</span>
              </div>
            `).join('')}
          </div>

          <div style="margin-top: 40px; padding: 24px; background: #fef3c7; border-radius: 12px; text-align: center;">
            <p style="font-size: 16px; color: #92400e; margin: 0; font-weight: 500;">
              <strong>Key Reminder:</strong> Audits are not about perfection.<br>
              They are about <em>evidence</em>, <em>consistency</em>, and <em>oversight</em>.
            </p>
          </div>

          ${getPDFFooter()}
        </div>

        <!-- Tab Divider Pages -->
        ${tabDividers}
      </body>
      </html>
    `;
  };

  return (
    <Button variant="outline" size="sm" onClick={handleExport} className="gap-2">
      <FileDown className="h-4 w-4" />
      Print Tab Dividers
    </Button>
  );
}