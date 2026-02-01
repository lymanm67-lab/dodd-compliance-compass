import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar, Mail, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface ReportSettings {
  enabled: boolean;
  frequency: "daily" | "weekly" | "biweekly" | "monthly";
  dayOfWeek: string;
  time: string;
  recipientEmail: string;
  includeExpiring: boolean;
  includeExpired: boolean;
  includeCompliance: boolean;
  includeTrainingEvents: boolean;
}

const defaultSettings: ReportSettings = {
  enabled: false,
  frequency: "weekly",
  dayOfWeek: "1", // Monday
  time: "08:00",
  recipientEmail: "",
  includeExpiring: true,
  includeExpired: true,
  includeCompliance: true,
  includeTrainingEvents: true,
};

const DAYS_OF_WEEK = [
  { value: "0", label: "Sunday" },
  { value: "1", label: "Monday" },
  { value: "2", label: "Tuesday" },
  { value: "3", label: "Wednesday" },
  { value: "4", label: "Thursday" },
  { value: "5", label: "Friday" },
  { value: "6", label: "Saturday" },
];

export function WeeklyReportScheduler() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useLocalStorage<ReportSettings>("weekly-report-settings", defaultSettings);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    
    // Simulate saving to backend
    await new Promise(resolve => setTimeout(resolve, 500));
    
    toast.success(
      settings.enabled 
        ? `Weekly reports scheduled for ${DAYS_OF_WEEK.find(d => d.value === settings.dayOfWeek)?.label}s at ${settings.time}`
        : "Weekly reports disabled"
    );
    
    setSaving(false);
    setOpen(false);
  };

  const handleToggle = (enabled: boolean) => {
    setSettings({ ...settings, enabled });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5 whitespace-nowrap">
          <Calendar className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Schedule</span>
          <span className="sm:hidden">Schedule</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-accent" />
            Schedule Weekly Reports
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Enable Toggle */}
          <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
            <div>
              <Label className="font-medium">Enable Scheduled Reports</Label>
              <p className="text-sm text-muted-foreground">
                Automatically send compliance reports via email
              </p>
            </div>
            <Switch
              checked={settings.enabled}
              onCheckedChange={handleToggle}
            />
          </div>

          {settings.enabled && (
            <>
              {/* Frequency */}
              <div className="space-y-2">
                <Label>Frequency</Label>
                <Select
                  value={settings.frequency}
                  onValueChange={(value: ReportSettings["frequency"]) => 
                    setSettings({ ...settings, frequency: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="biweekly">Bi-weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Day of Week (for weekly) */}
              {settings.frequency !== "daily" && (
                <div className="space-y-2">
                  <Label>Day of Week</Label>
                  <Select
                    value={settings.dayOfWeek}
                    onValueChange={(value) => 
                      setSettings({ ...settings, dayOfWeek: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select day" />
                    </SelectTrigger>
                    <SelectContent>
                      {DAYS_OF_WEEK.map(day => (
                        <SelectItem key={day.value} value={day.value}>
                          {day.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Time */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Time (UTC)
                </Label>
                <Input
                  type="time"
                  value={settings.time}
                  onChange={(e) => setSettings({ ...settings, time: e.target.value })}
                />
              </div>

              {/* Recipient Email */}
              <div className="space-y-2">
                <Label>Recipient Email</Label>
                <Input
                  type="email"
                  placeholder="admin@youragency.com"
                  value={settings.recipientEmail}
                  onChange={(e) => setSettings({ ...settings, recipientEmail: e.target.value })}
                />
              </div>

              {/* Report Contents */}
              <div className="space-y-3">
                <Label>Report Contents</Label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="include-expiring"
                      checked={settings.includeExpiring}
                      onCheckedChange={(checked) => 
                        setSettings({ ...settings, includeExpiring: !!checked })
                      }
                    />
                    <label htmlFor="include-expiring" className="text-sm cursor-pointer">
                      Expiring certifications (next 30 days)
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="include-expired"
                      checked={settings.includeExpired}
                      onCheckedChange={(checked) => 
                        setSettings({ ...settings, includeExpired: !!checked })
                      }
                    />
                    <label htmlFor="include-expired" className="text-sm cursor-pointer">
                      Expired certifications
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="include-compliance"
                      checked={settings.includeCompliance}
                      onCheckedChange={(checked) => 
                        setSettings({ ...settings, includeCompliance: !!checked })
                      }
                    />
                    <label htmlFor="include-compliance" className="text-sm cursor-pointer">
                      Overall compliance summary
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="include-training"
                      checked={settings.includeTrainingEvents}
                      onCheckedChange={(checked) => 
                        setSettings({ ...settings, includeTrainingEvents: !!checked })
                      }
                    />
                    <label htmlFor="include-training" className="text-sm cursor-pointer">
                      Upcoming training events
                    </label>
                  </div>
                </div>
              </div>

              {/* Preview */}
              <Card className="bg-muted/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                    Schedule Preview
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {settings.frequency === "daily" 
                    ? `Daily at ${settings.time} UTC`
                    : `Every ${DAYS_OF_WEEK.find(d => d.value === settings.dayOfWeek)?.label} at ${settings.time} UTC`
                  }
                  {settings.recipientEmail && (
                    <span className="block mt-1">To: {settings.recipientEmail}</span>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving} className="flex-1">
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
