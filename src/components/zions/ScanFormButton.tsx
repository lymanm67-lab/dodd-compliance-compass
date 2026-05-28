import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type FormType = "hpc" | "transport" | "mar";

interface Props {
  formType: FormType;
  onParsed: (parsed: any) => void;
  label?: string;
}

const fileToBase64 = (f: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(f);
  });

export function ScanFormButton({ formType, onParsed, label = "Scan paper form" }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File) => {
    setBusy(true);
    try {
      const imageBase64 = await fileToBase64(file);
      const { data, error } = await supabase.functions.invoke("zions-form-ocr", {
        body: { imageBase64, formType },
      });
      if (error) throw error;
      if (!data?.parsed) {
        toast.warning("Could not read that form clearly — try a sharper photo.");
        return;
      }
      onParsed(data.parsed);
      toast.success("Form scanned — review and save.");
    } catch (e) {
      toast.error("Scan failed: " + (e as Error).message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="gap-2"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
        {busy ? "Reading…" : label}
      </Button>
    </>
  );
}
