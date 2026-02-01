import { Button } from "@/components/ui/button";
import { FileDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { format, differenceInDays, isPast } from "date-fns";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { PDF_BRANDING, getPDFHeader, getPDFFooter, getPDFHeaderStyles } from "@/lib/pdfBranding";
import { toast } from "sonner";

interface StaffMember {
  id: string;
  first_name: string;
  last_name: string;
  position: string | null;
  status: string;
}

interface CertificationType {
  id: string;
  name: string;
  is_required: boolean;
  validity_months: number;
}

interface Certification {
  id: string;
  staff_id: string;
  certification_type_id: string;
  issue_date: string;
  expiration_date: string;
  certificate_number: string | null;
}

interface CertificationReportPDFProps {
  staffMembers: StaffMember[];
  certifications: Certification[];
  certificationTypes: CertificationType[];
  agencyName?: string;
}

export function CertificationReportPDF({
  staffMembers,
  certifications,
  certificationTypes,
  agencyName = "Your Agency",
}: CertificationReportPDFProps) {
  const [generating, setGenerating] = useState(false);

  const getStatusInfo = (cert: Certification | undefined) => {
    if (!cert) {
      return { status: "missing", label: "Missing", color: PDF_BRANDING.yellowColor, bgColor: "#fef3c7" };
    }
    const expDate = new Date(cert.expiration_date);
    const daysRemaining = differenceInDays(expDate, new Date());
    
    if (isPast(expDate)) {
      return { status: "expired", label: "Expired", color: PDF_BRANDING.redColor, bgColor: "#fee2e2" };
    }
    if (daysRemaining <= 30) {
      return { status: "expiring", label: `Expiring in ${daysRemaining}d`, color: PDF_BRANDING.yellowColor, bgColor: "#fef3c7" };
    }
    return { status: "valid", label: "Valid", color: PDF_BRANDING.greenColor, bgColor: "#dcfce7" };
  };

  const calculateStats = () => {
    let valid = 0;
    let expiring = 0;
    let expired = 0;
    let missing = 0;

    staffMembers.forEach(staff => {
      certificationTypes.forEach(certType => {
        if (!certType.is_required) return;
        const cert = certifications.find(c => c.staff_id === staff.id && c.certification_type_id === certType.id);
        const statusInfo = getStatusInfo(cert);
        
        switch (statusInfo.status) {
          case "valid": valid++; break;
          case "expiring": expiring++; break;
          case "expired": expired++; break;
          case "missing": missing++; break;
        }
      });
    });

    const total = valid + expiring + expired + missing;
    const complianceRate = total > 0 ? ((valid + expiring) / total * 100).toFixed(1) : "0";
    
    return { valid, expiring, expired, missing, total, complianceRate };
  };

  const generatePDF = () => {
    setGenerating(true);
    
    try {
      const stats = calculateStats();
      const reportDate = format(new Date(), "MMMM d, yyyy");
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Staff Certification Report - ${agencyName}</title>
          <style>
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
            }
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              padding: 30px;
              color: #333;
              line-height: 1.5;
              background: white;
            }
            ${getPDFHeaderStyles()}
            
            .report-title {
              text-align: center;
              margin-bottom: 25px;
            }
            .report-title h3 {
              font-size: 18pt;
              color: ${PDF_BRANDING.primaryColor};
              margin-bottom: 5px;
            }
            .report-title p {
              color: #666;
              font-size: 10pt;
            }
            
            .stats-grid {
              display: grid;
              grid-template-columns: repeat(5, 1fr);
              gap: 12px;
              margin-bottom: 25px;
            }
            .stat-card {
              padding: 15px;
              border-radius: 8px;
              text-align: center;
              border: 1px solid #e5e7eb;
            }
            .stat-value {
              font-size: 24pt;
              font-weight: 700;
            }
            .stat-label {
              font-size: 9pt;
              color: #666;
              margin-top: 3px;
            }
            
            .section-title {
              font-size: 12pt;
              color: ${PDF_BRANDING.primaryColor};
              margin: 20px 0 12px 0;
              padding-bottom: 5px;
              border-bottom: 2px solid ${PDF_BRANDING.accentColor};
            }
            
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
              font-size: 9pt;
            }
            th {
              background: ${PDF_BRANDING.primaryColor};
              color: white;
              padding: 10px 8px;
              text-align: left;
              font-weight: 600;
            }
            td {
              padding: 8px;
              border-bottom: 1px solid #e5e7eb;
            }
            tr:nth-child(even) {
              background: #f9fafb;
            }
            tr:hover {
              background: #f3f4f6;
            }
            
            .status-badge {
              display: inline-block;
              padding: 3px 8px;
              border-radius: 12px;
              font-size: 8pt;
              font-weight: 600;
            }
            .status-valid {
              background: #dcfce7;
              color: ${PDF_BRANDING.greenColor};
            }
            .status-expiring {
              background: #fef3c7;
              color: #b45309;
            }
            .status-expired {
              background: #fee2e2;
              color: ${PDF_BRANDING.redColor};
            }
            .status-missing {
              background: #f3f4f6;
              color: #6b7280;
            }
            
            .staff-section {
              page-break-inside: avoid;
              margin-bottom: 20px;
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              overflow: hidden;
            }
            .staff-header {
              background: #f9fafb;
              padding: 12px 15px;
              border-bottom: 1px solid #e5e7eb;
              display: flex;
              justify-content: space-between;
              align-items: center;
            }
            .staff-name {
              font-weight: 600;
              color: ${PDF_BRANDING.primaryColor};
              font-size: 11pt;
            }
            .staff-position {
              font-size: 9pt;
              color: #666;
            }
            .staff-compliance {
              font-size: 10pt;
              font-weight: 600;
            }
            .staff-certs {
              padding: 0;
            }
            .staff-certs table {
              margin: 0;
            }
            
            .summary-box {
              background: linear-gradient(135deg, ${PDF_BRANDING.primaryColor} 0%, #2d4a6f 100%);
              color: white;
              padding: 20px;
              border-radius: 8px;
              margin-bottom: 25px;
            }
            .summary-box h4 {
              margin-bottom: 10px;
              font-size: 14pt;
            }
            .summary-box p {
              font-size: 10pt;
              opacity: 0.9;
            }
            
            .action-items {
              background: #fef3c7;
              border: 1px solid #fbbf24;
              border-radius: 8px;
              padding: 15px;
              margin-bottom: 20px;
            }
            .action-items h4 {
              color: #b45309;
              margin-bottom: 10px;
              font-size: 11pt;
            }
            .action-items ul {
              margin-left: 20px;
              font-size: 9pt;
            }
            .action-items li {
              margin-bottom: 5px;
              color: #92400e;
            }
            
            @media print {
              body { padding: 15px; }
              .staff-section { page-break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          ${getPDFHeader("Staff Certification Report", agencyName)}
          
          <div class="report-title">
            <h3>Certification Compliance Report</h3>
            <p>Report generated on ${reportDate}</p>
          </div>
          
          <div class="summary-box">
            <h4>Compliance Overview</h4>
            <p>
              Overall compliance rate: <strong>${stats.complianceRate}%</strong> | 
              Total staff: <strong>${staffMembers.length}</strong> | 
              Required certifications tracked: <strong>${certificationTypes.filter(c => c.is_required).length}</strong>
            </p>
          </div>
          
          <div class="stats-grid">
            <div class="stat-card" style="border-color: ${PDF_BRANDING.greenColor}">
              <div class="stat-value" style="color: ${PDF_BRANDING.greenColor}">${stats.valid}</div>
              <div class="stat-label">Valid</div>
            </div>
            <div class="stat-card" style="border-color: ${PDF_BRANDING.yellowColor}">
              <div class="stat-value" style="color: #b45309">${stats.expiring}</div>
              <div class="stat-label">Expiring Soon</div>
            </div>
            <div class="stat-card" style="border-color: ${PDF_BRANDING.redColor}">
              <div class="stat-value" style="color: ${PDF_BRANDING.redColor}">${stats.expired}</div>
              <div class="stat-label">Expired</div>
            </div>
            <div class="stat-card" style="border-color: #6b7280">
              <div class="stat-value" style="color: #6b7280">${stats.missing}</div>
              <div class="stat-label">Missing</div>
            </div>
            <div class="stat-card" style="border-color: ${PDF_BRANDING.primaryColor}">
              <div class="stat-value" style="color: ${PDF_BRANDING.primaryColor}">${stats.total}</div>
              <div class="stat-label">Total Required</div>
            </div>
          </div>
          
          ${(stats.expired > 0 || stats.expiring > 0 || stats.missing > 0) ? `
            <div class="action-items">
              <h4>⚠️ Action Required</h4>
              <ul>
                ${stats.expired > 0 ? `<li><strong>${stats.expired} expired certification${stats.expired > 1 ? 's' : ''}</strong> need immediate renewal</li>` : ''}
                ${stats.expiring > 0 ? `<li><strong>${stats.expiring} certification${stats.expiring > 1 ? 's' : ''}</strong> expiring within 30 days</li>` : ''}
                ${stats.missing > 0 ? `<li><strong>${stats.missing} missing certification${stats.missing > 1 ? 's' : ''}</strong> need to be obtained</li>` : ''}
              </ul>
            </div>
          ` : ''}
          
          <h3 class="section-title">Staff Certification Details</h3>
          
          ${staffMembers.map(staff => {
            const staffCerts = certifications.filter(c => c.staff_id === staff.id);
            const requiredTypes = certificationTypes.filter(ct => ct.is_required);
            
            let validCount = 0;
            requiredTypes.forEach(certType => {
              const cert = staffCerts.find(c => c.certification_type_id === certType.id);
              const statusInfo = getStatusInfo(cert);
              if (statusInfo.status === 'valid' || statusInfo.status === 'expiring') validCount++;
            });
            
            const staffCompliance = requiredTypes.length > 0 
              ? Math.round((validCount / requiredTypes.length) * 100) 
              : 100;
            
            return `
              <div class="staff-section">
                <div class="staff-header">
                  <div>
                    <span class="staff-name">${staff.first_name} ${staff.last_name}</span>
                    <span class="staff-position"> | ${staff.position || 'No position'}</span>
                  </div>
                  <div class="staff-compliance" style="color: ${staffCompliance >= 100 ? PDF_BRANDING.greenColor : staffCompliance >= 80 ? '#b45309' : PDF_BRANDING.redColor}">
                    ${staffCompliance}% Compliant
                  </div>
                </div>
                <div class="staff-certs">
                  <table>
                    <thead>
                      <tr>
                        <th>Certification</th>
                        <th>Status</th>
                        <th>Issue Date</th>
                        <th>Expiration</th>
                        <th>Certificate #</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${certificationTypes.map(certType => {
                        const cert = staffCerts.find(c => c.certification_type_id === certType.id);
                        const statusInfo = getStatusInfo(cert);
                        
                        return `
                          <tr>
                            <td>
                              <strong>${certType.name}</strong>
                              ${certType.is_required ? '<span style="color: #ef4444; font-size: 8pt;"> *</span>' : ''}
                            </td>
                            <td>
                              <span class="status-badge status-${statusInfo.status}">
                                ${statusInfo.label}
                              </span>
                            </td>
                            <td>${cert ? format(new Date(cert.issue_date), 'MMM d, yyyy') : '-'}</td>
                            <td>${cert ? format(new Date(cert.expiration_date), 'MMM d, yyyy') : '-'}</td>
                            <td>${cert?.certificate_number || '-'}</td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            `;
          }).join('')}
          
          <p style="font-size: 8pt; color: #666; margin-top: 15px;">
            <span style="color: #ef4444;">*</span> Indicates required certification
          </p>
          
          ${getPDFFooter()}
        </body>
        </html>
      `;
      
      openPrintableContent(htmlContent, {
        title: `Staff Certification Report - ${agencyName}`,
        onError: (error) => {
          toast.error(error);
        }
      });
      
      toast.success("Certification report generated");
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate report");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Button 
      onClick={generatePDF} 
      disabled={generating || staffMembers.length === 0}
      variant="outline"
      size="sm"
      className="gap-1.5 whitespace-nowrap"
    >
      {generating ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
      ) : (
        <FileDown className="h-4 w-4 shrink-0" />
      )}
      <span className="hidden sm:inline">Export Report</span>
      <span className="sm:hidden">Export</span>
    </Button>
  );
}
