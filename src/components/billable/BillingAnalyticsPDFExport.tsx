import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { PDF_BRANDING, getPDFHeader, getPDFFooter, getPDFHeaderStyles } from "@/lib/pdfBranding";
import { openPrintableContent } from "@/lib/pdfExportUtils";

interface KPIs {
  totalBilled: number;
  totalPaid: number;
  totalDenied: number;
  thisMonthRevenue: number;
  revenueChange: number;
  evvMatchRate: number;
  denialRate: number;
  collectionRate: number;
}

interface MonthData {
  month: string;
  paid: number;
  denied: number;
  pending: number;
  total: number;
}

interface ServiceData {
  name: string;
  total: number;
  paid: number;
  denied: number;
  successRate: number;
}

interface StatusData {
  name: string;
  value: number;
  color: string;
}

interface BillingAnalyticsPDFExportProps {
  kpis: KPIs;
  monthlyData: MonthData[];
  serviceBreakdown: ServiceData[];
  statusDistribution: StatusData[];
}

export function BillingAnalyticsPDFExport({
  kpis,
  monthlyData,
  serviceBreakdown,
  statusDistribution,
}: BillingAnalyticsPDFExportProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const generatePDF = () => {
    try {
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Billing Analytics Report</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              padding: 20px;
              color: #333;
              background: white;
              position: relative;
            }
            ${getPDFHeaderStyles()}
            
            /* Watermark */
            .watermark {
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(${PDF_BRANDING.watermark.rotation}deg);
              font-size: ${PDF_BRANDING.watermark.fontSize};
              color: ${PDF_BRANDING.watermark.color};
              opacity: ${PDF_BRANDING.watermark.opacity};
              white-space: nowrap;
              pointer-events: none;
              z-index: 0;
              text-align: center;
            }
            .watermark-sub {
              font-size: 18px;
              display: block;
              margin-top: 8px;
            }
            
            .content {
              position: relative;
              z-index: 1;
            }
            
            .section {
              margin-bottom: 25px;
            }
            
            .section-title {
              font-size: 14pt;
              color: ${PDF_BRANDING.primaryColor};
              font-weight: 700;
              margin-bottom: 12px;
              padding-bottom: 6px;
              border-bottom: 2px solid ${PDF_BRANDING.accentColor};
            }
            
            /* KPI Grid */
            .kpi-grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 15px;
              margin-bottom: 25px;
            }
            
            .kpi-card {
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              padding: 15px;
              text-align: center;
              background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
            }
            
            .kpi-value {
              font-size: 20pt;
              font-weight: 700;
              color: ${PDF_BRANDING.primaryColor};
            }
            
            .kpi-label {
              font-size: 9pt;
              color: #666;
              margin-top: 4px;
            }
            
            .kpi-badge {
              display: inline-block;
              padding: 2px 8px;
              border-radius: 12px;
              font-size: 8pt;
              font-weight: 600;
              margin-top: 6px;
            }
            
            .badge-success {
              background: #dcfce7;
              color: #16a34a;
            }
            
            .badge-warning {
              background: #fef3c7;
              color: #d97706;
            }
            
            .badge-danger {
              background: #fee2e2;
              color: #dc2626;
            }
            
            /* Monthly Table */
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
            }
            
            th, td {
              border: 1px solid #e5e7eb;
              padding: 10px;
              text-align: right;
            }
            
            th {
              background: ${PDF_BRANDING.primaryColor};
              color: white;
              font-weight: 600;
              font-size: 10pt;
            }
            
            th:first-child, td:first-child {
              text-align: left;
            }
            
            tr:nth-child(even) {
              background: #f8fafc;
            }
            
            .amount-paid {
              color: #16a34a;
              font-weight: 600;
            }
            
            .amount-denied {
              color: #dc2626;
              font-weight: 600;
            }
            
            .amount-pending {
              color: #d97706;
            }
            
            /* Service Performance */
            .service-item {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 10px;
              border-bottom: 1px solid #e5e7eb;
            }
            
            .service-name {
              font-weight: 500;
            }
            
            .service-amount {
              color: #666;
              font-size: 10pt;
            }
            
            .service-rate {
              font-weight: 600;
            }
            
            .rate-high {
              color: #16a34a;
            }
            
            .rate-medium {
              color: #d97706;
            }
            
            .rate-low {
              color: #dc2626;
            }
            
            /* Status Summary */
            .status-grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 10px;
            }
            
            .status-item {
              display: flex;
              align-items: center;
              gap: 8px;
              padding: 10px;
              border-radius: 6px;
              background: #f8fafc;
            }
            
            .status-dot {
              width: 12px;
              height: 12px;
              border-radius: 50%;
            }
            
            .status-count {
              font-weight: 700;
              font-size: 14pt;
            }
            
            .status-label {
              font-size: 9pt;
              color: #666;
            }
            
            @media print {
              body {
                padding: 0;
              }
              .watermark {
                position: fixed;
              }
            }
          </style>
        </head>
        <body>
          <div class="watermark">
            ${PDF_BRANDING.watermark.text}
            <span class="watermark-sub">${PDF_BRANDING.watermark.subtext}</span>
          </div>
          
          <div class="content">
            ${getPDFHeader("Billing Analytics Report", `Generated on ${new Date().toLocaleDateString()}`)}
            
            <!-- KPI Summary -->
            <div class="section">
              <h3 class="section-title">Key Performance Indicators</h3>
              <div class="kpi-grid">
                <div class="kpi-card">
                  <div class="kpi-value">${formatCurrency(kpis.totalPaid)}</div>
                  <div class="kpi-label">Total Revenue Collected</div>
                  ${kpis.revenueChange !== 0 ? `
                    <span class="kpi-badge ${kpis.revenueChange > 0 ? 'badge-success' : 'badge-danger'}">
                      ${kpis.revenueChange > 0 ? '↑' : '↓'} ${Math.abs(kpis.revenueChange)}% vs last month
                    </span>
                  ` : ''}
                </div>
                <div class="kpi-card">
                  <div class="kpi-value">${kpis.collectionRate}%</div>
                  <div class="kpi-label">Collection Rate</div>
                  <span class="kpi-badge ${kpis.collectionRate >= 90 ? 'badge-success' : 'badge-warning'}">
                    ${kpis.collectionRate >= 90 ? 'On Target' : 'Below Target'}
                  </span>
                </div>
                <div class="kpi-card">
                  <div class="kpi-value">${kpis.denialRate}%</div>
                  <div class="kpi-label">Denial Rate</div>
                  <span class="kpi-badge ${kpis.denialRate <= 5 ? 'badge-success' : 'badge-danger'}">
                    ${kpis.denialRate <= 5 ? 'Healthy' : 'High'}
                  </span>
                </div>
                <div class="kpi-card">
                  <div class="kpi-value">${kpis.evvMatchRate}%</div>
                  <div class="kpi-label">EVV Match Rate</div>
                  <span class="kpi-badge ${kpis.evvMatchRate >= 95 ? 'badge-success' : 'badge-warning'}">
                    ${kpis.evvMatchRate >= 95 ? 'Compliant' : 'Review Needed'}
                  </span>
                </div>
              </div>
            </div>
            
            <!-- Claim Status Distribution -->
            <div class="section">
              <h3 class="section-title">Claim Status Distribution</h3>
              <div class="status-grid">
                ${statusDistribution.map(status => `
                  <div class="status-item">
                    <div class="status-dot" style="background: ${status.color}"></div>
                    <div>
                      <div class="status-count">${status.value}</div>
                      <div class="status-label">${status.name}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
            
            <!-- Monthly Revenue Trend -->
            <div class="section">
              <h3 class="section-title">Monthly Revenue Trend (Last 6 Months)</h3>
              <table>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Paid</th>
                    <th>Pending</th>
                    <th>Denied</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${monthlyData.map(month => `
                    <tr>
                      <td>${month.month}</td>
                      <td class="amount-paid">${formatCurrency(month.paid)}</td>
                      <td class="amount-pending">${formatCurrency(month.pending)}</td>
                      <td class="amount-denied">${formatCurrency(month.denied)}</td>
                      <td><strong>${formatCurrency(month.total)}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            
            <!-- Service Type Performance -->
            <div class="section">
              <h3 class="section-title">Service Type Performance</h3>
              ${serviceBreakdown.length > 0 ? serviceBreakdown.map(service => `
                <div class="service-item">
                  <div>
                    <span class="service-name">${service.name}</span>
                    <span class="service-amount"> — ${formatCurrency(service.total)} billed</span>
                  </div>
                  <div>
                    <span class="service-rate ${service.successRate >= 80 ? 'rate-high' : service.successRate >= 60 ? 'rate-medium' : 'rate-low'}">
                      ${service.successRate}% success rate
                    </span>
                  </div>
                </div>
              `).join('') : '<p style="color: #666; text-align: center; padding: 20px;">No service data available</p>'}
            </div>
            
            ${getPDFFooter()}
          </div>
        </body>
        </html>
      `;

      openPrintableContent(htmlContent, { 
        title: "Billing Analytics Report",
        onError: (error) => toast.error(`Export failed: ${error}`)
      });
      
      toast.success("PDF report generated successfully!");
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF report");
    }
  };

  return (
    <Button 
      variant="outline" 
      size="sm" 
      onClick={generatePDF}
      className="gap-2"
    >
      <FileDown className="w-4 h-4" />
      Export PDF
    </Button>
  );
}
