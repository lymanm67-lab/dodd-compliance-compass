import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useServiceLines } from "@/hooks/useServiceLines";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ServiceLinesDrawer({ open, onOpenChange }: Props) {
  const { allServices, enabledServices, toggle, addCustom, removeCustom } =
    useServiceLines();
  const [builderOpen, setBuilderOpen] = useState(false);
  const [form, setForm] = useState({
    code: "",
    label: "",
    description: "",
    billingCode: "",
  });

  const handleAddCustom = () => {
    if (!form.code.trim() || !form.label.trim()) {
      toast.error("Code and label are required");
      return;
    }
    const code = form.code.trim().toUpperCase().replace(/\s+/g, "_");
    if (allServices.some((s) => s.code === code)) {
      toast.error("A service with that code already exists");
      return;
    }
    addCustom({
      code,
      label: form.label.trim(),
      shortLabel: form.label.trim().slice(0, 24),
      description: form.description.trim() || "Custom agency service.",
      billingCode: form.billingCode.trim() || undefined,
    });
    toast.success(`Added ${form.label}`);
    setForm({ code: "", label: "", description: "", billingCode: "" });
    setBuilderOpen(false);
  };

  const enabledCodes = new Set(enabledServices.map((s) => s.code));

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              DODD Service Lines
            </SheetTitle>
            <SheetDescription>
              Pick the services your agency provides. We'll tailor billing codes,
              forms, and audit checks to match. {enabledServices.length} selected.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-4 space-y-2">
            {allServices.map((service) => {
              const on = enabledCodes.has(service.code);
              return (
                <div
                  key={service.code}
                  className={`flex items-start gap-3 p-3 rounded-lg border-2 transition-all ${
                    on
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:border-primary/30"
                  }`}
                >
                  <Switch
                    checked={on}
                    onCheckedChange={() => toggle(service.code)}
                    className="mt-1"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm text-foreground">
                        {service.label}
                      </p>
                      {service.custom && (
                        <Badge variant="outline" className="text-[10px]">
                          Custom
                        </Badge>
                      )}
                      {service.billingCode && (
                        <Badge variant="secondary" className="text-[10px] font-mono">
                          {service.billingCode}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 leading-snug">
                      {service.description}
                    </p>
                  </div>
                  {service.custom && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 flex-shrink-0"
                      onClick={() => {
                        removeCustom(service.code);
                        toast.success("Removed");
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 sticky bottom-0 bg-background pt-3 border-t">
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => setBuilderOpen(true)}
            >
              <Plus className="h-4 w-4" /> Add Custom Service
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={builderOpen} onOpenChange={setBuilderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Custom Service Builder</DialogTitle>
            <DialogDescription>
              Define an agency-specific service line not covered by the standard
              DODD catalog.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label htmlFor="svc-code">Service Code *</Label>
              <Input
                id="svc-code"
                placeholder="e.g. CUSTOM_RIDE"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="svc-label">Display Name *</Label>
              <Input
                id="svc-label"
                placeholder="e.g. Weekend Community Outings"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="svc-billing">Billing / HCPCS Code</Label>
              <Input
                id="svc-billing"
                placeholder="e.g. T2025"
                value={form.billingCode}
                onChange={(e) => setForm({ ...form, billingCode: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="svc-desc">Description</Label>
              <Textarea
                id="svc-desc"
                placeholder="Short description of what this service covers..."
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setBuilderOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCustom}>Add Service</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
