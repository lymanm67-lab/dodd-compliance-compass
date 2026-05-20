import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";

type Props = {
  onConfirm: (data: { supervisor: string; reason: string }) => void;
};

export function ClockInOverrideDialog({ onConfirm }: Props) {
  const [open, setOpen] = useState(false);
  const [supervisor, setSupervisor] = useState("");
  const [reason, setReason] = useState("");

  const confirm = () => {
    if (!supervisor.trim() || reason.trim().length < 10) {
      toast.error("Supervisor name and a reason (10+ chars) are required");
      return;
    }
    onConfirm({ supervisor: supervisor.trim(), reason: reason.trim() });
    setOpen(false);
    setSupervisor("");
    setReason("");
    toast.success("Override active for this session — reason will be saved with the next visit log");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1 border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10">
          <AlertTriangle className="h-4 w-4" /> Override (supervisor reason required)
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" /> Bypass Clock-In Requirement
          </DialogTitle>
          <DialogDescription>
            Use only when the time clock isn't available (system outage, late entry, supervisor instruction).
            This is logged with your visit entry for audit purposes.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Supervisor name</Label>
            <Input value={supervisor} onChange={(e) => setSupervisor(e.target.value)} placeholder="e.g. Jane Smith" maxLength={120} />
          </div>
          <div>
            <Label>Reason</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why you're logging a visit without clocking in (min 10 characters)…"
              maxLength={1000}
              rows={4}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={confirm} className="bg-amber-600 hover:bg-amber-700 text-white">Confirm Override</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
