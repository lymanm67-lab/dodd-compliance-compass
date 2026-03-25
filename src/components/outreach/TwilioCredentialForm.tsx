import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Shield, Eye, EyeOff, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useDemo } from "@/contexts/DemoContext";

export function TwilioCredentialForm() {
  const { toast } = useToast();
  const { isDemoMode } = useDemo();
  const [accountSid, setAccountSid] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (isDemoMode) {
      setSaved(true);
      toast({ title: "Demo Mode", description: "In demo mode, credentials are simulated. In production, they're stored as encrypted backend secrets." });
      return;
    }

    if (!accountSid.startsWith("AC") || accountSid.length < 34) {
      toast({ title: "Invalid Account SID", description: "Account SID should start with 'AC' and be 34 characters.", variant: "destructive" });
      return;
    }
    if (!authToken || authToken.length < 32) {
      toast({ title: "Invalid Auth Token", description: "Auth Token should be at least 32 characters.", variant: "destructive" });
      return;
    }
    if (!phoneNumber.startsWith("+") || phoneNumber.length < 11) {
      toast({ title: "Invalid Phone Number", description: "Phone number must be in E.164 format (e.g., +15551234567).", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.functions.invoke("store-twilio-credentials", {
        body: { accountSid, authToken, phoneNumber },
      });
      if (error) throw error;
      setSaved(true);
      setAuthToken("");
      toast({ title: "Credentials saved securely", description: "Your Twilio credentials have been encrypted and stored. SMS and voice calls are now enabled." });
    } catch (err: any) {
      toast({ title: "Error saving credentials", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border-orange-500/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" /> Twilio Credentials
          {saved && <Badge className="bg-green-500/20 text-green-400 gap-1"><CheckCircle2 className="h-3 w-3" /> Connected</Badge>}
        </CardTitle>
        <CardDescription>
          Your credentials are encrypted and stored as secure backend environment variables. They are never exposed to the browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isDemoMode && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
            <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-muted-foreground">
              <strong>Demo Mode:</strong> Credentials entered here are simulated and not actually stored. Switch to live mode to configure real Twilio integration.
            </p>
          </div>
        )}

        <div className="space-y-3">
          <div>
            <Label htmlFor="account-sid">Account SID</Label>
            <Input
              id="account-sid"
              placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              value={accountSid}
              onChange={e => setAccountSid(e.target.value)}
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground mt-1">Found on your Twilio Console dashboard. Starts with "AC".</p>
          </div>

          <div>
            <Label htmlFor="auth-token">Auth Token</Label>
            <div className="relative">
              <Input
                id="auth-token"
                type={showToken ? "text" : "password"}
                placeholder="Your Twilio Auth Token"
                value={authToken}
                onChange={e => setAuthToken(e.target.value)}
                className="font-mono text-sm pr-10"
              />
              <button
                type="button"
                onClick={() => setShowToken(!showToken)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Click the eye icon in Twilio Console to reveal. This is sensitive — treat it like a password.</p>
          </div>

          <div>
            <Label htmlFor="phone-number">Twilio Phone Number</Label>
            <Input
              id="phone-number"
              placeholder="+15551234567"
              value={phoneNumber}
              onChange={e => setPhoneNumber(e.target.value)}
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground mt-1">E.164 format. This is the number leads will see when receiving SMS and calls.</p>
          </div>
        </div>

        <div className="flex items-start gap-2 p-3 rounded-lg bg-muted">
          <Shield className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
          <div className="text-xs text-muted-foreground space-y-1">
            <p><strong>How are my credentials stored?</strong></p>
            <ul className="list-disc list-inside space-y-0.5">
              <li>Encrypted and stored as backend environment variables</li>
              <li>Never visible in your browser or client-side code</li>
              <li>Only accessible by the outreach backend functions</li>
              <li>You can update or rotate them at any time</li>
            </ul>
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={saving || (!accountSid && !isDemoMode)}
          className="w-full gap-2"
        >
          {saving ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
          ) : saved ? (
            <><CheckCircle2 className="h-4 w-4" /> Credentials Saved</>
          ) : (
            <><Shield className="h-4 w-4" /> Save Credentials Securely</>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
