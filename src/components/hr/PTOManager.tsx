import { useState } from "react";
import { useEmployeePTO, PTO_TYPES } from "@/hooks/useEmployeePTO";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { Plus, Check, X, Edit2 } from "lucide-react";
import { format } from "date-fns";

export function PTOManager() {
  const { balances, requests, isLoading, addRequest, setStatus, upsertBalance } = useEmployeePTO();
  const [reqOpen, setReqOpen] = useState(false);
  const [balOpen, setBalOpen] = useState(false);
  const [reqForm, setReqForm] = useState({ pto_type: "vacation", start_date: "", end_date: "", hours: 8, reason: "" });
  const [balForm, setBalForm] = useState({ pto_type: "vacation", total_hours: 80, used_hours: 0, accrual_rate: 0 });

  if (isLoading) return <InlineLoadingState message="Loading PTO data..." />;

  const statusBadge = (s: string) => {
    const m: Record<string, string> = {
      pending: "bg-amber-100 text-amber-800",
      approved: "bg-emerald-100 text-emerald-800",
      denied: "bg-red-100 text-red-800",
      cancelled: "bg-slate-100 text-slate-700",
    };
    return <Badge className={m[s] || ""}>{s}</Badge>;
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">PTO Balances</CardTitle>
            <CardDescription>Current available, used, and total hours</CardDescription>
          </div>
          <Dialog open={balOpen} onOpenChange={setBalOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline"><Edit2 className="h-3 w-3 mr-1" />Set Balance</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Set PTO Balance</DialogTitle></DialogHeader>
              <div className="space-y-3 py-2">
                <div><Label>Type</Label>
                  <Select value={balForm.pto_type} onValueChange={(v) => setBalForm({ ...balForm, pto_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{PTO_TYPES.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Total Hours</Label><Input type="number" value={balForm.total_hours} onChange={(e) => setBalForm({ ...balForm, total_hours: +e.target.value })} /></div>
                  <div><Label>Used Hours</Label><Input type="number" value={balForm.used_hours} onChange={(e) => setBalForm({ ...balForm, used_hours: +e.target.value })} /></div>
                </div>
                <div><Label>Accrual Rate (hrs/period)</Label><Input type="number" step="0.01" value={balForm.accrual_rate} onChange={(e) => setBalForm({ ...balForm, accrual_rate: +e.target.value })} /></div>
              </div>
              <DialogFooter>
                <Button onClick={() => upsertBalance.mutate(balForm, { onSuccess: () => setBalOpen(false) })} disabled={upsertBalance.isPending}>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {balances.length === 0 ? (
            <p className="text-sm text-muted-foreground">No balances set. Click "Set Balance" to add one.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {balances.map((b: any) => (
                <div key={b.id} className="p-3 rounded-lg border bg-card">
                  <div className="text-xs uppercase text-muted-foreground">{PTO_TYPES.find(t => t.id === b.pto_type)?.label || b.pto_type}</div>
                  <div className="text-2xl font-bold mt-1">{Number(b.available_hours).toFixed(1)}<span className="text-sm font-normal text-muted-foreground"> hrs</span></div>
                  <div className="text-xs text-muted-foreground mt-1">Used {Number(b.used_hours).toFixed(1)} of {Number(b.total_hours).toFixed(1)}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">PTO Requests</CardTitle>
            <CardDescription>Submit and manage time-off requests</CardDescription>
          </div>
          <Dialog open={reqOpen} onOpenChange={setReqOpen}>
            <DialogTrigger asChild><Button size="sm"><Plus className="h-3 w-3 mr-1" />Request</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New PTO Request</DialogTitle></DialogHeader>
              <div className="space-y-3 py-2">
                <div><Label>Type</Label>
                  <Select value={reqForm.pto_type} onValueChange={(v) => setReqForm({ ...reqForm, pto_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{PTO_TYPES.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Start</Label><Input type="date" value={reqForm.start_date} onChange={(e) => setReqForm({ ...reqForm, start_date: e.target.value })} /></div>
                  <div><Label>End</Label><Input type="date" value={reqForm.end_date} onChange={(e) => setReqForm({ ...reqForm, end_date: e.target.value })} /></div>
                </div>
                <div><Label>Hours</Label><Input type="number" value={reqForm.hours} onChange={(e) => setReqForm({ ...reqForm, hours: +e.target.value })} /></div>
                <div><Label>Reason</Label><Textarea value={reqForm.reason} onChange={(e) => setReqForm({ ...reqForm, reason: e.target.value })} /></div>
              </div>
              <DialogFooter>
                <Button disabled={!reqForm.start_date || !reqForm.end_date || addRequest.isPending}
                  onClick={() => addRequest.mutate(reqForm, { onSuccess: () => setReqOpen(false) })}>Submit</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <p className="text-sm text-muted-foreground">No requests yet.</p>
          ) : (
            <div className="space-y-2">
              {requests.map((r: any) => (
                <div key={r.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                  <div>
                    <div className="font-medium text-sm">{PTO_TYPES.find(t => t.id === r.pto_type)?.label || r.pto_type} • {r.hours}h</div>
                    <div className="text-xs text-muted-foreground">{format(new Date(r.start_date), "MMM d")} – {format(new Date(r.end_date), "MMM d, yyyy")}</div>
                    {r.reason && <div className="text-xs text-muted-foreground mt-1">{r.reason}</div>}
                  </div>
                  <div className="flex items-center gap-2">
                    {statusBadge(r.status)}
                    {r.status === "pending" && (
                      <>
                        <Button size="sm" variant="ghost" onClick={() => setStatus.mutate({ id: r.id, status: "approved" })}><Check className="h-3 w-3" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => setStatus.mutate({ id: r.id, status: "denied" })}><X className="h-3 w-3" /></Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
