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
import { getTriggersForProvider } from "@/lib/providerAutomationTriggers";
import { ProviderTypeId } from "@/constants/providerTypes";
import {
  Plus, Workflow, Play, Pause, Trash2, ArrowDown,
  Mail, Clock, GitBranch, Tag, Star, Zap,
  ChevronRight,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface AutomationBuilderProps {
  automations: EmailAutomation[];
  onRefresh: () => void;
  providerType?: ProviderTypeId;
}

const STEP_TYPES = [
  { id: "email", label: "Send Email", icon: Mail },
  { id: "wait", label: "Wait", icon: Clock },
  { id: "condition", label: "If/Else", icon: GitBranch },
  { id: "tag", label: "Add Tag", icon: Tag },
  { id: "score", label: "Adjust Score", icon: Star },
];

const stepColorMap: Record<string, string> = {
  email: "bg-blue-500/10 text-blue-500",
  wait: "bg-yellow-500/10 text-yellow-500",
  condition: "bg-purple-500/10 text-purple-500",
  tag: "bg-green-500/10 text-green-500",
  score: "bg-primary/10 text-primary",
};

export function AutomationBuilder({ automations, onRefresh, providerType }: AutomationBuilderProps) {
  const [editing, setEditing] = useState<EmailAutomation | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTrigger, setNewTrigger] = useState("manual");
  const { createAutomation, updateAutomation, deleteAutomation, toggleStatus } = useEmailAutomations();

  const triggers = getTriggersForProvider(providerType || "consultant");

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
    const trigger = triggers.find(t => t.id === editing.trigger_type);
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

        {/* Visual Workflow with Animations */}
        <div className="flex flex-col items-center gap-0 py-6">
          {/* Trigger Node - Pulsing */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-72 rounded-lg border-2 border-primary bg-primary/5 p-4 text-center relative"
          >
            <motion.div
              className="absolute inset-0 rounded-lg border-2 border-primary"
              animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="flex items-center justify-center gap-2 text-primary font-medium text-sm relative z-10">
              <Zap className="h-4 w-4" />
              Trigger: {trigger?.label || editing.trigger_type}
            </div>
            {trigger?.description && (
              <p className="text-[10px] text-muted-foreground mt-1 relative z-10">{trigger.description}</p>
            )}
          </motion.div>

          <AnimatePresence mode="popLayout">
            {editing.steps.map((step, i) => {
              const stepType = STEP_TYPES.find(s => s.id === step.type);
              const Icon = stepType?.icon || Mail;
              return (
                <motion.div
                  key={step.id}
                  layout
                  initial={{ opacity: 0, y: -20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8, y: -10 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className="flex flex-col items-center"
                >
                  {/* Animated connector */}
                  <motion.div
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 0.1 }}
                    className="origin-top"
                  >
                    <ArrowDown className="h-6 w-6 text-muted-foreground my-1" />
                  </motion.div>

                  <motion.div
                    whileHover={{ scale: 1.02, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                    className="w-72 rounded-lg border p-3 bg-card transition-colors group relative"
                  >
                    <div className="flex items-center gap-2">
                      <motion.div
                        initial={{ rotate: -180, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className={cn("p-1.5 rounded", stepColorMap[step.type] || "bg-primary/10 text-primary")}
                      >
                        <Icon className="h-4 w-4" />
                      </motion.div>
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
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeStep(step.id)}
                      >
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Add Step - Animated */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <ArrowDown className="h-6 w-6 text-muted-foreground my-1 mx-auto" />
            <div className="flex gap-2 flex-wrap justify-center">
              {STEP_TYPES.map((st, i) => (
                <motion.div
                  key={st.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * i }}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs hover:scale-105 transition-transform"
                    onClick={() => addStep(st.id)}
                  >
                    <st.icon className="h-3 w-3 mr-1" /> {st.label}
                  </Button>
                </motion.div>
              ))}
            </div>
          </motion.div>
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
                    {triggers.map(t => (
                      <SelectItem key={t.id} value={t.id}>
                        <div className="flex flex-col">
                          <span>{t.label}</span>
                          <span className="text-[10px] text-muted-foreground">{t.description}</span>
                        </div>
                      </SelectItem>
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16 text-muted-foreground"
        >
          <Workflow className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No automations yet</p>
          <p className="text-sm">Create your first automated email workflow</p>
        </motion.div>
      ) : (
        <ScrollArea className="h-[500px]">
          <div className="space-y-3">
            {automations.map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="hover:border-primary/30 transition-all cursor-pointer hover:shadow-sm" onClick={() => setEditing(a)}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <motion.div
                          whileHover={{ rotate: 15 }}
                          className={cn(
                            "p-2 rounded-lg",
                            a.status === "active" ? "bg-green-500/10" : "bg-muted"
                          )}
                        >
                          <Workflow className={cn("h-5 w-5", a.status === "active" ? "text-green-500" : "text-muted-foreground")} />
                        </motion.div>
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
              </motion.div>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
