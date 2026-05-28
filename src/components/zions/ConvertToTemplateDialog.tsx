import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, FileText, Library } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { saveTemplate } from "@/lib/zions/formTemplates";

interface Props {
  open: boolean;
  imageBase64: string | null;
  suggestedName?: string;
  onClose: () => void;
  onSaved?: () => void;
}

export function ConvertToTemplateDialog({ open, imageBase64, suggestedName, onClose, onSaved }: Props) {
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(suggestedName ?? "");
  const [stage, setStage] = useState<"ask" | "naming">("ask");

  const reset = () => { setStage("ask"); setName(suggestedName ?? ""); setBusy(false); };
  const close = () => { reset(); onClose(); };

  const convert = async () => {
    if (!imageBase64) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("zions-form-to-template", {
        body: { imageBase64 },
      });
      if (error) throw error;
      if (!data?.template?.fields?.length) {
        toast.warning(data?.error || "Could not detect fields. Try a clearer photo.");
        setBusy(false);
        return;
      }
      const finalName = name.trim() || data.template.name || "Untitled form";
      saveTemplate({
        name: finalName,
        description: data.template.description ?? null,
        fields: data.template.fields,
        source_image: imageBase64,
      });
      toast.success(`Saved "${finalName}" to your Forms Library.`);
      onSaved?.();
      close();
    } catch (e) {
      toast.error("Conversion failed: " + (e as Error).message);
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!busy && !v) close(); }}>
      <DialogContent className="max-w-md">
        {stage === "ask" ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Library className="h-5 w-5 text-amber-500" /> Save this form to your library?
              </DialogTitle>
              <DialogDescription>
                Convert this uploaded paper form into an editable, fillable form so you can reuse it
                next time without re-uploading.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:gap-2">
              <Button variant="outline" onClick={close} disabled={busy}>Not now</Button>
              <Button onClick={() => setStage("naming")} disabled={busy} className="gap-2">
                <FileText className="h-4 w-4" /> Yes, convert it
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Name this form template</DialogTitle>
              <DialogDescription>
                We'll use AI to detect each field on the page and create a fillable version.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 py-2">
              <Label htmlFor="tpl-name">Template name</Label>
              <Input
                id="tpl-name"
                placeholder="e.g. Monthly Vehicle Inspection"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={busy}
              />
            </div>
            <DialogFooter className="gap-2 sm:gap-2">
              <Button variant="outline" onClick={close} disabled={busy}>Cancel</Button>
              <Button onClick={convert} disabled={busy} className="gap-2">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Library className="h-4 w-4" />}
                {busy ? "Converting…" : "Convert & save"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
