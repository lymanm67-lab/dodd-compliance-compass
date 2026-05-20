import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Send, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function AdminTestTrialEmailPage() {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("Test User");
  const [agencyName, setAgencyName] = useState("Test Agency");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    setSending(true);
    try {
      const trialEnd = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString();
      const { error } = await supabase.functions.invoke("send-transactional-email", {
        body: {
          templateName: "trial-onboarding",
          recipientEmail: email,
          idempotencyKey: `trial-onboarding-test-${Date.now()}`,
          templateData: {
            full_name: fullName,
            agency_name: agencyName,
            magic_link: `${window.location.origin}/auth`,
            trial_end_date: trialEnd,
          },
        },
      });
      if (error) throw error;
      toast.success(`Test trial onboarding email sent to ${email}`);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to send test email");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Link to="/admin/command-center" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Command Center
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-teal-500 to-blue-600 text-white">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <CardTitle>Send Test Trial Onboarding Email</CardTitle>
              <CardDescription>
                Preview the 15-day Pathway to Success email in your inbox
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="email">Recipient email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="agency">Agency name</Label>
              <Input id="agency" value={agencyName} onChange={(e) => setAgencyName(e.target.value)} />
            </div>
          </div>
          <Button onClick={handleSend} disabled={sending} className="w-full">
            <Send className="w-4 h-4 mr-2" />
            {sending ? "Sending..." : "Send Test Email"}
          </Button>
          <p className="text-xs text-muted-foreground">
            Uses the live <code>trial-onboarding</code> template with a 15-day trial end date.
            Magic link points to <code>/auth</code> on this domain.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
