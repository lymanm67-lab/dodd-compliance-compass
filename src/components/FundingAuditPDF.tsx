import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { PDF_BRANDING, getPDFHeader, getPDFFooter, getPDFHeaderStyles } from "@/lib/pdfBranding";

interface FundingType {
  fundingType: string;
  whoPays: string;
  whatItCovers: string;
  whoAdministers: string;
  commonUse: string;
}

interface AuditRisk {
  fundingType: string;
  highRiskAreas: string;
  commonFindings: string;
  riskLevel: string;
}

interface FundingAuditPDFProps {
  fundingTypesData: FundingType[];
  auditRiskData: AuditRisk[];
}

export function FundingAuditPDF({ fundingTypesData, auditRiskData }: FundingAuditPDFProps) {
  const handleExport = () => {
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const getRiskColor = (level: string) => {
      switch (level) {
        case 'high': return '#ef4444';
        case 'medium': return '#f59e0b';
        case 'low': return '#22c55e';
        default: return '#6b7280';
      }
    };

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Ohio DD Funding Types & Audit Risk Guide - FDC</title>
          <meta charset="utf-8">
          <style>
            body { 
              font-family: Arial, sans-serif; 
              padding: 20px; 
              font-size: 11px;
              line-height: 1.4;
            }
            ${getPDFHeaderStyles()}
            .content {
              max-width: 100%;
            }
            .section-title {
              font-size: 16px;
              font-weight: bold;
              color: ${PDF_BRANDING.primaryColor};
              margin: 25px 0 12px 0;
              padding-bottom: 6px;
              border-bottom: 2px solid ${PDF_BRANDING.primaryColor};
            }
            .funding-table {
              width: 100%;
              border-collapse: collapse;
              font-size: 10px;
              margin-bottom: 25px;
            }
            .funding-table th {
              background: ${PDF_BRANDING.primaryColor};
              color: white;
              padding: 10px 8px;
              text-align: left;
              font-weight: 600;
            }
            .funding-table td {
              padding: 10px 8px;
              border-bottom: 1px solid #e2e8f0;
              vertical-align: top;
            }
            .funding-table tr:nth-child(even) {
              background: #f8fafc;
            }
            .funding-table td:first-child {
              font-weight: 600;
              color: ${PDF_BRANDING.primaryColor};
            }
            .audit-table {
              width: 100%;
              border-collapse: collapse;
              font-size: 10px;
              margin-bottom: 25px;
            }
            .audit-table th {
              background: #374151;
              color: white;
              padding: 10px 8px;
              text-align: left;
              font-weight: 600;
            }
            .audit-table td {
              padding: 10px 8px;
              border-bottom: 1px solid #e2e8f0;
              vertical-align: top;
            }
            .audit-table tr:nth-child(even) {
              background: #f8fafc;
            }
            .risk-badge {
              display: inline-block;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 9px;
              font-weight: 600;
              color: white;
              text-transform: uppercase;
            }
            .rate-section {
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              padding: 15px;
              margin-bottom: 20px;
            }
            .rate-section h4 {
              color: ${PDF_BRANDING.primaryColor};
              font-size: 12px;
              margin: 0 0 8px 0;
            }
            .rate-section p {
              margin: 0 0 6px 0;
              color: #4b5563;
            }
            .rate-section ul {
              margin: 8px 0 0 0;
              padding-left: 18px;
            }
            .rate-section li {
              margin-bottom: 4px;
              color: #4b5563;
            }
            .key-insight {
              background: #fef3c7;
              border-left: 4px solid ${PDF_BRANDING.accentColor};
              padding: 12px;
              margin: 15px 0;
              font-size: 11px;
            }
            .key-insight strong {
              color: #92400e;
            }
            .warning-box {
              background: #fef2f2;
              border-left: 4px solid #ef4444;
              padding: 12px;
              margin: 15px 0;
              font-size: 11px;
            }
            .warning-box strong {
              color: #dc2626;
            }
            .info-box {
              background: #eff6ff;
              border-left: 4px solid #3b82f6;
              padding: 12px;
              margin: 15px 0;
              font-size: 11px;
            }
            .info-box strong {
              color: #1d4ed8;
            }
            .two-col {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
              margin-bottom: 20px;
            }
            @media print {
              body { padding: 0; }
              .page-break { page-break-before: always; }
            }
          </style>
        </head>
        <body>
          ${getPDFHeader("Funding Types & Audit Risk Guide", `Generated ${today}`)}
          
          <div class="content">
            <h1 style="text-align: center; color: ${PDF_BRANDING.primaryColor}; margin-bottom: 5px; font-size: 20px;">
              Ohio DD Funding Types & Audit Risk Guide
            </h1>
            <p style="text-align: center; color: #6b7280; margin-bottom: 25px; font-size: 11px;">
              Essential reference for Ohio DD providers on funding streams, rate calculation, and audit compliance
            </p>

            <div class="section-title">1. Ohio DD Funding Types Overview</div>
            <table class="funding-table">
              <thead>
                <tr>
                  <th style="width: 18%;">Funding Type</th>
                  <th style="width: 12%;">Who Pays</th>
                  <th style="width: 28%;">What It Covers</th>
                  <th style="width: 22%;">Who Administers</th>
                  <th style="width: 20%;">Common Provider Use</th>
                </tr>
              </thead>
              <tbody>
                ${fundingTypesData.map(row => `
                  <tr>
                    <td>${row.fundingType}</td>
                    <td>${row.whoPays}</td>
                    <td>${row.whatItCovers}</td>
                    <td>${row.whoAdministers}</td>
                    <td>${row.commonUse}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <div class="section-title">2. How Ohio DODD Rates Are Calculated</div>
            
            <div class="two-col">
              <div class="rate-section">
                <h4>HCBS Waiver Rates</h4>
                <p>Rates are <strong>not negotiated</strong> by providers. They are set by:</p>
                <ul>
                  <li>Service type (residential habilitation, supported living, etc.)</li>
                  <li>Individual acuity or assessed need</li>
                  <li>Staffing ratios required</li>
                  <li>Approved rate methodology from DODD</li>
                </ul>
                <p style="margin-top: 10px;"><strong>Key:</strong> County Boards authorize services, approve units, and pay based on approved rates.</p>
              </div>
              <div class="rate-section">
                <h4>County Board Levy Rates</h4>
                <p>These rates:</p>
                <ul>
                  <li>Vary by county</li>
                  <li>Are often flat or negotiated</li>
                  <li>Are time-limited or purpose-specific</li>
                </ul>
                <p style="margin-top: 10px;"><strong>Key:</strong> Documentation must clearly show why levy funds were used instead of waiver funds.</p>
              </div>
            </div>

            <div class="two-col">
              <div class="rate-section">
                <h4>Medicaid State Plan Rates</h4>
                <p>Rates are set by:</p>
                <ul>
                  <li>Ohio Medicaid</li>
                  <li>Procedure codes</li>
                  <li>Credentialed provider type</li>
                </ul>
                <p style="margin-top: 10px;"><strong>Key:</strong> These services are separate from DODD waivers and require separate enrollment.</p>
              </div>
              <div class="rate-section">
                <h4>Room and Board (SSI/SSDI)</h4>
                <p>This is <strong>not a service rate</strong>. Key rules:</p>
                <ul>
                  <li>Medicaid does not pay room and board</li>
                  <li>Providers must separate housing costs from service billing</li>
                  <li>Charges must be consistent and documented</li>
                </ul>
              </div>
            </div>

            <div class="two-col">
              <div class="rate-section">
                <h4>Private Pay Rates</h4>
                <p>Providers set these rates, but:</p>
                <ul>
                  <li>They must be reasonable</li>
                  <li>They must match the service delivered</li>
                  <li>They must not duplicate waiver-funded services</li>
                </ul>
              </div>
              <div class="rate-section">
                <h4>ICF/IID Rates</h4>
                <p>Rates are:</p>
                <ul>
                  <li>Higher than HCBS</li>
                  <li>More regulated</li>
                  <li>Tied to facility costs and medical oversight</li>
                </ul>
                <p style="margin-top: 10px;"><strong>Note:</strong> Most Ohio providers operate under HCBS instead.</p>
              </div>
            </div>

            <div class="page-break"></div>

            <div class="section-title">3. Funding Types & Audit Risk Areas</div>
            <table class="audit-table">
              <thead>
                <tr>
                  <th style="width: 18%;">Funding Type</th>
                  <th style="width: 32%;">High-Risk Audit Areas</th>
                  <th style="width: 38%;">Common Findings</th>
                  <th style="width: 12%;">Risk Level</th>
                </tr>
              </thead>
              <tbody>
                ${auditRiskData.map(row => `
                  <tr>
                    <td style="font-weight: 600;">${row.fundingType}</td>
                    <td>${row.highRiskAreas}</td>
                    <td>${row.commonFindings}</td>
                    <td>
                      <span class="risk-badge" style="background: ${getRiskColor(row.riskLevel)};">
                        ${row.riskLevel}
                      </span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <div class="section-title">4. Important MCO Clarification</div>
            
            <div class="warning-box">
              <strong>⚠️ Buckeye Community Health Plan Clarification:</strong><br/>
              Buckeye Community Health Plan does <strong>NOT</strong> fund DODD waiver services. 
              Buckeye is a Managed Care Organization (MCO) that may fund behavioral health, physical health, 
              nursing, or therapy services billed under Ohio Medicaid State Plan—<strong>not</strong> residential 
              habilitation or supported living.
            </div>

            <div class="two-col">
              <div class="info-box">
                <strong>✓ Buckeye MAY Fund:</strong>
                <ul style="margin: 8px 0 0 16px; padding: 0;">
                  <li>Behavioral health services</li>
                  <li>Physical health services</li>
                  <li>Nursing or therapy services</li>
                  <li>Services billed under Ohio Medicaid State Plan</li>
                </ul>
              </div>
              <div class="warning-box">
                <strong>✗ Buckeye Does NOT Fund:</strong>
                <ul style="margin: 8px 0 0 16px; padding: 0;">
                  <li>Residential habilitation</li>
                  <li>Supported living</li>
                  <li>DODD waiver services</li>
                </ul>
              </div>
            </div>

            <div class="info-box">
              <strong>Best Practice for MCO Billing:</strong>
              <ul style="margin: 8px 0 0 16px; padding: 0;">
                <li>Treat Buckeye services as separate clinical services</li>
                <li>Maintain separate documentation and billing streams</li>
                <li>Ensure services don't overlap with DODD-funded supports</li>
              </ul>
            </div>

            <div class="key-insight" style="margin-top: 25px;">
              <strong>Key Provider Reminder:</strong> Audits do not fail because of funding complexity. 
              They fail because funding, documentation, and service delivery do not align. Always ensure 
              your billing matches your ISP authorizations and your delivered services.
            </div>
          </div>

          ${getPDFFooter()}
        </body>
      </html>
    `;

    openPrintableContent(htmlContent, {
      title: "Ohio DD Funding Types & Audit Risk Guide",
      onError: (error) => toast.error(error)
    });

    toast.success("PDF export opened - use your browser's print dialog to save");
  };

  return (
    <Button onClick={handleExport} variant="outline" size="sm" className="gap-2">
      <FileDown className="h-4 w-4" />
      Export Funding & Audit Guide
    </Button>
  );
}
