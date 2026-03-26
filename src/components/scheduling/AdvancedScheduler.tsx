import { useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  ArrowUpDown,
  Wand2,
} from "lucide-react";
import { format, addDays, startOfWeek, isSameDay } from "date-fns";
import { toast } from "sonner";

interface Shift {
  id: string;
  staffName: string;
  role: string;
  date: Date;
  startTime: string;
  endTime: string;
  location: string;
  clientName?: string;
  status: "scheduled" | "confirmed" | "in-progress" | "completed" | "no-show";
  matchScore?: number;
}

interface ShiftTemplate {
  id: string;
  name: string;
  role: string;
  startTime: string;
  endTime: string;
  location: string;
  daysOfWeek: number[];
}

interface StaffMember {
  id: string;
  name: string;
  role: string;
  certifications: string[];
  preferredLocations: string[];
  maxHoursPerWeek: number;
  currentHours: number;
  availability: number[];
  rating: number;
}

const DEMO_STAFF: StaffMember[] = [
  { id: "s1", name: "Maria Johnson", role: "DSP", certifications: ["CPR", "First Aid", "Med Admin"], preferredLocations: ["Community Home A"], maxHoursPerWeek: 40, currentHours: 32, availability: [1,2,3,4,5], rating: 4.8 },
  { id: "s2", name: "David Chen", role: "DSP", certifications: ["CPR", "First Aid"], preferredLocations: ["Community Home A", "Community Home B"], maxHoursPerWeek: 40, currentHours: 24, availability: [1,2,3,4,5,6], rating: 4.5 },
  { id: "s3", name: "Lisa Brown", role: "QIDP", certifications: ["CPR", "First Aid", "QIDP Cert"], preferredLocations: ["Day Program Center"], maxHoursPerWeek: 40, currentHours: 40, availability: [1,2,3,4,5], rating: 4.9 },
  { id: "s4", name: "Robert Taylor", role: "DSP", certifications: ["CPR"], preferredLocations: ["Community Home B"], maxHoursPerWeek: 32, currentHours: 16, availability: [0,1,2,3,4,5,6], rating: 4.2 },
  { id: "s5", name: "Angela White", role: "RN", certifications: ["RN License", "CPR", "IV Cert"], preferredLocations: ["Main Office"], maxHoursPerWeek: 40, currentHours: 32, availability: [1,2,3,4,5], rating: 4.7 },
];

const DEMO_TEMPLATES: ShiftTemplate[] = [
  { id: "t1", name: "Morning DSP", role: "DSP", startTime: "07:00", endTime: "15:00", location: "Community Home A", daysOfWeek: [1,2,3,4,5] },
  { id: "t2", name: "Evening DSP", role: "DSP", startTime: "15:00", endTime: "23:00", location: "Community Home A", daysOfWeek: [1,2,3,4,5] },
  { id: "t3", name: "Night DSP", role: "DSP", startTime: "23:00", endTime: "07:00", location: "Community Home B", daysOfWeek: [0,1,2,3,4,5,6] },
  { id: "t4", name: "QIDP Day", role: "QIDP", startTime: "09:00", endTime: "17:00", location: "Day Program Center", daysOfWeek: [1,2,3,4,5] },
];

const INITIAL_SHIFTS: Shift[] = [
  { id: "sh1", staffName: "Maria Johnson", role: "DSP", date: new Date(), startTime: "07:00", endTime: "15:00", location: "Community Home A", clientName: "James W.", status: "confirmed", matchScore: 95 },
  { id: "sh2", staffName: "David Chen", role: "DSP", date: new Date(), startTime: "15:00", endTime: "23:00", location: "Community Home A", clientName: "Sarah M.", status: "scheduled", matchScore: 82 },
  { id: "sh3", staffName: "Lisa Brown", role: "QIDP", date: new Date(), startTime: "09:00", endTime: "17:00", location: "Day Program Center", status: "in-progress", matchScore: 98 },
  { id: "sh4", staffName: "Open Shift", role: "DSP", date: addDays(new Date(), 1), startTime: "23:00", endTime: "07:00", location: "Community Home B", status: "scheduled" },
  { id: "sh5", staffName: "Robert Taylor", role: "DSP", date: addDays(new Date(), 1), startTime: "07:00", endTime: "15:00", location: "Community Home B", clientName: "Tom K.", status: "scheduled", matchScore: 70 },
];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const statusColors: Record<string, string> = {
  scheduled: "border-l-muted-foreground bg-muted/30",
  confirmed: "border-l-primary bg-primary/5",
  "in-progress": "border-l-green-500 bg-green-500/5",
  completed: "border-l-muted bg-muted/20",
  "no-show": "border-l-destructive bg-destructive/5",
};

export default function AdvancedScheduler() {
  const [shifts, setShifts] = useState<Shift[]>(INITIAL_SHIFTS);
  const [templates, setTemplates] = useState<ShiftTemplate[]>(DEMO_TEMPLATES);
  const [activeView, setActiveView] = useState("week");
  const [draggedShift, setDraggedShift] = useState<string | null>(null);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<Array<{ shiftId: string; staff: StaffMember; score: number; reasons: string[] }>>([]);

  const weekStart = startOfWeek(new Date());
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const handleDragStart = (shiftId: string) => setDraggedShift(shiftId);

  const handleDrop = (targetDate: Date) => {
    if (!draggedShift) return;
    setShifts(prev => prev.map(s =>
      s.id === draggedShift ? { ...s, date: targetDate } : s
    ));
    setDraggedShift(null);
    toast.success("Shift moved");
  };

  const applyTemplate = (template: ShiftTemplate) => {
    const newShifts: Shift[] = template.daysOfWeek.map(day => {
      const date = addDays(weekStart, day);
      return {
        id: crypto.randomUUID(),
        staffName: "Open Shift",
        role: template.role,
        date,
        startTime: template.startTime,
        endTime: template.endTime,
        location: template.location,
        status: "scheduled" as const,
      };
    });
    setShifts(prev => [...prev, ...newShifts]);
    toast.success(`Applied "${template.name}" template — ${newShifts.length} shifts created`);
  };

  const runAIMatching = () => {
    setShowAIPanel(true);
    const openShifts = shifts.filter(s => s.staffName === "Open Shift");
    
    const suggestions = openShifts.flatMap(shift => {
      const eligible = DEMO_STAFF.filter(staff => {
        const dayOfWeek = shift.date.getDay();
        return staff.role === shift.role && 
               staff.availability.includes(dayOfWeek) &&
               staff.currentHours < staff.maxHoursPerWeek;
      });

      return eligible.map(staff => {
        let score = 50;
        if (staff.preferredLocations.includes(shift.location)) score += 20;
        if (staff.currentHours < staff.maxHoursPerWeek - 8) score += 15;
        score += (staff.rating - 4.0) * 15;
        score = Math.min(99, Math.round(score));

        const reasons: string[] = [];
        if (staff.preferredLocations.includes(shift.location)) reasons.push("Preferred location");
        if (staff.currentHours < 30) reasons.push("Available hours");
        if (staff.rating >= 4.5) reasons.push("High performance");
        if (staff.certifications.length >= 3) reasons.push("Full certs");

        return { shiftId: shift.id, staff, score, reasons };
      }).sort((a, b) => b.score - a.score).slice(0, 3);
    });

    setAiSuggestions(suggestions);
    toast.success(`AI found ${suggestions.length} matches for open shifts`);
  };

  const acceptSuggestion = (shiftId: string, staffName: string, score: number) => {
    setShifts(prev => prev.map(s =>
      s.id === shiftId ? { ...s, staffName, matchScore: score } : s
    ));
    setAiSuggestions(prev => prev.filter(s => s.shiftId !== shiftId));
    toast.success(`Assigned ${staffName}`);
  };

  const openShiftCount = shifts.filter(s => s.staffName === "Open Shift").length;
  const uniqueStaff = new Set(shifts.filter(s => s.staffName !== "Open Shift").map(s => s.staffName)).size;

  return (
    <div className="space-y-6">
      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="pt-4 pb-3 flex items-center gap-3">
          <Users className="h-6 w-6 text-primary" />
          <div><p className="text-xl font-bold">{uniqueStaff}</p><p className="text-xs text-muted-foreground">Active Staff</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 flex items-center gap-3">
          <CalendarIcon className="h-6 w-6 text-primary" />
          <div><p className="text-xl font-bold">{shifts.length}</p><p className="text-xs text-muted-foreground">Total Shifts</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 flex items-center gap-3">
          <AlertTriangle className="h-6 w-6 text-destructive" />
          <div><p className="text-xl font-bold">{openShiftCount}</p><p className="text-xs text-muted-foreground">Open Shifts</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-4 pb-3 flex items-center gap-3">
          <Sparkles className="h-6 w-6 text-primary" />
          <div><p className="text-xl font-bold">{aiSuggestions.length}</p><p className="text-xs text-muted-foreground">AI Suggestions</p></div>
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
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={runAIMatching} disabled={openShiftCount === 0}>
            <Wand2 className="h-4 w-4 mr-1" />AI Auto-Fill ({openShiftCount})
          </Button>
        </div>
      </div>

      {/* Week View - Drag & Drop Grid */}
      {activeView === "week" && (
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map(day => {
            const dayShifts = shifts.filter(s => isSameDay(s.date, day));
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
                <div className="text-center mb-2">
                  <p className={`text-xs font-medium ${isToday ? "text-primary" : "text-muted-foreground"}`}>
                    {DAY_NAMES[day.getDay()]}
                  </p>
                  <p className={`text-lg font-bold ${isToday ? "text-primary" : ""}`}>
                    {format(day, "d")}
                  </p>
                </div>
                <div className="space-y-1">
                  {dayShifts.map(shift => (
                    <div
                      key={shift.id}
                      draggable
                      onDragStart={() => handleDragStart(shift.id)}
                      className={`p-1.5 rounded border-l-2 text-xs cursor-grab active:cursor-grabbing ${statusColors[shift.status]}`}
                    >
                      <div className="flex items-center gap-1">
                        <GripVertical className="h-3 w-3 text-muted-foreground shrink-0" />
                        <span className="font-medium truncate">{shift.staffName}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-0.5 text-muted-foreground">
                        <Clock className="h-2.5 w-2.5" />
                        {shift.startTime}–{shift.endTime}
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="h-2.5 w-2.5" />
                        <span className="truncate">{shift.location}</span>
                      </div>
                      {shift.matchScore && (
                        <Badge variant="outline" className="text-[8px] mt-0.5">
                          {shift.matchScore}% match
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Templates View */}
      {activeView === "templates" && (
        <div className="grid md:grid-cols-2 gap-4">
          {templates.map(template => (
            <Card key={template.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center justify-between">
                  {template.name}
                  <Badge variant="outline">{template.role}</Badge>
                </CardTitle>
                <CardDescription>
                  {template.startTime}–{template.endTime} @ {template.location}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-1 mb-3">
                  {DAY_NAMES.map((d, i) => (
                    <Badge
                      key={d}
                      variant={template.daysOfWeek.includes(i) ? "default" : "outline"}
                      className="text-[10px] px-1.5"
                    >
                      {d}
                    </Badge>
                  ))}
                </div>
                <Button size="sm" variant="outline" className="w-full" onClick={() => applyTemplate(template)}>
                  <Copy className="h-3 w-3 mr-1" />Apply to This Week
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Staff View */}
      {activeView === "staff" && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DEMO_STAFF.map(staff => (
            <Card key={staff.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center justify-between">
                  {staff.name}
                  <Badge variant="outline">{staff.role}</Badge>
                </CardTitle>
                <CardDescription>
                  {staff.currentHours}/{staff.maxHoursPerWeek}h this week • ⭐ {staff.rating}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs font-medium mb-1">Availability</p>
                    <div className="flex gap-1">
                      {DAY_NAMES.map((d, i) => (
                        <Badge key={d} variant={staff.availability.includes(i) ? "default" : "outline"} className="text-[10px] px-1.5">
                          {d}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium mb-1">Certifications</p>
                    <div className="flex flex-wrap gap-1">
                      {staff.certifications.map(cert => (
                        <Badge key={cert} variant="secondary" className="text-[10px]">{cert}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium mb-1">Preferred Locations</p>
                    <div className="flex flex-wrap gap-1">
                      {staff.preferredLocations.map(loc => (
                        <Badge key={loc} variant="outline" className="text-[10px]">{loc}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* AI Suggestions Panel */}
      {showAIPanel && aiSuggestions.length > 0 && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              AI Caregiver Matching
            </CardTitle>
            <CardDescription>Suggested staff assignments based on availability, skills, location, and performance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {aiSuggestions.map((suggestion, i) => {
              const shift = shifts.find(s => s.id === suggestion.shiftId);
              if (!shift) return null;
              return (
                <div key={`${suggestion.shiftId}-${suggestion.staff.id}`} className="flex items-center justify-between p-3 rounded-lg bg-background border">
                  <div className="flex items-center gap-3">
                    <div className="text-center">
                      <p className={`text-lg font-bold ${suggestion.score >= 80 ? "text-green-600" : suggestion.score >= 60 ? "text-amber-600" : "text-muted-foreground"}`}>
                        {suggestion.score}%
                      </p>
                      <p className="text-[10px] text-muted-foreground">match</p>
                    </div>
                    <div>
                      <p className="font-medium text-sm">{suggestion.staff.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(shift.date, "EEE MMM d")} • {shift.startTime}–{shift.endTime} • {shift.location}
                      </p>
                      <div className="flex gap-1 mt-1">
                        {suggestion.reasons.map(r => (
                          <Badge key={r} variant="secondary" className="text-[9px]">{r}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Button size="sm" onClick={() => acceptSuggestion(suggestion.shiftId, suggestion.staff.name, suggestion.score)}>
                    <CheckCircle2 className="h-3 w-3 mr-1" />Assign
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
