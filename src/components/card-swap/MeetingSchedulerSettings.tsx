import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useMyAvailability, useMyBookings, getDayName, formatTime12h } from "@/hooks/useMeetingScheduler";
import { useBusinessCard } from "@/hooks/useBusinessCard";
import { useAuth } from "@/hooks/useAuth";
import {
  Calendar,
  Clock,
  Trash2,
  Plus,
  Link as LinkIcon,
  Copy,
  Video,
  MonitorSmartphone,
  ExternalLink,
  CalendarClock,
  User,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";

const DAYS = [
  { value: "1", label: "Monday", short: "Mon" },
  { value: "2", label: "Tuesday", short: "Tue" },
  { value: "3", label: "Wednesday", short: "Wed" },
  { value: "4", label: "Thursday", short: "Thu" },
  { value: "5", label: "Friday", short: "Fri" },
  { value: "6", label: "Saturday", short: "Sat" },
  { value: "0", label: "Sunday", short: "Sun" },
];

const DURATIONS = [
  { value: "15", label: "15 min" },
  { value: "30", label: "30 min" },
  { value: "45", label: "45 min" },
  { value: "60", label: "60 min" },
];

export function MeetingSchedulerSettings() {
  const { user } = useAuth();
  const { slots, isLoading, addSlot, removeSlot } = useMyAvailability();
  const { data: bookings } = useMyBookings();
  const { businessCard } = useBusinessCard();

  const [day, setDay] = useState("1");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [duration, setDuration] = useState("30");

  const bookingUrl = user ? `${window.location.origin}/book/${user.id}` : "";

  const handleAddSlot = () => {
    if (startTime >= endTime) {
      toast({ title: "Invalid times", description: "Start time must be before end time", variant: "destructive" });
      return;
    }
    addSlot.mutate({
      day_of_week: parseInt(day),
      start_time: startTime,
      end_time: endTime,
      slot_duration_minutes: parseInt(duration),
    });
  };

  const copyLink = () => {
    navigator.clipboard.writeText(bookingUrl);
    toast({ title: "Link copied!", description: "Share this link so others can book meetings with you." });
  };

  const previewLink = () => {
    window.open(bookingUrl, "_blank");
  };

  const upcomingBookings = (bookings || []).filter(
    (b) => b.status === "confirmed" && b.meeting_date >= format(new Date(), "yyyy-MM-dd")
  );

  // Group slots by day for a cleaner display
  const groupedSlots = useMemo(() => {
    const groups: Record<number, typeof slots> = {};
    for (const slot of slots) {
      if (!groups[slot.day_of_week]) groups[slot.day_of_week] = [];
      groups[slot.day_of_week].push(slot);
    }
    return groups;
  }, [slots]);

  const dayOrder = [1, 2, 3, 4, 5, 6, 0];

  return (
    <div className="space-y-6">
      {/* Booking link card — prominent at top */}
      <div className="border rounded-xl p-5 bg-card">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <CalendarClock className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Your Booking Page</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-3 sm:mb-0">
              {slots.length > 0
                ? "Share this link so others can schedule meetings with you"
                : "Set your availability below to activate your booking page"}
            </p>
          </div>
          {slots.length > 0 && (
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={previewLink} className="gap-1.5 text-xs">
                <ExternalLink className="h-3.5 w-3.5" />
                Preview
              </Button>
              <Button size="sm" onClick={copyLink} className="gap-1.5 text-xs">
                <Copy className="h-3.5 w-3.5" />
                Copy Link
              </Button>
            </div>
          )}
        </div>
        {slots.length > 0 && (
          <div className="mt-3 flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
            <LinkIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <code className="text-xs text-muted-foreground truncate flex-1">{bookingUrl}</code>
          </div>
        )}
      </div>

      {/* Meeting platform connections */}
      <div className="border rounded-xl p-5 bg-card">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Video className="h-4 w-4" />
          Meeting Platforms
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Video className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium">Zoom</p>
                <p className="text-xs text-muted-foreground">
                  {businessCard?.zoom_link ? "Connected" : "Not configured"}
                </p>
              </div>
            </div>
            <Badge
              variant={businessCard?.zoom_link ? "default" : "secondary"}
              className="text-xs cursor-pointer"
              onClick={() => !businessCard?.zoom_link && window.location.assign("/card-swap?tab=card")}
            >
              {businessCard?.zoom_link ? "Active" : (
                <a href="/card-swap?tab=card" className="flex items-center gap-1">
                  <ExternalLink className="h-3 w-3" />
                  Set up
                </a>
              )}
            </Badge>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                <MonitorSmartphone className="h-4 w-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-medium">Microsoft Teams</p>
                <p className="text-xs text-muted-foreground">
                  {businessCard?.teams_link ? "Connected" : "Not configured"}
                </p>
              </div>
            </div>
            <Badge
              variant={businessCard?.teams_link ? "default" : "secondary"}
              className="text-xs cursor-pointer"
              onClick={() => !businessCard?.teams_link && window.location.assign("/card-swap?tab=card")}
            >
              {businessCard?.teams_link ? "Active" : (
                <a href="/card-swap?tab=card" className="flex items-center gap-1">
                  <ExternalLink className="h-3 w-3" />
                  Set up
                </a>
              )}
            </Badge>
          </div>
        </div>
        {!businessCard?.zoom_link && !businessCard?.teams_link && (
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg px-3 py-2">
            💡 Add a Zoom or Teams link in your "My Card" tab to include meeting links in booking confirmations.
          </p>
        )}
      </div>

      {/* Weekly availability */}
      <div className="border rounded-xl p-5 bg-card">
        <h3 className="font-semibold mb-1 flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Weekly Availability
        </h3>
        <p className="text-xs text-muted-foreground mb-4">
          Set your recurring weekly schedule for meetings
        </p>

        {/* Add new slot */}
        <div className="bg-muted/30 rounded-lg p-4 mb-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 items-end">
            <div>
              <Label className="text-xs text-muted-foreground">Day</Label>
              <Select value={day} onValueChange={setDay}>
                <SelectTrigger className="h-9 text-xs mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map((d) => (
                    <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">From</Label>
              <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="h-9 text-xs mt-1" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">To</Label>
              <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="h-9 text-xs mt-1" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Duration</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger className="h-9 text-xs mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DURATIONS.map((d) => (
                    <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleAddSlot} disabled={addSlot.isPending} size="sm" className="h-9 gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" />
              Add
            </Button>
          </div>
        </div>

        {/* Current slots grouped by day */}
        {isLoading ? (
          <p className="text-sm text-muted-foreground py-4 text-center">Loading...</p>
        ) : slots.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No availability set yet</p>
            <p className="text-xs text-muted-foreground mt-1">Add your first time window above to get started</p>
          </div>
        ) : (
          <div className="space-y-1">
            {dayOrder.map((dayNum) => {
              const daySlots = groupedSlots[dayNum];
              if (!daySlots) return null;
              return (
                <div key={dayNum} className="flex items-center gap-3 py-2">
                  <span className="text-sm font-medium w-12 shrink-0">{getDayName(dayNum).slice(0, 3)}</span>
                  <div className="flex flex-wrap gap-1.5 flex-1">
                    {daySlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-xs group"
                      >
                        <span className="text-primary font-medium">
                          {formatTime12h(slot.start_time)} – {formatTime12h(slot.end_time)}
                        </span>
                        <span className="text-muted-foreground">({slot.slot_duration_minutes}m)</span>
                        <button
                          onClick={() => removeSlot.mutate(slot.id)}
                          className="ml-0.5 text-muted-foreground/50 hover:text-destructive transition-colors"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upcoming bookings */}
      <div className="border rounded-xl p-5 bg-card">
        <h3 className="font-semibold mb-1 flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Upcoming Bookings
        </h3>
        <p className="text-xs text-muted-foreground mb-4">
          {upcomingBookings.length} upcoming {upcomingBookings.length === 1 ? "meeting" : "meetings"}
        </p>

        {upcomingBookings.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No upcoming bookings</p>
            <p className="text-xs text-muted-foreground mt-1">Share your booking link to start receiving meetings</p>
          </div>
        ) : (
          <div className="space-y-2">
            {upcomingBookings.map((booking) => (
              <div key={booking.id} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{booking.guest_name}</p>
                  <p className="text-xs text-muted-foreground truncate">{booking.guest_email}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-medium">
                    {format(new Date(booking.meeting_date + "T00:00:00"), "MMM d")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatTime12h(booking.start_time)}
                  </p>
                </div>
                {booking.meeting_link && (
                  <a href={booking.meeting_link} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
