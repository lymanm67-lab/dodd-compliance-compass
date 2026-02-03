import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useBusinessCard } from "@/hooks/useBusinessCard";
import { BusinessCardQR } from "./BusinessCardQR";
import { QrCode, X, ArrowRight } from "lucide-react";
import { useState } from "react";

interface ReciprocateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scannedName?: string;
}

export function ReciprocateModal({ open, onOpenChange, scannedName }: ReciprocateModalProps) {
  const { businessCard } = useBusinessCard();
  const [showQR, setShowQR] = useState(false);

  const handleShareBack = () => {
    setShowQR(true);
  };

  const handleClose = () => {
    setShowQR(false);
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        {!showQR ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                Share Your Card Back?
              </DialogTitle>
              <DialogDescription>
                {scannedName ? (
                  <>You just saved <strong>{scannedName}</strong>'s contact. Would you like to share your card with them?</>
                ) : (
                  "Contact saved! Would you like to share your card back?"
                )}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={handleClose} className="w-full sm:w-auto">
                <X className="mr-2 h-4 w-4" />
                No Thanks
              </Button>
              {businessCard ? (
                <Button onClick={handleShareBack} className="w-full sm:w-auto">
                  <ArrowRight className="mr-2 h-4 w-4" />
                  Yes, Share My Card
                </Button>
              ) : (
                <Button asChild className="w-full sm:w-auto">
                  <a href="/card-swap?tab=card">
                    Create Card First
                  </a>
                </Button>
              )}
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Your Digital Card</DialogTitle>
              <DialogDescription>
                Show this QR code to {scannedName || "them"} to share your contact
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <BusinessCardQR />
            </div>
            <DialogFooter>
              <Button onClick={handleClose} className="w-full">
                Done
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
