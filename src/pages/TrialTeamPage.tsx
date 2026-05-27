import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useTrialAccess } from "@/hooks/useTrialAccess";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Sparkles, Clock, Trash2, Smartphone, Copy, Mail, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { Navigate } from "react-router-dom";

type Member = {
  id: string;
  invited_email: string;
  role: string;
  joined_at: string | null;
};

export default function TrialTeamPage() {
  const t = useTrialAccess();
  const [members, setMembers] = useState<Member[]>([]);
  const [emails, setEmails] = useState("");
  const [inviting, setInviting] = useState(false);
  const [converting, setConverting] = useState(false);

  const loadMembers = async () => {
    if (!t.trialId) return;
    const { data } = await supabase
      .from("enterprise_trial_members")
      .select("id, invited_email, role, joined_at")
      .eq("trial_id", t.trialId)
      .order("created_at", { ascending: true });
    setMembers((data as Member[]) ?? []);
  };

  useEffect(() => { loadMembers(); }, [t.trialId]);

  if (t.loading) return <div className="p-8">Loading…</div>;
  if (!t.isTrialUser && !t.trialExpired) return <Navigate to="/" replace />;
  if (!t.isTrialOwner) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center">
        <Card><CardContent className="p-8">
          <h2 className="text-xl font-bold mb-2">Owner-only</h2>
          <p className="text-muted-foreground">Only the trial owner can manage team members.</p>
        </CardContent></Card>
      </div>
    );
  }

  const invite = async () => {
    const list = emails.split(/[\s,;]+/).map((e) => e.trim()).filter(Boolean);
    if (list.length === 0) return toast.error("Enter at least one email");
    setInviting(true);
    try {
      const { data: sess } = await supabase.auth.getSession();
      const { data, error } = await supabase.functions.invoke("invite-trial-member", {
        body: { emails: list },
        headers: { Authorization: `Bearer ${sess.session?.access_token}` },
      });
      if (error) throw error;
      const failed = ((data as any)?.results ?? []).filter((r: any) => !r.ok);
      if (failed.length) toast.warning(`${failed.length} failed`);
      else toast.success("Invites sent");
      setEmails("");
      loadMembers();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally { setInviting(false); }
  };

  const remove = async (id: string) => {
    if (!confirm("Remove this member?")) return;
    const { error } = await supabase.from("enterprise_trial_members").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Removed"); loadMembers(); }
  };

  const convert = async () => {
    setConverting(true);
    try {
      const { data: sess } = await supabase.auth.getSession();
      const { data, error } = await supabase.functions.invoke("convert-trial-to-paid", {
        headers: { Authorization: `Bearer ${sess.session?.access_token}` },
      });
      if (error) throw error;
      if ((data as any)?.url) window.open((data as any).url, "_blank");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally { setConverting(false); }
  };

  return (
    <>
      <Helmet><title>Trial team — FocusOS™</title></Helmet>
      <div className="max-w-3xl mx-auto p-6 space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Users className="text-teal-600" /> Trial Team
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Sparkles className="w-4 h-4" />{t.agencyName}</span>
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{t.daysRemaining} days left</span>
            <span>{members.length} members</span>
          </div>
        </header>

        <Card className="border-teal-200 bg-teal-50/40">
          <CardContent className="p-4 text-sm">
            <strong>Unlimited seats</strong> during your 15-day trial — invite as many teammates as you want.
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="font-bold">Invite teammates</h2>
            <Textarea
              placeholder="Paste emails separated by commas, spaces, or newlines"
              rows={4}
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
            />
            <Button onClick={invite} disabled={inviting}>
              {inviting ? "Sending…" : "Send invites"}
            </Button>
          </CardContent>
        </Card>

        <ShareInstallCard agencyName={t.agencyName ?? "our team"} />


        <Card>
          <CardContent className="p-6">
            <h2 className="font-bold mb-3">Members</h2>
            <div className="space-y-2">
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between border rounded p-3">
                  <div>
                    <div className="font-medium">{m.invited_email}</div>
                    <div className="text-xs text-muted-foreground">
                      {m.role} {m.joined_at ? "· joined" : "· invited"}
                    </div>
                  </div>
                  {m.role !== "owner" && (
                    <Button size="sm" variant="ghost" onClick={() => remove(m.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-300 bg-amber-50/40">
          <CardContent className="p-6 space-y-3">
            <h2 className="font-bold">Convert to paid Enterprise</h2>
            <p className="text-sm text-muted-foreground">
              Lock in your team's access before the trial ends. Conversion preserves all your trial data and team members.
            </p>
            <div className="flex gap-2">
              <Button onClick={convert} disabled={converting}>
                {converting ? "Loading…" : "Upgrade now"}
              </Button>
              <Button asChild variant="outline">
                <a href="mailto:info@focuseddriven.com?subject=Enterprise%20conversion">Talk to sales</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function ShareInstallCard({ agencyName }: { agencyName: string }) {
  const installUrl = "https://focusosapp.com";
  const message =
    `You've been added to ${agencyName}'s FocusOS workspace.\n\n` +
    `Install the app on your phone:\n` +
    `1. Open this link on your phone: ${installUrl}\n` +
    `2. iPhone: tap Share → "Add to Home Screen"\n` +
    `   Android: tap the menu → "Install app" or "Add to Home Screen"\n` +
    `3. Sign in with the email your owner invited.\n\n` +
    `Questions? info@focuseddriven.com`;

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied`);
    } catch {
      toast.error("Copy failed");
    }
  };

  const subject = encodeURIComponent(`Install the FocusOS app — ${agencyName}`);
  const body = encodeURIComponent(message);
  const sms = encodeURIComponent(message);

  return (
    <Card className="border-blue-200 bg-blue-50/40">
      <CardContent className="p-6 space-y-3">
        <h2 className="font-bold flex items-center gap-2 text-slate-900">
          <Smartphone className="w-5 h-5 text-blue-600" /> Share install link with employees
        </h2>
        <p className="text-sm text-slate-700">
          Send your team a one-tap link to install FocusOS on their phone (iPhone or Android).
          They'll add it to their home screen and sign in with their invited email.
        </p>
        <div className="flex items-center gap-2 bg-white border rounded p-2 text-sm font-mono text-slate-800 overflow-x-auto">
          {installUrl}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => copy(installUrl, "Link")}>
            <Copy className="w-4 h-4 mr-1" /> Copy link
          </Button>
          <Button size="sm" variant="outline" onClick={() => copy(message, "Message")}>
            <Copy className="w-4 h-4 mr-1" /> Copy message
          </Button>
          <Button size="sm" variant="outline" asChild>
            <a href={`mailto:?subject=${subject}&body=${body}`}>
              <Mail className="w-4 h-4 mr-1" /> Email
            </a>
          </Button>
          <Button size="sm" variant="outline" asChild>
            <a href={`sms:?&body=${sms}`}>
              <MessageSquare className="w-4 h-4 mr-1" /> Text
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
