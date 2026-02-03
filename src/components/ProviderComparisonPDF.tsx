import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { PDF_BRANDING, getPDFHeader, getPDFFooter, getPDFHeaderStyles } from "@/lib/pdfBranding";

interface ProviderComparisonPDFProps {
  providerComparison: {
    feature: string;
    groupHome: string;
    icf: string;
    sharedLiving: string;
    independent: string;
    agency: string;
    youthHousing?: string;
    homeHealth?: string;
    medTransport?: string;
    adultDay?: string;
  }[];
  fundingTypesData?: {
    fundingType: string;
    whoPays: string;
    whatItCovers: string;
    whoAdministers: string;
    commonUse: string;
  }[];
}

export function ProviderComparisonPDF({ providerComparison, fundingTypesData }: ProviderComparisonPDFProps) {
  const handleExport = () => {
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Ohio DD Provider Types Comparison - FDC</title>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            ${getPDFHeaderStyles()}
            .comparison-table {
              width: 100%;
              border-collapse: collapse;
              font-size: 10px;
              margin-bottom: 20px;
            }
            .comparison-table th {
              background: #1a365d;
              color: white;
              padding: 8px 6px;
              text-align: center;
              font-weight: 600;
            }
            .comparison-table th:first-child {
              text-align: left;
            }
            .comparison-table td {
              padding: 8px 6px;
              border-bottom: 1px solid #e2e8f0;
              text-align: center;
            }
            .comparison-table td:first-child {
              font-weight: 600;
              text-align: left;
              background: #f7fafc;
            }
            .comparison-table tr:nth-child(even) {
              background: #f7fafc;
            }
            .funding-table {
              width: 100%;
              border-collapse: collapse;
              font-size: 10px;
              margin-bottom: 20px;
            }
            .funding-table th {
              background: #2d3748;
              color: white;
              padding: 8px 6px;
              text-align: left;
              font-weight: 600;
            }
            .funding-table td {
              padding: 8px 6px;
              border-bottom: 1px solid #e2e8f0;
              vertical-align: top;
            }
            .funding-table tr:nth-child(even) {
              background: #f7fafc;
            }
            .section-title {
              font-size: 16px;
              font-weight: bold;
              color: #1a365d;
              margin: 20px 0 10px 0;
              padding-bottom: 5px;
              border-bottom: 2px solid #1a365d;
            }
            .provider-overview {
              display: grid;
              grid-template-columns: repeat(5, 1fr);
              gap: 10px;
              margin-bottom: 20px;
            }
            .provider-card {
              padding: 12px;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              text-align: center;
            }
            .provider-card h4 {
              font-size: 11px;
              font-weight: bold;
              margin-bottom: 8px;
              color: #1a365d;
            }
            .provider-card .stat {
              font-size: 9px;
              color: #4a5568;
              margin-bottom: 4px;
            }
            .provider-card .value {
              font-weight: 600;
              color: #1a365d;
            }
            .key-insight {
              background: #ebf8ff;
              border-left: 4px solid #3182ce;
              padding: 12px;
              margin: 15px 0;
              font-size: 11px;
            }
            .key-insight strong {
              color: #2c5282;
            }
          </style>
        </head>
        <body>
          ${getPDFHeader("Provider Types & Funding Guide", `Generated ${today}`)}
          
          <div class="content">
            <h1 style="text-align: center; color: #1a365d; margin-bottom: 5px;">
              Ohio DD Provider Types & Funding Guide
            </h1>
            <p style="text-align: center; color: #718096; margin-bottom: 20px; font-size: 12px;">
              Comprehensive comparison to help you choose the right provider model | Generated ${today}
            </p>

            <div class="section-title">Provider Type Quick Overview</div>
            <div class="provider-overview" style="grid-template-columns: repeat(5, 1fr);">
              <div class="provider-card">
                <h4>Group Home</h4>
                <div class="stat">Startup: <span class="value">$150K-$500K+</span></div>
                <div class="stat">Time: <span class="value">6-12 months</span></div>
                <div class="stat">Scalability: <span class="value">Moderate</span></div>
              </div>
              <div class="provider-card">
                <h4>ICF</h4>
                <div class="stat">Startup: <span class="value">$500K-$2M+</span></div>
                <div class="stat">Time: <span class="value">12-24 months</span></div>
                <div class="stat">Scalability: <span class="value">Limited</span></div>
              </div>
              <div class="provider-card">
                <h4>Shared Living</h4>
                <div class="stat">Startup: <span class="value">$5K-$20K</span></div>
                <div class="stat">Time: <span class="value">2-4 months</span></div>
                <div class="stat">Scalability: <span class="value">Limited</span></div>
              </div>
              <div class="provider-card">
                <h4>Independent</h4>
                <div class="stat">Startup: <span class="value">$500-$2K</span></div>
                <div class="stat">Time: <span class="value">1-2 months</span></div>
                <div class="stat">Scalability: <span class="value">Limited</span></div>
              </div>
              <div class="provider-card">
                <h4>Agency</h4>
                <div class="stat">Startup: <span class="value">$25K-$100K+</span></div>
                <div class="stat">Time: <span class="value">3-6 months</span></div>
                <div class="stat">Scalability: <span class="value">High</span></div>
              </div>
            </div>
            <div class="provider-overview" style="grid-template-columns: repeat(4, 1fr); margin-top: 10px;">
              <div class="provider-card">
                <h4>Youth Housing</h4>
                <div class="stat">Startup: <span class="value">$141K-$314K</span></div>
                <div class="stat">Time: <span class="value">4-8 months</span></div>
                <div class="stat">Scalability: <span class="value">Moderate-High</span></div>
              </div>
              <div class="provider-card">
                <h4>Home Health</h4>
                <div class="stat">Startup: <span class="value">$15K-$200K</span></div>
                <div class="stat">Time: <span class="value">4-8 months</span></div>
                <div class="stat">Scalability: <span class="value">High</span></div>
              </div>
              <div class="provider-card">
                <h4>Med Transport</h4>
                <div class="stat">Startup: <span class="value">$25K-$75K</span></div>
                <div class="stat">Time: <span class="value">2-4 months</span></div>
                <div class="stat">Scalability: <span class="value">High</span></div>
              </div>
              <div class="provider-card">
                <h4>Adult Day</h4>
                <div class="stat">Startup: <span class="value">$75K-$200K</span></div>
                <div class="stat">Time: <span class="value">4-8 months</span></div>
                <div class="stat">Scalability: <span class="value">Moderate-High</span></div>
              </div>
            </div>

            <div class="section-title">Detailed Provider Comparison</div>
            <table class="comparison-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Group Home</th>
                  <th>ICF</th>
                  <th>Shared Living</th>
                  <th>Independent</th>
                  <th>Agency</th>
                  <th>Youth Housing</th>
                  <th>Home Health</th>
                  <th>Med Transport</th>
                  <th>Adult Day</th>
                </tr>
              </thead>
              <tbody>
                ${providerComparison.map(row => `
                  <tr>
                    <td>${row.feature}</td>
                    <td>${row.groupHome}</td>
                    <td>${row.icf}</td>
                    <td>${row.sharedLiving}</td>
                    <td>${row.independent}</td>
                    <td>${row.agency}</td>
                    <td>${row.youthHousing || '-'}</td>
                    <td>${row.homeHealth || '-'}</td>
                    <td>${row.medTransport || '-'}</td>
                    <td>${row.adultDay || '-'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            ${fundingTypesData ? `
              <div class="section-title">Ohio DD Funding Types</div>
              <table class="funding-table">
                <thead>
                  <tr>
                    <th>Funding Type</th>
                    <th>Who Pays</th>
                    <th>What It Covers</th>
                    <th>Who Administers</th>
                    <th>Common Use</th>
                  </tr>
                </thead>
                <tbody>
                  ${fundingTypesData.map(row => `
                    <tr>
                      <td style="font-weight: 600;">${row.fundingType}</td>
                      <td>${row.whoPays}</td>
                      <td>${row.whatItCovers}</td>
                      <td>${row.whoAdministers}</td>
                      <td>${row.commonUse}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : ''}

            <div class="key-insight">
              <strong>Key Provider Reminder:</strong> Audits do not fail because of funding complexity. 
              They fail because funding, documentation, and service delivery do not align.
            </div>

            <div class="key-insight">
              <strong>Buckeye Clarification:</strong> Buckeye Community Health Plan does NOT fund DODD waiver services. 
              Buckeye is a Managed Care Organization (MCO) that may fund behavioral health, physical health, nursing, 
              or therapy services billed under Ohio Medicaid State Plan—not residential habilitation or supported living.
            </div>
          </div>

          ${getPDFFooter()}
        </body>
      </html>
    `;

    openPrintableContent(htmlContent, {
      title: "Ohio DD Provider Types Comparison",
      onError: (error) => toast.error(error)
    });

    toast.success("PDF export opened - use your browser's print dialog to save");
  };

  return (
    <Button onClick={handleExport} variant="outline" size="sm" className="gap-2">
      <FileDown className="h-4 w-4" />
      Export PDF
    </Button>
  );
}
