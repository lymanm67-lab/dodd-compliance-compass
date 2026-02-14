import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useEvidenceRequirements, EvidenceRequirement } from "@/hooks/useEvidenceRequirements";
import { useGoldenLibrary } from "@/hooks/useGoldenLibrary";
import { ClipboardList, Plus, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useMemo } from "react";

const ruleAreaOptions = [
  "Staff Training & Certifications",
  "Incident Reporting (MUI)",
  "Person-Centered Planning",
  "Individual Rights & Dignity",
  "Health & Safety",
  "Documentation & Records",
  "Billing & Claims",
  "Medication Administration",
  "Background Checks",
  "Transportation",
];

const frequencyOptions = ["daily", "weekly", "monthly", "quarterly", "semi-annual", "annual", "per-event", "ongoing"];

export function DigitalLaborEvidenceRequirements() {
  const { requirements, loading, createRequirement, updateRequirement } = useEvidenceRequirements();
  const { items: libraryItems } = useGoldenLibrary();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filterArea, setFilterArea] = useState("all");
  const [form, setForm] = useState({
    title: "",
    description: "",
    rule_area: ruleAreaOptions[0],
    rule_reference: "",
    program_type: "all",
    required_frequency: "annual",
    evidence_type: "document",
    golden_library_item_id: "",
  });

  const handleCreate = async () => {
    if (!form.title.trim()) { toast.error("Title is required"); return; }
    try {
      await createRequirement({
        title: form.title.trim(),
        description: form.description.trim() || null,
        rule_area: form.rule_area,
        rule_reference: form.rule_reference.trim() || null,
        program_type: form.program_type,
        required_frequency: form.required_frequency,
        evidence_type: form.evidence_type,
        golden_library_item_id: form.golden_library_item_id || null,
      });
      toast.success("Evidence requirement created");
      setDialogOpen(false);
      setForm({ title: "", description: "", rule_area: ruleAreaOptions[0], rule_reference: "", program_type: "all", required_frequency: "annual", evidence_type: "document", golden_library_item_id: "" });
    } catch (err: any) {
      toast.error(err.message || "Failed to create");
    }
  };

  const filtered = requirements.filter(r => {
    if (filterArea !== "all" && r.rule_area !== filterArea) return false;
    return true;
  });

  const grouped = useMemo(() => {
    const groups: Record<string, EvidenceRequirement[]> = {};
    for (const req of filtered) {
      if (!groups[req.rule_area]) groups[req.rule_area] = [];
      groups[req.rule_area].push(req);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  if (loading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 items-center">
          <Select value={filterArea} onValueChange={setFilterArea}>
            <SelectTrigger className="w-[220px]"><SelectValue placeholder="Rule Area" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Rule Areas</SelectItem>
              {ruleAreaOptions.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
            </SelectContent>
          </Select>
          <Badge variant="outline" className="h-9 px-3 flex items-center">{filtered.length} requirements</Badge>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1.5"><Plus className="h-4 w-4" /> Add Requirement</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Add Evidence Requirement</DialogTitle></DialogHeader>
            <div className="space-y-3 mt-2">
              <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Annual CPR Certification" /></div>
              <div><Label>Description</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Rule Area</Label>
                  <Select value={form.rule_area} onValueChange={v => setForm(f => ({ ...f, rule_area: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{ruleAreaOptions.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Rule Reference</Label><Input value={form.rule_reference} onChange={e => setForm(f => ({ ...f, rule_reference: e.target.value }))} placeholder="OAC 5123:2-2-01" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Frequency</Label>
                  <Select value={form.required_frequency} onValueChange={v => setForm(f => ({ ...f, required_frequency: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{frequencyOptions.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Evidence Type</Label>
                  <Select value={form.evidence_type} onValueChange={v => setForm(f => ({ ...f, evidence_type: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="document">Document</SelectItem>
                      <SelectItem value="certification">Certification</SelectItem>
                      <SelectItem value="training_record">Training Record</SelectItem>
                      <SelectItem value="assessment">Assessment</SelectItem>
                      <SelectItem value="log_entry">Log Entry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {libraryItems.filter(i => i.status === "approved").length > 0 && (
                <div>
                  <Label>Linked Template (Golden Library)</Label>
                  <Select value={form.golden_library_item_id} onValueChange={v => setForm(f => ({ ...f, golden_library_item_id: v }))}>
                    <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None</SelectItem>
                      {libraryItems.filter(i => i.status === "approved").map(i => (
                        <SelectItem key={i.id} value={i.id}>{i.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <Button onClick={handleCreate} className="w-full">Create Requirement</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {filtered.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <ClipboardList className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="font-medium">No evidence requirements defined</p>
            <p className="text-sm text-muted-foreground mt-1">Add what's required for each rule area to power completeness checks.</p>
          </CardContent>
        </Card>
      )}

      {grouped.map(([area, reqs]) => (
        <Card key={area}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">{area} ({reqs.length})</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2">
              {reqs.map(req => (
                <div key={req.id} className="flex items-start gap-3 p-3 rounded-lg border bg-card">
                  <div className={cn("mt-1", req.is_active ? "text-green-500" : "text-muted-foreground")}>
                    {req.is_active ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{req.title}</p>
                    <div className="flex gap-1.5 mt-1 flex-wrap">
                      <Badge variant="outline" className="text-[10px]">{req.required_frequency}</Badge>
                      <Badge variant="outline" className="text-[10px]">{req.evidence_type}</Badge>
                      {req.rule_reference && <Badge variant="secondary" className="text-[10px]">{req.rule_reference}</Badge>}
                      {req.program_type !== "all" && <Badge variant="secondary" className="text-[10px]">{req.program_type}</Badge>}
                    </div>
                  </div>
                  <Button
                    size="sm" variant="ghost" className="text-xs h-7"
                    onClick={async () => {
                      await updateRequirement(req.id, { is_active: !req.is_active } as any);
                      toast.success(req.is_active ? "Deactivated" : "Activated");
                    }}
                  >
                    {req.is_active ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
