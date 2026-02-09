import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useMyAvailability, useMyBookings, getDayName, formatTime12h } from "@/hooks/useMeetingScheduler";
import { useBusinessCard } from "@/hooks/useBusinessCard";
import { useAuth } from "@/hooks/useAuth";
import { Calendar, Clock, Trash2, Plus, Link as LinkIcon, Copy, Video, MonitorSmartphone } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";

const DAYS = [
  { value: "1", label: "Monday" },
  { value: "2", label: "Tuesday" },
  { value: "3", label: "Wednesday" },
  { value: "4", label: "Thursday" },
  { value: "5", label: "Friday" },
  { value: "6", label: "Saturday" },
  { value: "0", label: "Sunday" },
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
    toast({ title: "Link copied!", description: "Share this link with anyone to let them book a meeting with you." });
  };

  const upcomingBookings = (bookings || []).filter(
    (b) => b.status === "confirmed" && b.meeting_date >= format(new Date(), "yyyy-MM-dd")
  );

  return (
    <div className="space-y-6">
      {/* Meeting links status */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <LinkIcon className="h-4 w-4" />
            Meeting Links
          </CardTitle>
          <CardDescription className="text-xs">
            Your Zoom/Teams links from your business card will be included in booking confirmations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 text-sm">
              <Video className="h-4 w-4 text-blue-600" />
              <span className={businessCard?.zoom_link ? "text-foreground" : "text-muted-foreground"}>
                Zoom: {businessCard?.zoom_link ? "✓ Connected" : "Not set"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MonitorSmartphone className="h-4 w-4 text-indigo-600" />
              <span className={businessCard?.teams_link ? "text-foreground" : "text-muted-foreground"}>
                Teams: {businessCard?.teams_link ? "✓ Connected" : "Not set"}
              </span>
            </div>
          </div>
          {!businessCard?.zoom_link && !businessCard?.teams_link && (
            <p className="text-xs text-amber-600 mt-2">
              ⚠️ Add a Zoom or Teams link in your "My Card" tab to include meeting links in bookings.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Shareable booking link */}
      {slots.length > 0 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Your Booking Link</CardTitle>
            <CardDescription className="text-xs">Share this link so others can book meetings with you</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input value={bookingUrl} readOnly className="text-xs bg-background" />
              <Button size="sm" onClick={copyLink} className="gap-1.5 shrink-0">
                <Copy className="h-3.5 w-3.5" />
                Copy
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add availability */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Set Weekly Availability
          </CardTitle>
          <CardDescription className="text-xs">
            Define when you're available for meetings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <Label className="text-xs">Day</Label>
              <Select value={day} onValueChange={setDay}>
                <SelectTrigger className="h-9 text-xs">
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
              <Label className="text-xs">Start</Label>
              <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="h-9 text-xs" />
            </div>
            <div>
              <Label className="text-xs">End</Label>
              <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="h-9 text-xs" />
            </div>
            <div>
              <Label className="text-xs">Duration</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DURATIONS.map((d) => (
                    <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button onClick={handleAddSlot} disabled={addSlot.isPending} size="sm" className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Add Availability
          </Button>
        </CardContent>
      </Card>

      {/* Current availability */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Your Availability</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-muted-foreground">No availability set yet. Add your first time slot above.</p>
          ) : (
            <div className="space-y-2">
              {slots.map((slot) => (
                <div key={slot.id} className="flex items-center justify-between p-2.5 rounded-lg border bg-card">
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="text-xs">
                      {getDayName(slot.day_of_week)}
                    </Badge>
                    <span className="text-sm">
                      {formatTime12h(slot.start_time)} – {formatTime12h(slot.end_time)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({slot.slot_duration_minutes} min slots)
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeSlot.mutate(slot.id)}
                    className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upcoming bookings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Upcoming Bookings
          </CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingBookings.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming bookings yet.</p>
          ) : (
            <div className="space-y-2">
              {upcomingBookings.map((booking) => (
                <div key={booking.id} className="p-3 rounded-lg border bg-card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{booking.guest_name}</p>
                      <p className="text-xs text-muted-foreground">{booking.guest_email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {format(new Date(booking.meeting_date + "T00:00:00"), "MMM d, yyyy")}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatTime12h(booking.start_time)} – {formatTime12h(booking.end_time)}
                      </p>
                    </div>
                  </div>
                  {booking.meeting_link && (
                    <a href={booking.meeting_link} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline mt-1 inline-block">
                      Join Meeting →
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
