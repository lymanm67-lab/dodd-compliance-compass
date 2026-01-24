import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Bell, 
  Mail, 
  Calendar,
  Clock,
  CheckCircle,
  Settings,
  Save,
  AlertTriangle,
  Send,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface AlertSettings {
  enabled: boolean;
  email: string;
  reminderDays: number[];
  eventTypes: {
    deadline: boolean;
    submission: boolean;
    review: boolean;
    audit: boolean;
    reminder: boolean;
  };
  digestFrequency: "instant" | "daily" | "weekly";
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
}

const defaultSettings: AlertSettings = {
  enabled: false,
  email: "",
  reminderDays: [1, 3, 7],
  eventTypes: {
    deadline: true,
    submission: true,
    review: true,
    audit: true,
    reminder: true,
  },
  digestFrequency: "daily",
  quietHoursEnabled: false,
  quietHoursStart: "22:00",
  quietHoursEnd: "07:00",
};

const reminderOptions = [
  { value: 1, label: "1 day before" },
  { value: 3, label: "3 days before" },
  { value: 7, label: "1 week before" },
  { value: 14, label: "2 weeks before" },
  { value: 30, label: "1 month before" },
];

const eventTypeLabels = {
  deadline: { label: "Filing Deadlines", icon: AlertTriangle, color: "text-red-600" },
  submission: { label: "Claim Submissions", icon: Mail, color: "text-blue-600" },
  review: { label: "Billing Reviews", icon: CheckCircle, color: "text-green-600" },
  audit: { label: "Audits & Reconciliation", icon: Clock, color: "text-purple-600" },
  reminder: { label: "General Reminders", icon: Bell, color: "text-amber-600" },
};

interface BillingEvent {
  id: string;
  title: string;
  date: string;
  type: "deadline" | "submission" | "review" | "audit" | "reminder";
  description?: string;
}

export function CalendarEmailAlerts() {
  const { user } = useAuth();
  const [settings, setSettings] = useLocalStorage<AlertSettings>(
    "billing-calendar-alerts",
    defaultSettings
  );
  const [events] = useLocalStorage<BillingEvent[]>("billing-calendar-events", []);
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);

  // Pre-fill email if user is logged in
  useEffect(() => {
    if (user?.email && !settings.email) {
      setSettings(prev => ({ ...prev, email: user.email! }));
    }
  }, [user]);

  // Get upcoming events that match the user's preferences
  const getUpcomingEvents = (): BillingEvent[] => {
    const now = new Date();
    const maxDays = Math.max(...settings.reminderDays);
    
    return events.filter(event => {
      const eventDate = new Date(event.date);
      const daysUntil = Math.ceil((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      // Check if event type is enabled
      if (!settings.eventTypes[event.type]) return false;
      
      // Check if within reminder window
      return daysUntil > 0 && daysUntil <= maxDays;
    });
  };

  const handleSave = async () => {
    if (settings.enabled && !settings.email) {
      toast.error("Please enter an email address");
      return;
    }

    setIsSaving(true);
    
    // Save to localStorage (already done via useLocalStorage)
    // In future, could sync to Supabase dodd_subscriptions table
    await new Promise(resolve => setTimeout(resolve, 500));
    
    toast.success("Alert settings saved successfully!");
    setIsSaving(false);
  };

  const sendTestEmail = async () => {
    if (!settings.email) {
      toast.error("Please enter an email address");
      return;
    }

    const upcomingEvents = getUpcomingEvents();
    if (upcomingEvents.length === 0) {
      // Create a test event if no events exist
      const testEvent: BillingEvent = {
        id: "test-1",
        title: "Test Billing Deadline",
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        type: "deadline",
        description: "This is a test alert to verify your email notifications are working.",
      };
      upcomingEvents.push(testEvent);
    }

    setIsSendingTest(true);

    try {
      const { data, error } = await supabase.functions.invoke("billing-calendar-alerts", {
        body: {
          email: settings.email,
          events: upcomingEvents.slice(0, 5),
          digestType: settings.digestFrequency,
          userId: user?.id,
        },
      });

      if (error) throw error;

      toast.success("Test email sent! Check your inbox.");
    } catch (error: any) {
      console.error("Error sending test email:", error);
      toast.error(error.message || "Failed to send test email");
    } finally {
      setIsSendingTest(false);
    }
  };

  const toggleReminderDay = (day: number) => {
    setSettings(prev => ({
      ...prev,
      reminderDays: prev.reminderDays.includes(day)
        ? prev.reminderDays.filter(d => d !== day)
        : [...prev.reminderDays, day].sort((a, b) => a - b),
    }));
  };

  const toggleEventType = (type: keyof typeof settings.eventTypes) => {
    setSettings(prev => ({
      ...prev,
      eventTypes: {
        ...prev.eventTypes,
        [type]: !prev.eventTypes[type],
      },
    }));
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Email Alerts</CardTitle>
              <CardDescription>
                Get notified about upcoming billing deadlines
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
            <Mail className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">Enable Email Alerts</p>
              <p className="text-sm text-muted-foreground">
                Receive reminders for billing calendar events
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
            {/* Email Address */}
            <div className="space-y-2">
              <Label htmlFor="alert-email">Email Address</Label>
              <Input
                id="alert-email"
                type="email"
                placeholder="your@email.com"
                value={settings.email}
                onChange={(e) => setSettings(prev => ({ ...prev, email: e.target.value }))}
              />
            </div>

            {/* Reminder Timing */}
            <div className="space-y-3">
              <Label>Send Reminders</Label>
              <div className="flex flex-wrap gap-2">
                {reminderOptions.map((option) => (
                  <Badge
                    key={option.value}
                    variant={settings.reminderDays.includes(option.value) ? "default" : "outline"}
                    className="cursor-pointer transition-colors"
                    onClick={() => toggleReminderDay(option.value)}
                  >
                    {option.label}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Event Types */}
            <div className="space-y-3">
              <Label>Event Types to Monitor</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(eventTypeLabels).map(([key, config]) => {
                  const Icon = config.icon;
                  return (
                    <div
                      key={key}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        settings.eventTypes[key as keyof typeof settings.eventTypes]
                          ? "border-primary bg-primary/5"
                          : "hover:bg-muted/50"
                      }`}
                      onClick={() => toggleEventType(key as keyof typeof settings.eventTypes)}
                    >
                      <Checkbox
                        checked={settings.eventTypes[key as keyof typeof settings.eventTypes]}
                        onCheckedChange={() => toggleEventType(key as keyof typeof settings.eventTypes)}
                      />
                      <Icon className={`w-4 h-4 ${config.color}`} />
                      <span className="text-sm font-medium">{config.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Digest Frequency */}
            <div className="space-y-2">
              <Label>Notification Frequency</Label>
              <Select
                value={settings.digestFrequency}
                onValueChange={(value) => setSettings(prev => ({ 
                  ...prev, 
                  digestFrequency: value as AlertSettings["digestFrequency"] 
                }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="instant">Instant (as they occur)</SelectItem>
                  <SelectItem value="daily">Daily Digest (9:00 AM)</SelectItem>
                  <SelectItem value="weekly">Weekly Summary (Mondays)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Quiet Hours */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Quiet Hours</Label>
                <Switch
                  checked={settings.quietHoursEnabled}
                  onCheckedChange={(checked) => setSettings(prev => ({ 
                    ...prev, 
                    quietHoursEnabled: checked 
                  }))}
                />
              </div>
              {settings.quietHoursEnabled && (
                <div className="flex items-center gap-4">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs text-muted-foreground">From</Label>
                    <Input
                      type="time"
                      value={settings.quietHoursStart}
                      onChange={(e) => setSettings(prev => ({ 
                        ...prev, 
                        quietHoursStart: e.target.value 
                      }))}
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs text-muted-foreground">To</Label>
                    <Input
                      type="time"
                      value={settings.quietHoursEnd}
                      onChange={(e) => setSettings(prev => ({ 
                        ...prev, 
                        quietHoursEnd: e.target.value 
                      }))}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="p-4 rounded-lg bg-muted/50 border">
              <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Alert Summary
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>
                  • Alerts sent to: <span className="text-foreground">{settings.email || "Not set"}</span>
                </li>
                <li>
                  • Reminders: <span className="text-foreground">{settings.reminderDays.map(d => d === 1 ? "1 day" : `${d} days`).join(", ")} before</span>
                </li>
                <li>
                  • Monitoring: <span className="text-foreground">{Object.entries(settings.eventTypes).filter(([_, v]) => v).length} event types</span>
                </li>
                <li>
                  • Frequency: <span className="text-foreground capitalize">{settings.digestFrequency}</span>
                </li>
              </ul>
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
                Save Alert Settings
              </>
            )}
          </Button>
          
          {settings.enabled && (
            <Button 
              variant="outline"
              onClick={sendTestEmail} 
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
                  Send Test Email
                </>
              )}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
