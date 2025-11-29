import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { 
  Share2, 
  Copy, 
  Check, 
  Mail, 
  MessageCircle,
  Twitter,
  Facebook,
  Linkedin,
  QrCode
} from "lucide-react";

interface ShareDialogProps {
  url?: string;
  title?: string;
  description?: string;
  trigger?: React.ReactNode;
}

export function ShareDialog({ 
  url = typeof window !== "undefined" ? window.location.href : "",
  title = "Focused Driven Compliance",
  description = "Stay audit-ready with the Focused Driven Compliance app. Check out this powerful tool for Ohio DODD agencies!",
  trigger
}: ShareDialogProps) {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const shareViaEmail = () => {
    const subject = encodeURIComponent(title);
    const body = encodeURIComponent(`${description}\n\n${url}`);
    window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
  };

  const shareViaSMS = () => {
    const text = encodeURIComponent(`${description} ${url}`);
    window.open(`sms:?body=${text}`, "_blank");
  };

  const shareViaTwitter = () => {
    const text = encodeURIComponent(`${description}`);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(url)}`, "_blank");
  };

  const shareViaFacebook = () => {
    const link = document.createElement('a');
    link.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const shareViaLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, "_blank");
  };

  const shareViaWhatsApp = () => {
    const text = encodeURIComponent(`${description} ${url}`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5 text-accent" />
            Share This App
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Copy Link */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Copy Link</label>
            <div className="flex gap-2">
              <Input 
                value={url} 
                readOnly 
                className="bg-muted/50"
              />
              <Button 
                variant="outline" 
                size="icon"
                onClick={copyToClipboard}
                className="flex-shrink-0"
              >
                {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Social Media Icons */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Share on Social Media</label>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={shareViaTwitter}
                className="hover:bg-[#1DA1F2]/10 hover:text-[#1DA1F2] hover:border-[#1DA1F2]"
                title="Share on X (Twitter)"
              >
                <Twitter className="h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={shareViaFacebook}
                className="hover:bg-[#4267B2]/10 hover:text-[#4267B2] hover:border-[#4267B2]"
                title="Share on Facebook"
              >
                <Facebook className="h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={shareViaLinkedIn}
                className="hover:bg-[#0A66C2]/10 hover:text-[#0A66C2] hover:border-[#0A66C2]"
                title="Share on LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={shareViaWhatsApp}
                className="hover:bg-[#25D366]/10 hover:text-[#25D366] hover:border-[#25D366]"
                title="Share on WhatsApp"
              >
                <MessageCircle className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Direct Share Options */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Send Directly</label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={shareViaEmail}
                className="justify-start gap-2"
              >
                <Mail className="h-4 w-4" />
                Email
              </Button>
              <Button
                variant="outline"
                onClick={shareViaSMS}
                className="justify-start gap-2"
              >
                <MessageCircle className="h-4 w-4" />
                Text Message
              </Button>
            </div>
          </div>

          {/* QR Code */}
          <div className="space-y-2">
            <Button
              variant="outline"
              onClick={() => setShowQR(!showQR)}
              className="w-full justify-center gap-2"
            >
              <QrCode className="h-4 w-4" />
              {showQR ? "Hide QR Code" : "Show QR Code"}
            </Button>
            
            {showQR && (
              <div className="flex justify-center p-4 bg-white rounded-lg">
                <QRCodeSVG 
                  value={url} 
                  size={180}
                  level="H"
                  includeMargin
                  bgColor="#ffffff"
                  fgColor="#1a365d"
                />
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
