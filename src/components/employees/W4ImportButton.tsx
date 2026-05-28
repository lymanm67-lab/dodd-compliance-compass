import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FileUp, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface W4ExtractedData {
  firstName?: string;
  middleInitial?: string;
  lastName?: string;
  ssnMasked?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  filingStatus?: string;
  multipleJobs?: boolean;
  dependentsAmount?: number;
  otherIncome?: number;
  deductions?: number;
  extraWithholding?: number;
  signatureDate?: string;
  confidence?: number;
}

interface Props {
  onExtracted: (data: W4ExtractedData) => void;
}

export function W4ImportButton({ onExtracted }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = async (file: File) => {
    if (!file) return;
    setLoading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const { data, error } = await supabase.functions.invoke("parse-w4", {
        body: { imageBase64: base64 },
      });

      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || "Failed to parse W-4");

      onExtracted(data.data as W4ExtractedData);
      toast.success("W-4 imported — fields populated. Please review before saving.");
    } catch (err: any) {
      console.error("W-4 import error:", err);
      toast.error(err?.message || "Could not parse W-4");
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
        disabled={loading}
      >
        {loading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <FileUp className="h-4 w-4 mr-1" />}
        {loading ? "Reading W-4…" : "Import W-4"}
      </Button>
    </>
  );
}
