import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Award, Download, Printer, X } from "lucide-react";
import { format } from "date-fns";
import { getBase64Logo } from "@/lib/pdfBranding";

interface MilestoneCertificateProps {
  milestoneName: string;
  milestoneDescription: string;
  completedDate: Date;
  points: number;
  userName?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function MilestoneCertificate({
  milestoneName,
  milestoneDescription,
  completedDate,
  points,
  userName = "Compliance Champion",
  open,
  onOpenChange,
}: MilestoneCertificateProps) {
  const certificateRef = useRef<HTMLDivElement>(null);

  const handlePrint = async () => {
    const printContent = certificateRef.current;
    if (!printContent) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const logoBase64 = await getBase64Logo() || "";

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Certificate - ${milestoneName}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@400;500;600&display=swap');
            
            * { margin: 0; padding: 0; box-sizing: border-box; }
            
            body {
              font-family: 'Inter', sans-serif;
              background: white;
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 20px;
            }
            
            .certificate {
              width: 800px;
              height: 600px;
              background: linear-gradient(135deg, #fefefe 0%, #f8f9fa 100%);
              border: 8px solid #C5A028;
              border-radius: 8px;
              position: relative;
              padding: 40px;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: space-between;
            }
            
            .certificate::before {
              content: '';
              position: absolute;
              inset: 8px;
              border: 2px solid #C5A028;
              border-radius: 4px;
              pointer-events: none;
            }
            
            .header {
              text-align: center;
            }
            
            .logo {
              width: 60px;
              height: 60px;
              margin-bottom: 12px;
            }
            
            .title {
              font-family: 'Playfair Display', serif;
              font-size: 36px;
              font-weight: 700;
              color: #1a1a1a;
              letter-spacing: 2px;
              text-transform: uppercase;
              margin-bottom: 4px;
            }
            
            .subtitle {
              font-size: 14px;
              color: #666;
              letter-spacing: 1px;
            }
            
            .content {
              text-align: center;
              flex: 1;
              display: flex;
              flex-direction: column;
              justify-content: center;
            }
            
            .presented-to {
              font-size: 12px;
              color: #888;
              text-transform: uppercase;
              letter-spacing: 2px;
              margin-bottom: 8px;
            }
            
            .recipient {
              font-family: 'Playfair Display', serif;
              font-size: 32px;
              font-weight: 600;
              color: #1a1a1a;
              margin-bottom: 24px;
            }
            
            .for-text {
              font-size: 12px;
              color: #888;
              text-transform: uppercase;
              letter-spacing: 2px;
              margin-bottom: 8px;
            }
            
            .milestone {
              font-size: 24px;
              font-weight: 600;
              color: #C5A028;
              margin-bottom: 8px;
            }
            
            .description {
              font-size: 14px;
              color: #666;
              max-width: 500px;
              margin: 0 auto 24px;
            }
            
            .points-badge {
              display: inline-flex;
              align-items: center;
              gap: 8px;
              background: linear-gradient(135deg, #C5A028 0%, #E5C048 100%);
              color: white;
              padding: 8px 20px;
              border-radius: 20px;
              font-weight: 600;
              font-size: 16px;
            }
            
            .footer {
              text-align: center;
              width: 100%;
            }
            
            .date {
              font-size: 14px;
              color: #666;
              margin-bottom: 12px;
            }
            
            .agency {
              font-size: 12px;
              color: #888;
              letter-spacing: 1px;
            }
            
            .seal {
              position: absolute;
              bottom: 40px;
              right: 60px;
              width: 80px;
              height: 80px;
              border: 3px solid #C5A028;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              background: white;
            }
            
            .seal-inner {
              width: 60px;
              height: 60px;
              border: 1px solid #C5A028;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              color: #C5A028;
              font-size: 24px;
            }
            
            @media print {
              body { background: white; }
              .certificate { box-shadow: none; }
            }
          </style>
        </head>
        <body>
          <div class="certificate">
            <div class="header">
              <img src="${logoBase64}" alt="Logo" class="logo" />
              <div class="title">Certificate of Achievement</div>
              <div class="subtitle">Compliance Excellence Program</div>
            </div>
            
            <div class="content">
              <div class="presented-to">This is to certify that</div>
              <div class="recipient">${userName}</div>
              <div class="for-text">Has successfully completed</div>
              <div class="milestone">${milestoneName}</div>
              <div class="description">${milestoneDescription}</div>
              <div class="points-badge">
                <span>⭐</span>
                <span>${points} Points Earned</span>
              </div>
            </div>
            
            <div class="footer">
              <div class="date">Completed on ${format(completedDate, "MMMM d, yyyy")}</div>
              <div class="agency">Focused Driven Compliance, LLC</div>
            </div>
            
            <div class="seal">
              <div class="seal-inner">✓</div>
            </div>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-accent" />
            Certificate of Achievement
          </DialogTitle>
        </DialogHeader>

        <div
          ref={certificateRef}
          className="relative bg-gradient-to-br from-white to-muted/30 border-8 border-accent rounded-lg p-8 aspect-[4/3] max-h-[500px] overflow-hidden"
        >
          {/* Inner border */}
          <div className="absolute inset-2 border-2 border-accent/50 rounded pointer-events-none" />

          {/* Content */}
          <div className="relative h-full flex flex-col items-center justify-between text-center">
            {/* Header */}
            <div>
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-3">
                <Award className="h-6 w-6 text-accent" />
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground tracking-wide uppercase">
                Certificate of Achievement
              </h2>
              <p className="text-sm text-muted-foreground tracking-wider">
                Compliance Excellence Program
              </p>
            </div>

            {/* Main content */}
            <div className="flex-1 flex flex-col items-center justify-center py-4">
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                This is to certify that
              </p>
              <p className="font-display text-xl md:text-2xl font-semibold text-foreground mb-4">
                {userName}
              </p>
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                Has successfully completed
              </p>
              <p className="text-lg md:text-xl font-semibold text-accent mb-2">
                {milestoneName}
              </p>
              <p className="text-sm text-muted-foreground max-w-md mb-4">
                {milestoneDescription}
              </p>
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-accent to-accent/80 text-white px-4 py-2 rounded-full font-semibold">
                <span>⭐</span>
                <span>{points} Points Earned</span>
              </div>
            </div>

            {/* Footer */}
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                Completed on {format(completedDate, "MMMM d, yyyy")}
              </p>
              <p className="text-xs text-muted-foreground tracking-wider">
                Focused Driven Compliance, LLC
              </p>
            </div>

            {/* Seal */}
            <div className="absolute bottom-4 right-8 w-16 h-16 border-2 border-accent rounded-full flex items-center justify-center bg-white">
              <div className="w-12 h-12 border border-accent rounded-full flex items-center justify-center text-accent text-2xl">
                ✓
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange?.(false)}>
            <X className="h-4 w-4 mr-2" />
            Close
          </Button>
          <Button onClick={handlePrint} className="gap-2">
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
