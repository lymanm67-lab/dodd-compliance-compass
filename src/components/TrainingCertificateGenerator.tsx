import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Award, Download, Share2, Shield, GraduationCap, Loader2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import html2canvas from "html2canvas";
import { PDF_BRANDING } from "@/lib/pdfBranding";

interface TrainingCertificateProps {
  staffName: string;
  trainingName: string;
  completionDate: string;
  expirationDate?: string | null;
  organizationName?: string;
}

export function TrainingCertificateGenerator({
  staffName,
  trainingName,
  completionDate,
  expirationDate,
  organizationName = "Your Agency",
}: TrainingCertificateProps) {
  const { toast } = useToast();
  const certificateRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const formattedCompletionDate = format(parseISO(completionDate), "MMMM d, yyyy");
  const formattedExpirationDate = expirationDate
    ? format(parseISO(expirationDate), "MMMM d, yyyy")
    : null;
  const certificateNumber = `TRN-${completionDate.replace(/-/g, "")}-${Math.random()
    .toString(36)
    .substring(2, 6)
    .toUpperCase()}`;

  const downloadCertificate = async () => {
    if (!certificateRef.current) return;

    setIsGenerating(true);

    try {
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });

      const link = document.createElement("a");
      link.download = `training-certificate-${staffName.replace(/\s+/g, "-")}-${completionDate}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      toast({
        title: "Certificate Downloaded",
        description: "Training certificate has been saved.",
      });
    } catch (error) {
      console.error("Error generating certificate:", error);
      toast({
        title: "Download Failed",
        description: "Unable to generate certificate. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const shareCertificate = async () => {
    const shareText = `🎓 ${staffName} has successfully completed "${trainingName}" training on ${formattedCompletionDate}! #TrainingComplete #ProfessionalDevelopment`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Training Completion Certificate",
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
        <Button variant="outline" size="sm" className="gap-2">
          <Award className="h-4 w-4" />
          Certificate
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Training Completion Certificate</DialogTitle>
          <DialogDescription>
            Download or share this training certificate
          </DialogDescription>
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
              <p
                style={{ fontSize: PDF_BRANDING.watermark.fontSize, color: PDF_BRANDING.watermark.color }}
                className="font-bold whitespace-nowrap"
              >
                {PDF_BRANDING.watermark.text}
              </p>
              <p style={{ fontSize: "24px", color: PDF_BRANDING.watermark.color }} className="whitespace-nowrap">
                {PDF_BRANDING.watermark.subtext}
              </p>
            </div>
          </div>

          <div className="text-center space-y-5 relative z-10">
            {/* Header Decorations */}
            <div className="flex justify-center gap-4">
              <div className="w-16 h-1 bg-primary rounded-full" />
              <GraduationCap className="h-12 w-12 text-primary" />
              <div className="w-16 h-1 bg-primary rounded-full" />
            </div>

            {/* Title */}
            <div>
              <h1 className="text-3xl font-bold text-primary tracking-wide">
                CERTIFICATE OF COMPLETION
              </h1>
              <p className="text-muted-foreground text-sm mt-1">Training Achievement</p>
            </div>

            {/* Divider */}
            <div className="flex items-center justify-center gap-4">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
            </div>

            {/* Main Content */}
            <div className="space-y-3 py-4">
              <p className="text-muted-foreground">This is to certify that</p>
              <h2 className="text-2xl font-bold text-foreground">{staffName}</h2>
              <p className="text-muted-foreground">of</p>
              <p className="text-lg font-semibold text-foreground">{organizationName}</p>
              <p className="text-muted-foreground">has successfully completed the training</p>
              <p className="text-xl font-semibold text-primary">{trainingName}</p>
              <p className="text-muted-foreground">on</p>
              <p className="text-lg font-semibold text-foreground">{formattedCompletionDate}</p>
              {formattedExpirationDate && (
                <p className="text-sm text-muted-foreground mt-2">
                  Valid until: <span className="font-medium">{formattedExpirationDate}</span>
                </p>
              )}
            </div>

            {/* Divider */}
            <div className="flex items-center justify-center gap-4">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
            </div>

            {/* Footer */}
            <div className="pt-4">
              <p className="text-xs text-muted-foreground">Certificate No: {certificateNumber}</p>
              <div className="flex items-center justify-center gap-1 mt-2">
                <Shield className="h-4 w-4 text-primary" />
                <p className="text-sm font-semibold text-primary">{PDF_BRANDING.companyName}</p>
              </div>
              <p className="text-xs text-muted-foreground">{PDF_BRANDING.appName}</p>
              <p className="text-[10px] text-muted-foreground/60 mt-2 max-w-sm mx-auto">
                {PDF_BRANDING.trademarkNotice}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-center mt-4">
          <Button onClick={downloadCertificate} className="gap-2" disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download
              </>
            )}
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

interface StandaloneCertificateFormProps {
  onGenerate?: () => void;
}

export function StandaloneCertificateForm({ onGenerate }: StandaloneCertificateFormProps) {
  const [formData, setFormData] = useState({
    staffName: "",
    trainingName: "",
    completionDate: format(new Date(), "yyyy-MM-dd"),
    expirationDate: "",
    organizationName: "",
  });
  const [showPreview, setShowPreview] = useState(false);

  const handleGenerate = () => {
    if (!formData.staffName || !formData.trainingName || !formData.completionDate) {
      return;
    }
    setShowPreview(true);
    onGenerate?.();
  };

  return (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="staffName">Staff Name *</Label>
            <Input
              id="staffName"
              value={formData.staffName}
              onChange={(e) => setFormData({ ...formData, staffName: e.target.value })}
              placeholder="e.g., John Smith"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="organizationName">Organization Name</Label>
            <Input
              id="organizationName"
              value={formData.organizationName}
              onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
              placeholder="e.g., ABC Care Agency"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="trainingName">Training Name *</Label>
          <Input
            id="trainingName"
            value={formData.trainingName}
            onChange={(e) => setFormData({ ...formData, trainingName: e.target.value })}
            placeholder="e.g., CPR & First Aid Certification"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="completionDate">Completion Date *</Label>
            <Input
              id="completionDate"
              type="date"
              value={formData.completionDate}
              onChange={(e) => setFormData({ ...formData, completionDate: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expirationDate">Expiration Date (optional)</Label>
            <Input
              id="expirationDate"
              type="date"
              value={formData.expirationDate}
              onChange={(e) => setFormData({ ...formData, expirationDate: e.target.value })}
            />
          </div>
        </div>

        <Button
          onClick={handleGenerate}
          disabled={!formData.staffName || !formData.trainingName || !formData.completionDate}
          className="w-full gap-2"
        >
          <Award className="h-4 w-4" />
          Generate Certificate
        </Button>

        {showPreview && (
          <Dialog open={showPreview} onOpenChange={setShowPreview}>
            <DialogContent className="sm:max-w-2xl">
              <TrainingCertificateGenerator
                staffName={formData.staffName}
                trainingName={formData.trainingName}
                completionDate={formData.completionDate}
                expirationDate={formData.expirationDate || null}
                organizationName={formData.organizationName || undefined}
              />
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
}
