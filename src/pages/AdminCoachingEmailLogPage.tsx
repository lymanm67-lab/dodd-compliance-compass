import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppHeader } from "@/components/AppHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Loader2, RefreshCw, Send, AlertTriangle, CheckCircle2, Clock, Ban } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface LogRow {
  message_id: string;
  template_name: string;
  recipient_email: string;
  status: string;
  error_message: string | null;
  created_at: string;
}

const statusMeta: Record<string, { color: string; icon: any; label: string }> = {
  sent: { color: "bg-emerald-500/15 text-emerald-700 border-emerald-300", icon: CheckCircle2, label: "Sent" },
  pending: { color: "bg-amber-500/15 text-amber-700 border-amber-300", icon: Clock, label: "Pending" },
  failed: { color: "bg-red-500/15 text-red-700 border-red-300", icon: AlertTriangle, label: "Failed" },
  dlq: { color: "bg-red-500/15 text-red-700 border-red-300", icon: AlertTriangle, label: "Failed (DLQ)" },
  bounced: { color: "bg-red-500/15 text-red-700 border-red-300", icon: AlertTriangle, label: "Bounced" },
  complained: { color: "bg-orange-500/15 text-orange-700 border-orange-300", icon: AlertTriangle, label: "Complained" },
  suppressed: { color: "bg-muted text-muted-foreground border-border", icon: Ban, label: "Suppressed" },
};

export default function AdminCoachingEmailLogPage() {
  const queryClient = useQueryClient();
  const [resendName, setResendName] = useState("Donika");
  const [resendZoomUrl, setResendZoomUrl] = useState("");

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["coaching-email-log-24h"],
    queryFn: async () => {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from("email_send_log")
        .select("message_id, template_name, recipient_email, status, error_message, created_at")
        .eq("template_name", "coaching-zoom-link")
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;

      // Deduplicate by message_id, keeping latest (first row per id since DESC ordered)
      const seen = new Map<string, LogRow>();
      for (const row of (data || []) as LogRow[]) {
        if (row.message_id && !seen.has(row.message_id)) seen.set(row.message_id, row);
      }
      return Array.from(seen.values());
    },
    refetchInterval: 30000,
  });

  const rows = data || [];
  const counts = {
    total: rows.length,
    sent: rows.filter((r) => r.status === "sent").length,
    failed: rows.filter((r) => ["failed", "dlq", "bounced"].includes(r.status)).length,
    pending: rows.filter((r) => r.status === "pending").length,
    suppressed: rows.filter((r) => r.status === "suppressed").length,
  };

  const resend = useMutation({
    mutationFn: async (recipient: string) => {
      if (!resendZoomUrl.trim()) {
        throw new Error("Enter a Zoom URL above before resending.");
      }
      // Donika's standing coaching time: 11:00 AM CST / 12:00 PM EST
      const isDonika = (resendName || "").trim().toLowerCase().startsWith("donika");
      const { data, error } = await supabase.functions.invoke("send-coaching-reminder", {
        body: {
          client_email: recipient,
          client_name: resendName || "Client",
          zoom_url: resendZoomUrl,
          session_title: "Platform Orientation & Agency Setup",
          session_number: 1,
          session_time_cst: isDonika ? "11:00 AM CST" : undefined,
          session_time_est: isDonika ? "12:00 PM EST" : undefined,
        },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (_d, recipient) => {
      toast({ title: "Resend queued", description: `Email re-sent to ${recipient}` });
      setTimeout(() => queryClient.invalidateQueries({ queryKey: ["coaching-email-log-24h"] }), 1500);
    },
    onError: (e: any) => toast({ title: "Resend failed", description: e.message, variant: "destructive" }),
  });

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="container mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold">Coaching Email Log</h1>
            <p className="text-sm text-muted-foreground">
              Zoom links sent to coaching clients in the last 24 hours.
            </p>
          </div>
          <Button onClick={() => refetch()} disabled={isFetching} variant="outline" size="sm" className="gap-2">
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: "Total", value: counts.total, color: "text-foreground" },
            { label: "Sent", value: counts.sent, color: "text-emerald-600" },
            { label: "Failed", value: counts.failed, color: "text-red-600" },
            { label: "Pending", value: counts.pending, color: "text-amber-600" },
            { label: "Suppressed", value: counts.suppressed, color: "text-muted-foreground" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">{s.label}</p>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Resend settings</CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground">Client name</label>
              <Input value={resendName} onChange={(e) => setResendName(e.target.value)} placeholder="Donika" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Zoom URL (required for resend)</label>
              <Input
                value={resendZoomUrl}
                onChange={(e) => setResendZoomUrl(e.target.value)}
                placeholder="https://us06web.zoom.us/j/..."
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Send history (last 24h)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-12 flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : rows.length === 0 ? (
              <div className="p-12 text-center text-sm text-muted-foreground">
                No coaching Zoom-link emails in the last 24 hours.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>When</TableHead>
                    <TableHead>Error</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => {
                    const meta = statusMeta[r.status] || statusMeta.pending;
                    const Icon = meta.icon;
                    const isFailed = ["failed", "dlq", "bounced"].includes(r.status);
                    return (
                      <TableRow key={r.message_id}>
                        <TableCell className="font-medium">{r.recipient_email}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`gap-1 ${meta.color}`}>
                            <Icon className="h-3 w-3" />
                            {meta.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}
                        </TableCell>
                        <TableCell className="text-xs text-red-600 max-w-[300px] truncate" title={r.error_message || ""}>
                          {r.error_message || "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          {isFailed ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1"
                              disabled={resend.isPending}
                              onClick={() => resend.mutate(r.recipient_email)}
                            >
                              <Send className="h-3 w-3" />
                              Resend
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
