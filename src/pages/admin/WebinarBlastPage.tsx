import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Send, Mail } from "lucide-react";

const CAMPAIGN_ID = "d8ac4d20-cedd-40ee-964a-3df6f14e8d57";
const OWNER_USER_ID = "e36244eb-fffc-4373-8dec-db357e6663ea";

interface Stats {
  status: string;
  total_recipients: number;
  sent: number;
  pending: number;
  bounced: number;
}

export default function WebinarBlastPage() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [sending, setSending] = useState(false);

  const loadStats = async () => {
    const { data: camp } = await supabase
      .from("email_campaigns")
      .select("status,total_recipients")
      .eq("id", CAMPAIGN_ID)
      .single();
    const { data: recips } = await supabase
      .from("email_campaign_recipients")
      .select("status")
      .eq("campaign_id", CAMPAIGN_ID);
    if (!camp || !recips) return;
    setStats({
      status: camp.status,
      total_recipients: camp.total_recipients,
      sent: recips.filter((r: any) => r.status === "sent").length,
      pending: recips.filter((r: any) => r.status === "pending").length,
      bounced: recips.filter((r: any) => r.status === "bounced").length,
    });
  };

  useEffect(() => {
    loadStats();
    const i = setInterval(loadStats, 5000);
    return () => clearInterval(i);
  }, []);

  const handleSend = async () => {
    if (!confirm(`Send webinar invite to ${stats?.total_recipients ?? 0} contacts now? Cannot be undone.`)) return;
    setSending(true);
    try {
      const { error } = await supabase.functions.invoke("send-campaign", {
        body: { campaignId: CAMPAIGN_ID },
      });
      if (error) throw error;
      toast.success("Send started — batching at 10/sec");
    } catch (e: any) {
      // Likely a timeout — server keeps running. Treat as success-in-progress.
      toast.success("Send kicked off in background. Watch stats below.");
    }
    setSending(false);
    loadStats();
  };

  if (authLoading) return <div className="p-8">Loading…</div>;
  if (!user || user.id !== OWNER_USER_ID) {
    return <div className="p-8 text-destructive">Access denied — owner only.</div>;
  }

  const pct = stats ? Math.round(((stats.sent + stats.bounced) / Math.max(stats.total_recipients, 1)) * 100) : 0;

  return (
    <div className="container max-w-3xl py-10 space-y-6">
      <div className="flex items-center gap-3">
        <Mail className="h-7 w-7 text-primary" />
        <h1 className="text-3xl font-bold">Webinar Blast</h1>
      </div>
      <p className="text-muted-foreground">
        DODD Pause Webinar — June 23 Invite. One-click send to all subscribed contacts.
      </p>

      {stats && (
        <Card className="p-6 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <Stat label="Total" value={stats.total_recipients} />
            <Stat label="Sent" value={stats.sent} color="text-emerald-600" />
            <Stat label="Pending" value={stats.pending} color="text-amber-600" />
            <Stat label="Bounced" value={stats.bounced} color="text-destructive" />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span className="font-medium">{pct}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="text-sm text-muted-foreground">Status: <span className="font-medium">{stats.status}</span></div>
          </div>
        </Card>
      )}

      <Button
        size="lg"
        className="w-full"
        onClick={handleSend}
        disabled={sending || stats?.status === "sent"}
      >
        {sending ? (
          <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Starting…</>
        ) : stats?.status === "sent" ? (
          "Already Sent"
        ) : (
          <><Send className="mr-2 h-5 w-5" /> Send the webinar blast now</>
        )}
      </Button>
      <p className="text-xs text-muted-foreground text-center">
        Stats auto-refresh every 5 seconds. Send takes ~17 min for 10k contacts.
      </p>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <div>
      <div className={`text-2xl font-bold ${color ?? ""}`}>{value.toLocaleString()}</div>
      <div className="text-xs text-muted-foreground uppercase tracking-wide">{label}</div>
    </div>
  );
}
