import { useState, useRef, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useScannedContacts, ScannedContactInput } from "@/hooks/useScannedContacts";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { CreditCard, Camera, X, Check, UserPlus, Loader2, RotateCcw } from "lucide-react";
import { ReciprocateModal } from "./ReciprocateModal";
import { toast } from "sonner";

interface ExtractedCard {
  full_name: string;
  title?: string;
  company?: string;
  email?: string;
  phone?: string;
  website?: string;
  linkedin_url?: string;
  twitter_handle?: string;
  address?: string;
  confidence?: number;
  notes?: string;
}

export function BusinessCardScanner() {
  const [mode, setMode] = useState<"idle" | "camera" | "processing" | "result">("idle");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedCard | null>(null);
  const [showReciprocate, setShowReciprocate] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { user } = useAuth();
  const { saveContact, isSaving } = useScannedContacts();

  const startCamera = async () => {
    setError(null);
    setExtractedData(null);
    setCapturedImage(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      setMode("camera");

      // Wait for DOM to render video element
      await new Promise((r) => setTimeout(r, 100));
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err: any) {
      const msg = String(err?.name || err?.message || "");
      if (msg.includes("NotAllowedError") || msg.includes("denied")) {
        setError("Camera permission denied. Please allow camera access in your browser settings.");
      } else if (msg.includes("NotFoundError")) {
        setError("No camera found on this device.");
      } else {
        setError("Could not access camera. Try a supported browser.");
      }
    }
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setCapturedImage(dataUrl);
    stopCamera();
    parseCard(dataUrl);
  };

  const parseCard = async (imageBase64: string) => {
    setMode("processing");
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("parse-business-card", {
        body: { imageBase64 },
      });

      if (fnError) throw fnError;
      if (!data?.success) throw new Error(data?.error || "Failed to parse card");

      setExtractedData(data.data);
      setMode("result");
    } catch (err: any) {
      console.error("Business card parse error:", err);
      setError("Could not read the business card. Try again with better lighting or a clearer photo.");
      setMode("idle");
    }
  };

  const handleSaveContact = () => {
    if (!extractedData || !user) return;

    const input: ScannedContactInput = {
      full_name: extractedData.full_name,
      title: extractedData.title,
      company: extractedData.company,
      email: extractedData.email,
      phone: extractedData.phone,
      website: extractedData.website,
      linkedin_url: extractedData.linkedin_url,
      twitter_handle: extractedData.twitter_handle,
      notes: [extractedData.address, extractedData.notes].filter(Boolean).join(" | ") || undefined,
      source_type: "ocr",
    };

    saveContact(input, {
      onSuccess: () => {
        toast.success("Contact saved!");
        setShowReciprocate(true);
      },
    });
  };

  const handleReset = () => {
    stopCamera();
    setCapturedImage(null);
    setExtractedData(null);
    setError(null);
    setMode("idle");
  };

  // Also support file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setCapturedImage(dataUrl);
      parseCard(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Scan Business Card
          </CardTitle>
          <CardDescription>
            Take a photo of a business card to extract contact info automatically
          </CardDescription>
        </CardHeader>
        <CardContent>
          {mode === "idle" && (
            <div className="flex flex-col items-center py-8 gap-4">
              <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-2">
                <CreditCard className="h-10 w-10 text-muted-foreground" />
              </div>
              <Button onClick={startCamera} size="lg">
                <Camera className="mr-2 h-4 w-4" />
                Open Camera
              </Button>
              <div className="text-sm text-muted-foreground">or</div>
              <label>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <Button variant="outline" asChild>
                  <span>Upload Photo</span>
                </Button>
              </label>
            </div>
          )}

          {mode === "camera" && (
            <div className="space-y-4">
              <div className="relative rounded-lg overflow-hidden bg-black max-w-md mx-auto">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full"
                />
                {/* Capture overlay guide */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-4 border-2 border-dashed border-white/50 rounded-lg" />
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs px-3 py-1 rounded-full">
                    Position card within frame
                  </div>
                </div>
              </div>
              <div className="flex justify-center gap-3">
                <Button onClick={capturePhoto} size="lg">
                  <Camera className="mr-2 h-4 w-4" />
                  Capture
                </Button>
                <Button variant="outline" onClick={() => { stopCamera(); setMode("idle"); }}>
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </div>
          )}

          {mode === "processing" && (
            <div className="flex flex-col items-center py-12 gap-4">
              {capturedImage && (
                <img
                  src={capturedImage}
                  alt="Captured card"
                  className="max-w-xs rounded-lg shadow-md mb-2"
                />
              )}
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Reading business card…</p>
            </div>
          )}

          {mode === "result" && extractedData && (
            <div className="space-y-4">
              {capturedImage && (
                <img
                  src={capturedImage}
                  alt="Captured card"
                  className="max-w-xs rounded-lg shadow-md mx-auto"
                />
              )}
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Check className="h-5 w-5 text-emerald-600" />
                  <span className="font-medium text-emerald-600">Contact Extracted!</span>
                  {extractedData.confidence != null && (
                    <span className="ml-auto text-xs text-muted-foreground">
                      {Math.round(extractedData.confidence * 100)}% confidence
                    </span>
                  )}
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-semibold text-lg">{extractedData.full_name}</h3>
                  {extractedData.title && <p className="text-muted-foreground text-sm">{extractedData.title}</p>}
                  {extractedData.company && <p className="text-muted-foreground text-sm">{extractedData.company}</p>}
                  {extractedData.email && <p className="text-sm">{extractedData.email}</p>}
                  {extractedData.phone && <p className="text-sm">{extractedData.phone}</p>}
                  {extractedData.website && <p className="text-sm text-primary">{extractedData.website}</p>}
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
                <Button variant="outline" onClick={handleReset}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Scan Another
                </Button>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-lg mt-4">
              <X className="h-5 w-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <ReciprocateModal
        open={showReciprocate}
        onOpenChange={setShowReciprocate}
        scannedName={extractedData?.full_name}
      />
    </>
  );
}
