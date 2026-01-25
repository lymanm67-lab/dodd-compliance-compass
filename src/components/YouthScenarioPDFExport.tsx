import { Button } from "@/components/ui/button";
import { FileDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { getPDFHeaderStyles, getPDFHeader, getPDFFooter, PDF_BRANDING } from "@/lib/pdfBranding";

interface Scenario {
  id: string;
  name: string;
  type: "service-provider" | "landlord";
  tagline: string;
  description: string;
  youthServed: number;
  monthlyRevenue: string;
  program: string;
  application: {
    organizationName: string;
    ein: string;
    address: string;
    contactPerson: string;
    email: string;
    phone: string;
    yearsExperience: number;
    certifications: string[];
    staffCount: number;
    capacitySlots: number;
    housingType: string;
    fundingSources: string[];
  };
  timeline: { month: string; milestone: string; status: "completed" | "current" | "upcoming" }[];
  financials: {
    startup: string;
    monthlyExpenses: string;
    monthlyIncome: string;
    netProfit: string;
    breakeven: string;
  };
  tips: string[];
  growthPlan: string[];
}

interface YouthScenarioPDFExportProps {
  scenario: Scenario;
}

export function YouthScenarioPDFExport({ scenario }: YouthScenarioPDFExportProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = () => {
    setIsExporting(true);

    try {
      const htmlContent = generatePDFContent(scenario);
      openPrintableContent(htmlContent, {
        title: `${scenario.name} - Youth Provider Application`,
        onError: (error) => {
          toast.error(error);
          setIsExporting(false);
        },
      });
      toast.success("Opening print preview...");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to generate PDF");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={handleExport} disabled={isExporting}>
      {isExporting ? (
        <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <FileDown className="h-4 w-4 mr-2" />
          Export as PDF
        </>
      )}
    </Button>
  );
}

function generatePDFContent(scenario: Scenario): string {
  const headerStyles = getPDFHeaderStyles();
  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${scenario.name} - Youth Provider Application Template</title>
      <style>
        ${headerStyles}
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        .section {
          margin-bottom: 24px;
          page-break-inside: avoid;
        }
        .section-title {
          font-size: 14px;
          font-weight: bold;
          color: #4f46e5;
          margin-bottom: 12px;
          padding-bottom: 6px;
          border-bottom: 2px solid #4f46e5;
        }
        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .info-item {
          padding: 8px 12px;
          background: #f8fafc;
          border-radius: 6px;
          border: 1px solid #e2e8f0;
        }
        .info-label {
          font-size: 10px;
          color: #64748b;
          text-transform: uppercase;
          margin-bottom: 2px;
        }
        .info-value {
          font-size: 12px;
          font-weight: 500;
          color: #1e293b;
        }
        .badge-list {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .badge {
          display: inline-block;
          padding: 4px 10px;
          background: #e0e7ff;
          color: #4338ca;
          border-radius: 12px;
          font-size: 10px;
          font-weight: 500;
        }
        .badge-success {
          background: #dcfce7;
          color: #166534;
        }
        .badge-warning {
          background: #fef3c7;
          color: #92400e;
        }
        .timeline-item {
          display: flex;
          gap: 12px;
          margin-bottom: 12px;
        }
        .timeline-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          margin-top: 4px;
          flex-shrink: 0;
        }
        .timeline-dot.completed { background: #22c55e; }
        .timeline-dot.current { background: #4f46e5; }
        .timeline-dot.upcoming { background: #cbd5e1; }
        .timeline-content {
          flex: 1;
        }
        .timeline-month {
          font-weight: 600;
          font-size: 12px;
        }
        .timeline-milestone {
          font-size: 11px;
          color: #64748b;
        }
        .financial-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 8px;
          margin-bottom: 16px;
        }
        .financial-box {
          text-align: center;
          padding: 12px 8px;
          background: #f8fafc;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }
        .financial-value {
          font-size: 14px;
          font-weight: bold;
          color: #4f46e5;
        }
        .financial-value.income { color: #22c55e; }
        .financial-value.expense { color: #ef4444; }
        .financial-label {
          font-size: 9px;
          color: #64748b;
          margin-top: 4px;
        }
        .tips-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .tip-list {
          padding: 0;
          margin: 0;
          list-style: none;
        }
        .tip-list li {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 8px;
          font-size: 11px;
          color: #475569;
        }
        .tip-list li::before {
          content: "✓";
          color: #22c55e;
          font-weight: bold;
          flex-shrink: 0;
        }
        .header-badge {
          display: inline-block;
          padding: 4px 12px;
          background: #4f46e5;
          color: white;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 500;
          margin-bottom: 8px;
        }
        .scenario-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
          padding-bottom: 16px;
          border-bottom: 1px solid #e2e8f0;
        }
        .scenario-title {
          font-size: 24px;
          font-weight: bold;
          color: #1e293b;
          margin: 0;
        }
        .scenario-tagline {
          font-size: 12px;
          color: #64748b;
          margin-top: 4px;
        }
        .revenue-box {
          text-align: right;
        }
        .revenue-label {
          font-size: 10px;
          color: #64748b;
        }
        .revenue-value {
          font-size: 20px;
          font-weight: bold;
          color: #22c55e;
        }
        @media print {
          .section { page-break-inside: avoid; }
        }
    </style>
    </head>
    <body>
      ${getPDFHeader("Youth Provider Application Template", scenario.program)}
      
      <div class="header-badge">${scenario.program}</div>
      
      <div class="scenario-header">
        <div>
          <h1 class="scenario-title">${scenario.name}</h1>
          <p class="scenario-tagline">${scenario.tagline}</p>
        </div>
        <div class="revenue-box">
          <div class="revenue-label">Monthly Revenue</div>
          <div class="revenue-value">${scenario.monthlyRevenue}</div>
        </div>
      </div>

      <p style="font-size: 12px; color: #475569; margin-bottom: 24px;">${scenario.description}</p>

      <!-- Organization Details -->
      <div class="section">
        <div class="section-title">Organization Details</div>
        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">Organization Name</div>
            <div class="info-value">${scenario.application.organizationName}</div>
          </div>
          <div class="info-item">
            <div class="info-label">EIN</div>
            <div class="info-value">${scenario.application.ein}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Address</div>
            <div class="info-value">${scenario.application.address}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Contact Person</div>
            <div class="info-value">${scenario.application.contactPerson}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Email</div>
            <div class="info-value">${scenario.application.email}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Phone</div>
            <div class="info-value">${scenario.application.phone}</div>
          </div>
        </div>
      </div>

      <!-- Capacity & Experience -->
      <div class="section">
        <div class="section-title">Capacity & Experience</div>
        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">Years Experience</div>
            <div class="info-value">${scenario.application.yearsExperience} years</div>
          </div>
          <div class="info-item">
            <div class="info-label">Staff Count</div>
            <div class="info-value">${scenario.application.staffCount}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Capacity Slots</div>
            <div class="info-value">${scenario.application.capacitySlots} youth</div>
          </div>
          <div class="info-item">
            <div class="info-label">Housing Type</div>
            <div class="info-value">${scenario.application.housingType}</div>
          </div>
        </div>
      </div>

      <!-- Certifications -->
      <div class="section">
        <div class="section-title">Certifications</div>
        <div class="badge-list">
          ${scenario.application.certifications.map((cert) => `<span class="badge badge-success">${cert}</span>`).join("")}
        </div>
      </div>

      <!-- Funding Sources -->
      <div class="section">
        <div class="section-title">Funding Sources</div>
        <div class="badge-list">
          ${scenario.application.fundingSources.map((source) => `<span class="badge badge-warning">${source}</span>`).join("")}
        </div>
      </div>

      <!-- Financial Summary -->
      <div class="section">
        <div class="section-title">Financial Summary</div>
        <div class="financial-grid">
          <div class="financial-box">
            <div class="financial-value">${scenario.financials.startup}</div>
            <div class="financial-label">Startup Cost</div>
          </div>
          <div class="financial-box">
            <div class="financial-value expense">${scenario.financials.monthlyExpenses}</div>
            <div class="financial-label">Monthly Expenses</div>
          </div>
          <div class="financial-box">
            <div class="financial-value income">${scenario.financials.monthlyIncome}</div>
            <div class="financial-label">Monthly Income</div>
          </div>
          <div class="financial-box">
            <div class="financial-value income">${scenario.financials.netProfit}</div>
            <div class="financial-label">Net Profit</div>
          </div>
          <div class="financial-box">
            <div class="financial-value">${scenario.financials.breakeven}</div>
            <div class="financial-label">Breakeven</div>
          </div>
        </div>
      </div>

      <!-- Timeline -->
      <div class="section">
        <div class="section-title">Implementation Timeline</div>
        ${scenario.timeline
          .map(
            (item) => `
          <div class="timeline-item">
            <div class="timeline-dot ${item.status}"></div>
            <div class="timeline-content">
              <div class="timeline-month">${item.month}</div>
              <div class="timeline-milestone">${item.milestone}</div>
            </div>
          </div>
        `
          )
          .join("")}
      </div>

      <!-- Tips & Growth -->
      <div class="section">
        <div class="section-title">Tips & Growth Strategy</div>
        <div class="tips-grid">
          <div>
            <h4 style="font-size: 12px; margin-bottom: 8px; color: #1e293b;">💡 Provider Tips</h4>
            <ul class="tip-list">
              ${scenario.tips.map((tip) => `<li>${tip}</li>`).join("")}
            </ul>
          </div>
          <div>
            <h4 style="font-size: 12px; margin-bottom: 8px; color: #1e293b;">📈 Growth Plan</h4>
            <ul class="tip-list">
              ${scenario.growthPlan.map((plan) => `<li>${plan}</li>`).join("")}
            </ul>
          </div>
        </div>
      </div>

      ${getPDFFooter()}
    </body>
    </html>
  `;
}
