import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  CalendarDays, 
  Plus, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  FileText,
  DollarSign,
  Trash2,
  Bell
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { format, addDays, isBefore, isToday, differenceInDays } from "date-fns";

interface BillingEvent {
  id: string;
  title: string;
  date: string;
  type: "deadline" | "submission" | "review" | "audit" | "reminder";
  description?: string;
  isRecurring?: boolean;
  completed?: boolean;
  createdAt: string;
}

const eventTypes = [
  { id: "deadline", label: "Filing Deadline", icon: AlertTriangle, color: "text-red-600 bg-red-500/10" },
  { id: "submission", label: "Claim Submission", icon: FileText, color: "text-blue-600 bg-blue-500/10" },
  { id: "review", label: "Billing Review", icon: DollarSign, color: "text-green-600 bg-green-500/10" },
  { id: "audit", label: "Audit/Reconciliation", icon: Clock, color: "text-purple-600 bg-purple-500/10" },
  { id: "reminder", label: "Reminder", icon: Bell, color: "text-yellow-600 bg-yellow-500/10" },
];

// Default billing events for Ohio DODD providers
const defaultEvents: Omit<BillingEvent, "id" | "createdAt">[] = [
  {
    title: "Monthly Claim Submission Deadline",
    date: format(addDays(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0), 0), "yyyy-MM-dd"),
    type: "deadline",
    description: "Submit all claims for current month",
    isRecurring: true,
  },
  {
    title: "Weekly EVV Reconciliation",
    date: format(addDays(new Date(), 7 - new Date().getDay()), "yyyy-MM-dd"),
    type: "review",
    description: "Review EVV discrepancies and resolve issues",
    isRecurring: true,
  },
  {
    title: "Quarterly Billing Audit",
    date: format(new Date(new Date().getFullYear(), Math.floor(new Date().getMonth() / 3) * 3 + 3, 1), "yyyy-MM-dd"),
    type: "audit",
    description: "Internal billing audit and documentation review",
    isRecurring: true,
  },
];

export function BillingCalendar() {
  const [events, setEvents] = useLocalStorage<BillingEvent[]>("billing-calendar-events", 
    defaultEvents.map(e => ({
      ...e,
      id: `default-${e.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    }))
  );
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    type: "reminder" as BillingEvent["type"],
    description: "",
    isRecurring: false,
  });

  const handleAddEvent = () => {
    if (!selectedDate || !newEvent.title.trim()) {
      toast.error("Please select a date and enter a title");
      return;
    }

    const event: BillingEvent = {
      id: `event-${Date.now()}`,
      title: newEvent.title,
      date: format(selectedDate, "yyyy-MM-dd"),
      type: newEvent.type,
      description: newEvent.description,
      isRecurring: newEvent.isRecurring,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setEvents(prev => [...prev, event]);
    setNewEvent({ title: "", type: "reminder", description: "", isRecurring: false });
    setDialogOpen(false);
    toast.success("Billing event added!");
  };

  const toggleComplete = (eventId: string) => {
    setEvents(prev =>
      prev.map(e => (e.id === eventId ? { ...e, completed: !e.completed } : e))
    );
  };

  const deleteEvent = (eventId: string) => {
    setEvents(prev => prev.filter(e => e.id !== eventId));
    toast.success("Event deleted");
  };

  const getEventTypeConfig = (type: BillingEvent["type"]) => {
    return eventTypes.find(t => t.id === type) || eventTypes[0];
  };

  const upcomingEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return events
      .filter(e => !e.completed && new Date(e.date) >= today)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 10);
  }, [events]);

  const urgentEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return events.filter(e => {
      if (e.completed) return false;
      const eventDate = new Date(e.date);
      const daysUntil = differenceInDays(eventDate, today);
      return daysUntil >= 0 && daysUntil <= 7;
    });
  }, [events]);

  const eventsOnSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    const dateStr = format(selectedDate, "yyyy-MM-dd");
    return events.filter(e => e.date === dateStr);
  }, [events, selectedDate]);

  const getDaysUntilText = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(dateStr);
    const days = differenceInDays(eventDate, today);
    
    if (days < 0) return "Overdue";
    if (days === 0) return "Today";
    if (days === 1) return "Tomorrow";
    return `${days} days`;
  };

  const getDaysUntilColor = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(dateStr);
    const days = differenceInDays(eventDate, today);
    
    if (days < 0) return "text-destructive";
    if (days <= 3) return "text-red-600";
    if (days <= 7) return "text-yellow-600";
    return "text-muted-foreground";
  };

  // Highlight dates with events on calendar
  const eventDates = useMemo(() => {
    return events.reduce((acc, event) => {
      const dateStr = event.date;
      if (!acc[dateStr]) acc[dateStr] = [];
      acc[dateStr].push(event);
      return acc;
    }, {} as Record<string, BillingEvent[]>);
  }, [events]);

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Calendar Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-lg">Billing Calendar</CardTitle>
                <CardDescription>
                  Track deadlines, submissions & reviews
                </CardDescription>
              </div>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Event
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Billing Event</DialogTitle>
                  <DialogDescription>
                    Create a new billing deadline or reminder
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Event Title</Label>
                    <Input
                      placeholder="e.g., Submit January claims"
                      value={newEvent.title}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Event Type</Label>
                    <Select
                      value={newEvent.type}
                      onValueChange={(value) => setNewEvent(prev => ({ ...prev, type: value as BillingEvent["type"] }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {eventTypes.map((type) => (
                          <SelectItem key={type.id} value={type.id}>
                            <div className="flex items-center gap-2">
                              <type.icon className="w-4 h-4" />
                              {type.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <div className="border rounded-lg p-2">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        className="rounded-md"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Notes (optional)</Label>
                    <Textarea
                      placeholder="Additional details..."
                      value={newEvent.description}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddEvent}>
                    Add Event
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Urgent Events Alert */}
          {urgentEvents.length > 0 && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              <div className="flex items-center gap-2 text-red-600 mb-2">
                <AlertTriangle className="w-4 h-4" />
                <span className="font-medium text-sm">
                  {urgentEvents.length} deadline{urgentEvents.length > 1 ? "s" : ""} within 7 days
                </span>
              </div>
              <div className="space-y-1">
                {urgentEvents.slice(0, 3).map((event) => (
                  <div key={event.id} className="text-xs text-red-600/80 flex justify-between">
                    <span>{event.title}</span>
                    <span className="font-medium">{getDaysUntilText(event.date)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Calendar */}
          <div className="border rounded-lg p-3">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md mx-auto"
              modifiers={{
                hasEvent: (date) => {
                  const dateStr = format(date, "yyyy-MM-dd");
                  return !!eventDates[dateStr];
                },
              }}
              modifiersStyles={{
                hasEvent: {
                  fontWeight: "bold",
                  textDecoration: "underline",
                  textDecorationColor: "hsl(var(--primary))",
                },
              }}
            />
          </div>

          {/* Events on Selected Date */}
          {selectedDate && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">
                Events on {format(selectedDate, "MMM d, yyyy")}
              </h4>
              {eventsOnSelectedDate.length === 0 ? (
                <p className="text-sm text-muted-foreground">No events scheduled</p>
              ) : (
                <div className="space-y-2">
                  {eventsOnSelectedDate.map((event) => {
                    const config = getEventTypeConfig(event.type);
                    const Icon = config.icon;
                    return (
                      <div
                        key={event.id}
                        className={`flex items-start gap-3 p-3 rounded-lg border ${
                          event.completed ? "opacity-50" : ""
                        }`}
                      >
                        <div className={`p-1.5 rounded ${config.color}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium text-sm ${event.completed ? "line-through" : ""}`}>
                            {event.title}
                          </p>
                          {event.description && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {event.description}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => toggleComplete(event.id)}
                          >
                            <CheckCircle className={`w-4 h-4 ${event.completed ? "text-green-600" : "text-muted-foreground"}`} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                            onClick={() => deleteEvent(event.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upcoming Events */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Upcoming Deadlines
          </CardTitle>
          <CardDescription>
            Your next billing events and deadlines
          </CardDescription>
        </CardHeader>
        <CardContent>
          {upcomingEvents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">No upcoming events</p>
              <p className="text-sm">Add billing deadlines to stay on track</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((event) => {
                const config = getEventTypeConfig(event.type);
                const Icon = config.icon;
                return (
                  <div
                    key={event.id}
                    className="flex items-start gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className={`p-2 rounded-lg ${config.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-medium text-sm">{event.title}</p>
                        {event.isRecurring && (
                          <Badge variant="secondary" className="text-xs">Recurring</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(event.date), "EEEE, MMM d, yyyy")}
                      </p>
                      {event.description && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {event.description}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <Badge
                        variant="outline"
                        className={`${getDaysUntilColor(event.date)} text-xs`}
                      >
                        {getDaysUntilText(event.date)}
                      </Badge>
                      <div className="flex gap-1 mt-2 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => toggleComplete(event.id)}
                        >
                          <CheckCircle className="w-3.5 h-3.5 text-muted-foreground" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-muted-foreground hover:text-destructive"
                          onClick={() => deleteEvent(event.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Tips */}
          <div className="mt-6 p-4 rounded-lg bg-muted/50">
            <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
              <Bell className="w-4 h-4" />
              Ohio DODD Billing Reminders
            </h4>
            <ul className="text-xs text-muted-foreground space-y-1.5">
              <li>• Claims must be submitted within 365 days of service</li>
              <li>• EVV data must match billing claims exactly</li>
              <li>• Review denied claims within 30 days for timely appeal</li>
              <li>• Prior authorizations expire - check dates before billing</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
