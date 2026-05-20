import { useState } from "react";
import { useEmployeeBenefits, BENEFIT_PLAN_TYPES } from "@/hooks/useEmployeeBenefits";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { Plus, Trash2 } from "lucide-react";

const STATUSES = ["active", "pending", "ended", "waived"];

export function BenefitsManager() {
  const { benefits, isLoading, addBenefit, deleteBenefit } = useEmployeeBenefits();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    plan_type: "health", plan_name: "", provider: "", monthly_cost: 0,
    coverage_start: "", coverage_end: "", status: "active", notes: "",
  });

  if (isLoading) return <InlineLoadingState message="Loading benefits..." />;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg">Benefits Enrollment</CardTitle>
          <CardDescription>Track active health, dental, retirement, and other benefit plans</CardDescription>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="h-3 w-3 mr-1" />Add Benefit</Button></DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Add Benefit Plan</DialogTitle></DialogHeader>
            <div className="space-y-3 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Plan Type</Label>
                  <Select value={form.plan_type} onValueChange={(v) => setForm({ ...form, plan_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{BENEFIT_PLAN_TYPES.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Status</Label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>Plan Name</Label><Input value={form.plan_name} onChange={(e) => setForm({ ...form, plan_name: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Provider</Label><Input value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })} /></div>
                <div><Label>Monthly Cost ($)</Label><Input type="number" step="0.01" value={form.monthly_cost} onChange={(e) => setForm({ ...form, monthly_cost: +e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Coverage Start</Label><Input type="date" value={form.coverage_start} onChange={(e) => setForm({ ...form, coverage_start: e.target.value })} /></div>
                <div><Label>Coverage End</Label><Input type="date" value={form.coverage_end} onChange={(e) => setForm({ ...form, coverage_end: e.target.value })} /></div>
              </div>
              <div><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            </div>
            <DialogFooter>
              <Button disabled={!form.plan_name || addBenefit.isPending}
                onClick={() => addBenefit.mutate({
                  ...form,
                  provider: form.provider || null,
                  coverage_start: form.coverage_start || null,
                  coverage_end: form.coverage_end || null,
                  notes: form.notes || null,
                }, { onSuccess: () => setOpen(false) })}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {benefits.length === 0 ? (
          <p className="text-sm text-muted-foreground">No benefits enrolled yet.</p>
        ) : (
          <div className="space-y-2">
            {benefits.map((b: any) => (
              <div key={b.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                <div>
                  <div className="font-medium text-sm">
                    {BENEFIT_PLAN_TYPES.find(t => t.id === b.plan_type)?.label || b.plan_type} — {b.plan_name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {b.provider || "—"} • ${Number(b.monthly_cost).toFixed(2)}/mo
                    {b.coverage_start && ` • From ${b.coverage_start}`}
                    {b.coverage_end && ` to ${b.coverage_end}`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={b.status === "active" ? "default" : "outline"}>{b.status}</Badge>
                  <Button size="sm" variant="ghost" onClick={() => deleteBenefit.mutate(b.id)}><Trash2 className="h-3 w-3" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
