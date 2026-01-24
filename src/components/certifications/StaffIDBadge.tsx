import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { IdCard, Printer, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { format, differenceInDays, isPast } from "date-fns";
import { ExpirationCountdown } from "./ExpirationCountdown";

interface StaffMember {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  position: string | null;
  hire_date: string | null;
}

interface CertificationType {
  id: string;
  name: string;
  is_required: boolean;
}

interface Certification {
  id: string;
  staff_id: string;
  certification_type_id: string;
  expiration_date: string;
  certificate_number: string | null;
}

interface StaffIDBadgeProps {
  staffMember: StaffMember;
  certifications: Certification[];
  certificationTypes: CertificationType[];
  agencyName?: string;
}

export function StaffIDBadge({ 
  staffMember, 
  certifications, 
  certificationTypes,
  agencyName = "DODD Provider Agency"
}: StaffIDBadgeProps) {
  const [open, setOpen] = useState(false);

  const staffCerts = certifications.filter(c => c.staff_id === staffMember.id);
  
  const getCertStatus = (cert: Certification) => {
    const expDate = new Date(cert.expiration_date);
    const daysRemaining = differenceInDays(expDate, new Date());
    
    if (isPast(expDate)) return { status: "expired", color: "hsl(var(--traffic-red))" };
    if (daysRemaining <= 30) return { status: "expiring", color: "hsl(var(--traffic-yellow))" };
    return { status: "valid", color: "hsl(var(--traffic-green))" };
  };

  const overallStatus = () => {
    const requiredTypes = certificationTypes.filter(ct => ct.is_required);
    
    for (const required of requiredTypes) {
      const cert = staffCerts.find(c => c.certification_type_id === required.id);
      if (!cert) return { label: "Missing Required", color: "hsl(var(--traffic-red))", icon: XCircle };
      
      const { status } = getCertStatus(cert);
      if (status === "expired") return { label: "Expired Cert", color: "hsl(var(--traffic-red))", icon: XCircle };
    }
    
    const hasExpiring = staffCerts.some(c => getCertStatus(c).status === "expiring");
    if (hasExpiring) return { label: "Expiring Soon", color: "hsl(var(--traffic-yellow))", icon: AlertTriangle };
    
    return { label: "Compliant", color: "hsl(var(--traffic-green))", icon: CheckCircle2 };
  };

  const status = overallStatus();
  const StatusIcon = status.icon;

  // Generate QR code data (verification URL)
  const qrData = JSON.stringify({
    staffId: staffMember.id,
    name: `${staffMember.first_name} ${staffMember.last_name}`,
    verifiedAt: new Date().toISOString(),
    certCount: staffCerts.length,
  });

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Staff ID Badge - ${staffMember.first_name} ${staffMember.last_name}</title>
        <style>
          @media print {
            @page { size: 3.375in 2.125in; margin: 0; }
          }
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: system-ui, -apple-system, sans-serif;
            background: white;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            padding: 20px;
          }
          .badge-container {
            width: 3.375in;
            height: 2.125in;
            border: 2px solid #0a1628;
            border-radius: 8px;
            overflow: hidden;
            background: linear-gradient(135deg, #0a1628 0%, #1a2942 100%);
            color: white;
            display: flex;
            flex-direction: column;
          }
          .header {
            background: linear-gradient(90deg, #c9a227 0%, #e6c84a 100%);
            color: #0a1628;
            padding: 8px 12px;
            font-weight: bold;
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          .content {
            padding: 12px;
            flex: 1;
            display: flex;
            gap: 12px;
          }
          .info {
            flex: 1;
          }
          .name {
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 4px;
          }
          .position {
            font-size: 10px;
            opacity: 0.8;
            margin-bottom: 8px;
          }
          .status {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-size: 9px;
            padding: 2px 8px;
            border-radius: 12px;
            font-weight: 600;
          }
          .status.compliant { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
          .status.warning { background: rgba(234, 179, 8, 0.2); color: #eab308; }
          .status.expired { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
          .certs {
            font-size: 8px;
            margin-top: 8px;
          }
          .cert-item {
            display: flex;
            justify-content: space-between;
            padding: 2px 0;
            border-bottom: 1px solid rgba(255,255,255,0.1);
          }
          .qr-section {
            width: 60px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
          }
          .qr-label {
            font-size: 6px;
            opacity: 0.6;
            margin-top: 4px;
            text-align: center;
          }
          .footer {
            background: rgba(0,0,0,0.3);
            padding: 4px 12px;
            font-size: 7px;
            display: flex;
            justify-content: space-between;
            opacity: 0.7;
          }
        </style>
      </head>
      <body>
        <div class="badge-container">
          <div class="header">${agencyName}</div>
          <div class="content">
            <div class="info">
              <div class="name">${staffMember.first_name} ${staffMember.last_name}</div>
              <div class="position">${staffMember.position || 'Staff Member'}</div>
              <span class="status ${status.label === 'Compliant' ? 'compliant' : status.label.includes('Expir') ? 'warning' : 'expired'}">
                ● ${status.label}
              </span>
              <div class="certs">
                ${staffCerts.slice(0, 3).map(cert => {
                  const certType = certificationTypes.find(ct => ct.id === cert.certification_type_id);
                  const { status: certStatus } = getCertStatus(cert);
                  return `<div class="cert-item">
                    <span>${certType?.name || 'Unknown'}</span>
                    <span style="color: ${certStatus === 'valid' ? '#22c55e' : certStatus === 'expiring' ? '#eab308' : '#ef4444'}">
                      ${format(new Date(cert.expiration_date), 'MMM yyyy')}
                    </span>
                  </div>`;
                }).join('')}
                ${staffCerts.length > 3 ? `<div style="opacity:0.5; text-align:center;">+${staffCerts.length - 3} more</div>` : ''}
              </div>
            </div>
            <div class="qr-section">
              <div id="qr-placeholder" style="width:50px;height:50px;background:#fff;border-radius:4px;"></div>
              <div class="qr-label">Scan to verify</div>
            </div>
          </div>
          <div class="footer">
            <span>ID: ${staffMember.id.slice(0, 8).toUpperCase()}</span>
            <span>Generated: ${format(new Date(), 'MM/dd/yyyy')}</span>
          </div>
        </div>
        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <IdCard className="h-4 w-4 mr-2" />
          ID Badge
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Staff ID Badge</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Badge Preview */}
          <Card className="overflow-hidden border-2 border-primary/20">
            <div className="bg-gradient-to-r from-gold to-gold-400 px-4 py-2">
              <p className="text-primary-foreground font-bold text-xs uppercase tracking-wider">
                {agencyName}
              </p>
            </div>
            <CardContent className="p-4 bg-gradient-to-br from-background to-muted">
              <div className="flex gap-4">
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-foreground">
                    {staffMember.first_name} {staffMember.last_name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {staffMember.position || "Staff Member"}
                  </p>
                  
                  <div className="mt-2 flex items-center gap-2">
                    <Badge 
                      variant="outline" 
                      className="text-xs"
                      style={{ borderColor: status.color, color: status.color }}
                    >
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {status.label}
                    </Badge>
                  </div>
                  
                  <div className="mt-3 space-y-1.5">
                    {staffCerts.slice(0, 3).map(cert => {
                      const certType = certificationTypes.find(ct => ct.id === cert.certification_type_id);
                      return (
                        <div key={cert.id} className="flex justify-between items-center text-xs gap-2">
                          <span className="text-muted-foreground truncate max-w-[100px]">
                            {certType?.name}
                          </span>
                          <ExpirationCountdown 
                            expirationDate={cert.expiration_date}
                            size="sm"
                            showIcon={false}
                          />
                        </div>
                      );
                    })}
                    {staffCerts.length > 3 && (
                      <p className="text-xs text-muted-foreground text-center">
                        +{staffCerts.length - 3} more certifications
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col items-center justify-center">
                  <div className="bg-white p-2 rounded-lg">
                    <QRCodeSVG 
                      value={qrData} 
                      size={60} 
                      level="M"
                      includeMargin={false}
                    />
                  </div>
                  <p className="text-[8px] text-muted-foreground mt-1">Scan to verify</p>
                </div>
              </div>
              
              <div className="mt-3 pt-3 border-t border-border flex justify-between text-xs text-muted-foreground">
                <span>ID: {staffMember.id.slice(0, 8).toUpperCase()}</span>
                <span>Generated: {format(new Date(), "MM/dd/yyyy")}</span>
              </div>
            </CardContent>
          </Card>
          
          {/* Actions */}
          <div className="flex gap-2">
            <Button onClick={handlePrint} className="flex-1">
              <Printer className="h-4 w-4 mr-2" />
              Print Badge
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground text-center">
            Standard ID card size: 3.375" × 2.125" (CR-80)
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
