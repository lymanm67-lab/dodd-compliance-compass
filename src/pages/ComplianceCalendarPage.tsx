import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { CalendarTTSInstructions } from "@/components/CalendarTTSInstructions";
import { PageTooltipOverlay, RestartTooltipsButton } from "@/components/PageTooltipOverlay";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CalendarExportTools } from "@/components/CalendarExportTools";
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
import { useComplianceEvents } from "@/hooks/useComplianceEvents";
import { useIWillCommitments } from "@/hooks/useIWillCommitments";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { useDemoSettings } from "@/components/DemoSettingsPanel";
import { DemoModeActivationTip } from "@/components/DemoModeActivationTip";
import { useDemoScenarioState } from "@/hooks/useDemoScenarioState";
import { DemoDataIndicator } from "@/components/DemoDataBadge";
import { ListSkeleton, CardSkeleton } from "@/components/LoadingSkeletons";
import { Link, useNavigate } from "react-router-dom";
import { PageTourHeader } from "@/components/PageTourHeader";
import {
  Calendar,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Award,
  Target,
  Flame,
  Trash2,
  Pencil,
  CalendarDays,
  Sparkles,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  GraduationCap,
  Users,
  ClipboardCheck,
  Stethoscope,
  ShieldCheck,
  RefreshCcw,
  Briefcase,
} from "lucide-react";
import { format, parseISO, differenceInDays, isToday, isPast } from "date-fns";
import { cn } from "@/lib/utils";

const EVENT_TYPES = [
  { value: "review", label: "Site Review", icon: FileText, color: "text-blue-500" },
  { value: "certification", label: "Certification", icon: Award, color: "text-green-500" },
  { value: "deadline", label: "Deadline", icon: Clock, color: "text-orange-500" },
  { value: "training", label: "Staff Training", icon: GraduationCap, color: "text-indigo-500" },
  { value: "conducting-training", label: "Conducting Training", icon: Users, color: "text-cyan-500" },
  { value: "professional-development", label: "Professional Development", icon: Briefcase, color: "text-violet-500" },
  { value: "drill", label: "Safety Drill", icon: Flame, color: "text-red-500" },
  { value: "inspection", label: "Inspection", icon: ClipboardCheck, color: "text-teal-500" },
  { value: "license-renewal", label: "License Renewal", icon: ShieldCheck, color: "text-emerald-500" },
  { value: "staff-meeting", label: "Staff Meeting", icon: Users, color: "text-sky-500" },
  { value: "client-meeting", label: "Client Meeting", icon: Stethoscope, color: "text-pink-500" },
  { value: "consultation", label: "Consultation", icon: FlaskConical, color: "text-fuchsia-500" },
  { value: "policy-update", label: "Policy Update", icon: RefreshCcw, color: "text-amber-500" },
  { value: "contract", label: "Contract / Agreement", icon: Briefcase, color: "text-violet-500" },
  { value: "iwill", label: "I WILL Target", icon: Target, color: "text-purple-500" },
  { value: "other", label: "Other", icon: Calendar, color: "text-gray-500" },
];

export default function ComplianceCalendarPage() {
  const { user } = useAuth();
  const { isDemoMode, demoDataCleared, demoData } = useDemo();
  const { settings } = useDemoSettings();
  const { scenario, calendarEvents: scenarioEvents, getScenarioName } = useDemoScenarioState();
  const {
    upcomingEvents,
    completedEvents,
    urgentEvents,
    loading,
    createEvent,
    updateEvent,
    deleteEvent,
    markComplete,
  } = useComplianceEvents();
  const { activeCommitments } = useIWillCommitments();
  const [seeding, setSeeding] = useState(false);

  const handleAutoSeed = async () => {
    const { OHIO_COMPLIANCE_DEADLINES, nextOccurrence } = await import("@/data/ohioComplianceDeadlines");
    const existingTitles = new Set([...upcomingEvents, ...completedEvents].map((e) => e.title));
    const toAdd = OHIO_COMPLIANCE_DEADLINES.filter((d) => !existingTitles.has(d.title));
    if (!toAdd.length) {
      const { toast } = await import("@/hooks/use-toast");
      toast({ title: "Already seeded", description: "All Ohio deadlines are already on your calendar." });
      return;
    }
    setSeeding(true);
    let added = 0;
    for (const d of toAdd) {
      const result = await createEvent({
        title: d.title,
        description: d.description,
        event_type: d.event_type,
        event_date: nextOccurrence(d),
        reminder_days: d.reminder_days,
        is_recurring: true,
        recurrence_pattern: d.recurrence_pattern,
      });
      if (result) added++;
    }
    setSeeding(false);
    const { toast } = await import("@/hooks/use-toast");
    toast({ title: "Ohio deadlines added", description: `${added} recurring compliance events seeded.` });
  };


  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [urgentExpanded, setUrgentExpanded] = useState(true);
  const [upcomingExpanded, setUpcomingExpanded] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    event_type: "deadline",
    event_date: "",
    reminder_days: "7",
  });
  const [saving, setSaving] = useState(false);

  // Mark calendar as visited for Quick Actions completion tracking
  useEffect(() => {
    localStorage.setItem("calendarVisited", JSON.stringify(true));
    // Notify the dashboard immediately (same tab) so the Quick Action can update without refresh.
    window.dispatchEvent(new Event("calendarVisited"));
  }, []);

  // Use demo data when demo mode is enabled and not cleared
  const isAuthenticated = !!user;
  const showDemoEvents = isDemoMode && settings.showCalendarEvents && !demoDataCleared;
  
  // Merge default demo events with scenario-specific events
  const allDemoEvents = showDemoEvents 
    ? [...demoData.events, ...scenarioEvents]
    : [];
  
  // When in demo mode, show demo data; otherwise show real data for authenticated users
  const displayEvents = showDemoEvents 
    ? allDemoEvents.filter(e => e.status === "upcoming")
    : (isAuthenticated ? upcomingEvents : []);
  const displayCompletedEvents = showDemoEvents 
    ? allDemoEvents.filter(e => e.status === "completed")
    : (isAuthenticated ? completedEvents : []);
  const displayUrgentEvents = showDemoEvents 
    ? allDemoEvents.filter(e => {
        const days = differenceInDays(parseISO(e.event_date), new Date());
        return days <= 7 && days >= 0 && e.status === "upcoming";
      })
    : (isAuthenticated ? urgentEvents : []);
  const displayIWillEvents = showDemoEvents 
    ? demoData.commitments.filter(c => c.status === "active" && c.target_date).map((c) => ({
        id: `iwill-${c.id}`,
        title: c.intent,
        description: `Progress: ${c.progress}%`,
        event_type: "iwill",
        event_date: c.target_date,
        status: "upcoming",
        isIWill: true,
        progress: c.progress,
      }))
    : (isAuthenticated 
        ? activeCommitments.filter((c) => c.target_date).map((c) => ({
            id: `iwill-${c.id}`,
            title: c.intent,
            description: `Progress: ${c.progress}%`,
            event_type: "iwill",
            event_date: c.target_date!,
            status: "upcoming",
            isIWill: true,
            progress: c.progress,
          }))
        : []);

  const handleSubmit = async () => {
    if (!formData.title || !formData.event_date) return;

    setSaving(true);
    if (editingEventId) {
      await updateEvent(editingEventId, {
        title: formData.title,
        description: formData.description,
        event_type: formData.event_type,
        event_date: formData.event_date,
        reminder_days: parseInt(formData.reminder_days),
      });
    } else {
      await createEvent({
        title: formData.title,
        description: formData.description,
        event_type: formData.event_type,
        event_date: formData.event_date,
        reminder_days: parseInt(formData.reminder_days),
      });
    }
    setFormData({
      title: "",
      description: "",
      event_type: "deadline",
      event_date: "",
      reminder_days: "7",
    });
    setEditingEventId(null);
    setDialogOpen(false);
    setSaving(false);
  };

  const handleEdit = (event: any) => {
    setEditingEventId(event.id);
    setFormData({
      title: event.title,
      description: event.description || "",
      event_type: event.event_type,
      event_date: event.event_date,
      reminder_days: String(event.reminder_days ?? 7),
    });
    setDialogOpen(true);
  };

  const getEventTypeInfo = (type: string) => {
    return EVENT_TYPES.find((t) => t.value === type) || EVENT_TYPES[5];
  };

  const getDaysUntil = (date: string) => {
    const eventDate = parseISO(date);
    if (isToday(eventDate)) return "Today";
    if (isPast(eventDate)) return "Overdue";
    const days = differenceInDays(eventDate, new Date());
    if (days === 1) return "Tomorrow";
    return `${days} days`;
  };

  const getUrgencyColor = (date: string) => {
    const eventDate = parseISO(date);
    if (isPast(eventDate)) return "text-traffic-red bg-traffic-red/10 border-traffic-red";
    const days = differenceInDays(eventDate, new Date());
    if (days <= 3) return "text-traffic-red bg-traffic-red/10 border-traffic-red";
    if (days <= 7) return "text-traffic-yellow bg-traffic-yellow/10 border-traffic-yellow";
    return "text-traffic-green bg-traffic-green/10 border-traffic-green";
  };

  // Filter events based on focus mode (only show urgent when in focus mode)
  const allUpcomingEvents = [...displayEvents, ...displayIWillEvents]
    .filter((event) => {
      if (!focusMode) return true;
      const days = differenceInDays(parseISO(event.event_date), new Date());
      return days <= 7;
    })
    .sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime());

  // Events for export (all upcoming, not filtered by focus mode)
  const exportEvents = [...displayEvents, ...displayIWillEvents].sort(
    (a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime()
  );

  return (
    <Layout>
      <PageSEOConfig page="calendar" />
      <PageTooltipOverlay pageId="calendar" />
      <div className="container py-6 space-y-6">
        {/* Navigation & Tour Header */}
        <PageTourHeader routePath="/calendar" showDemoToggle={false} />
        
        {/* Demo Mode TTS Instructions - shows when demo mode is active */}
        <CalendarTTSInstructions autoPlay={false} />
        
        {/* Demo Mode Activation Tip - shows when demo mode is inactive */}
        <DemoModeActivationTip
          description="sample compliance events, deadlines, and I WILL targets with audio narration"
          className="mb-6"
        />
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-center sm:text-left">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 whitespace-nowrap">
              <CalendarDays className="h-6 w-6 sm:h-8 sm:w-8 text-primary shrink-0" />
              Compliance Calendar
            </h1>
            <p className="text-xs sm:text-sm text-foreground">
              Track deadlines and certifications
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <CalendarExportTools 
              events={exportEvents}
              focusMode={focusMode}
              onFocusModeChange={setFocusMode}
            />
            {isAuthenticated && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleAutoSeed}
                disabled={seeding}
                className="gap-2"
              >
                <Sparkles className="h-4 w-4" />
                {seeding ? "Seeding…" : "Seed Ohio Deadlines"}
              </Button>
            )}
            {isAuthenticated ? (

              <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) setEditingEventId(null); }}>
                <DialogTrigger asChild>
                  <Button className="gap-2" data-demo="add-event" onClick={() => { setEditingEventId(null); setFormData({ title: "", description: "", event_type: "deadline", event_date: "", reminder_days: "7" }); }}>
                    <Plus className="h-4 w-4" />
                    Add Event
                  </Button>
                </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingEventId ? "Edit Compliance Event" : "Add Compliance Event"}</DialogTitle>
                <DialogDescription>
                  {editingEventId ? "Update the event details below." : "Create a new deadline, review, or reminder."}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Event Title *</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="DODD Annual Review"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Additional details..."
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Event Type</Label>
                    <Select
                      value={formData.event_type}
                      onValueChange={(v) =>
                        setFormData((prev) => ({ ...prev, event_type: v }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {EVENT_TYPES.filter((t) => t.value !== "iwill").map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Event Date *</Label>
                    <Input
                      type="date"
                      value={formData.event_date}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, event_date: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Remind me (days before)</Label>
                  <Select
                    value={formData.reminder_days}
                    onValueChange={(v) =>
                      setFormData((prev) => ({ ...prev, reminder_days: v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 day</SelectItem>
                      <SelectItem value="3">3 days</SelectItem>
                      <SelectItem value="7">1 week</SelectItem>
                      <SelectItem value="14">2 weeks</SelectItem>
                      <SelectItem value="30">1 month</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!formData.title || !formData.event_date || saving}
                >
                  {saving ? (editingEventId ? "Saving..." : "Adding...") : (editingEventId ? "Save Changes" : "Add Event")}
                </Button>
              </DialogFooter>
            </DialogContent>
            </Dialog>
            ) : (
              <Button asChild className="gap-2">
                <Link to="/auth">
                  <Plus className="h-4 w-4" />
                  Sign in to Add Events
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Demo Mode Banner */}
        {!isAuthenticated && (
          <Card className="border-primary/50 bg-primary/5">
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Viewing Demo Data</p>
                    <p className="text-sm text-foreground">
                      Sign in to create and manage your own compliance events
                    </p>
                  </div>
                </div>
                <Button asChild size="sm">
                  <Link to="/auth">Sign In</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-demo="filter-type">
          <Card>
            <CardContent className="p-4 text-center">
              <AlertTriangle className="h-6 w-6 text-traffic-red mx-auto mb-2" />
              <p className="text-2xl font-bold">{displayUrgentEvents.length}</p>
              <p className="text-xs text-muted-foreground">Urgent (7 days)</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Clock className="h-6 w-6 text-traffic-yellow mx-auto mb-2" />
              <p className="text-2xl font-bold">{allUpcomingEvents.length}</p>
              <p className="text-xs text-muted-foreground">Upcoming</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Target className="h-6 w-6 text-purple-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{displayIWillEvents.length}</p>
              <p className="text-xs text-muted-foreground">I WILL Targets</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <CheckCircle2 className="h-6 w-6 text-traffic-green mx-auto mb-2" />
              <p className="text-2xl font-bold">{displayCompletedEvents.length}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
        </div>

        {/* Urgent Events Alert */}
        {displayUrgentEvents.length > 0 && (
          <Collapsible open={urgentExpanded} onOpenChange={setUrgentExpanded}>
            <Card className="border-traffic-red/50 bg-traffic-red/5">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2 text-traffic-red">
                    <AlertTriangle className="h-5 w-5" />
                    Urgent Deadlines
                    <Badge variant="destructive" className="ml-2">{displayUrgentEvents.length}</Badge>
                  </CardTitle>
                  {isDemoMode && (
                    <CollapsibleTrigger asChild>
                      <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
                        {urgentExpanded ? (
                          <>
                            <ChevronUp className="h-4 w-4" />
                            <span className="text-xs">Collapse</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-4 w-4" />
                            <span className="text-xs">Expand</span>
                          </>
                        )}
                      </Button>
                    </CollapsibleTrigger>
                  )}
                </div>
              </CardHeader>
              <CollapsibleContent>
                <CardContent>
                  <div className="space-y-2">
                    {displayUrgentEvents.map((event) => (
                      <div
                        key={event.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-2 rounded bg-background gap-1 sm:gap-2"
                      >
                        <span className="font-medium min-w-0 truncate" title={event.title}>{event.title}</span>
                        <Badge variant="destructive" className="whitespace-nowrap flex-shrink-0 text-xs w-fit">{getDaysUntil(event.event_date)}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        )}

        {/* Main Calendar List */}
        <Collapsible open={upcomingExpanded} onOpenChange={setUpcomingExpanded}>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    Upcoming Events
                    <Badge variant="secondary" className="ml-1">{allUpcomingEvents.length}</Badge>
                  </CardTitle>
                  <CardDescription>
                    All deadlines, reviews, and commitments sorted by date
                  </CardDescription>
                </div>
                {isDemoMode && (
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
                      {upcomingExpanded ? (
                        <>
                          <ChevronUp className="h-4 w-4" />
                          <span className="text-xs">Collapse</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" />
                          <span className="text-xs">Expand</span>
                        </>
                      )}
                    </Button>
                  </CollapsibleTrigger>
                )}
              </div>
            </CardHeader>
            <CollapsibleContent>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : allUpcomingEvents.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      No upcoming events. Add deadlines and set I WILL target dates to see them here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {allUpcomingEvents.map((event: any) => {
                      const typeInfo = getEventTypeInfo(event.event_type);
                      const IconComponent = typeInfo.icon;
                      const isIWill = event.isIWill;

                      return (
                        <div
                          key={event.id}
                          data-demo={allUpcomingEvents.indexOf(event) === 0 ? "calendar-event" : undefined}
                          className={cn(
                            "flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 rounded-lg border gap-2 sm:gap-4",
                            isIWill && "bg-purple-500/5 border-purple-500/30"
                          )}
                        >
                          <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                            <div
                              className={cn(
                                "h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center flex-shrink-0",
                                isIWill ? "bg-purple-500/10" : "bg-muted"
                              )}
                            >
                              <IconComponent className={cn("h-4 w-4 sm:h-5 sm:w-5", typeInfo.color)} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-medium truncate text-sm sm:text-base">{event.title}</p>
                              <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-foreground">
                                <span className="whitespace-nowrap">{format(parseISO(event.event_date), "MMM d, yyyy")}</span>
                                {event.description && (
                                  <>
                                    <span className="hidden sm:inline">•</span>
                                    <span className="hidden sm:inline truncate">{event.description}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0 pl-12 sm:pl-0">
                            <Badge variant="outline" className={cn(getUrgencyColor(event.event_date), "whitespace-nowrap text-xs flex-shrink-0")}>
                              {getDaysUntil(event.event_date)}
                            </Badge>
                            {!isIWill && isAuthenticated && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleEdit(event)}
                                  className="text-muted-foreground hover:text-primary"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => markComplete(event.id)}
                                  className="text-muted-foreground hover:text-traffic-green"
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => deleteEvent(event.id)}
                                  className="text-muted-foreground hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Completed Events */}
        {displayCompletedEvents.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-traffic-green" />
                Completed ({displayCompletedEvents.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {displayCompletedEvents.slice(0, 5).map((event) => {
                  const typeInfo = getEventTypeInfo(event.event_type);
                  return (
                    <div
                      key={event.id}
                      className="flex items-center justify-between p-3 rounded-lg border opacity-70"
                    >
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-traffic-green" />
                        <span className="line-through">{event.title}</span>
                      </div>
                      <span className="text-sm text-foreground">
                        {format(parseISO(event.event_date), "MMM d")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
