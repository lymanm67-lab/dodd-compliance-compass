import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Mail, 
  Calendar,
  Clock,
  Save,
  Send,
  CheckCircle2,
  Loader2,
  BarChart3,
  TrendingUp
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { format, addDays, nextMonday, setHours, setMinutes } from "date-fns";

interface DigestSettings {
  enabled: boolean;
  email: string;
  frequency: "daily" | "weekly" | "monthly";
  dayOfWeek: string;
  timeOfDay: string;
  includeMetrics: {
    revenue: boolean;
    claims: boolean;
    denials: boolean;
    evv: boolean;
    deadlines: boolean;
  };
  lastSent: string | null;
}

const defaultSettings: DigestSettings = {
  enabled: false,
  email: "",
  frequency: "weekly",
  dayOfWeek: "monday",
  timeOfDay: "09:00",
  includeMetrics: {
    revenue: true,
    claims: true,
    denials: true,
    evv: true,
    deadlines: true,
  },
  lastSent: null,
};

const daysOfWeek = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
];

export function ScheduledBillingDigests() {
  const { user } = useAuth();
  const [settings, setSettings] = useLocalStorage<DigestSettings>(
    "billing-digest-settings",
    defaultSettings
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);

  useEffect(() => {
    if (user?.email && !settings.email) {
      setSettings(prev => ({ ...prev, email: user.email! }));
    }
  }, [user]);

  const getNextDigestDate = (): Date => {
    const now = new Date();
    
    if (settings.frequency === "daily") {
      const tomorrow = addDays(now, 1);
      const [hours, minutes] = settings.timeOfDay.split(":").map(Number);
      return setMinutes(setHours(tomorrow, hours), minutes);
    }
    
    if (settings.frequency === "weekly") {
      const dayIndex = daysOfWeek.findIndex(d => d.value === settings.dayOfWeek);
      let nextDate = nextMonday(now);
      if (dayIndex > 0) {
        nextDate = addDays(nextDate, dayIndex);
      }
      const [hours, minutes] = settings.timeOfDay.split(":").map(Number);
      return setMinutes(setHours(nextDate, hours), minutes);
    }
    
    // Monthly - first of next month
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const [hours, minutes] = settings.timeOfDay.split(":").map(Number);
    return setMinutes(setHours(nextMonth, hours), minutes);
  };

  const handleSave = async () => {
    if (settings.enabled && !settings.email) {
      toast.error("Please enter an email address");
      return;
    }

    setIsSaving(true);
    
    // In production, this would sync to Supabase
    await new Promise(resolve => setTimeout(resolve, 500));
    
    toast.success("Digest settings saved!");
    setIsSaving(false);
  };

  const sendTestDigest = async () => {
    if (!settings.email) {
      toast.error("Please enter an email address");
      return;
    }

    setIsSendingTest(true);

    try {
      const { data, error } = await supabase.functions.invoke("send-billing-digest", {
        body: {
          email: settings.email,
          includeMetrics: settings.includeMetrics,
          isTest: true,
          userId: user?.id,
        },
      });

      if (error) throw error;

      toast.success("Test digest sent! Check your inbox.");
    } catch (error: any) {
      console.error("Error sending test digest:", error);
      toast.error(error.message || "Failed to send test digest");
    } finally {
      setIsSendingTest(false);
    }
  };

  const toggleMetric = (metric: keyof DigestSettings["includeMetrics"]) => {
    setSettings(prev => ({
      ...prev,
      includeMetrics: {
        ...prev.includeMetrics,
        [metric]: !prev.includeMetrics[metric],
      },
    }));
  };

  const metrics = [
    { key: "revenue" as const, label: "Revenue Summary", icon: TrendingUp, description: "Total collected, pending, denied" },
    { key: "claims" as const, label: "Claims Overview", icon: BarChart3, description: "Submitted, processed, success rate" },
    { key: "denials" as const, label: "Denial Analysis", icon: BarChart3, description: "Top reasons and trends" },
    { key: "evv" as const, label: "EVV Compliance", icon: CheckCircle2, description: "Match rate and discrepancies" },
    { key: "deadlines" as const, label: "Upcoming Deadlines", icon: Calendar, description: "Next 7 days of events" },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">Scheduled Billing Digests</CardTitle>
              <CardDescription>
                Receive automated billing summaries via email
              </CardDescription>
            </div>
          </div>
          <Badge variant={settings.enabled ? "default" : "secondary"}>
            {settings.enabled ? "Active" : "Disabled"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Enable Toggle */}
        <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/30">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">Enable Scheduled Digests</p>
              <p className="text-sm text-muted-foreground">
                Automatically receive billing reports
              </p>
            </div>
          </div>
          <Switch
            checked={settings.enabled}
            onCheckedChange={(checked) => setSettings(prev => ({ ...prev, enabled: checked }))}
          />
        </div>

        {settings.enabled && (
          <>
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="digest-email">Email Address</Label>
              <Input
                id="digest-email"
                type="email"
                placeholder="your@email.com"
                value={settings.email}
                onChange={(e) => setSettings(prev => ({ ...prev, email: e.target.value }))}
              />
            </div>

            {/* Frequency */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Frequency</Label>
                <Select
                  value={settings.frequency}
                  onValueChange={(value) => setSettings(prev => ({ 
                    ...prev, 
                    frequency: value as DigestSettings["frequency"]
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {settings.frequency === "weekly" && (
                <div className="space-y-2">
                  <Label>Day of Week</Label>
                  <Select
                    value={settings.dayOfWeek}
                    onValueChange={(value) => setSettings(prev => ({ ...prev, dayOfWeek: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {daysOfWeek.map(day => (
                        <SelectItem key={day.value} value={day.value}>
                          {day.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>Time</Label>
                <Input
                  type="time"
                  value={settings.timeOfDay}
                  onChange={(e) => setSettings(prev => ({ ...prev, timeOfDay: e.target.value }))}
                />
              </div>
            </div>

            {/* Metrics to Include */}
            <div className="space-y-3">
              <Label>Include in Digest</Label>
              <div className="grid gap-2">
                {metrics.map((metric) => {
                  const Icon = metric.icon;
                  return (
                    <div
                      key={metric.key}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        settings.includeMetrics[metric.key]
                          ? "border-primary bg-primary/5"
                          : "hover:bg-muted/50"
                      }`}
                      onClick={() => toggleMetric(metric.key)}
                    >
                      <Switch
                        checked={settings.includeMetrics[metric.key]}
                        onCheckedChange={() => toggleMetric(metric.key)}
                      />
                      <Icon className="w-4 h-4 text-primary" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{metric.label}</p>
                        <p className="text-xs text-muted-foreground">{metric.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Next Scheduled */}
            <div className="p-4 rounded-lg bg-muted/50 border">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Next Scheduled Digest</span>
              </div>
              <p className="text-sm">
                {format(getNextDigestDate(), "EEEE, MMMM d, yyyy 'at' h:mm a")}
              </p>
              {settings.lastSent && (
                <p className="text-xs text-muted-foreground mt-1">
                  Last sent: {format(new Date(settings.lastSent), "MMM d, yyyy 'at' h:mm a")}
                </p>
              )}
            </div>
          </>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button 
            onClick={handleSave} 
            className="flex-1 gap-2"
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Settings
              </>
            )}
          </Button>
          
          {settings.enabled && (
            <Button 
              variant="outline"
              onClick={sendTestDigest} 
              className="flex-1 gap-2"
              disabled={isSendingTest || !settings.email}
            >
              {isSendingTest ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send Test Digest
                </>
              )}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
