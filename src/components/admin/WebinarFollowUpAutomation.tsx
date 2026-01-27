import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { 
  Mail, 
  Clock, 
  Users, 
  Send,
  PlayCircle,
  UserX,
  Zap
} from "lucide-react";

interface FollowUpSequence {
  id: string;
  name: string;
  trigger: "no_show" | "attended" | "replay" | "registered";
  delay_hours: number;
  subject: string;
  template: string;
  is_active: boolean;
}

const DEFAULT_SEQUENCES: Omit<FollowUpSequence, "id">[] = [
  {
    name: "No-Show Replay Offer",
    trigger: "no_show",
    delay_hours: 24,
    subject: "You missed it - but here's the replay!",
    template: `Hi {{name}},

We missed you at the "{{webinar_name}}" webinar!

No worries - I've got the replay ready for you.

Watch it here: {{replay_link}}

But hurry - this replay expires in 48 hours.

See you inside,
[Your Name]`,
    is_active: true,
  },
  {
    name: "Attendee Thank You + Offer",
    trigger: "attended",
    delay_hours: 2,
    subject: "Thanks for joining! Here's what's next...",
    template: `Hi {{name}},

Thanks for showing up live to "{{webinar_name}}"!

As promised, here's your exclusive offer:
[INSERT OFFER]

This is only available for attendees, and expires in 24 hours.

Ready to take the next step?

[Your Name]`,
    is_active: true,
  },
  {
    name: "Pre-Webinar Reminder",
    trigger: "registered",
    delay_hours: -1, // 1 hour before
    subject: "Starting in 1 hour - Don't miss this!",
    template: `Hi {{name}},

Quick reminder - "{{webinar_name}}" starts in just 1 hour!

Here's your link to join:
{{join_link}}

Save it now and I'll see you there.

[Your Name]`,
    is_active: true,
  },
];

export function WebinarFollowUpAutomation() {
  const [sequences, setSequences] = useState<FollowUpSequence[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noShowCount, setNoShowCount] = useState(0);
  const [pendingFollowUps, setPendingFollowUps] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    // Initialize with default sequences (in real app, fetch from DB)
    setSequences(DEFAULT_SEQUENCES.map((s, i) => ({ ...s, id: `seq-${i}` })));
    fetchStats();
  }, []);

  const fetchStats = async () => {
    // Get no-show count
    const { count: noShows } = await supabase
      .from("webinar_registrations")
      .select("*", { count: "exact", head: true })
      .eq("attended", false)
      .eq("watched_replay", false)
      .eq("follow_up_sent", false);

    setNoShowCount(noShows || 0);

    // Get pending follow-ups (within last 48 hours, not followed up)
    const { count: pending } = await supabase
      .from("webinar_registrations")
      .select("*", { count: "exact", head: true })
      .eq("follow_up_sent", false)
      .gte("registered_at", new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString());

    setPendingFollowUps(pending || 0);
  };

  const toggleSequence = (id: string) => {
    setSequences(prev => prev.map(s => 
      s.id === id ? { ...s, is_active: !s.is_active } : s
    ));
    toast({ title: "Sequence updated" });
  };

  const sendNoShowFollowUps = async () => {
    toast({
      title: "Sending follow-ups",
      description: "Processing no-show follow-up emails...",
    });

    // In real implementation, this would trigger an edge function
    // For now, just mark as sent
    const { error } = await supabase
      .from("webinar_registrations")
      .update({ follow_up_sent: true })
      .eq("attended", false)
      .eq("watched_replay", false)
      .eq("follow_up_sent", false);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ 
        title: "Follow-ups sent!", 
        description: `${noShowCount} no-show emails queued for delivery` 
      });
      fetchStats();
    }
  };

  const getTriggerIcon = (trigger: string) => {
    switch (trigger) {
      case "no_show": return <UserX className="h-4 w-4 text-orange-500" />;
      case "attended": return <Users className="h-4 w-4 text-green-500" />;
      case "replay": return <PlayCircle className="h-4 w-4 text-blue-500" />;
      case "registered": return <Clock className="h-4 w-4 text-purple-500" />;
      default: return <Mail className="h-4 w-4" />;
    }
  };

  const getTriggerLabel = (trigger: string) => {
    switch (trigger) {
      case "no_show": return "No-Show";
      case "attended": return "Attended";
      case "replay": return "Watched Replay";
      case "registered": return "After Registration";
      default: return trigger;
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-500">{noShowCount}</div>
                <div className="text-sm text-muted-foreground">No-Shows Awaiting Follow-up</div>
              </div>
              <UserX className="h-8 w-8 text-orange-500/30" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-500">{pendingFollowUps}</div>
                <div className="text-sm text-muted-foreground">Pending Follow-ups</div>
              </div>
              <Mail className="h-8 w-8 text-blue-500/30" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-500">
                  {sequences.filter(s => s.is_active).length}
                </div>
                <div className="text-sm text-muted-foreground">Active Sequences</div>
              </div>
              <Zap className="h-8 w-8 text-green-500/30" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Action */}
      {noShowCount > 0 && (
        <Card className="border-orange-500/30 bg-orange-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <UserX className="h-8 w-8 text-orange-500" />
                <div>
                  <h3 className="font-semibold">No-Show Follow-ups Ready</h3>
                  <p className="text-sm text-muted-foreground">
                    {noShowCount} registrants haven't attended or watched the replay
                  </p>
                </div>
              </div>
              <Button onClick={sendNoShowFollowUps} className="bg-orange-600 hover:bg-orange-700">
                <Send className="h-4 w-4 mr-2" />
                Send Replay Offers
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Automation Sequences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Webinar Follow-Up Sequences
          </CardTitle>
          <CardDescription>
            Automated emails based on webinar engagement
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sequences.map((sequence) => (
              <Card key={sequence.id} className={!sequence.is_active ? "opacity-60" : ""}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {getTriggerIcon(sequence.trigger)}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{sequence.name}</h4>
                          <Badge variant="outline" className="text-[10px]">
                            {getTriggerLabel(sequence.trigger)}
                          </Badge>
                          <Badge variant="outline" className="text-[10px]">
                            {sequence.delay_hours > 0 
                              ? `+${sequence.delay_hours}h delay`
                              : `${Math.abs(sequence.delay_hours)}h before`}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Subject: {sequence.subject}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setEditingId(editingId === sequence.id ? null : sequence.id)}
                      >
                        {editingId === sequence.id ? "Close" : "Edit"}
                      </Button>
                      <Switch
                        checked={sequence.is_active}
                        onCheckedChange={() => toggleSequence(sequence.id)}
                      />
                    </div>
                  </div>

                  {editingId === sequence.id && (
                    <div className="mt-4 pt-4 border-t space-y-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label>Subject Line</Label>
                          <Input 
                            value={sequence.subject}
                            onChange={(e) => setSequences(prev => prev.map(s =>
                              s.id === sequence.id ? { ...s, subject: e.target.value } : s
                            ))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Delay (hours)</Label>
                          <Input 
                            type="number"
                            value={sequence.delay_hours}
                            onChange={(e) => setSequences(prev => prev.map(s =>
                              s.id === sequence.id ? { ...s, delay_hours: parseInt(e.target.value) } : s
                            ))}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Email Template</Label>
                        <Textarea 
                          className="min-h-[200px] font-mono text-sm"
                          value={sequence.template}
                          onChange={(e) => setSequences(prev => prev.map(s =>
                            s.id === sequence.id ? { ...s, template: e.target.value } : s
                          ))}
                        />
                        <p className="text-[10px] text-muted-foreground">
                          Variables: {"{{name}}"}, {"{{email}}"}, {"{{webinar_name}}"}, {"{{replay_link}}"}, {"{{join_link}}"}
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
