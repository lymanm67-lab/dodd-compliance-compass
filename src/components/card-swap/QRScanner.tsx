import { useState, useEffect, useCallback, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { parseVCard, VCardData, vCardToContactInput } from "@/lib/vCardUtils";
import { useScannedContacts, ScannedContactInput } from "@/hooks/useScannedContacts";
import { useAuth } from "@/hooks/useAuth";
import { ScanLine, Camera, X, Check, UserPlus, AlertCircle } from "lucide-react";
import { ReciprocateModal } from "./ReciprocateModal";

interface QRScannerProps {
  onScanSuccess?: (data: VCardData) => void;
}

export function QRScanner({ onScanSuccess }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scannedData, setScannedData] = useState<VCardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showReciprocate, setShowReciprocate] = useState(false);
  const { user } = useAuth();
  const { saveContact, isSaving } = useScannedContacts();
  const scannerId = "qr-scanner-region";

  const scannerRef = useRef<Html5Qrcode | null>(null);

  const stopScanner = useCallback(async () => {
    try {
      if (scannerRef.current) {
        await scannerRef.current.stop().catch(() => {});
        scannerRef.current.clear();
        scannerRef.current = null;
      }
    } catch (e) {
      // Scanner may not be running
    }
    setIsScanning(false);
  }, []);

  const startScanner = async () => {
    setError(null);
    setScannedData(null);

    // Explicitly request camera permission first — this triggers the native iOS/Android prompt
    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      // Permission granted — release the stream so html5-qrcode can use it
      stream.getTracks().forEach((t) => t.stop());
    } catch (permErr: any) {
      console.error("Camera permission error:", permErr);
      const msg = String(permErr?.name || permErr?.message || permErr || "");
      if (msg.includes("NotAllowedError") || msg.includes("denied") || msg.includes("Permission")) {
        setError(
          "Camera permission denied. On iPhone: Settings → Safari → Camera → Allow. On Android: tap the lock icon in the address bar → allow Camera, then reload the page."
        );
      } else if (msg.includes("NotFoundError")) {
        setError("No camera found on this device.");
      } else {
        setError("Could not access camera. Make sure you're using a supported browser (Safari on iPhone, Chrome on Android).");
      }
      return;
    }

    setIsScanning(true);

    // Small delay to let the DOM render the scanner container
    await new Promise((r) => setTimeout(r, 300));

    try {
      const html5QrCode = new Html5Qrcode(scannerId);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          const parsed = parseVCard(decodedText);
          if (parsed) {
            setScannedData(parsed);
            html5QrCode.stop().catch(() => {});
            scannerRef.current = null;
            setIsScanning(false);
            onScanSuccess?.(parsed);
          } else {
            setError("Invalid QR code. Please scan a valid business card QR.");
          }
        },
        () => {}
      );
    } catch (err: any) {
      console.error("Scanner start error:", err);
      setError("Could not start the QR scanner. Please try again.");
      setIsScanning(false);
    }
  };

  const handleSaveContact = () => {
    if (!scannedData || !user) return;

    const contactData = vCardToContactInput(scannedData);
    const input: ScannedContactInput = {
      full_name: contactData.full_name,
      title: contactData.title,
      company: contactData.company,
      email: contactData.email,
      phone: contactData.phone,
      website: contactData.website,
      linkedin_url: contactData.linkedin_url,
      twitter_handle: contactData.twitter_handle,
      notes: contactData.notes,
      source_type: "qr_scan",
      source_user_id: contactData.source_user_id,
    };

    saveContact(input, {
      onSuccess: () => {
        setShowReciprocate(true);
      },
    });
  };

  const handleClear = () => {
    setScannedData(null);
    setError(null);
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, [stopScanner]);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ScanLine className="h-5 w-5" />
            Scan Contact
          </CardTitle>
          <CardDescription>
            Scan a QR code to save someone's contact information
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isScanning && !scannedData && (
            <div className="flex flex-col items-center py-8">
              <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-4">
                <Camera className="h-10 w-10 text-muted-foreground" />
              </div>
              <Button onClick={startScanner}>
                <Camera className="mr-2 h-4 w-4" />
                Start Scanner
              </Button>
            </div>
          )}

          {isScanning && (
            <div className="space-y-4">
              <div className="relative">
                <div 
                  id={scannerId} 
                  className="w-full aspect-square max-w-sm mx-auto rounded-lg overflow-hidden"
                />
                {/* Scanning indicator overlay */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full mt-2 flex items-center gap-2 bg-primary/90 text-primary-foreground px-4 py-2 rounded-full text-sm font-medium shadow-lg">
                  <ScanLine className="h-4 w-4 animate-pulse" />
                  Scanning… Point at a QR code
                </div>
              </div>
              <div className="flex justify-center pt-6">
                <Button variant="outline" onClick={stopScanner}>
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-lg">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {scannedData && (
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Check className="h-5 w-5 text-emerald-600" />
                  <span className="font-medium text-emerald-600">Contact Found!</span>
                </div>
                
                <div className="space-y-2">
                  <h3 className="font-semibold text-lg">{scannedData.fullName}</h3>
                  {scannedData.title && (
                    <p className="text-muted-foreground">{scannedData.title}</p>
                  )}
                  {scannedData.company && (
                    <p className="text-muted-foreground">{scannedData.company}</p>
                  )}
                  {scannedData.email && (
                    <p className="text-sm">{scannedData.email}</p>
                  )}
                  {scannedData.phone && (
                    <p className="text-sm">{scannedData.phone}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                {user ? (
                  <Button onClick={handleSaveContact} disabled={isSaving} className="flex-1">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Save Contact
                  </Button>
                ) : (
                  <Button variant="outline" className="flex-1" asChild>
                    <a href="/auth">Sign in to save</a>
                  </Button>
                )}
                <Button variant="outline" onClick={handleClear}>
                  Scan Another
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <ReciprocateModal
        open={showReciprocate}
        onOpenChange={setShowReciprocate}
        scannedName={scannedData?.fullName}
      />
    </>
  );
}
