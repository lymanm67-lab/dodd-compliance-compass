import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Calendar as CalendarIcon,
  Plus,
  Sparkles,
  Copy,
  GripVertical,
  Users,
  Clock,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Wand2,
  Pencil,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { format, addDays, startOfWeek, isSameDay, parseISO } from "date-fns";
import { setActiveShift, ZIONS_START_SHIFT_EVT } from "@/lib/zions/activeShift";
import { Play } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import StaffEditorDialog, { type StaffRow } from "./StaffEditorDialog";
import { range12h } from "./formatTime";
import ShiftEditorDialog, { type ShiftRow } from "./ShiftEditorDialog";
import TemplateEditorDialog, { type TemplateRow } from "./TemplateEditorDialog";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import AISchedulerAssist from "./AISchedulerAssist";
import { SEED_TEMPLATES } from "./seedTemplates";


const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const statusColors: Record<string, string> = {
  scheduled: "border-l-muted-foreground bg-muted/30",
  confirmed: "border-l-primary bg-primary/5",
  "in-progress": "border-l-green-500 bg-green-500/5",
  completed: "border-l-muted bg-muted/20",
  cancelled: "border-l-muted bg-muted/20",
  "no-show": "border-l-destructive bg-destructive/5",
};

export default function AdvancedScheduler() {
  const [userId, setUserId] = useState<string | null>(null);
  const [shifts, setShifts] = useState<ShiftRow[]>([]);
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeView, setActiveView] = useState("week");
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [draggedShift, setDraggedShift] = useState<string | null>(null);

  const [showAIPanel, setShowAIPanel] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<
    Array<{ shiftId: string; staff: StaffRow; score: number; reasons: string[] }>
  >([]);

  const [shiftDialogOpen, setShiftDialogOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<ShiftRow | null>(null);
  const [newShiftDate, setNewShiftDate] = useState<Date | undefined>();

  const [staffDialogOpen, setStaffDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffRow | null>(null);

  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TemplateRow | null>(null);

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const loadAll = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);
    if (!user) { setLoading(false); return; }

    const weekEnd = addDays(weekStart, 6);
    const [shiftsRes, staffRes, templatesRes] = await Promise.all([
      supabase.from("schedule_shifts").select("*")
        .gte("shift_date", format(weekStart, "yyyy-MM-dd"))
        .lte("shift_date", format(weekEnd, "yyyy-MM-dd"))
        .order("start_time"),
      supabase.from("schedule_staff").select("*").eq("active", true).order("name"),
      supabase.from("schedule_shift_templates").select("*").order("name"),
    ]);

    if (shiftsRes.data) setShifts(shiftsRes.data as ShiftRow[]);
    if (staffRes.data) setStaff(staffRes.data as StaffRow[]);
    if (templatesRes.data) setTemplates(templatesRes.data as TemplateRow[]);
    setLoading(false);
  }, [weekStart]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleDragStart = (id: string) => setDraggedShift(id);
  const handleDrop = async (targetDate: Date) => {
    if (!draggedShift) return;
    const newDate = format(targetDate, "yyyy-MM-dd");
    const { error } = await supabase.from("schedule_shifts")
      .update({ shift_date: newDate }).eq("id", draggedShift);
    setDraggedShift(null);
    if (error) { toast.error(error.message); return; }
    toast.success("Shift moved");
    loadAll();
  };

  const applyTemplate = async (template: TemplateRow) => {
    if (!userId) { toast.error("Sign in first"); return; }
    const rows = template.days_of_week.map(day => ({
      user_id: userId,
      staff_id: null,
      staff_name: "Open Shift",
      shift_date: format(addDays(weekStart, day), "yyyy-MM-dd"),
      start_time: template.start_time,
      end_time: template.end_time,
      role: template.role,
      location: template.location,
      status: "scheduled",
    }));
    const { error } = await supabase.from("schedule_shifts").insert(rows);
    if (error) { toast.error(error.message); return; }
    toast.success(`Applied "${template.name}" — ${rows.length} shifts created`);
    loadAll();
  };

  const loadSampleTemplates = async () => {
    if (!userId) { toast.error("Sign in first"); return; }
    // Partial unique index can't be used by supabase upsert, so do check-then-insert
    const { data: existing, error: fetchErr } = await supabase
      .from("schedule_shift_templates")
      .select("seed_key")
      .eq("user_id", userId)
      .not("seed_key", "is", null);
    if (fetchErr) { toast.error(fetchErr.message); return; }
    const have = new Set((existing ?? []).map((r: any) => r.seed_key));
    const rows = SEED_TEMPLATES
      .filter(t => !have.has(t.seed_key))
      .map(t => ({ ...t, user_id: userId }));
    if (rows.length === 0) { toast.info("Sample templates already loaded"); return; }
    const { error } = await supabase.from("schedule_shift_templates").insert(rows);
    if (error) { toast.error(error.message); return; }
    toast.success(`Loaded ${rows.length} sample templates`);
    loadAll();
  };

  const runAIMatching = () => {
    setShowAIPanel(true);
    const openShifts = shifts.filter(s => !s.staff_id);
    if (openShifts.length === 0) { toast.info("No open shifts to fill"); return; }
    if (staff.length === 0) { toast.error("Add staff to your roster first"); return; }

    const suggestions = openShifts.flatMap(shift => {
      const dayOfWeek = parseISO(shift.shift_date).getDay();
      const eligible = staff.filter(st =>
        st.role === shift.role && st.availability.includes(dayOfWeek)
      );
      return eligible.map(st => {
        let score = 50;
        if (shift.location && st.preferred_locations.includes(shift.location)) score += 20;
        if ((st.rating ?? 4) >= 4.5) score += 15;
        if (st.certifications.length >= 3) score += 10;
        score = Math.min(99, Math.round(score));
        const reasons: string[] = [];
        if (shift.location && st.preferred_locations.includes(shift.location)) reasons.push("Preferred location");
        if ((st.rating ?? 4) >= 4.5) reasons.push("High performance");
        if (st.certifications.length >= 3) reasons.push("Full certs");
        return { shiftId: shift.id, staff: st, score, reasons };
      }).sort((a, b) => b.score - a.score).slice(0, 3);
    });
    setAiSuggestions(suggestions);
    toast.success(`AI found ${suggestions.length} matches`);
  };

  const acceptSuggestion = async (shiftId: string, st: StaffRow, score: number) => {
    const { error } = await supabase.from("schedule_shifts")
      .update({ staff_id: st.id, staff_name: st.name, match_score: score })
      .eq("id", shiftId);
    if (error) { toast.error(error.message); return; }
    setAiSuggestions(prev => prev.filter(s => s.shiftId !== shiftId));
    toast.success(`Assigned ${st.name}`);
    loadAll();
  };

  const openShiftCount = shifts.filter(s => !s.staff_id).length;
  const uniqueStaff = new Set(shifts.filter(s => s.staff_id).map(s => s.staff_id)).size;

  if (loading) return <InlineLoadingState message="Loading schedule…" />;

  if (!userId) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          Sign in to manage your real schedule.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="pt-4 pb-3 flex items-center gap-3">
          <Users className="h-6 w-6 text-primary" />
          <div><p className="text-xl font-bold">{staff.length}</p><p className="text-xs text-muted-foreground">Staff in Roster</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 flex items-center gap-3">
          <CalendarIcon className="h-6 w-6 text-primary" />
          <div><p className="text-xl font-bold">{shifts.length}</p><p className="text-xs text-muted-foreground">Shifts This Week</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 flex items-center gap-3">
          <AlertTriangle className="h-6 w-6 text-destructive" />
          <div><p className="text-xl font-bold">{openShiftCount}</p><p className="text-xs text-muted-foreground">Open Shifts</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 flex items-center gap-3">
          <Sparkles className="h-6 w-6 text-primary" />
          <div><p className="text-xl font-bold">{uniqueStaff}</p><p className="text-xs text-muted-foreground">Scheduled Staff</p></div>
        </CardContent></Card>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <Tabs value={activeView} onValueChange={setActiveView}>
          <TabsList>
            <TabsTrigger value="week">Week View</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="staff">Staff</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex gap-2 flex-wrap">
          {activeView === "week" && (
            <>
              <Button variant="outline" size="sm" onClick={() => setWeekStart(prev => addDays(prev, -7))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setWeekStart(startOfWeek(new Date()))}>
                {format(weekStart, "MMM d")} – {format(addDays(weekStart, 6), "MMM d")}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setWeekStart(prev => addDays(prev, 7))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={runAIMatching} disabled={openShiftCount === 0}>
                <Wand2 className="h-4 w-4 mr-1" />AI Auto-Fill ({openShiftCount})
              </Button>
              <Button size="sm" onClick={() => { setEditingShift(null); setNewShiftDate(new Date()); setShiftDialogOpen(true); }}>
                <Plus className="h-4 w-4 mr-1" />New Shift
              </Button>
            </>
          )}
          {activeView === "staff" && (
            <Button size="sm" onClick={() => { setEditingStaff(null); setStaffDialogOpen(true); }}>
              <Plus className="h-4 w-4 mr-1" />Add Staff
            </Button>
          )}
          {activeView === "templates" && (
            <>
              <Button size="sm" variant="outline" onClick={loadSampleTemplates}>
                <Sparkles className="h-4 w-4 mr-1" />Load Sample Templates
              </Button>
              <Button size="sm" onClick={() => { setEditingTemplate(null); setTemplateDialogOpen(true); }}>
                <Plus className="h-4 w-4 mr-1" />New Template
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Week View */}
      {activeView === "week" && (
        <div className="space-y-3">
          <AISchedulerAssist weekStart={weekStart} userId={userId} onApplied={loadAll} />
          <div className="grid grid-cols-2 md:grid-cols-7 gap-2">
            {weekDays.map(day => {
            const dayShifts = shifts.filter(s => isSameDay(parseISO(s.shift_date), day));
            const isToday = isSameDay(day, new Date());
            return (
              <div
                key={day.toISOString()}
                className={`rounded-lg border min-h-[200px] p-2 transition-colors ${
                  isToday ? "border-primary bg-primary/5" : "border-border"
                } ${draggedShift ? "hover:bg-accent/50" : ""}`}
                onDragOver={e => e.preventDefault()}
                onDrop={() => handleDrop(day)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className={`text-xs font-medium ${isToday ? "text-primary" : "text-muted-foreground"}`}>
                      {DAY_NAMES[day.getDay()]}
                    </p>
                    <p className={`text-lg font-bold ${isToday ? "text-primary" : ""}`}>{format(day, "d")}</p>
                  </div>
                  <Button
                    size="sm" variant="ghost" className="h-6 w-6 p-0"
                    onClick={() => { setEditingShift(null); setNewShiftDate(day); setShiftDialogOpen(true); }}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                <div className="space-y-1">
                  {dayShifts.map(shift => (
                    <div
                      key={shift.id}
                      draggable
                      onDragStart={() => handleDragStart(shift.id)}
                      onClick={() => { setEditingShift(shift); setShiftDialogOpen(true); }}
                      className={`p-1.5 rounded border-l-2 text-xs cursor-pointer hover:bg-accent/40 ${statusColors[shift.status] ?? statusColors.scheduled}`}
                    >
                      <div className="flex items-center gap-1">
                        <GripVertical className="h-3 w-3 text-muted-foreground shrink-0" />
                        <span className="font-medium truncate">{shift.staff_name}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-0.5 text-muted-foreground">
                        <Clock className="h-2.5 w-2.5" />
                        {range12h(shift.start_time, shift.end_time)}
                      </div>
                      {shift.location && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="h-2.5 w-2.5" />
                          <span className="truncate">{shift.location}</span>
                        </div>
                      )}
                      {shift.match_score && (
                        <Badge variant="outline" className="text-[8px] mt-0.5">{shift.match_score}% match</Badge>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveShift({
                            shiftId: shift.id,
                            clientName: shift.client_name ?? "",
                            service: shift.role ?? "",
                            address: shift.location ?? "",
                            startTime: shift.start_time,
                            endTime: shift.end_time,
                            shiftDate: shift.shift_date,
                          });
                          window.dispatchEvent(new CustomEvent(ZIONS_START_SHIFT_EVT));
                          toast.success("Shift loaded into Clock In");
                        }}
                        className="mt-1 w-full inline-flex items-center justify-center gap-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-medium py-1 transition"
                      >
                        <Play className="h-2.5 w-2.5" /> Start this shift
                      </button>
                    </div>
                  ))}
                  {dayShifts.length === 0 && (
                    <p className="text-[10px] text-muted-foreground text-center py-2">No shifts</p>
                  )}
                </div>
              </div>
            );
            })}
          </div>
        </div>
      )}

      {/* Templates */}
      {activeView === "templates" && (
        <div className="grid md:grid-cols-2 gap-4">
          {templates.length === 0 && (
            <Card className="md:col-span-2"><CardContent className="py-10 text-center text-muted-foreground">
              No templates yet. Create one to apply recurring shifts in one click.
            </CardContent></Card>
          )}
          {templates.map(t => (
            <Card key={t.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center justify-between">
                  <span>{t.name}</span>
                  <Badge variant="outline">{t.role}</Badge>
                </CardTitle>
                <CardDescription>
                  {range12h(t.start_time, t.end_time)}{t.location ? ` @ ${t.location}` : ""}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-1 mb-3">
                  {DAY_NAMES.map((d, i) => (
                    <Badge key={d} variant={t.days_of_week.includes(i) ? "default" : "outline"} className="text-[10px] px-1.5">{d}</Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => applyTemplate(t)}>
                    <Copy className="h-3 w-3 mr-1" />Apply
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => { setEditingTemplate(t); setTemplateDialogOpen(true); }}>
                    <Pencil className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Staff Roster */}
      {activeView === "staff" && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {staff.length === 0 && (
            <Card className="md:col-span-2 lg:col-span-3"><CardContent className="py-10 text-center text-muted-foreground">
              No staff yet. Add your first employee to start scheduling.
            </CardContent></Card>
          )}
          {staff.map(s => (
            <Card key={s.id} className="cursor-pointer hover:border-primary/40" onClick={() => { setEditingStaff(s); setStaffDialogOpen(true); }}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center justify-between">
                  <span className="truncate">{s.name}</span>
                  <Badge variant="outline">{s.role}</Badge>
                </CardTitle>
                <CardDescription>
                  {s.max_hours_per_week}h max / week{s.rating ? ` • ⭐ ${s.rating}` : ""}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <p className="text-xs font-medium mb-1">Availability</p>
                  <div className="flex gap-1">
                    {DAY_NAMES.map((d, i) => (
                      <Badge key={d} variant={s.availability.includes(i) ? "default" : "outline"} className="text-[10px] px-1.5">{d}</Badge>
                    ))}
                  </div>
                </div>
                {s.certifications.length > 0 && (
                  <div>
                    <p className="text-xs font-medium mb-1">Certifications</p>
                    <div className="flex flex-wrap gap-1">
                      {s.certifications.map(c => <Badge key={c} variant="secondary" className="text-[10px]">{c}</Badge>)}
                    </div>
                  </div>
                )}
                {s.preferred_locations.length > 0 && (
                  <div>
                    <p className="text-xs font-medium mb-1">Preferred Locations</p>
                    <div className="flex flex-wrap gap-1">
                      {s.preferred_locations.map(l => <Badge key={l} variant="outline" className="text-[10px]">{l}</Badge>)}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* AI Panel */}
      {showAIPanel && aiSuggestions.length > 0 && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />AI Caregiver Matching
            </CardTitle>
            <CardDescription>Suggested assignments based on availability, certifications, location, and rating</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {aiSuggestions.map(sug => {
              const shift = shifts.find(s => s.id === sug.shiftId);
              if (!shift) return null;
              return (
                <div key={`${sug.shiftId}-${sug.staff.id}`} className="flex items-center justify-between p-3 rounded-lg bg-background border">
                  <div className="flex items-center gap-3">
                    <div className="text-center">
                      <p className={`text-lg font-bold ${sug.score >= 80 ? "text-green-600" : sug.score >= 60 ? "text-amber-600" : "text-muted-foreground"}`}>{sug.score}%</p>
                      <p className="text-[10px] text-muted-foreground">match</p>
                    </div>
                    <div>
                      <p className="font-medium text-sm">{sug.staff.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(parseISO(shift.shift_date), "EEE MMM d")} • {range12h(shift.start_time, shift.end_time)}{shift.location ? ` • ${shift.location}` : ""}
                      </p>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {sug.reasons.map(r => <Badge key={r} variant="secondary" className="text-[9px]">{r}</Badge>)}
                      </div>
                    </div>
                  </div>
                  <Button size="sm" onClick={() => acceptSuggestion(sug.shiftId, sug.staff, sug.score)}>
                    <CheckCircle2 className="h-3 w-3 mr-1" />Assign
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <ShiftEditorDialog
        open={shiftDialogOpen}
        onOpenChange={setShiftDialogOpen}
        shift={editingShift}
        defaultDate={newShiftDate}
        staff={staff}
        onSaved={loadAll}
      />
      <StaffEditorDialog
        open={staffDialogOpen}
        onOpenChange={setStaffDialogOpen}
        staff={editingStaff}
        onSaved={loadAll}
      />
      <TemplateEditorDialog
        open={templateDialogOpen}
        onOpenChange={setTemplateDialogOpen}
        template={editingTemplate}
        onSaved={loadAll}
      />
    </div>
  );
}
