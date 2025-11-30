import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Award, Download, Share2, Shield } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import html2canvas from "html2canvas";
import { PDF_BRANDING } from "@/lib/pdfBranding";

interface SuccessCertificateProps {
  visitDate: string;
  agencyName?: string;
}

export function SuccessCertificate({ visitDate, agencyName = "Your Agency" }: SuccessCertificateProps) {
  const { toast } = useToast();
  const certificateRef = useRef<HTMLDivElement>(null);

  const formattedDate = format(parseISO(visitDate), "MMMM d, yyyy");
  const certificateNumber = `FDC-${visitDate.replace(/-/g, "")}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  const downloadCertificate = async () => {
    if (!certificateRef.current) return;

    try {
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });

      const link = document.createElement("a");
      link.download = `compliance-certificate-${visitDate}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      toast({
        title: "Certificate Downloaded",
        description: "Your success certificate has been saved.",
      });
    } catch (error) {
      console.error("Error generating certificate:", error);
      toast({
        title: "Download Failed",
        description: "Unable to generate certificate. Please try again.",
        variant: "destructive",
      });
    }
  };

  const shareCertificate = async () => {
    const shareText = `🎉 Proud to announce that ${agencyName} passed our DODD compliance site visit on ${formattedDate} with no citations! #ComplianceExcellence #DODD`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Compliance Success Certificate",
          text: shareText,
        });
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          console.error("Share failed:", error);
        }
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      toast({
        title: "Copied to Clipboard",
        description: "Share message copied! Paste it on social media.",
      });
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Award className="h-4 w-4" />
          View Certificate
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Compliance Success Certificate</DialogTitle>
        </DialogHeader>
        
        {/* Certificate Preview */}
        <div 
          ref={certificateRef}
          className="bg-white p-8 rounded-lg border-8 border-double border-primary/30 relative overflow-hidden"
        >
          {/* Watermark */}
          <div 
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-0"
            style={{ 
              transform: `rotate(${PDF_BRANDING.watermark.rotation}deg)`,
              opacity: PDF_BRANDING.watermark.opacity,
            }}
          >
            <div className="text-center">
              <p style={{ fontSize: PDF_BRANDING.watermark.fontSize, color: PDF_BRANDING.watermark.color }} className="font-bold whitespace-nowrap">
                {PDF_BRANDING.watermark.text}
              </p>
              <p style={{ fontSize: "24px", color: PDF_BRANDING.watermark.color }} className="whitespace-nowrap">
                {PDF_BRANDING.watermark.subtext}
              </p>
            </div>
          </div>

          <div className="text-center space-y-6 relative z-10">
            {/* Header Decorations */}
            <div className="flex justify-center gap-4">
              <div className="w-16 h-1 bg-primary rounded-full" />
              <Award className="h-12 w-12 text-primary" />
              <div className="w-16 h-1 bg-primary rounded-full" />
            </div>

            {/* Title */}
            <div>
              <h1 className="text-3xl font-bold text-primary tracking-wide">
                CERTIFICATE OF EXCELLENCE
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                DODD Compliance Achievement
              </p>
            </div>

            {/* Divider */}
            <div className="flex items-center justify-center gap-4">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
            </div>

            {/* Main Content */}
            <div className="space-y-4 py-4">
              <p className="text-muted-foreground">This is to certify that</p>
              <h2 className="text-2xl font-bold text-foreground">
                {agencyName}
              </h2>
              <p className="text-muted-foreground">
                has successfully completed the DODD compliance site visit
              </p>
              <p className="text-xl font-semibold text-primary">
                With Zero Citations
              </p>
              <p className="text-muted-foreground">on</p>
              <p className="text-xl font-semibold text-foreground">
                {formattedDate}
              </p>
            </div>

            {/* Divider */}
            <div className="flex items-center justify-center gap-4">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
            </div>

            {/* Footer */}
            <div className="pt-4">
              <p className="text-xs text-muted-foreground">
                Certificate No: {certificateNumber}
              </p>
              <div className="flex items-center justify-center gap-1 mt-2">
                <Shield className="h-4 w-4 text-primary" />
                <p className="text-sm font-semibold text-primary">
                  {PDF_BRANDING.companyName}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                {PDF_BRANDING.appName}
              </p>
              <p className="text-[10px] text-muted-foreground/60 mt-2 max-w-sm mx-auto">
                {PDF_BRANDING.trademarkNotice}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-center mt-4">
          <Button onClick={downloadCertificate} className="gap-2">
            <Download className="h-4 w-4" />
            Download
          </Button>
          <Button variant="outline" onClick={shareCertificate} className="gap-2">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
