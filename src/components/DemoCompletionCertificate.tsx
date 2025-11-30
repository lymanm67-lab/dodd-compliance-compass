import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Award, Download, Share2 } from "lucide-react";
import { useDemoAnalytics } from "@/hooks/useDemoAnalytics";
import { toast } from "sonner";
import html2canvas from "html2canvas";

interface DemoCompletionCertificateProps {
  className?: string;
}

export function DemoCompletionCertificate({ className }: DemoCompletionCertificateProps) {
  const [open, setOpen] = useState(false);
  const { summary } = useDemoAnalytics();
  const certificateRef = useRef<HTMLDivElement>(null);

  const featuresExplored = summary?.featuresVisited.length || 0;
  const timeSpentMinutes = Math.round((summary?.timeSpentSeconds || 0) / 60);
  const completedTour = summary?.completedTour || false;
  const isEligible = featuresExplored >= 5 || completedTour;

  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handleDownload = async () => {
    if (!certificateRef.current) return;

    try {
      const canvas = await html2canvas(certificateRef.current, {
        backgroundColor: "#ffffff",
        scale: 2,
      });

      const link = document.createElement("a");
      link.download = `fdc-demo-certificate-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      toast.success("Certificate downloaded!");
    } catch (error) {
      toast.error("Failed to download certificate");
    }
  };

  const handleShare = async () => {
    const shareText = `I just completed the FDC Compliance Platform demo tour! 🎉 Explored ${featuresExplored} features in ${timeSpentMinutes} minutes. Check it out!`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "FDC Demo Completion Certificate",
          text: shareText,
          url: window.location.origin,
        });
      } catch {
        // User cancelled or error
      }
    } else {
      await navigator.clipboard.writeText(shareText + " " + window.location.origin);
      toast.success("Share text copied to clipboard!");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          className={className}
          disabled={!isEligible}
        >
          <Award className="h-4 w-4 mr-2" />
          {isEligible ? "View Certificate" : `Explore ${5 - featuresExplored} more features`}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            Demo Completion Certificate
          </DialogTitle>
          <DialogDescription>
            Congratulations on exploring the FDC Compliance Platform!
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {/* Certificate */}
          <div
            ref={certificateRef}
            className="relative p-8 bg-gradient-to-br from-amber-50 via-white to-amber-50 border-4 border-amber-200 rounded-lg shadow-lg"
          >
            {/* Corner Decorations */}
            <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-amber-400" />
            <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-amber-400" />
            <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-amber-400" />
            <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-amber-400" />

            <div className="text-center space-y-4">
              {/* Header */}
              <div className="flex justify-center mb-2">
                <div className="p-3 rounded-full bg-amber-100">
                  <Award className="h-10 w-10 text-amber-600" />
                </div>
              </div>

              <h2 className="text-2xl font-serif font-bold text-amber-800">
                Certificate of Completion
              </h2>

              <p className="text-sm text-amber-700">This certifies that</p>

              <p className="text-xl font-semibold text-amber-900 border-b-2 border-amber-300 pb-2 mx-auto w-fit px-8">
                Demo Explorer
              </p>

              <p className="text-sm text-amber-700">
                has successfully completed the
              </p>

              <h3 className="text-lg font-bold text-amber-900">
                FDC Compliance Platform Demo Tour
              </h3>

              {/* Stats */}
              <div className="flex justify-center gap-8 py-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-amber-800">{featuresExplored}</p>
                  <p className="text-xs text-amber-600">Features Explored</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-amber-800">{timeSpentMinutes}m</p>
                  <p className="text-xs text-amber-600">Time Invested</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-amber-800">
                    {summary?.scenariosExplored.length || 0}
                  </p>
                  <p className="text-xs text-amber-600">Scenarios Tried</p>
                </div>
              </div>

              {/* Badges */}
              <div className="flex justify-center gap-2 flex-wrap">
                {completedTour && (
                  <span className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-full">
                    ✓ Tour Completed
                  </span>
                )}
                {summary?.feedbackSubmitted && (
                  <span className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">
                    ✓ Feedback Given
                  </span>
                )}
                {featuresExplored >= 9 && (
                  <span className="px-3 py-1 text-xs bg-purple-100 text-purple-700 rounded-full">
                    ★ All Features Explored
                  </span>
                )}
              </div>

              {/* Date & Signature */}
              <div className="pt-4 flex justify-between items-end px-8">
                <div className="text-left">
                  <p className="text-xs text-amber-600">Date Issued</p>
                  <p className="text-sm font-medium text-amber-800">{today}</p>
                </div>
                <div className="text-right">
                  <p className="font-script text-lg text-amber-700 italic">
                    FDC Compliance Platform
                  </p>
                  <div className="w-24 border-t border-amber-400 mt-1" />
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-4 justify-center">
            <Button onClick={handleDownload} className="gap-2">
              <Download className="h-4 w-4" />
              Download Certificate
            </Button>
            <Button variant="outline" onClick={handleShare} className="gap-2">
              <Share2 className="h-4 w-4" />
              Share Achievement
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
