import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface AddPriorityFormProps {
  onAdded: () => void;
}

export function AddPriorityForm({ onAdded }: AddPriorityFormProps) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [urgency, setUrgency] = useState<"info" | "warning" | "critical">("info");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title.trim()) return;

    setSaving(true);
    const { error } = await supabase.from("user_priorities").insert({
      user_id: user.id,
      title: title.trim(),
      urgency,
    });

    if (error) {
      toast.error("Failed to add priority");
      console.error(error);
    } else {
      toast.success("Priority added");
      setTitle("");
      setUrgency("info");
      setOpen(false);
      onAdded();
    }
    setSaving(false);
  };

  if (!open) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="w-full text-xs text-muted-foreground gap-1 mt-1"
        onClick={() => setOpen(true)}
      >
        <Plus className="h-3 w-3" /> Add your own priority
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2 p-3 rounded-lg border border-dashed border-muted-foreground/30 mt-2">
      <Input
        placeholder="e.g. Submit monthly incident report"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="text-sm h-8"
        autoFocus
      />
      <div className="flex items-center gap-2">
        <Select value={urgency} onValueChange={(v) => setUrgency(v as typeof urgency)}>
          <SelectTrigger className="h-8 text-xs w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="info">Normal</SelectItem>
            <SelectItem value="warning">Important</SelectItem>
            <SelectItem value="critical">Urgent</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex-1" />
        <Button type="button" variant="ghost" size="sm" className="text-xs h-7" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        <Button type="submit" size="sm" className="text-xs h-7" disabled={saving || !title.trim()}>
          {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : "Add"}
        </Button>
      </div>
    </form>
  );
}
