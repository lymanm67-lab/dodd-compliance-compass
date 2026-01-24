import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Bell, 
  Calendar, 
  Clock, 
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Settings,
  Save
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface BillingReminderPreferences {
  enabled: boolean;
  claimDeadlineReminder: boolean;
  claimDeadlineDays: number;
  weeklyBillingReview: boolean;
  weeklyReviewDay: string;
  evvDiscrepancyAlert: boolean;
  evvAlertThreshold: number;
  denialRateAlert: boolean;
  denialRateThreshold: number;
  emailNotifications: boolean;
  pushNotifications: boolean;
}

const defaultPreferences: BillingReminderPreferences = {
  enabled: true,
  claimDeadlineReminder: true,
  claimDeadlineDays: 30,
  weeklyBillingReview: true,
  weeklyReviewDay: "monday",
  evvDiscrepancyAlert: true,
  evvAlertThreshold: 5,
  denialRateAlert: true,
  denialRateThreshold: 5,
  emailNotifications: true,
  pushNotifications: false,
};

const weekDays = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
];

export function BillingReminderNotifications() {
  const [preferences, setPreferences] = useLocalStorage<BillingReminderPreferences>(
    "billing-reminder-preferences",
    defaultPreferences
  );
  const [hasChanges, setHasChanges] = useState(false);

  const updatePreference = <K extends keyof BillingReminderPreferences>(
    key: K,
    value: BillingReminderPreferences[K]
  ) => {
    setPreferences({ ...preferences, [key]: value });
    setHasChanges(true);
  };

  const savePreferences = () => {
    // Preferences are auto-saved to localStorage, but we show confirmation
    toast.success("Billing reminder preferences saved");
    setHasChanges(false);
  };

  // Generate upcoming reminders based on preferences
  const upcomingReminders = [];
  
  if (preferences.claimDeadlineReminder) {
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + preferences.claimDeadlineDays);
    upcomingReminders.push({
      type: "deadline",
      title: "Claim Submission Deadline",
      description: `Submit claims for services from ${preferences.claimDeadlineDays} days ago`,
      date: new Date().toLocaleDateString(),
      icon: Calendar,
    });
  }

  if (preferences.weeklyBillingReview) {
    const dayIndex = weekDays.findIndex(d => d.value === preferences.weeklyReviewDay);
    const today = new Date();
    const daysUntilReview = (dayIndex - today.getDay() + 7) % 7 || 7;
    const reviewDate = new Date();
    reviewDate.setDate(today.getDate() + daysUntilReview);
    upcomingReminders.push({
      type: "review",
      title: "Weekly Billing Review",
      description: "Review pending claims and EVV discrepancies",
      date: reviewDate.toLocaleDateString(),
      icon: DollarSign,
    });
  }

  if (preferences.evvDiscrepancyAlert) {
    upcomingReminders.push({
      type: "evv",
      title: "EVV Discrepancy Check",
      description: `Alert when unresolved EVV issues exceed ${preferences.evvAlertThreshold}`,
      date: "Continuous",
      icon: AlertTriangle,
    });
  }

  return (
    <Card className="border-amber-500/20">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-600" />
          Billing Reminder Notifications
        </CardTitle>
        <CardDescription>
          Configure automated reminders for billing deadlines and reviews
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Master Toggle */}
        <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${preferences.enabled ? 'bg-green-500/10 text-green-600' : 'bg-muted text-muted-foreground'}`}>
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <p className="font-medium">Billing Reminders</p>
              <p className="text-sm text-muted-foreground">
                {preferences.enabled ? "Reminders are active" : "Reminders are disabled"}
              </p>
            </div>
          </div>
          <Switch
            checked={preferences.enabled}
            onCheckedChange={(checked) => updatePreference("enabled", checked)}
          />
        </div>

        {preferences.enabled && (
          <>
            {/* Reminder Settings */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <Settings className="w-4 h-4 text-muted-foreground" />
                Reminder Types
              </h4>

              {/* Claim Deadline Reminder */}
              <div className="p-3 rounded-lg border bg-card space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="claimDeadline"
                      checked={preferences.claimDeadlineReminder}
                      onCheckedChange={(checked) => updatePreference("claimDeadlineReminder", !!checked)}
                    />
                    <Label htmlFor="claimDeadline" className="font-medium cursor-pointer">
                      Claim Submission Deadline
                    </Label>
                  </div>
                  <Badge variant="outline">Daily</Badge>
                </div>
                {preferences.claimDeadlineReminder && (
                  <div className="flex items-center gap-2 pl-6">
                    <Label htmlFor="deadlineDays" className="text-sm text-muted-foreground whitespace-nowrap">
                      Remind for claims older than
                    </Label>
                    <Input
                      id="deadlineDays"
                      type="number"
                      min="1"
                      max="365"
                      value={preferences.claimDeadlineDays}
                      onChange={(e) => updatePreference("claimDeadlineDays", parseInt(e.target.value) || 30)}
                      className="w-20"
                    />
                    <span className="text-sm text-muted-foreground">days</span>
                  </div>
                )}
              </div>

              {/* Weekly Billing Review */}
              <div className="p-3 rounded-lg border bg-card space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="weeklyReview"
                      checked={preferences.weeklyBillingReview}
                      onCheckedChange={(checked) => updatePreference("weeklyBillingReview", !!checked)}
                    />
                    <Label htmlFor="weeklyReview" className="font-medium cursor-pointer">
                      Weekly Billing Review
                    </Label>
                  </div>
                  <Badge variant="outline">Weekly</Badge>
                </div>
                {preferences.weeklyBillingReview && (
                  <div className="flex items-center gap-2 pl-6">
                    <Label htmlFor="reviewDay" className="text-sm text-muted-foreground">
                      Review day:
                    </Label>
                    <select
                      id="reviewDay"
                      value={preferences.weeklyReviewDay}
                      onChange={(e) => updatePreference("weeklyReviewDay", e.target.value)}
                      className="rounded-md border border-input bg-background px-3 py-1 text-sm"
                    >
                      {weekDays.map((day) => (
                        <option key={day.value} value={day.value}>{day.label}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* EVV Discrepancy Alert */}
              <div className="p-3 rounded-lg border bg-card space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="evvAlert"
                      checked={preferences.evvDiscrepancyAlert}
                      onCheckedChange={(checked) => updatePreference("evvDiscrepancyAlert", !!checked)}
                    />
                    <Label htmlFor="evvAlert" className="font-medium cursor-pointer">
                      EVV Discrepancy Alert
                    </Label>
                  </div>
                  <Badge variant="outline">Real-time</Badge>
                </div>
                {preferences.evvDiscrepancyAlert && (
                  <div className="flex items-center gap-2 pl-6">
                    <Label htmlFor="evvThreshold" className="text-sm text-muted-foreground whitespace-nowrap">
                      Alert when unresolved issues exceed
                    </Label>
                    <Input
                      id="evvThreshold"
                      type="number"
                      min="1"
                      max="50"
                      value={preferences.evvAlertThreshold}
                      onChange={(e) => updatePreference("evvAlertThreshold", parseInt(e.target.value) || 5)}
                      className="w-20"
                    />
                  </div>
                )}
              </div>

              {/* Denial Rate Alert */}
              <div className="p-3 rounded-lg border bg-card space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="denialAlert"
                      checked={preferences.denialRateAlert}
                      onCheckedChange={(checked) => updatePreference("denialRateAlert", !!checked)}
                    />
                    <Label htmlFor="denialAlert" className="font-medium cursor-pointer">
                      High Denial Rate Alert
                    </Label>
                  </div>
                  <Badge variant="outline">Weekly</Badge>
                </div>
                {preferences.denialRateAlert && (
                  <div className="flex items-center gap-2 pl-6">
                    <Label htmlFor="denialThreshold" className="text-sm text-muted-foreground whitespace-nowrap">
                      Alert when denial rate exceeds
                    </Label>
                    <Input
                      id="denialThreshold"
                      type="number"
                      min="1"
                      max="100"
                      value={preferences.denialRateThreshold}
                      onChange={(e) => updatePreference("denialRateThreshold", parseInt(e.target.value) || 5)}
                      className="w-20"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                )}
              </div>
            </div>

            {/* Notification Methods */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium">Notification Methods</h4>
              <div className="flex items-center gap-6">
                <Label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={preferences.emailNotifications}
                    onCheckedChange={(checked) => updatePreference("emailNotifications", !!checked)}
                  />
                  <span>Email Notifications</span>
                </Label>
                <Label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={preferences.pushNotifications}
                    onCheckedChange={(checked) => updatePreference("pushNotifications", !!checked)}
                  />
                  <span>Push Notifications</span>
                </Label>
              </div>
            </div>

            {/* Upcoming Reminders Preview */}
            {upcomingReminders.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  Active Reminders
                </h4>
                <div className="space-y-2">
                  {upcomingReminders.map((reminder, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30">
                      <div className="p-1.5 rounded-lg bg-primary/10">
                        <reminder.icon className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{reminder.title}</p>
                        <p className="text-xs text-muted-foreground">{reminder.description}</p>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {reminder.date}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Save Button */}
            {hasChanges && (
              <Button onClick={savePreferences} className="w-full gap-2">
                <Save className="w-4 h-4" />
                Save Preferences
              </Button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
