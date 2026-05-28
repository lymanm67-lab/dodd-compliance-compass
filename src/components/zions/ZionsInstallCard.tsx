import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Smartphone, Download, Share2, Plus, QrCode } from "lucide-react";
import { toast } from "sonner";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function ZionsInstallCard() {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [iosOpen, setIosOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const isIOS = /iPad|iPhone|iPod/.test(ua);
  const isMobile = /Mobi|Android|iPhone|iPad|iPod/.test(ua);

  const handleInstall = async () => {
    if (deferred) {
      try {
        await deferred.prompt();
        const choice = await deferred.userChoice;
        if (choice.outcome === "accepted") {
          toast.success("App installed! Find it on your home screen.");
        }
        setDeferred(null);
        return;
      } catch {
        /* fall through */
      }
    }
    if (isIOS) {
      setIosOpen(true);
      return;
    }
    if (!isMobile) {
      setQrOpen(true);
      return;
    }
    toast.info("Open this page in Chrome/Safari, then tap your browser menu and choose 'Add to Home Screen'.");
  };

  const shareUrl = typeof window !== "undefined" ? window.location.origin + "/agency/zions-caregivers" : "";
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(shareUrl)}`;

  return (
    <>
      <Card className="overflow-hidden border-emerald-300 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <CardContent className="p-5 flex flex-col md:flex-row md:items-center gap-4">
          <div className="rounded-xl bg-white/15 p-3">
            <Smartphone className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-lg">Get the app on your phone</div>
            <p className="text-sm text-emerald-50">
              Install Zion's Caregivers right to your home screen — clock in, log
              visits, and submit forms with one tap. Works offline.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              size="lg"
              variant="secondary"
              className="bg-white text-emerald-700 hover:bg-emerald-50 gap-2"
              onClick={handleInstall}
            >
              <Download className="h-4 w-4" /> Install on this Phone
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-transparent border-white/40 text-white hover:bg-white/10 gap-2"
              onClick={() => setQrOpen(true)}
            >
              <QrCode className="h-4 w-4" /> Scan QR
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* iOS instructions */}
      <Dialog open={iosOpen} onOpenChange={setIosOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-emerald-600" /> Install on iPhone / iPad
            </DialogTitle>
            <DialogDescription>
              iOS requires a manual step from Safari — only takes 5 seconds.
            </DialogDescription>
          </DialogHeader>
          <ol className="space-y-3 text-sm">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs">1</span>
              <span>Open this page in <strong>Safari</strong> (not Chrome).</span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs">2</span>
              <span className="flex items-center gap-2">
                Tap the <Share2 className="inline h-4 w-4" /> <strong>Share</strong> button at the bottom of the screen.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs">3</span>
              <span className="flex items-center gap-2">
                Scroll down and tap <Plus className="inline h-4 w-4" /> <strong>Add to Home Screen</strong>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs">4</span>
              <span>Tap <strong>Add</strong> — the Zion's app icon will appear on your home screen.</span>
            </li>
          </ol>
        </DialogContent>
      </Dialog>

      {/* QR for desktop */}
      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Scan to open on your phone</DialogTitle>
            <DialogDescription>
              Point your phone's camera at the code, then tap the link to open this page on your phone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-3 py-2">
            <img src={qrSrc} alt="QR code to Zion's Caregivers portal" className="rounded-lg border" width={240} height={240} />
            <div className="text-xs text-muted-foreground break-all text-center">{shareUrl}</div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
