import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { RefreshCw, Clock, Mail, CheckCircle, AlertCircle, Play, Pause } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ReminderQueueItem {
  id: string;
  recipient_email: string;
  campaign: string | null;
  original_sent_at: string;
  reminder_scheduled_for: string;
  reminder_sent_at: string | null;
  status: string;
  attempt_number: number;
}

interface ReminderSettings {
  enabled: boolean;
  delayHours: number;
  maxAttempts: number;
  subjectPrefix: string;
}

export function AutoReminderSystem() {
  const [queue, setQueue] = useState<ReminderQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<ReminderSettings>({
    enabled: true,
    delayHours: 48,
    maxAttempts: 2,
    subjectPrefix: "Reminder: ",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchQueue();
    // Load settings from localStorage
    const savedSettings = localStorage.getItem("reminderSettings");
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  const fetchQueue = async () => {
    const { data, error } = await supabase
      .from("email_reminder_queue")
      .select("*")
      .order("reminder_scheduled_for", { ascending: true })
      .limit(100);

    if (!error && data) {
      setQueue(data as ReminderQueueItem[]);
    }
    setLoading(false);
  };

  const saveSettings = (newSettings: ReminderSettings) => {
    setSettings(newSettings);
    localStorage.setItem("reminderSettings", JSON.stringify(newSettings));
    toast({ title: "Settings Saved", description: "Auto-reminder settings updated" });
  };

  const cancelReminder = async (id: string) => {
    const { error } = await supabase
      .from("email_reminder_queue")
      .update({ status: "cancelled" })
      .eq("id", id);

    if (!error) {
      fetchQueue();
      toast({ title: "Cancelled", description: "Reminder cancelled" });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case "sent":
        return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Sent</Badge>;
      case "cancelled":
        return <Badge variant="secondary">Cancelled</Badge>;
      case "opened":
        return <Badge className="bg-blue-500">Opened</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const pendingCount = queue.filter(q => q.status === "pending").length;
  const sentCount = queue.filter(q => q.status === "sent").length;

  // Stats for unopened emails (simulated for demo)
  const simulatedStats = {
    totalEmailsSent: 1250,
    unopenedAfter48h: 340,
    remindersSent: 280,
    reopenRate: 23.5,
  };

  return (
    <div className="space-y-6">
      {/* Settings Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5 text-primary" />
            Auto-Reminder Settings
          </CardTitle>
          <CardDescription>
            Automatically resend emails to recipients who haven't opened them
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Enable Auto-Reminders</div>
                <div className="text-sm text-muted-foreground">
                  Automatically queue reminders for unopened emails
                </div>
              </div>
              <Switch
                checked={settings.enabled}
                onCheckedChange={(enabled) => saveSettings({ ...settings, enabled })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium">Delay Before Reminder</label>
                <Select
                  value={settings.delayHours.toString()}
                  onValueChange={(value) => saveSettings({ ...settings, delayHours: Number(value) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="24">24 hours</SelectItem>
                    <SelectItem value="48">48 hours</SelectItem>
                    <SelectItem value="72">72 hours</SelectItem>
                    <SelectItem value="168">1 week</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Max Reminder Attempts</label>
                <Select
                  value={settings.maxAttempts.toString()}
                  onValueChange={(value) => saveSettings({ ...settings, maxAttempts: Number(value) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 attempt</SelectItem>
                    <SelectItem value="2">2 attempts</SelectItem>
                    <SelectItem value="3">3 attempts</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Subject Prefix</label>
                <Select
                  value={settings.subjectPrefix}
                  onValueChange={(value) => saveSettings({ ...settings, subjectPrefix: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Reminder: ">Reminder:</SelectItem>
                    <SelectItem value="Did you see this? ">Did you see this?</SelectItem>
                    <SelectItem value="Following up: ">Following up:</SelectItem>
                    <SelectItem value="">No prefix</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold">{simulatedStats.totalEmailsSent}</div>
            <div className="text-sm text-muted-foreground">Emails Sent (30d)</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-yellow-500">{simulatedStats.unopenedAfter48h}</div>
            <div className="text-sm text-muted-foreground">Unopened After 48h</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-blue-500">{simulatedStats.remindersSent}</div>
            <div className="text-sm text-muted-foreground">Reminders Sent</div>
          </CardContent>
        </Card>
        <Card className="border-green-500/30 bg-green-500/5">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-green-500">{simulatedStats.reopenRate}%</div>
            <div className="text-sm text-muted-foreground">Reopen Rate</div>
          </CardContent>
        </Card>
      </div>

      {/* How It Works */}
      <Card className="bg-muted/30">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <h4 className="font-medium mb-2">How Auto-Reminders Work</h4>
              <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                <li>System monitors email opens via tracking pixel</li>
                <li>After {settings.delayHours}h with no open, a reminder is queued</li>
                <li>Reminder uses "{settings.subjectPrefix}" prefix to stand out</li>
                <li>Up to {settings.maxAttempts} reminder(s) sent per email</li>
                <li>Opens are tracked to prevent over-sending</li>
              </ol>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reminder Queue */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Reminder Queue
            </CardTitle>
            <CardDescription>
              {pendingCount} pending • {sentCount} sent
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={fetchQueue}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading queue...</div>
          ) : queue.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Mail className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No reminders in queue</p>
              <p className="text-xs mt-1">Reminders will appear here when emails go unopened</p>
            </div>
          ) : (
            <ScrollArea className="h-[350px]">
              <div className="space-y-2">
                {queue.map((item) => (
                  <div 
                    key={item.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{item.recipient_email}</span>
                        {getStatusBadge(item.status)}
                        <Badge variant="outline">Attempt #{item.attempt_number}</Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Original: {new Date(item.original_sent_at).toLocaleDateString()}
                        {" • "}
                        {item.status === "pending" 
                          ? `Scheduled: ${new Date(item.reminder_scheduled_for).toLocaleString()}`
                          : item.reminder_sent_at && `Sent: ${new Date(item.reminder_sent_at).toLocaleString()}`
                        }
                        {item.campaign && ` • Campaign: ${item.campaign}`}
                      </div>
                    </div>
                    {item.status === "pending" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => cancelReminder(item.id)}
                      >
                        Cancel
                      </Button>
                    )}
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
