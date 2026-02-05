import { QRCodeSVG } from "qrcode.react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useBusinessCard } from "@/hooks/useBusinessCard";
import { useAuth } from "@/hooks/useAuth";
import { generateVCard, VCardData } from "@/lib/vCardUtils";
import { QrCode, Download, Share2, Loader2, AlertCircle } from "lucide-react";
import { useRef } from "react";
import { DemoBusinessCard } from "@/data/demoFocusOSConnectData";

interface BusinessCardQRProps {
  isDemoMode?: boolean;
  demoCard?: DemoBusinessCard;
}

export function BusinessCardQR({ isDemoMode, demoCard }: BusinessCardQRProps) {
  const { businessCard: realCard, isLoading } = useBusinessCard();
  const { user } = useAuth();
  const qrRef = useRef<HTMLDivElement>(null);

  // Use demo card in demo mode, otherwise use real card
  const businessCard = isDemoMode && demoCard ? demoCard : realCard;

  if (!isDemoMode && isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (!businessCard) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            Create your digital card first to generate a QR code
          </p>
        </CardContent>
      </Card>
    );
  }

  const vCardData: VCardData = {
    fullName: businessCard.full_name,
    title: businessCard.title || undefined,
    company: businessCard.company || undefined,
    email: businessCard.email || undefined,
    phone: businessCard.phone || undefined,
    website: businessCard.website || undefined,
    linkedinUrl: businessCard.linkedin_url || undefined,
    twitterHandle: businessCard.twitter_handle || undefined,
    bio: businessCard.bio || undefined,
    userId: user?.id,
  };

  const vCardString = generateVCard(vCardData);

  const downloadQR = () => {
    const svg = qrRef.current?.querySelector("svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngUrl = canvas.toDataURL("image/png");
      
      const link = document.createElement("a");
      link.download = `${businessCard.full_name.replace(/\s+/g, "-")}-card.png`;
      link.href = pngUrl;
      link.click();
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  const shareCard = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${businessCard.full_name}'s Digital Card`,
          text: `Connect with ${businessCard.full_name}`,
          url: window.location.href,
        });
      } catch (err) {
        console.log("Share cancelled");
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="h-5 w-5" />
          My QR Code
        </CardTitle>
        <CardDescription>
          Show this QR code to share your contact information
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <div 
          ref={qrRef}
          className="bg-white p-4 rounded-xl shadow-lg"
        >
          <QRCodeSVG
            value={vCardString}
            size={200}
            level="M"
            includeMargin={false}
            bgColor="#ffffff"
            fgColor="#000000"
          />
        </div>

        <div className="mt-4 text-center">
          <h3 className="font-semibold text-lg">{businessCard.full_name}</h3>
          {businessCard.title && (
            <p className="text-muted-foreground text-sm">{businessCard.title}</p>
          )}
          {businessCard.company && (
            <p className="text-muted-foreground text-sm">{businessCard.company}</p>
          )}
        </div>

        <div className="flex gap-2 mt-6">
          <Button variant="outline" onClick={downloadQR}>
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>
          {navigator.share && (
            <Button variant="outline" onClick={shareCard}>
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
