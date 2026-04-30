import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SignaturePad } from "@/components/forms/SignaturePad";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Loader2, FileSignature, ShieldCheck } from "lucide-react";
import { generateBAAPdf } from "@/lib/baa/generateBAAPdf";
import { z } from "zod";

const TEMPLATE_VERSION = "v1.0-2026";

const schema = z.object({
  agencyName: z.string().trim().min(2).max(200),
  signerName: z.string().trim().min(2).max(200),
  signerTitle: z.string().trim().min(2).max(200),
  signerEmail: z.string().trim().email().max(320),
  agencyAddress: z.string().trim().max(500).optional(),
});

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSigned?: () => void;
}

export function BAASignDialog({ open, onOpenChange, onSigned }: Props) {
  const { user } = useAuth();
  const [step, setStep] = useState<"info" | "review" | "sign">("info");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    agencyName: "",
    signerName: "",
    signerTitle: "",
    signerEmail: user?.email || "",
    agencyAddress: "",
  });

  const [method, setMethod] = useState<"typed" | "drawn">("typed");
  const [typedSig, setTypedSig] = useState("");
  const [drawnSig, setDrawnSig] = useState<string | null>(null);
  const [attestation, setAttestation] = useState(false);

  const reset = () => {
    setStep("info");
    setForm({ agencyName: "", signerName: "", signerTitle: "", signerEmail: user?.email || "", agencyAddress: "" });
    setTypedSig("");
    setDrawnSig(null);
    setAttestation(false);
    setMethod("typed");
  };

  const handleSubmitInfo = () => {
    const result = schema.safeParse(form);
    if (!result.success) {
      toast.error(result.error.errors[0]?.message || "Please complete all required fields");
      return;
    }
    setStep("review");
  };

  const sigValid =
    method === "typed" ? typedSig.trim().length >= 2 : drawnSig !== null;

  const handleSign = async () => {
    if (!user) {
      toast.error("You must be signed in to sign a BAA");
      return;
    }
    if (!attestation || !sigValid) return;

    setSubmitting(true);
    try {
      const signedAt = new Date();
      const signatureData = method === "typed" ? typedSig.trim() : drawnSig!;

      // Best-effort capture of signer IP for the audit trail (non-blocking on failure)
      let capturedIp: string | null = null;
      try {
        const ipRes = await fetch("https://api.ipify.org?format=json", { cache: "no-store" });
        if (ipRes.ok) {
          const ipJson = await ipRes.json();
          if (typeof ipJson?.ip === "string") capturedIp = ipJson.ip.slice(0, 64);
        }
      } catch { /* ignore — IP is optional */ }

      // Generate PDF
      const pdfBlob = await generateBAAPdf({
        agencyName: form.agencyName,
        signerName: form.signerName,
        signerTitle: form.signerTitle,
        signerEmail: form.signerEmail,
        agencyAddress: form.agencyAddress || undefined,
        signatureMethod: method,
        signatureData,
        signedAt,
        templateVersion: TEMPLATE_VERSION,
      });

      // Upload to storage: <user_id>/<timestamp>-baa.pdf
      const fileName = `${user.id}/${signedAt.getTime()}-baa.pdf`;
      const { error: uploadErr } = await supabase.storage
        .from("baa-agreements")
        .upload(fileName, pdfBlob, { contentType: "application/pdf", upsert: false });
      if (uploadErr) throw uploadErr;

      // Insert DB record
      const { data: inserted, error: insertErr } = await supabase
        .from("baa_agreements")
        .insert({
          user_id: user.id,
          agency_name: form.agencyName,
          signer_name: form.signerName,
          signer_title: form.signerTitle,
          signer_email: form.signerEmail,
          agency_address: form.agencyAddress || null,
          signature_method: method,
          signature_data: signatureData,
          attestation_accepted: true,
          signed_at: signedAt.toISOString(),
          pdf_path: fileName,
          status: "signed",
          template_version: TEMPLATE_VERSION,
          user_agent: navigator.userAgent.slice(0, 500),
          ip_address: capturedIp,
        })
        .select()
        .single();
      if (insertErr) throw insertErr;

      // Fire-and-forget email notification (don't block on failure)
      try {
        await supabase.functions.invoke("send-transactional-email", {
          body: {
            templateName: "baa-signed-confirmation",
            recipientEmail: form.signerEmail,
            idempotencyKey: `baa-signed-${inserted.id}`,
            templateData: {
              signerName: form.signerName,
              signerEmail: form.signerEmail,
              agencyName: form.agencyName,
              agreementId: inserted.id,
              signedAt: signedAt.toISOString(),
              countersignedAt: signedAt.toISOString(),
              countersignedBy: "FocusOS — Focused Driven Compliance Advisors, LLC",
            },
          },
        });
      } catch (e) {
        console.warn("BAA email notification failed (non-fatal)", e);
      }

      toast.success("BAA signed successfully", {
        description: "A copy has been saved to your account.",
      });
      onSigned?.();
      onOpenChange(false);
      setTimeout(reset, 300);
    } catch (e: any) {
      console.error(e);
      toast.error("Failed to sign BAA", { description: e?.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setTimeout(reset, 300); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSignature className="h-5 w-5 text-blue-600" />
            Sign Business Associate Agreement
          </DialogTitle>
          <DialogDescription>
            HIPAA-required contract between your agency and FocusOS. Stored electronically and downloadable as PDF.
          </DialogDescription>
        </DialogHeader>

        {step === "info" && (
          <div className="space-y-4 overflow-y-auto pr-1">
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <Label htmlFor="agencyName">Agency / Provider Name *</Label>
                <Input id="agencyName" value={form.agencyName} maxLength={200}
                  onChange={(e) => setForm((f) => ({ ...f, agencyName: e.target.value }))}
                  placeholder="Acme HCBS Services LLC" />
              </div>
              <div>
                <Label htmlFor="signerName">Authorized Signer Name *</Label>
                <Input id="signerName" value={form.signerName} maxLength={200}
                  onChange={(e) => setForm((f) => ({ ...f, signerName: e.target.value }))}
                  placeholder="Jane Doe" />
              </div>
              <div>
                <Label htmlFor="signerTitle">Title *</Label>
                <Input id="signerTitle" value={form.signerTitle} maxLength={200}
                  onChange={(e) => setForm((f) => ({ ...f, signerTitle: e.target.value }))}
                  placeholder="Owner / Administrator" />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="signerEmail">Signer Email *</Label>
                <Input id="signerEmail" type="email" value={form.signerEmail} maxLength={320}
                  onChange={(e) => setForm((f) => ({ ...f, signerEmail: e.target.value }))} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="agencyAddress">Agency Address (optional)</Label>
                <Textarea id="agencyAddress" value={form.agencyAddress} maxLength={500} rows={2}
                  onChange={(e) => setForm((f) => ({ ...f, agencyAddress: e.target.value }))}
                  placeholder="123 Main St, Columbus, OH 43215" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button onClick={handleSubmitInfo}>Continue to Review</Button>
            </DialogFooter>
          </div>
        )}

        {step === "review" && (
          <>
            <ScrollArea className="flex-1 max-h-[55vh] border rounded-md p-4 text-sm leading-relaxed bg-muted/20">
              <h3 className="font-bold text-base mb-2">Business Associate Agreement</h3>
              <p className="text-muted-foreground mb-3">
                Between <strong>FocusOS</strong> (Business Associate) and <strong>{form.agencyName}</strong> (Covered Entity).
              </p>
              <div className="space-y-3">
                <p><strong>1. Permitted Uses.</strong> Business Associate may use or disclose PHI only as necessary to perform services under the FocusOS Subscription Agreement, as required by law, or as Covered Entity authorizes in writing.</p>
                <p><strong>2. Safeguards.</strong> Business Associate implements administrative, physical, and technical safeguards (AES-256 at rest, TLS 1.3 in transit, RBAC, audit logging) per 45 C.F.R. §§ 164.308, 164.310, 164.312.</p>
                <p><strong>3. Subcontractors.</strong> Each subprocessor (Supabase, Resend, Stripe, Google Cloud AI with PHI redaction) is bound by an equivalent BAA.</p>
                <p><strong>4. Breach Notification.</strong> Business Associate will notify Covered Entity of any Breach of Unsecured PHI without unreasonable delay and within 60 days of Discovery.</p>
                <p><strong>5. Access & Amendment.</strong> Business Associate will make PHI available within 15 business days of a written request to support Covered Entity's compliance with §§ 164.524, 164.526, 164.528.</p>
                <p><strong>6. Term & Termination.</strong> Effective on Signature Date; terminates with the underlying Subscription Agreement. PHI returned or destroyed within 30 days of termination.</p>
                <p><strong>7. Governing Law.</strong> Ohio law. E-SIGN Act and Ohio UETA — electronic signature equivalent to handwritten.</p>
                <p className="text-xs text-muted-foreground italic">The downloaded PDF contains the full 10-section legal text including Definitions, Indemnification, and Internal Practices clauses.</p>
              </div>
            </ScrollArea>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setStep("info")}>Back</Button>
              <Button onClick={() => setStep("sign")}>I Understand — Continue to Sign</Button>
            </DialogFooter>
          </>
        )}

        {step === "sign" && (
          <div className="space-y-4 overflow-y-auto pr-1">
            <div className="rounded-lg border bg-muted/30 p-3 text-xs">
              <div className="flex items-center gap-2 font-semibold mb-1">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                Signing as
              </div>
              <p>{form.signerName}, {form.signerTitle}</p>
              <p className="text-muted-foreground">{form.agencyName} — {form.signerEmail}</p>
            </div>

            <Tabs value={method} onValueChange={(v) => setMethod(v as "typed" | "drawn")}>
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="typed">Type Name</TabsTrigger>
                <TabsTrigger value="drawn">Draw Signature</TabsTrigger>
              </TabsList>
              <TabsContent value="typed" className="space-y-2 pt-3">
                <Label htmlFor="typedSig">Type your full legal name</Label>
                <Input id="typedSig" value={typedSig} maxLength={200}
                  onChange={(e) => setTypedSig(e.target.value)}
                  className="font-serif italic text-xl h-14" placeholder="Jane Doe" />
                <p className="text-[11px] text-muted-foreground">
                  Valid under the federal E-SIGN Act and Ohio Uniform Electronic Transactions Act.
                </p>
              </TabsContent>
              <TabsContent value="drawn" className="pt-3">
                <SignaturePad value={drawnSig} onChange={setDrawnSig} />
              </TabsContent>
            </Tabs>

            <label className="flex items-start gap-2 text-sm cursor-pointer">
              <Checkbox checked={attestation} onCheckedChange={(c) => setAttestation(c === true)} className="mt-0.5" />
              <span className="text-muted-foreground leading-relaxed">
                I am authorized to bind <strong className="text-foreground">{form.agencyName}</strong> to this Business Associate Agreement.
                I have reviewed the full BAA terms and accept them as a legally binding electronic agreement.
              </span>
            </label>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setStep("review")} disabled={submitting}>Back</Button>
              <Button onClick={handleSign} disabled={!attestation || !sigValid || submitting}
                className="bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700">
                {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FileSignature className="h-4 w-4 mr-2" />}
                Sign & Save BAA
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
