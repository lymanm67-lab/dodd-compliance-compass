import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProviderType } from "@/hooks/useProviderType";
import { Plus, Loader2 } from "lucide-react";
import type { Project } from "@/hooks/useProjects";

interface CreateProjectDialogProps {
  onCreate: (project: Partial<Project>) => Promise<Project | null>;
}

export function CreateProjectDialog({ onCreate }: CreateProjectDialogProps) {
  const { providerType } = useProviderType();
  const isConsultant = providerType === "consultant";
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    client_name: "",
    start_date: "",
    target_end_date: "",
    priority: "medium",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    const result = await onCreate({
      name: form.name.trim(),
      description: form.description || null,
      client_name: isConsultant && form.client_name ? form.client_name : null,
      start_date: form.start_date || null,
      target_end_date: form.target_end_date || null,
      priority: form.priority,
      status: "not_started",
      percent_complete: 0,
    });
    setSaving(false);
    if (result) {
      setForm({ name: "", description: "", client_name: "", start_date: "", target_end_date: "", priority: "medium" });
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" /> New Project
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create {isConsultant ? "Client Project" : "Operational Project"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Project Name</Label>
            <Input
              placeholder={isConsultant ? "e.g. Compliance Audit — ABC Agency" : "e.g. DODD Certification Process"}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          {isConsultant && (
            <div className="space-y-2">
              <Label>Client Name</Label>
              <Input
                placeholder="e.g. ABC Home Health"
                value={form.client_name}
                onChange={(e) => setForm((f) => ({ ...f, client_name: e.target.value }))}
              />
            </div>
          )}
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              placeholder="Brief description of this project..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={2}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" value={form.start_date} onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Target End</Label>
              <Input type="date" value={form.target_end_date} onChange={(e) => setForm((f) => ({ ...f, target_end_date: e.target.value }))} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Priority</Label>
            <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" disabled={saving || !form.name.trim()}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Create Project
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
