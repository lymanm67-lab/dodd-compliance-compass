import { useState } from "react";
import { Bell, BellOff, Calendar, Check, Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFirst30DaysReminders } from "@/hooks/useFirst30DaysReminders";
import { toast } from "sonner";

export function ReminderOptInCard() {
  const {
    enabled,
    loading,
    reminderCount,
    completedCount,
    icsUrl,
    enableReminders,
    disableReminders,
    syncReminders,
  } = useFirst30DaysReminders();

  const [showGoogleSteps, setShowGoogleSteps] = useState(false);

  const copyIcsUrl = () => {
    if (!icsUrl) return;
    navigator.clipboard.writeText(icsUrl);
    toast.success("Calendar URL copied!", {
      description: "Paste this in Google Calendar → Add by URL",
    });
  };

  if (enabled) {
    return (
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-4 pb-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10">
                <Bell className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground flex items-center gap-2">
                  Daily Reminders Active
                  <Badge variant="secondary" className="text-[10px]">
                    <Check className="h-2.5 w-2.5 mr-0.5" />
                    {completedCount} done
                  </Badge>
                  {reminderCount > 0 && (
                    <Badge variant="outline" className="text-[10px]">
                      {reminderCount} remaining
                    </Badge>
                  )}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Reminders appear in your Compliance Calendar and can sync to Google Calendar.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              className="text-xs gap-1"
              onClick={syncReminders}
              disabled={loading}
            >
              <Calendar className="h-3 w-3" />
              Refresh Reminders
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs gap-1"
              onClick={() => setShowGoogleSteps(!showGoogleSteps)}
            >
              <ExternalLink className="h-3 w-3" />
              Sync to Google Calendar
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs gap-1 text-muted-foreground"
              onClick={disableReminders}
              disabled={loading}
            >
              <BellOff className="h-3 w-3" />
              Disable
            </Button>
          </div>

          {showGoogleSteps && icsUrl && (
            <div className="p-3 rounded-lg bg-muted/50 space-y-2 text-xs">
              <p className="font-medium">Add to Google Calendar:</p>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                <li>Open <a href="https://calendar.google.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google Calendar</a></li>
                <li>Click <strong>+</strong> next to "Other calendars" → <strong>From URL</strong></li>
                <li>Paste the URL below and click "Add calendar"</li>
              </ol>
              <div className="flex items-center gap-2 mt-2">
                <code className="flex-1 p-2 rounded bg-background text-[11px] truncate border">
                  {icsUrl}
                </code>
                <Button variant="outline" size="sm" className="shrink-0 h-7 text-xs gap-1" onClick={copyIcsUrl}>
                  <Copy className="h-3 w-3" />
                  Copy
                </Button>
              </div>
              <p className="text-muted-foreground italic">
                Google Calendar will auto-refresh this feed periodically. Completed tasks will show as done.
              </p>
              <p className="text-muted-foreground text-[11px] mt-1">
                💡 <strong>Tip:</strong> After adding, right-click the new calendar in Google Calendar's sidebar and select <strong>"Settings"</strong> to rename it (e.g., "FocusOS 30-Day Reminders").
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-accent/50 bg-accent/5">
      <CardContent className="pt-4 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-accent/20">
            <Bell className="h-4 w-4 text-accent-foreground" />
          </div>
          <div className="flex-1 space-y-2">
            <div>
              <p className="text-sm font-medium text-foreground">
                Enable Daily Reminders?
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Get daily nudges in your Compliance Calendar + Google Calendar until Foundation & Core Operations are complete. Reminders are automatically marked done as you check off tasks.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                className="text-xs gap-1"
                onClick={enableReminders}
                disabled={loading}
              >
                <Bell className="h-3 w-3" />
                {loading ? "Setting up..." : "Enable Reminders"}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
