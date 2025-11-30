import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Share2, Copy, Check, Link2, QrCode, Linkedin, Twitter } from "lucide-react";
import { toast } from "sonner";
import { DemoScenario } from "./DemoScenarios";
import { useDemoScenarioState } from "./DemoSettingsPanel";
import { QRCodeSVG } from "qrcode.react";

const SHARE_TEXT = "Check out this compliance management platform for Ohio DODD agencies! Take a demo and see how it helps agencies stay audit-ready.";
const SHARE_HASHTAGS = ["DODD", "Compliance", "OhioAgencies"];

interface DemoShareDialogProps {
  className?: string;
}

const scenarioLabels: Record<string, string> = {
  "new-agency": "New Agency",
  "established-agency": "Established Agency",
  "pre-survey": "Pre-Survey Mode",
};

export function DemoShareDialog({ className }: DemoShareDialogProps) {
  const { scenario } = useDemoScenarioState();
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const generateShareUrl = (includeScenario: boolean = true): string => {
    const baseUrl = window.location.origin;
    const params = new URLSearchParams();
    params.set("demo", "true");
    if (includeScenario && scenario) {
      params.set("scenario", scenario);
    }
    return `${baseUrl}?${params.toString()}`;
  };

  const shareUrl = generateShareUrl(true);
  const shareUrlWithoutScenario = generateShareUrl(false);

  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Failed to copy link");
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <Share2 className="h-4 w-4 mr-2" />
          Share Demo
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-primary" />
            Share Demo Link
          </DialogTitle>
          <DialogDescription>
            Share this link with others to let them explore the demo
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Current Scenario Info */}
          {scenario && (
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Current scenario:</span>
              <Badge variant="secondary">{scenarioLabels[scenario] || scenario}</Badge>
            </div>
          )}

          {/* Share URL with Scenario */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              {scenario ? "Link with current scenario" : "Demo link"}
            </Label>
            <div className="flex gap-2">
              <Input
                readOnly
                value={shareUrl}
                className="text-xs font-mono"
              />
              <Button
                size="icon"
                variant="outline"
                onClick={() => copyToClipboard(shareUrl)}
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Share URL without Scenario (if scenario is set) */}
          {scenario && (
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">
                Link without scenario (default demo)
              </Label>
              <div className="flex gap-2">
                <Input
                  readOnly
                  value={shareUrlWithoutScenario}
                  className="text-xs font-mono text-muted-foreground"
                />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => copyToClipboard(shareUrlWithoutScenario)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* QR Code Toggle */}
          <div className="pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowQR(!showQR)}
              className="w-full gap-2"
            >
              <QrCode className="h-4 w-4" />
              {showQR ? "Hide QR Code" : "Show QR Code"}
            </Button>

            {showQR && (
              <div className="flex justify-center p-4 mt-2 bg-white rounded-lg">
                <QRCodeSVG
                  value={shareUrl}
                  size={160}
                  level="M"
                  includeMargin
                />
              </div>
            )}
          </div>

          <Separator />

          {/* Social Media Sharing */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Share on Social Media</Label>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => {
                  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
                  window.open(linkedInUrl, '_blank', 'width=600,height=600');
                }}
              >
                <Linkedin className="h-4 w-4 text-[#0A66C2]" />
                LinkedIn
              </Button>
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => {
                  const twitterUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(SHARE_TEXT)}&hashtags=${SHARE_HASHTAGS.join(',')}`;
                  window.open(twitterUrl, '_blank', 'width=600,height=400');
                }}
              >
                <Twitter className="h-4 w-4" />
                X / Twitter
              </Button>
            </div>
          </div>

          {/* Usage Instructions */}
          <div className="text-xs text-muted-foreground bg-muted/30 p-3 rounded-lg space-y-1">
            <p className="font-medium">URL Parameters:</p>
            <p><code className="bg-muted px-1 rounded">?demo=true</code> - Enable demo mode</p>
            <p><code className="bg-muted px-1 rounded">?scenario=new-agency</code> - Set scenario</p>
            <p><code className="bg-muted px-1 rounded">?tour=true</code> - Start interactive tour</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
