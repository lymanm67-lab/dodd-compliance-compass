import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { Zap, Plus, Edit, Trash2, Mail, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ScoreTrigger {
  id: string;
  name: string;
  min_score: number;
  max_score: number | null;
  email_template: string;
  subject: string;
  is_active: boolean;
  delay_hours: number;
}

export function LeadScoreEmailTriggers() {
  const [triggers, setTriggers] = useState<ScoreTrigger[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTrigger, setEditingTrigger] = useState<ScoreTrigger | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  // Form state
  const [formName, setFormName] = useState("");
  const [formMinScore, setFormMinScore] = useState(0);
  const [formMaxScore, setFormMaxScore] = useState<number | "">("");
  const [formSubject, setFormSubject] = useState("");
  const [formTemplate, setFormTemplate] = useState("");
  const [formDelayHours, setFormDelayHours] = useState(0);

  useEffect(() => {
    fetchTriggers();
  }, []);

  const fetchTriggers = async () => {
    const { data, error } = await supabase
      .from("lead_score_triggers")
      .select("*")
      .order("min_score", { ascending: false });

    if (!error && data) {
      setTriggers(data as ScoreTrigger[]);
    }
    setLoading(false);
  };

  const resetForm = () => {
    setFormName("");
    setFormMinScore(0);
    setFormMaxScore("");
    setFormSubject("");
    setFormTemplate("");
    setFormDelayHours(0);
    setEditingTrigger(null);
  };

  const openEditDialog = (trigger: ScoreTrigger) => {
    setEditingTrigger(trigger);
    setFormName(trigger.name);
    setFormMinScore(trigger.min_score);
    setFormMaxScore(trigger.max_score ?? "");
    setFormSubject(trigger.subject);
    setFormTemplate(trigger.email_template);
    setFormDelayHours(trigger.delay_hours);
    setIsDialogOpen(true);
  };

  const saveTrigger = async () => {
    const triggerData = {
      name: formName,
      min_score: formMinScore,
      max_score: formMaxScore === "" ? null : formMaxScore,
      subject: formSubject,
      email_template: formTemplate,
      delay_hours: formDelayHours,
    };

    if (editingTrigger) {
      const { error } = await supabase
        .from("lead_score_triggers")
        .update(triggerData)
        .eq("id", editingTrigger.id);

      if (error) {
        toast({ title: "Error", description: "Failed to update trigger", variant: "destructive" });
        return;
      }
      toast({ title: "Success", description: "Trigger updated" });
    } else {
      const { error } = await supabase
        .from("lead_score_triggers")
        .insert(triggerData);

      if (error) {
        toast({ title: "Error", description: "Failed to create trigger", variant: "destructive" });
        return;
      }
      toast({ title: "Success", description: "Trigger created" });
    }

    setIsDialogOpen(false);
    resetForm();
    fetchTriggers();
  };

  const toggleActive = async (trigger: ScoreTrigger) => {
    const { error } = await supabase
      .from("lead_score_triggers")
      .update({ is_active: !trigger.is_active })
      .eq("id", trigger.id);

    if (!error) {
      fetchTriggers();
      toast({
        title: trigger.is_active ? "Trigger Disabled" : "Trigger Enabled",
        description: `"${trigger.name}" is now ${trigger.is_active ? "inactive" : "active"}`,
      });
    }
  };

  const deleteTrigger = async (id: string) => {
    const { error } = await supabase
      .from("lead_score_triggers")
      .delete()
      .eq("id", id);

    if (!error) {
      fetchTriggers();
      toast({ title: "Deleted", description: "Trigger removed" });
    }
  };

  const getScoreRangeLabel = (min: number, max: number | null) => {
    if (max === null) return `${min}+ pts`;
    return `${min}-${max} pts`;
  };

  const getScoreColor = (min: number) => {
    if (min >= 80) return "bg-green-500";
    if (min >= 50) return "bg-yellow-500";
    if (min >= 25) return "bg-orange-500";
    return "bg-muted";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-yellow-500" />
                Lead Score Email Triggers
              </CardTitle>
              <CardDescription>
                Automatically send emails when leads reach score thresholds
              </CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Trigger
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingTrigger ? "Edit Trigger" : "Create New Trigger"}
                  </DialogTitle>
                  <DialogDescription>
                    Configure when and what email to send based on lead scores
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <label className="text-sm font-medium">Trigger Name</label>
                    <Input
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="e.g., Hot Lead Welcome"
                    />
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium">Min Score</label>
                      <Input
                        type="number"
                        value={formMinScore}
                        onChange={(e) => setFormMinScore(Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Max Score (optional)</label>
                      <Input
                        type="number"
                        value={formMaxScore}
                        onChange={(e) => setFormMaxScore(e.target.value ? Number(e.target.value) : "")}
                        placeholder="No limit"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Delay (hours)</label>
                      <Input
                        type="number"
                        value={formDelayHours}
                        onChange={(e) => setFormDelayHours(Number(e.target.value))}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Email Subject</label>
                    <Input
                      value={formSubject}
                      onChange={(e) => setFormSubject(e.target.value)}
                      placeholder="e.g., You're Ready to Transform Your Compliance!"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Email Template (HTML)</label>
                    <Textarea
                      value={formTemplate}
                      onChange={(e) => setFormTemplate(e.target.value)}
                      placeholder="<p>Hi {{first_name}},</p><p>Your content here...</p>"
                      rows={6}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Available variables: {"{{first_name}}"}, {"{{email}}"}, {"{{lead_score}}"}
                    </p>
                  </div>
                  
                  <Button onClick={saveTrigger} className="w-full">
                    {editingTrigger ? "Update Trigger" : "Create Trigger"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      {/* How It Works */}
      <Card className="bg-muted/30">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Target className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h4 className="font-medium mb-1">How Score-Based Triggers Work</h4>
              <p className="text-sm text-muted-foreground">
                When a lead's engagement score crosses a threshold (based on opens, clicks, and page visits), 
                the system automatically queues a personalized email. Hot leads (80+ pts) get high-priority 
                outreach, while cold leads get re-engagement content.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Triggers List */}
      <Card>
        <CardHeader>
          <CardTitle>Active Triggers</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : triggers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No triggers configured yet
            </div>
          ) : (
            <ScrollArea className="h-[400px]">
              <div className="space-y-3">
                {triggers.map((trigger) => (
                  <div 
                    key={trigger.id}
                    className={`p-4 border rounded-lg ${!trigger.is_active ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${getScoreColor(trigger.min_score)}`} />
                        <div>
                          <div className="font-medium flex items-center gap-2">
                            {trigger.name}
                            <Badge variant="outline">
                              {getScoreRangeLabel(trigger.min_score, trigger.max_score)}
                            </Badge>
                            {trigger.delay_hours > 0 && (
                              <Badge variant="secondary">
                                {trigger.delay_hours}h delay
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <Mail className="h-3 w-3" />
                            {trigger.subject}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={trigger.is_active}
                          onCheckedChange={() => toggleActive(trigger)}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(trigger)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteTrigger(trigger.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
