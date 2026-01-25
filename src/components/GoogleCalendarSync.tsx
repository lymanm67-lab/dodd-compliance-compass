import { useState } from "react";
import { Calendar, ExternalLink, Check, AlertCircle, Download, Link2, Unlink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { format, parseISO } from "date-fns";

interface CalendarEvent {
  id: string;
  title: string;
  event_date: string;
  description?: string;
  event_type?: string;
}

interface GoogleCalendarSyncProps {
  events: CalendarEvent[];
  calendarName?: string;
}

export function GoogleCalendarSync({ events, calendarName = "Compliance Events" }: GoogleCalendarSyncProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [syncSettings, setSyncSettings] = useLocalStorage("google-calendar-sync", {
    enabled: false,
    syncReminders: true,
    reminderMinutes: 60,
    lastSync: null as string | null,
  });

  const generateICSContent = () => {
    const now = new Date();
    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//DODD Compliance Compass//Calendar Export//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:${calendarName}`,
    ];

    events.forEach(event => {
      const eventDate = parseISO(event.event_date);
      const dateStr = format(eventDate, "yyyyMMdd");
      const uid = `${event.id}@dodd-compliance-compass.lovable.app`;
      const dtStamp = format(now, "yyyyMMdd'T'HHmmss'Z'");

      icsLines.push(
        "BEGIN:VEVENT",
        `UID:${uid}`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART;VALUE=DATE:${dateStr}`,
        `SUMMARY:${escapeICS(event.title)}`,
      );

      if (event.description) {
        icsLines.push(`DESCRIPTION:${escapeICS(event.description)}`);
      }

      if (event.event_type) {
        icsLines.push(`CATEGORIES:${event.event_type}`);
      }

      // Add reminder if enabled
      if (syncSettings.syncReminders) {
        icsLines.push(
          "BEGIN:VALARM",
          "ACTION:DISPLAY",
          `DESCRIPTION:Reminder: ${escapeICS(event.title)}`,
          `TRIGGER:-PT${syncSettings.reminderMinutes}M`,
          "END:VALARM"
        );
      }

      icsLines.push("END:VEVENT");
    });

    icsLines.push("END:VCALENDAR");
    return icsLines.join("\r\n");
  };

  const escapeICS = (text: string) => {
    return text
      .replace(/\\/g, "\\\\")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;")
      .replace(/\n/g, "\\n");
  };

  const handleDownloadICS = () => {
    const icsContent = generateICSContent();
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${calendarName.replace(/\s+/g, "-").toLowerCase()}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setSyncSettings(prev => ({ ...prev, lastSync: new Date().toISOString() }));
    toast.success("Calendar exported! Import this file into Google Calendar.");
  };

  const handleGoogleCalendarImport = () => {
    // Generate ICS and open Google Calendar import
    handleDownloadICS();
    
    // Open Google Calendar import page
    window.open(
      "https://calendar.google.com/calendar/r/settings/export",
      "_blank"
    );

    toast.info("ICS file downloaded. Import it in Google Calendar settings.");
  };

  const generateWebCalUrl = () => {
    // This would need a backend endpoint to serve the ICS file
    // For now, we'll show instructions
    return `webcal://dodd-compliance-compass.lovable.app/api/calendar/${encodeURIComponent(calendarName)}.ics`;
  };

  const copySubscriptionUrl = () => {
    const url = generateWebCalUrl();
    navigator.clipboard.writeText(url);
    toast.success("Calendar URL copied! Paste in Google Calendar 'Add by URL'");
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Calendar className="h-4 w-4" />
          Google Calendar
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Google Calendar Sync
          </DialogTitle>
          <DialogDescription>
            Add your compliance events to Google Calendar
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Quick Stats */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Events to sync:</span>
            <Badge variant="secondary">{events.length} events</Badge>
          </div>

          {/* Method 1: Download ICS */}
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Download className="h-4 w-4" />
              Method 1: Download & Import
            </h3>
            <p className="text-sm text-muted-foreground">
              Download an ICS file and manually import it into Google Calendar
            </p>
            <div className="flex gap-2">
              <Button onClick={handleDownloadICS} className="flex-1 gap-2">
                <Download className="h-4 w-4" />
                Download ICS File
              </Button>
              <Button variant="outline" onClick={handleGoogleCalendarImport} className="gap-2">
                <ExternalLink className="h-4 w-4" />
                Open Google Calendar
              </Button>
            </div>
          </div>

          <Separator />

          {/* Method 2: Subscribe URL */}
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Link2 className="h-4 w-4" />
              Method 2: Subscribe (Auto-Update)
            </h3>
            <p className="text-sm text-muted-foreground">
              Add a subscription URL to Google Calendar for automatic updates
            </p>
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <p className="text-sm text-amber-700">
                <AlertCircle className="h-4 w-4 inline mr-1" />
                Subscription feature requires Professional plan or higher
              </p>
            </div>
            <div className="text-sm text-muted-foreground">
              <strong>How to subscribe in Google Calendar:</strong>
              <ol className="list-decimal list-inside mt-2 space-y-1">
                <li>Open Google Calendar settings</li>
                <li>Click "Add calendar" → "From URL"</li>
                <li>Paste the subscription URL</li>
                <li>Your calendar will auto-update!</li>
              </ol>
            </div>
          </div>

          <Separator />

          {/* Sync Settings */}
          <div className="space-y-4">
            <h3 className="font-semibold">Export Settings</h3>
            
            <div className="flex items-center justify-between">
              <div>
                <Label>Include Reminders</Label>
                <p className="text-sm text-muted-foreground">Add alerts before events</p>
              </div>
              <Switch
                checked={syncSettings.syncReminders}
                onCheckedChange={(checked) => 
                  setSyncSettings(prev => ({ ...prev, syncReminders: checked }))
                }
              />
            </div>

            {syncSettings.syncReminders && (
              <div className="space-y-2">
                <Label>Reminder Time (minutes before)</Label>
                <Input
                  type="number"
                  value={syncSettings.reminderMinutes}
                  onChange={(e) => 
                    setSyncSettings(prev => ({ 
                      ...prev, 
                      reminderMinutes: parseInt(e.target.value) || 60 
                    }))
                  }
                  min={5}
                  max={1440}
                />
              </div>
            )}
          </div>

          {/* Last Sync Info */}
          {syncSettings.lastSync && (
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <Check className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
              Last exported: {format(parseISO(syncSettings.lastSync), "MMM d, yyyy 'at' h:mm a")}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
