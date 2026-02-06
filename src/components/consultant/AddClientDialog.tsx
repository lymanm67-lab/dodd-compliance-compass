import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Bot, Loader2, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { PROVIDER_TYPE_CONFIG } from "@/constants/providerTypes";
import type { NewClientInput } from "@/hooks/useConsultantClients";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AddClientDialogProps {
  onAdd: (input: NewClientInput) => void;
  isPending?: boolean;
}

const statusOptions = [
  { value: "onboarding", label: "Onboarding" },
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "completed", label: "Completed" },
];

const pipelineStages = [
  { value: "lead", label: "Lead" },
  { value: "proposal", label: "Proposal" },
  { value: "negotiation", label: "Negotiation" },
  { value: "contracted", label: "Contracted" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

const consultingServices = [
  { id: "compliance_audit", label: "Compliance Audit & Remediation" },
  { id: "policy_development", label: "Policy & Procedure Development" },
  { id: "staff_training", label: "Staff Training & Development" },
  { id: "billing_optimization", label: "Billing & Revenue Optimization" },
  { id: "accreditation_prep", label: "Accreditation & Survey Prep" },
  { id: "startup_consulting", label: "New Agency Startup Consulting" },
  { id: "evv_implementation", label: "EVV Implementation & Support" },
  { id: "incident_management", label: "MUI/Incident Management" },
  { id: "strategic_planning", label: "Strategic Planning" },
  { id: "quality_improvement", label: "Quality Improvement Programs" },
  { id: "hr_consulting", label: "HR & Workforce Consulting" },
  { id: "mco_contracting", label: "MCO Contracting & Credentialing" },
  { id: "isp_development", label: "ISP Development & Oversight" },
  { id: "rights_advocacy", label: "Rights & Advocacy Training" },
];

export function AddClientDialog({ onAdd, isPending }: AddClientDialogProps) {
  const [open, setOpen] = useState(false);
  const [floLoading, setFloLoading] = useState(false);
  const [customServices, setCustomServices] = useState<{ id: string; label: string }[]>([]);
  const [newServiceInput, setNewServiceInput] = useState("");
  const [form, setForm] = useState<NewClientInput>({
    agency_name: "",
    contact_name: "",
    contact_email: "",
    contact_phone: "",
    provider_type: "group_home",
    status: "onboarding",
    compliance_score: 0,
    revenue: 0,
    notes: "",
    contracted_services: [],
  });

  const askFlo = async () => {
    const providerLabel = PROVIDER_TYPE_CONFIG[form.provider_type as keyof typeof PROVIDER_TYPE_CONFIG]?.shortLabel || form.provider_type;
    const prompt = `As a consulting intake assistant for Ohio DD/disability providers, draft brief onboarding notes for a new client:
- Agency: ${form.agency_name || "(not yet entered)"}
- Provider Type: ${providerLabel}
- Status: ${form.status || "onboarding"}
- Compliance Score: ${form.compliance_score || "not assessed"}
Include: key areas to assess, initial priorities, and recommended first steps. Keep it under 150 words.`;

    setFloLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("compliance-ai", {
        body: {
          type: "chat",
          messages: [{ role: "user", content: prompt }],
        },
      });
      if (error) throw error;
      const text = data?.choices?.[0]?.message?.content || data?.message || data?.response || "";
      if (text) {
        update("notes", text);
      } else {
        toast.error("FLO returned an empty response");
      }
    } catch (err) {
      console.error("FLO error:", err);
      toast.error("Failed to get FLO suggestions");
    } finally {
      setFloLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.agency_name || !form.contact_name) return;
    onAdd(form);
    setForm({
      agency_name: "",
      contact_name: "",
      contact_email: "",
      contact_phone: "",
      provider_type: "group_home",
      status: "onboarding",
      compliance_score: 0,
      revenue: 0,
      notes: "",
      contracted_services: [],
    });
    setOpen(false);
  };

  const update = (field: keyof NewClientInput, value: string | number) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const providerTypes = Object.entries(PROVIDER_TYPE_CONFIG).map(([id, cfg]) => ({
    value: id,
    label: cfg.shortLabel,
  }));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Client</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Client</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="agency_name">Agency Name *</Label>
            <Input
              id="agency_name"
              value={form.agency_name}
              onChange={e => update("agency_name", e.target.value)}
              placeholder="e.g. Sunrise Care Services"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact_name">Contact Name *</Label>
            <Input
              id="contact_name"
              value={form.contact_name}
              onChange={e => update("contact_name", e.target.value)}
              placeholder="e.g. Jane Smith"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="contact_email">Email</Label>
              <Input
                id="contact_email"
                type="email"
                value={form.contact_email}
                onChange={e => update("contact_email", e.target.value)}
                placeholder="email@agency.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_phone">Phone</Label>
              <Input
                id="contact_phone"
                value={form.contact_phone}
                onChange={e => update("contact_phone", e.target.value)}
                placeholder="(555) 123-4567"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Provider Type</Label>
              <Select value={form.provider_type} onValueChange={v => update("provider_type", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {providerTypes.map(pt => (
                    <SelectItem key={pt.value} value={pt.value}>{pt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => update("status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {statusOptions.map(s => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Pipeline Stage</Label>
              <Select value={(form as any).pipeline_stage || "lead"} onValueChange={v => update("pipeline_stage" as any, v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {pipelineStages.map(s => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="compliance_score" className="flex items-center gap-1">
                Compliance Score
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[260px] text-xs leading-relaxed">
                      <p className="font-semibold mb-1">How to calculate:</p>
                      <p>Score each area 0–100% based on: policy documentation, staff training records, incident reporting compliance, EVV accuracy, and billing/audit readiness. Average all areas for the overall score.</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Label>
              <Input
                id="compliance_score"
                type="number"
                min={0}
                max={100}
                value={form.compliance_score || ""}
                onChange={e => update("compliance_score", e.target.value === "" ? 0 : Number(e.target.value))}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="revenue">
                Monthly Revenue ($)
                <span className="block text-[10px] font-normal text-muted-foreground leading-tight">
                  Consulting fee/retainer from this client
                </span>
              </Label>
              <Input
                id="revenue"
                type="number"
                min={0}
                value={form.revenue || ""}
                onChange={e => update("revenue", e.target.value === "" ? 0 : Number(e.target.value))}
                placeholder="0"
              />
            </div>
          </div>
          {/* Contracted Services */}
          <div className="space-y-2">
            <Label className="text-sm">Contracted Services</Label>
            <div className="grid grid-cols-1 gap-1.5 max-h-[200px] overflow-y-auto rounded-md border p-2.5">
              {[...consultingServices, ...customServices].map(service => {
                const checked = form.contracted_services?.includes(service.id) ?? false;
                const isCustom = customServices.some(c => c.id === service.id);
                return (
                  <label
                    key={service.id}
                    className="flex items-center gap-2 rounded px-1.5 py-1 hover:bg-muted/50 cursor-pointer text-sm group"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(val) => {
                        const current = form.contracted_services || [];
                        const next = val
                          ? [...current, service.id]
                          : current.filter(s => s !== service.id);
                        setForm(prev => ({ ...prev, contracted_services: next }));
                      }}
                    />
                    <span className="leading-tight flex-1">{service.label}</span>
                    {isCustom && (
                      <button
                        type="button"
                        className="text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                        onClick={(e) => {
                          e.preventDefault();
                          setCustomServices(prev => prev.filter(c => c.id !== service.id));
                          setForm(prev => ({
                            ...prev,
                            contracted_services: (prev.contracted_services || []).filter(s => s !== service.id),
                          }));
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </label>
                );
              })}
            </div>
            {/* Add custom service */}
            <div className="flex gap-1.5">
              <Input
                value={newServiceInput}
                onChange={e => setNewServiceInput(e.target.value)}
                placeholder="Add other service..."
                className="h-8 text-sm"
                onKeyDown={e => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const trimmed = newServiceInput.trim();
                    if (!trimmed) return;
                    const id = `custom_${trimmed.toLowerCase().replace(/\s+/g, "_")}`;
                    if ([...consultingServices, ...customServices].some(s => s.id === id)) {
                      toast.error("Service already exists");
                      return;
                    }
                    setCustomServices(prev => [...prev, { id, label: trimmed }]);
                    setForm(prev => ({
                      ...prev,
                      contracted_services: [...(prev.contracted_services || []), id],
                    }));
                    setNewServiceInput("");
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2.5 text-xs shrink-0"
                disabled={!newServiceInput.trim()}
                onClick={() => {
                  const trimmed = newServiceInput.trim();
                  if (!trimmed) return;
                  const id = `custom_${trimmed.toLowerCase().replace(/\s+/g, "_")}`;
                  if ([...consultingServices, ...customServices].some(s => s.id === id)) {
                    toast.error("Service already exists");
                    return;
                  }
                  setCustomServices(prev => [...prev, { id, label: trimmed }]);
                  setForm(prev => ({
                    ...prev,
                    contracted_services: [...(prev.contracted_services || []), id],
                  }));
                  setNewServiceInput("");
                }}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
            {(form.contracted_services?.length ?? 0) > 0 && (
              <p className="text-[11px] text-muted-foreground">
                {form.contracted_services!.length} service{form.contracted_services!.length !== 1 ? "s" : ""} selected
              </p>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="notes">Notes</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 gap-1 text-xs text-primary"
                onClick={askFlo}
                disabled={floLoading}
              >
                {floLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Bot className="h-3 w-3" />}
                Ask FLO
              </Button>
            </div>
            <Textarea
              id="notes"
              value={form.notes}
              onChange={e => update("notes", e.target.value)}
              placeholder="Any additional notes... or click Ask FLO for AI-generated intake notes"
              rows={3}
            />
          </div>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Adding..." : "Add Client"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
