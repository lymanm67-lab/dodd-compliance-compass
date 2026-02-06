import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmailAutomation, AutomationStep, useEmailAutomations } from "@/hooks/useEmailAutomations";
import {
  Plus, Workflow, Play, Pause, Trash2, ArrowDown,
  Mail, Clock, GitBranch, Tag, Star, Zap,
  ChevronRight,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface AutomationBuilderProps {
  automations: EmailAutomation[];
  onRefresh: () => void;
}

const TRIGGER_TYPES = [
  { id: "tag_added", label: "Tag is Added", icon: Tag },
  { id: "contact_created", label: "Contact Created", icon: Plus },
  { id: "campaign_opened", label: "Campaign Opened", icon: Mail },
  { id: "campaign_clicked", label: "Link Clicked", icon: Zap },
  { id: "manual", label: "Manual Trigger", icon: Play },
];

const STEP_TYPES = [
  { id: "email", label: "Send Email", icon: Mail },
  { id: "wait", label: "Wait", icon: Clock },
  { id: "condition", label: "If/Else", icon: GitBranch },
  { id: "tag", label: "Add Tag", icon: Tag },
  { id: "score", label: "Adjust Score", icon: Star },
];

export function AutomationBuilder({ automations, onRefresh }: AutomationBuilderProps) {
  const [editing, setEditing] = useState<EmailAutomation | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTrigger, setNewTrigger] = useState("manual");
  const { createAutomation, updateAutomation, deleteAutomation, toggleStatus } = useEmailAutomations();

  const handleCreate = async () => {
    if (!newName) return;
    const created = await createAutomation({
      name: newName,
      trigger_type: newTrigger,
      steps: [],
      status: "draft",
    });
    if (created) {
      setEditing(created);
      setShowCreate(false);
      setNewName("");
      onRefresh();
    }
  };

  const addStep = async (type: string) => {
    if (!editing) return;
    const step: AutomationStep = {
      id: crypto.randomUUID(),
      type: type as AutomationStep["type"],
      config: type === "wait" ? { days: 1 } : type === "email" ? { subject: "", body: "" } : {},
      label: STEP_TYPES.find(s => s.id === type)?.label || type,
    };
    const newSteps = [...editing.steps, step];
    await updateAutomation(editing.id, { steps: newSteps } as Partial<EmailAutomation>);
    setEditing({ ...editing, steps: newSteps });
    onRefresh();
  };

  const removeStep = async (stepId: string) => {
    if (!editing) return;
    const newSteps = editing.steps.filter(s => s.id !== stepId);
    await updateAutomation(editing.id, { steps: newSteps } as Partial<EmailAutomation>);
    setEditing({ ...editing, steps: newSteps });
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this automation?")) return;
    await deleteAutomation(id);
    if (editing?.id === id) setEditing(null);
    onRefresh();
  };

  if (editing) {
    const trigger = TRIGGER_TYPES.find(t => t.id === editing.trigger_type);
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" size="sm" onClick={() => { setEditing(null); onRefresh(); }}>
              ← Back
            </Button>
            <span className="text-lg font-bold ml-2">{editing.name}</span>
            <Badge className={`ml-2 text-[10px] ${
              editing.status === "active" ? "bg-green-500/10 text-green-500" :
              editing.status === "paused" ? "bg-yellow-500/10 text-yellow-500" :
              "bg-muted text-muted-foreground"
            }`}>{editing.status}</Badge>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await toggleStatus(editing.id);
                setEditing({ ...editing, status: editing.status === "active" ? "paused" : "active" });
                onRefresh();
              }}
            >
              {editing.status === "active" ? <Pause className="h-3 w-3 mr-1" /> : <Play className="h-3 w-3 mr-1" />}
              {editing.status === "active" ? "Pause" : "Activate"}
            </Button>
          </div>
        </div>

        {/* Visual Workflow */}
        <div className="flex flex-col items-center gap-0 py-6">
          {/* Trigger */}
          <div className="w-72 rounded-lg border-2 border-primary bg-primary/5 p-4 text-center">
            <div className="flex items-center justify-center gap-2 text-primary font-medium text-sm">
              <Zap className="h-4 w-4" />
              Trigger: {trigger?.label || editing.trigger_type}
            </div>
          </div>

          {editing.steps.map((step, i) => {
            const stepType = STEP_TYPES.find(s => s.id === step.type);
            const Icon = stepType?.icon || Mail;
            return (
              <div key={step.id} className="flex flex-col items-center">
                <ArrowDown className="h-6 w-6 text-muted-foreground my-1" />
                <div className="w-72 rounded-lg border p-3 bg-card hover:border-primary/30 transition-colors group relative">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      "p-1.5 rounded",
                      step.type === "email" ? "bg-blue-500/10 text-blue-500" :
                      step.type === "wait" ? "bg-yellow-500/10 text-yellow-500" :
                      step.type === "condition" ? "bg-purple-500/10 text-purple-500" :
                      step.type === "tag" ? "bg-green-500/10 text-green-500" :
                      "bg-primary/10 text-primary"
                    )}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{step.label}</div>
                      {step.type === "wait" && (
                        <div className="text-[10px] text-muted-foreground">
                          Wait {(step.config as Record<string, number>).days || 1} day(s)
                        </div>
                      )}
                      {step.type === "email" && (
                        <div className="text-[10px] text-muted-foreground">
                          {(step.config as Record<string, string>).subject || "No subject set"}
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100"
                      onClick={() => removeStep(step.id)}
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Add Step */}
          <ArrowDown className="h-6 w-6 text-muted-foreground my-1" />
          <div className="flex gap-2">
            {STEP_TYPES.map(st => (
              <Button
                key={st.id}
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => addStep(st.id)}
              >
                <st.icon className="h-3 w-3 mr-1" /> {st.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Automations</h2>
          <p className="text-sm text-muted-foreground">Create automated email workflows</p>
        </div>
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-1" /> New Automation
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Automation</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label>Automation Name</Label>
                <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g., Welcome Series" />
              </div>
              <div>
                <Label>Trigger</Label>
                <Select value={newTrigger} onValueChange={setNewTrigger}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TRIGGER_TYPES.map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={handleCreate}>Create Automation</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {automations.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Workflow className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No automations yet</p>
          <p className="text-sm">Create your first automated email workflow</p>
        </div>
      ) : (
        <ScrollArea className="h-[500px]">
          <div className="space-y-3">
            {automations.map(a => (
              <Card key={a.id} className="hover:border-primary/30 transition-colors cursor-pointer" onClick={() => setEditing(a)}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "p-2 rounded-lg",
                        a.status === "active" ? "bg-green-500/10" : "bg-muted"
                      )}>
                        <Workflow className={cn("h-5 w-5", a.status === "active" ? "text-green-500" : "text-muted-foreground")} />
                      </div>
                      <div>
                        <div className="font-semibold text-sm">{a.name}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-2">
                          <span>{a.steps.length} steps</span>
                          <span>•</span>
                          <span>{a.total_entered} entered</span>
                          <span>•</span>
                          <span>{formatDistanceToNow(new Date(a.created_at), { addSuffix: true })}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`text-[10px] ${
                        a.status === "active" ? "bg-green-500/10 text-green-500" :
                        a.status === "paused" ? "bg-yellow-500/10 text-yellow-500" :
                        "bg-muted text-muted-foreground"
                      }`}>{a.status}</Badge>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); handleDelete(a.id); }}>
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
