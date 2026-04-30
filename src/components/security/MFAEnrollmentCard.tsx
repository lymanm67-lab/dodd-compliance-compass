import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ShieldCheck, Smartphone, Loader2, KeyRound, Trash2, Info } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Factor = {
  id: string;
  friendly_name?: string | null;
  factor_type: string;
  status: string;
  created_at: string;
};

type EnrollState =
  | { stage: "idle" }
  | { stage: "enrolling"; factorId: string; qrSvg: string; secret: string; uri: string }
  | { stage: "verifying"; factorId: string };

export function MFAEnrollmentCard() {
  const [factors, setFactors] = useState<Factor[]>([]);
  const [loading, setLoading] = useState(true);
  const [enroll, setEnroll] = useState<EnrollState>({ stage: "idle" });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [friendlyName, setFriendlyName] = useState("");

  const loadFactors = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) throw error;
      const all = [...(data?.totp ?? [])] as Factor[];
      setFactors(all);
    } catch (e: any) {
      console.error("Failed to list MFA factors", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFactors();
  }, []);

  const verifiedTotp = factors.find((f) => f.factor_type === "totp" && f.status === "verified");

  const handleStartEnroll = async () => {
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: friendlyName || `Authenticator (${new Date().toLocaleDateString()})`,
      });
      if (error) throw error;
      if (!data) throw new Error("No enrollment data returned");
      setEnroll({
        stage: "enrolling",
        factorId: data.id,
        qrSvg: data.totp.qr_code,
        secret: data.totp.secret,
        uri: data.totp.uri,
      });
    } catch (e: any) {
      const msg = e?.message || "Failed to start MFA enrollment";
      if (/MFA.*disabled|not.*enabled|factor.*not.*enabled/i.test(msg)) {
        toast.error("Authenticator enrollment is ready here, but this backend does not currently expose a TOTP enable switch in Cloud.");
      } else {
        toast.error(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async () => {
    if (enroll.stage !== "enrolling") return;
    if (!/^\d{6}$/.test(code)) {
      toast.error("Enter the 6-digit code from your authenticator app");
      return;
    }
    setBusy(true);
    try {
      const { data: chData, error: chErr } = await supabase.auth.mfa.challenge({
        factorId: enroll.factorId,
      });
      if (chErr) throw chErr;
      const { error: vErr } = await supabase.auth.mfa.verify({
        factorId: enroll.factorId,
        challengeId: chData.id,
        code,
      });
      if (vErr) throw vErr;
      toast.success("Authenticator app enrolled successfully");
      setEnroll({ stage: "idle" });
      setCode("");
      setFriendlyName("");
      await loadFactors();
    } catch (e: any) {
      toast.error(e?.message || "Verification failed — check the code and try again");
    } finally {
      setBusy(false);
    }
  };

  const handleCancelEnroll = async () => {
    if (enroll.stage !== "enrolling") return;
    try {
      await supabase.auth.mfa.unenroll({ factorId: enroll.factorId });
    } catch {
      /* best effort */
    }
    setEnroll({ stage: "idle" });
    setCode("");
  };

  const handleUnenroll = async (factorId: string) => {
    if (!confirm("Remove this authenticator? You'll only have password sign-in afterwards.")) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId });
      if (error) throw error;
      toast.success("Authenticator removed");
      await loadFactors();
    } catch (e: any) {
      toast.error(e?.message || "Failed to remove authenticator");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          Two-Factor Authentication (TOTP)
          {verifiedTotp ? (
            <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white">Enabled</Badge>
          ) : (
            <Badge variant="outline">Optional</Badge>
          )}
        </CardTitle>
        <CardDescription>
          Add a second sign-in step using an authenticator app (Google Authenticator, Authy, 1Password,
          Microsoft Authenticator). Strongly recommended for owners and admins.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Checking enrollment status…
          </div>
        ) : verifiedTotp ? (
          <div className="space-y-3">
            <Alert className="border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <AlertDescription className="text-sm">
                Your account is protected with an authenticator app. You'll be asked for a 6-digit code
                at sign-in.
              </AlertDescription>
            </Alert>
            <div className="space-y-2">
              {factors
                .filter((f) => f.status === "verified")
                .map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <Smartphone className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">
                          {f.friendly_name || "Authenticator"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Enrolled {new Date(f.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleUnenroll(f.id)}
                      disabled={busy}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                ))}
            </div>
          </div>
        ) : enroll.stage === "enrolling" ? (
          <div className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription className="text-sm">
                Scan the QR code with your authenticator app, then enter the 6-digit code it shows.
              </AlertDescription>
            </Alert>
            <div className="flex flex-col items-center gap-3 rounded-lg border bg-white p-4">
              {/* Supabase returns an inline SVG string for the QR */}
              <div
                className="w-48 h-48"
                // eslint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={{ __html: enroll.qrSvg }}
              />
              <details className="text-xs text-muted-foreground">
                <summary className="cursor-pointer">Can't scan? Enter this key manually</summary>
                <code className="mt-2 block break-all rounded bg-muted p-2 font-mono text-foreground">
                  {enroll.secret}
                </code>
              </details>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mfa-code">6-digit code</Label>
              <Input
                id="mfa-code"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                autoComplete="one-time-code"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleVerify} disabled={busy || code.length !== 6}>
                {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <KeyRound className="h-4 w-4 mr-2" />}
                Verify & Enable
              </Button>
              <Button variant="outline" onClick={handleCancelEnroll} disabled={busy}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="mfa-name" className="text-xs">
                Device label (optional)
              </Label>
              <Input
                id="mfa-name"
                placeholder="e.g. iPhone 15 — Authy"
                value={friendlyName}
                onChange={(e) => setFriendlyName(e.target.value)}
                maxLength={60}
              />
            </div>
            <Button onClick={handleStartEnroll} disabled={busy}>
              {busy ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Smartphone className="h-4 w-4 mr-2" />
              )}
              Enable Authenticator App
            </Button>
            <p className="text-xs text-muted-foreground">
              You can remove the authenticator at any time. We recommend installing one of:
              Google Authenticator, Authy, 1Password, or Microsoft Authenticator before enrolling.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
