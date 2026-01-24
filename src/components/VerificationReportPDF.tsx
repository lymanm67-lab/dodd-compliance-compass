import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { openPrintableContent } from "@/lib/pdfExportUtils";
import { getPDFHeader, getPDFFooter, getPDFHeaderStyles, PDF_BRANDING } from "@/lib/pdfBranding";
import { format, differenceInDays, isPast } from "date-fns";

interface StaffMember {
  id: string;
  first_name: string;
  last_name: string;
  position: string | null;
  status: string;
}

interface Certification {
  id: string;
  staff_id: string;
  certification_type_id: string;
  issue_date: string;
  expiration_date: string;
  certificate_number: string | null;
  certification_type?: {
    id: string;
    name: string;
    is_required: boolean;
  };
}

interface VerificationReportPDFProps {
  staff: StaffMember;
  certifications: Certification[];
  overallStatus: "compliant" | "expiring" | "expired" | "missing";
  complianceRate: number;
}

export function VerificationReportPDF({
  staff,
  certifications,
  overallStatus,
  complianceRate,
}: VerificationReportPDFProps) {
  const [generating, setGenerating] = useState(false);

  const getStatusInfo = (status: typeof overallStatus) => {
    switch (status) {
      case "compliant":
        return { label: "Fully Compliant", color: PDF_BRANDING.greenColor };
      case "expiring":
        return { label: "Expiring Soon", color: PDF_BRANDING.yellowColor };
      case "expired":
        return { label: "Expired Certifications", color: PDF_BRANDING.redColor };
      case "missing":
        return { label: "Missing Required", color: PDF_BRANDING.redColor };
    }
  };

  const getCertStatusInfo = (cert: Certification) => {
    const daysRemaining = differenceInDays(new Date(cert.expiration_date), new Date());
    if (isPast(new Date(cert.expiration_date))) {
      return { label: "Expired", color: PDF_BRANDING.redColor, bg: "#fee2e2" };
    }
    if (daysRemaining <= 30) {
      return { label: `${daysRemaining} days remaining`, color: PDF_BRANDING.yellowColor, bg: "#fef3c7" };
    }
    return { label: "Valid", color: PDF_BRANDING.greenColor, bg: "#dcfce7" };
  };

  const generatePDF = () => {
    setGenerating(true);

    try {
      const statusInfo = getStatusInfo(overallStatus);
      const verificationDate = format(new Date(), "MMMM d, yyyy 'at' h:mm a");
      
      const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Staff Verification Report - ${staff.first_name} ${staff.last_name}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
      padding: 40px; 
      max-width: 800px; 
      margin: 0 auto;
      color: #333;
      line-height: 1.5;
    }
    ${getPDFHeaderStyles()}
    
    .status-banner {
      margin: 25px 0;
      padding: 20px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 20px;
      border: 2px solid ${statusInfo.color};
      background: ${statusInfo.color}10;
    }
    .status-icon {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: ${statusInfo.color}20;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
    }
    .status-content h2 {
      font-size: 18pt;
      color: ${PDF_BRANDING.primaryColor};
      margin-bottom: 4px;
    }
    .status-content p {
      color: #666;
      font-size: 10pt;
    }
    .status-badge {
      margin-left: auto;
      padding: 8px 16px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 10pt;
      color: ${statusInfo.color};
      background: ${statusInfo.color}15;
      border: 1px solid ${statusInfo.color};
    }
    
    .compliance-meter {
      margin: 20px 0;
      padding: 20px;
      background: #f8fafc;
      border-radius: 8px;
    }
    .meter-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
    }
    .meter-label { font-size: 10pt; color: #666; }
    .meter-value { font-size: 12pt; font-weight: 700; color: ${statusInfo.color}; }
    .meter-bar {
      height: 12px;
      background: #e2e8f0;
      border-radius: 6px;
      overflow: hidden;
    }
    .meter-fill {
      height: 100%;
      background: ${statusInfo.color};
      border-radius: 6px;
      width: ${complianceRate}%;
    }
    
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin: 20px 0;
    }
    .info-item {
      padding: 15px;
      background: #f8fafc;
      border-radius: 8px;
    }
    .info-item label {
      font-size: 9pt;
      color: #666;
      display: block;
      margin-bottom: 4px;
    }
    .info-item span {
      font-size: 11pt;
      font-weight: 600;
      color: ${PDF_BRANDING.primaryColor};
    }
    
    .section-title {
      font-size: 14pt;
      color: ${PDF_BRANDING.primaryColor};
      margin: 30px 0 15px 0;
      padding-bottom: 8px;
      border-bottom: 2px solid ${PDF_BRANDING.accentColor};
    }
    
    .cert-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    .cert-table th {
      text-align: left;
      padding: 12px 15px;
      background: ${PDF_BRANDING.primaryColor};
      color: white;
      font-size: 10pt;
      font-weight: 600;
    }
    .cert-table th:first-child { border-radius: 8px 0 0 0; }
    .cert-table th:last-child { border-radius: 0 8px 0 0; }
    .cert-table td {
      padding: 12px 15px;
      border-bottom: 1px solid #e2e8f0;
      font-size: 10pt;
    }
    .cert-table tr:last-child td { border-bottom: none; }
    .cert-table tr:nth-child(even) { background: #f8fafc; }
    
    .cert-status {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 9pt;
      font-weight: 600;
    }
    
    .verification-stamp {
      margin-top: 30px;
      padding: 20px;
      background: #f8fafc;
      border-radius: 8px;
      text-align: center;
      border: 2px dashed #e2e8f0;
    }
    .verification-stamp p {
      font-size: 10pt;
      color: #666;
    }
    .verification-stamp .timestamp {
      font-weight: 600;
      color: ${PDF_BRANDING.primaryColor};
    }
    .verification-stamp .id {
      font-family: monospace;
      font-size: 9pt;
      color: #999;
      margin-top: 8px;
    }
    
    @media print {
      body { padding: 20px; }
      .status-banner { break-inside: avoid; }
      .cert-table { break-inside: avoid; }
    }
  </style>
</head>
<body>
  ${getPDFHeader("Staff Verification Report", `Compliance Status Check`)}
  
  <div class="status-banner">
    <div class="status-icon">
      ${overallStatus === "compliant" ? "✓" : overallStatus === "expiring" ? "⚠" : "✗"}
    </div>
    <div class="status-content">
      <h2>${staff.first_name} ${staff.last_name}</h2>
      <p>${staff.position || "Staff Member"}</p>
    </div>
    <div class="status-badge">${statusInfo.label}</div>
  </div>
  
  <div class="compliance-meter">
    <div class="meter-header">
      <span class="meter-label">Compliance Rate</span>
      <span class="meter-value">${complianceRate.toFixed(0)}%</span>
    </div>
    <div class="meter-bar">
      <div class="meter-fill"></div>
    </div>
  </div>
  
  <div class="info-grid">
    <div class="info-item">
      <label>Staff ID</label>
      <span>${staff.id.slice(0, 8).toUpperCase()}</span>
    </div>
    <div class="info-item">
      <label>Employment Status</label>
      <span>${staff.status === "active" ? "Active" : staff.status}</span>
    </div>
    <div class="info-item">
      <label>Total Certifications</label>
      <span>${certifications.length}</span>
    </div>
    <div class="info-item">
      <label>Verification Date</label>
      <span>${format(new Date(), "MMM d, yyyy")}</span>
    </div>
  </div>
  
  <h3 class="section-title">Certification Details</h3>
  
  ${certifications.length > 0 ? `
    <table class="cert-table">
      <thead>
        <tr>
          <th>Certification Name</th>
          <th>Issue Date</th>
          <th>Expiration Date</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${certifications.map(cert => {
          const certStatus = getCertStatusInfo(cert);
          return `
            <tr>
              <td>
                <strong>${cert.certification_type?.name || "Unknown"}</strong>
                ${cert.certification_type?.is_required ? '<br><small style="color: #666;">(Required)</small>' : ''}
              </td>
              <td>${format(new Date(cert.issue_date), "MMM d, yyyy")}</td>
              <td>${format(new Date(cert.expiration_date), "MMM d, yyyy")}</td>
              <td>
                <span class="cert-status" style="background: ${certStatus.bg}; color: ${certStatus.color};">
                  ${certStatus.label}
                </span>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  ` : `
    <p style="text-align: center; color: #666; padding: 30px;">No certifications on record</p>
  `}
  
  <div class="verification-stamp">
    <p>This report was generated and verified on</p>
    <p class="timestamp">${verificationDate}</p>
    <p class="id">Verification ID: ${staff.id}</p>
  </div>
  
  ${getPDFFooter()}
</body>
</html>
      `;

      openPrintableContent(htmlContent, {
        title: `Staff Verification Report - ${staff.first_name} ${staff.last_name}`,
        onError: (err) => {
          toast.error(err);
        },
      });

      toast.success("Verification report generated");
    } catch (err) {
      console.error("Error generating PDF:", err);
      toast.error("Failed to generate report");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={generatePDF}
      disabled={generating}
    >
      {generating ? (
        <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
      ) : (
        <FileDown className="h-3.5 w-3.5 mr-1.5" />
      )}
      PDF Report
    </Button>
  );
}
