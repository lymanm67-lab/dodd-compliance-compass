import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { Mail, MessageSquare, RefreshCw } from "lucide-react";
import { toast } from "sonner";

type Reg = {
  id: string; first_name: string; last_name: string; email: string;
  sms_phone: string | null; sms_opt_in: boolean;
};
type Session = { id: string; title: string; scheduled_at: string; session_number: number };
type ReminderSend = {
  id: string; registration_id: string; session_id: string;
  window_kind: "24h" | "1h"; channel: "email" | "sms"; sent_at: string;
};
type EmailLog = {
  id: string; message_id: string | null; template_name: string;
  recipient_email: string; status: string; error_message: string | null;
  created_at: string;
};

const FUNDED_TEMPLATES = [
  "funded-ready-registration-confirmation",
  "funded-ready-reminder",
  "funded-ready-admin-registration-notify",
  "funded-ready-replay-available",
];

export default function FundedAndReadyRemindersAdminPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [regs, setRegs] = useState<Reg[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [sends, setSends] = useState<ReminderSend[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);

  const [channel, setChannel] = useState<"all" | "email" | "sms">("all");
  const [window, setWindow] = useState<"all" | "24h" | "1h">("all");
  const [sessionFilter, setSessionFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const load = async () => {
    setRefreshing(true);
    const { data: series } = await supabase
      .from("webinar_series" as any).select("id").eq("slug", "funded-and-ready").maybeSingle();
    if (!series) { setLoading(false); setRefreshing(false); return; }
    const seriesId = (series as any).id;

    const [sessRes, regRes, sendRes, logRes] = await Promise.all([
      supabase.from("webinar_sessions" as any).select("id,title,scheduled_at,session_number").eq("series_id", seriesId).order("scheduled_at"),
      supabase.from("webinar_series_registrations" as any).select("id,first_name,last_name,email,sms_phone,sms_opt_in").eq("series_id", seriesId),
      supabase.from("webinar_reminder_sends" as any).select("*").order("sent_at", { ascending: false }).limit(2000),
      supabase.from("email_send_log" as any).select("*").in("template_name", FUNDED_TEMPLATES).order("created_at", { ascending: false }).limit(2000),
    ]);

    setSessions((sessRes.data as any) || []);
    setRegs((regRes.data as any) || []);
    setSends((sendRes.data as any) || []);
    setEmailLogs((logRes.data as any) || []);
    setLoading(false);
    setRefreshing(false);
  };
  useEffect(() => { load(); }, []);

  const regById = useMemo(() => new Map(regs.map(r => [r.id, r])), [regs]);
  const sessionById = useMemo(() => new Map(sessions.map(s => [s.id, s])), [sessions]);

  // Dedup email logs by message_id (latest status)
  const latestEmailByKey = useMemo(() => {
    const m = new Map<string, EmailLog>();
    for (const row of emailLogs) {
      if (!row.message_id) continue;
      if (!m.has(row.message_id)) m.set(row.message_id, row);
    }
    return m;
  }, [emailLogs]);

  // Build unified rows: each webinar_reminder_sends entry + its idempotency key + email status if email
  const rows = useMemo(() => {
    return sends
      .filter(s => channel === "all" || s.channel === channel)
      .filter(s => window === "all" || s.window_kind === window)
      .filter(s => sessionFilter === "all" || s.session_id === sessionFilter)
      .map(s => {
        const reg = regById.get(s.registration_id);
        const sess = sessionById.get(s.session_id);
        const idemKey = `funded-ready-${s.window_kind}-${s.session_id}-${s.registration_id}`;
        const emailRow = s.channel === "email" ? latestEmailByKey.get(idemKey) : null;
        return {
          ...s,
          reg, sess, idemKey,
          status: s.channel === "email" ? (emailRow?.status ?? "sent") : "sent",
          error: emailRow?.error_message ?? null,
          recipient: s.channel === "email" ? reg?.email : reg?.sms_phone,
        };
      })
      .filter(r => {
        if (!search) return true;
        const q = search.toLowerCase();
        return (
          (r.reg?.email || "").toLowerCase().includes(q) ||
          (r.reg?.first_name || "").toLowerCase().includes(q) ||
          (r.reg?.last_name || "").toLowerCase().includes(q) ||
          (r.recipient || "").toLowerCase().includes(q) ||
          (r.idemKey || "").toLowerCase().includes(q)
        );
      });
  }, [sends, channel, window, sessionFilter, search, regById, sessionById, latestEmailByKey]);

  // Confirmation/admin emails (not session-bound) listed separately
  const otherEmails = useMemo(() => {
    return emailLogs
      .filter(e => e.template_name !== "funded-ready-reminder")
      .filter(e => !e.message_id || !latestEmailByKey.get(e.message_id) || latestEmailByKey.get(e.message_id)!.id === e.id)
      .filter(e => {
        if (!search) return true;
        const q = search.toLowerCase();
        return (e.recipient_email || "").toLowerCase().includes(q) || (e.message_id || "").toLowerCase().includes(q);
      })
      .slice(0, 200);
  }, [emailLogs, latestEmailByKey, search]);

  const runNow = async () => {
    try {
      setRefreshing(true);
      const { data, error } = await supabase.functions.invoke("funded-and-ready-reminders");
      if (error) throw error;
      toast.success("Reminder job triggered");
      console.log("reminder run:", data);
      await load();
    } catch (e: any) {
      toast.error(e?.message || "Failed to trigger");
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) return <div className="container py-10"><InlineLoadingState message="Loading reminder activity..." /></div>;

  const statusBadge = (status: string) => {
    const variant = status === "sent" ? "default"
      : status === "dlq" || status === "failed" || status === "bounced" ? "destructive"
      : status === "suppressed" ? "secondary"
      : "outline";
    return <Badge variant={variant as any}>{status}</Badge>;
  };

  return (
    <div className="container py-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Funded &amp; Ready — Reminder Activity</h1>
          <p className="text-sm text-muted-foreground">SMS &amp; email reminder attempts, statuses, and idempotency keys.</p>
        </div>
        <Button onClick={runNow} disabled={refreshing} variant="outline">
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
          Run job now &amp; refresh
        </Button>
      </div>

      <div className="grid sm:grid-cols-4 gap-3">
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">Total attempts</div>
          <div className="text-2xl font-bold">{sends.length}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">Email reminders</div>
          <div className="text-2xl font-bold">{sends.filter(s => s.channel === "email").length}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">SMS reminders</div>
          <div className="text-2xl font-bold">{sends.filter(s => s.channel === "sms").length}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">SMS-opted registrants</div>
          <div className="text-2xl font-bold">{regs.filter(r => r.sms_opt_in).length} / {regs.length}</div>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-4 gap-3">
          <Select value={channel} onValueChange={(v: any) => setChannel(v)}>
            <SelectTrigger><SelectValue placeholder="Channel" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All channels</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="sms">SMS</SelectItem>
            </SelectContent>
          </Select>
          <Select value={window} onValueChange={(v: any) => setWindow(v)}>
            <SelectTrigger><SelectValue placeholder="Window" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All windows</SelectItem>
              <SelectItem value="24h">24 hours before</SelectItem>
              <SelectItem value="1h">1 hour before</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sessionFilter} onValueChange={setSessionFilter}>
            <SelectTrigger><SelectValue placeholder="Session" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sessions</SelectItem>
              {sessions.map(s => (
                <SelectItem key={s.id} value={s.id}>#{s.session_number} {s.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input placeholder="Search name, email, phone, key..." value={search} onChange={e => setSearch(e.target.value)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reminder Attempts ({rows.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Window</TableHead>
                <TableHead>Registrant</TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Session</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Idempotency Key</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No reminder attempts yet</TableCell></TableRow>
              )}
              {rows.map(r => (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap text-xs">{new Date(r.sent_at).toLocaleString()}</TableCell>
                  <TableCell>
                    {r.channel === "email"
                      ? <Badge variant="outline"><Mail className="h-3 w-3 mr-1" />Email</Badge>
                      : <Badge variant="outline"><MessageSquare className="h-3 w-3 mr-1" />SMS</Badge>}
                  </TableCell>
                  <TableCell><Badge variant="secondary">{r.window_kind}</Badge></TableCell>
                  <TableCell className="text-sm">
                    {r.reg ? `${r.reg.first_name} ${r.reg.last_name}` : <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="text-xs">{r.recipient || "—"}</TableCell>
                  <TableCell className="text-xs">{r.sess ? `#${r.sess.session_number} ${r.sess.title}` : "—"}</TableCell>
                  <TableCell>
                    {statusBadge(r.status)}
                    {r.error && <div className="text-xs text-destructive mt-1 max-w-[260px] truncate" title={r.error}>{r.error}</div>}
                  </TableCell>
                  <TableCell className="font-mono text-[10px] break-all max-w-[280px]">{r.idemKey}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Other Funded &amp; Ready Emails ({otherEmails.length})</CardTitle>
          <p className="text-xs text-muted-foreground">Confirmation, admin notify, replay — deduped by message_id.</p>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Template</TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Idempotency Key (message_id)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {otherEmails.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No emails yet</TableCell></TableRow>
              )}
              {otherEmails.map(e => (
                <TableRow key={e.id}>
                  <TableCell className="whitespace-nowrap text-xs">{new Date(e.created_at).toLocaleString()}</TableCell>
                  <TableCell className="text-xs">{e.template_name}</TableCell>
                  <TableCell className="text-xs">{e.recipient_email}</TableCell>
                  <TableCell>
                    {statusBadge(e.status)}
                    {e.error_message && <div className="text-xs text-destructive mt-1 max-w-[260px] truncate" title={e.error_message}>{e.error_message}</div>}
                  </TableCell>
                  <TableCell className="font-mono text-[10px] break-all max-w-[280px]">{e.message_id || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
