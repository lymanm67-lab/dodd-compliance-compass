import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bell, BellOff, Calendar, Clock, AlertTriangle, CheckCircle2, Mail } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { format, differenceInDays } from "date-fns";

interface BinderTab {
  id: string;
  number: number;
  title: string;
  items: string[];
}

interface BinderCompletionRemindersProps {
  totalProgress: number;
  binderTabs: BinderTab[];
  getTabProgress: (tabId: string, itemCount: number) => number;
}

interface ReminderSettings {
  enabled: boolean;
  frequency: "daily" | "weekly" | "custom";
  customDays: number;
  emailReminders: boolean;
  email: string;
  auditDate: string;
  lowProgressAlert: boolean;
  lowProgressThreshold: number;
}

const DEFAULT_SETTINGS: ReminderSettings = {
  enabled: false,
  frequency: "weekly",
  customDays: 3,
  emailReminders: false,
  email: "",
  auditDate: "",
  lowProgressAlert: true,
  lowProgressThreshold: 50,
};

export function BinderCompletionReminders({ totalProgress, binderTabs, getTabProgress }: BinderCompletionRemindersProps) {
  const [settings, setSettings] = useState<ReminderSettings>(() => {
    const saved = localStorage.getItem("binderReminderSettings");
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  });
  const [lastReminderSent, setLastReminderSent] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem("binderReminderSettings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const saved = localStorage.getItem("binderLastReminderSent");
    if (saved) setLastReminderSent(saved);
  }, []);

  const updateSetting = <K extends keyof ReminderSettings>(key: K, value: ReminderSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const getDaysUntilAudit = () => {
    if (!settings.auditDate) return null;
    const auditDate = new Date(settings.auditDate);
    const today = new Date();
    return differenceInDays(auditDate, today);
  };

  const getUrgencyLevel = () => {
    const daysLeft = getDaysUntilAudit();
    if (daysLeft === null) return null;
    
    if (daysLeft <= 7 && totalProgress < 75) return "critical";
    if (daysLeft <= 14 && totalProgress < 50) return "high";
    if (daysLeft <= 30 && totalProgress < 25) return "medium";
    return "low";
  };

  const getIncompleteTabs = () => {
    return binderTabs.filter(tab => getTabProgress(tab.id, tab.items.length) < 100);
  };

  const handleTestReminder = () => {
    const incompleteTabs = getIncompleteTabs();
    const daysLeft = getDaysUntilAudit();
    
    let message = `📋 Binder Progress: ${totalProgress}% complete`;
    if (daysLeft !== null) {
      message += ` | ${daysLeft} days until audit`;
    }
    if (incompleteTabs.length > 0) {
      message += ` | ${incompleteTabs.length} tabs need attention`;
    }
    
    toast.info("Reminder Preview", {
      description: message,
      duration: 5000,
    });

    setLastReminderSent(new Date().toISOString());
    localStorage.setItem("binderLastReminderSent", new Date().toISOString());
  };

  const urgencyLevel = getUrgencyLevel();
  const daysLeft = getDaysUntilAudit();
  const incompleteTabs = getIncompleteTabs();

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          Binder Completion Reminders
        </CardTitle>
        <CardDescription>
          Set up reminders to stay on track with your audit binder preparation
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Status */}
        <div className={cn(
          "p-4 rounded-lg border",
          urgencyLevel === "critical" ? "bg-destructive/10 border-destructive/30" :
          urgencyLevel === "high" ? "bg-orange-500/10 border-orange-500/30" :
          urgencyLevel === "medium" ? "bg-amber-500/10 border-amber-500/30" :
          "bg-green-500/10 border-green-500/30"
        )}>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold">Current Status</h4>
            {urgencyLevel && (
              <Badge variant={urgencyLevel === "critical" || urgencyLevel === "high" ? "destructive" : "secondary"}>
                {urgencyLevel === "critical" ? "⚠️ Critical" :
                 urgencyLevel === "high" ? "🔴 High Priority" :
                 urgencyLevel === "medium" ? "🟡 Moderate" : "🟢 On Track"}
              </Badge>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="text-center p-3 bg-background rounded-lg">
              <div className="text-2xl font-bold text-primary">{totalProgress}%</div>
              <div className="text-xs text-muted-foreground">Complete</div>
            </div>
            <div className="text-center p-3 bg-background rounded-lg">
              <div className="text-2xl font-bold text-amber-600">{incompleteTabs.length}</div>
              <div className="text-xs text-muted-foreground">Tabs Need Work</div>
            </div>
            <div className="text-center p-3 bg-background rounded-lg">
              <div className="text-2xl font-bold text-primary">{daysLeft ?? "—"}</div>
              <div className="text-xs text-muted-foreground">Days Until Audit</div>
            </div>
          </div>
        </div>

        {/* Audit Date Setting */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Audit Date
          </Label>
          <Input
            type="date"
            value={settings.auditDate}
            onChange={(e) => updateSetting("auditDate", e.target.value)}
            className="max-w-xs"
          />
          {settings.auditDate && daysLeft !== null && (
            <p className="text-sm text-muted-foreground">
              {daysLeft > 0 
                ? `${daysLeft} days remaining until ${format(new Date(settings.auditDate), "MMMM d, yyyy")}`
                : daysLeft === 0 
                  ? "Audit is today!"
                  : "Audit date has passed"}
            </p>
          )}
        </div>

        {/* Enable Reminders */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Enable Reminders</Label>
            <p className="text-sm text-muted-foreground">Get notified about your binder progress</p>
          </div>
          <Switch
            checked={settings.enabled}
            onCheckedChange={(checked) => updateSetting("enabled", checked)}
          />
        </div>

        {settings.enabled && (
          <>
            {/* Frequency */}
            <div className="space-y-2">
              <Label>Reminder Frequency</Label>
              <Select
                value={settings.frequency}
                onValueChange={(value: "daily" | "weekly" | "custom") => updateSetting("frequency", value)}
              >
                <SelectTrigger className="max-w-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
              {settings.frequency === "custom" && (
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-sm">Every</span>
                  <Input
                    type="number"
                    min={1}
                    max={30}
                    value={settings.customDays}
                    onChange={(e) => updateSetting("customDays", parseInt(e.target.value) || 1)}
                    className="w-20"
                  />
                  <span className="text-sm">days</span>
                </div>
              )}
            </div>

            {/* Low Progress Alert */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  Low Progress Alerts
                </Label>
                <p className="text-sm text-muted-foreground">
                  Alert when progress is below threshold as audit approaches
                </p>
              </div>
              <Switch
                checked={settings.lowProgressAlert}
                onCheckedChange={(checked) => updateSetting("lowProgressAlert", checked)}
              />
            </div>

            {settings.lowProgressAlert && (
              <div className="flex items-center gap-2 pl-6">
                <span className="text-sm">Alert when below</span>
                <Input
                  type="number"
                  min={10}
                  max={90}
                  step={10}
                  value={settings.lowProgressThreshold}
                  onChange={(e) => updateSetting("lowProgressThreshold", parseInt(e.target.value) || 50)}
                  className="w-20"
                />
                <span className="text-sm">% complete</span>
              </div>
            )}

            {/* Email Reminders */}
            <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email Reminders
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Receive reminders via email (requires account)
                  </p>
                </div>
                <Switch
                  checked={settings.emailReminders}
                  onCheckedChange={(checked) => updateSetting("emailReminders", checked)}
                />
              </div>
              {settings.emailReminders && (
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={settings.email}
                  onChange={(e) => updateSetting("email", e.target.value)}
                  className="max-w-sm"
                />
              )}
            </div>

            {/* Test Reminder */}
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={handleTestReminder} className="gap-2">
                <Bell className="h-4 w-4" />
                Test Reminder
              </Button>
              {lastReminderSent && (
                <span className="text-xs text-muted-foreground">
                  Last sent: {format(new Date(lastReminderSent), "MMM d 'at' h:mm a")}
                </span>
              )}
            </div>
          </>
        )}

        {/* Incomplete Tabs Summary */}
        {incompleteTabs.length > 0 && (
          <div className="space-y-2">
            <Label>Tabs Needing Attention</Label>
            <div className="flex flex-wrap gap-2">
              {incompleteTabs.map(tab => {
                const progress = getTabProgress(tab.id, tab.items.length);
                return (
                  <Badge 
                    key={tab.id} 
                    variant="outline"
                    className={cn(
                      progress === 0 ? "border-muted-foreground/30" : "border-amber-500/50 bg-amber-500/5"
                    )}
                  >
                    Tab {tab.number}: {progress}%
                  </Badge>
                );
              })}
            </div>
          </div>
        )}

        {totalProgress === 100 && (
          <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-green-600" />
            <div>
              <h4 className="font-semibold text-green-700 dark:text-green-400">Binder Complete!</h4>
              <p className="text-sm text-green-600 dark:text-green-500">
                All tabs are 100% complete. You're ready for your audit!
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
