import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Loader2, X, Upload, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ConvertToTemplateDialog } from "./ConvertToTemplateDialog";

type FormType = "hpc" | "transport" | "mar";

interface Props {
  formType: FormType;
  onParsed: (parsed: any) => void;
  label?: string;
}

const SUGGESTED: Record<FormType, string> = {
  hpc: "HPC Service Delivery Log",
  transport: "Transportation Trip Log",
  mar: "Medication Administration Record",
};

const fileToBase64 = (f: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(f);
  });

export function ScanFormButton({ formType, onParsed, label = "Scan paper form" }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [convertOpen, setConvertOpen] = useState(false);
  const [lastImage, setLastImage] = useState<string | null>(null);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const startCamera = async (mode: "environment" | "user") => {
    setCameraError(null);
    try {
      stopStream();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: mode }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch (e) {
      setCameraError((e as Error).message || "Camera unavailable");
    }
  };

  useEffect(() => {
    if (open) startCamera(facingMode);
    return () => stopStream();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, facingMode]);

  const sendToOcr = async (imageBase64: string) => {
    setBusy(true);
    setLastImage(imageBase64);
    try {
      const { data, error } = await supabase.functions.invoke("zions-form-ocr", {
        body: { imageBase64, formType },
      });
      if (error) throw error;
      if (!data?.parsed) {
        toast.warning("Could not read that form clearly — try a sharper photo.");
        // Still offer to save as a fillable template
        setOpen(false);
        setConvertOpen(true);
        return;
      }
      onParsed(data.parsed);
      toast.success("Form scanned — review and save.");
      setOpen(false);
      // Offer to save the original form as a reusable fillable template
      setConvertOpen(true);
    } catch (e) {
      toast.error("Scan failed: " + (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const capture = async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      toast.error("Camera not ready");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    await sendToOcr(dataUrl);
  };

  const handleFile = async (file: File) => {
    const b64 = await fileToBase64(file);
    await sendToOcr(b64);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        disabled={busy}
        className="gap-2"
        title={label}
      >
        <Camera className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">{label}</span>
        <span className="sm:hidden">Scan</span>
      </Button>

      <Dialog open={open} onOpenChange={(v) => { if (!busy) setOpen(v); }}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden">
          <DialogHeader className="px-4 pt-4">
            <DialogTitle>Scan paper form</DialogTitle>
          </DialogHeader>
          <div className="relative bg-black aspect-video w-full">
            {cameraError ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center gap-3">
                <Camera className="h-8 w-8 opacity-70" />
                <p className="text-sm">Camera unavailable: {cameraError}</p>
                <p className="text-xs opacity-70">You can upload a photo instead.</p>
              </div>
            ) : (
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-contain bg-black"
              />
            )}
            {busy && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white">
                <Loader2 className="h-6 w-6 animate-spin mr-2" /> Reading form…
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 p-4 border-t bg-background">
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFacingMode((m) => (m === "environment" ? "user" : "environment"))}
                disabled={busy || !!cameraError}
              >
                <RefreshCw className="h-4 w-4 mr-1" /> Flip
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileRef.current?.click()}
                disabled={busy}
              >
                <Upload className="h-4 w-4 mr-1" /> Upload
              </Button>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)} disabled={busy}>
                <X className="h-4 w-4 mr-1" /> Cancel
              </Button>
              <Button type="button" onClick={capture} disabled={busy || !!cameraError} className="gap-2">
                <Camera className="h-4 w-4" /> Capture
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConvertToTemplateDialog
        open={convertOpen}
        imageBase64={lastImage}
        suggestedName={SUGGESTED[formType]}
        onClose={() => setConvertOpen(false)}
      />
    </>
  );
}
