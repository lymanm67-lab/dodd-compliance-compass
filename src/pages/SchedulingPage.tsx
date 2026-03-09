import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Plus, CalendarDays, List, Users, Clock, AlertTriangle, Search } from "lucide-react";
import { format, addDays, isSameDay } from "date-fns";
import { toast } from "sonner";

interface Shift {
  id: string;
  staffName: string;
  role: string;
  date: Date;
  startTime: string;
  endTime: string;
  location: string;
  status: "scheduled" | "confirmed" | "in-progress" | "completed" | "no-show";
  clientName?: string;
}

const DEMO_SHIFTS: Shift[] = [
  { id: "1", staffName: "Maria Johnson", role: "DSP", date: new Date(), startTime: "07:00", endTime: "15:00", location: "Community Home A", status: "confirmed", clientName: "James W." },
  { id: "2", staffName: "David Chen", role: "DSP", date: new Date(), startTime: "15:00", endTime: "23:00", location: "Community Home A", status: "scheduled", clientName: "Sarah M." },
  { id: "3", staffName: "Lisa Brown", role: "QIDP", date: new Date(), startTime: "09:00", endTime: "17:00", location: "Day Program Center", status: "in-progress" },
  { id: "4", staffName: "Open Shift", role: "DSP", date: addDays(new Date(), 1), startTime: "23:00", endTime: "07:00", location: "Community Home B", status: "scheduled" },
  { id: "5", staffName: "Robert Taylor", role: "DSP", date: addDays(new Date(), 1), startTime: "07:00", endTime: "15:00", location: "Community Home B", status: "scheduled", clientName: "Tom K." },
  { id: "6", staffName: "Angela White", role: "RN", date: addDays(new Date(), 2), startTime: "08:00", endTime: "16:00", location: "Main Office", status: "scheduled" },
];

const statusColors: Record<string, string> = {
  scheduled: "bg-muted text-muted-foreground",
  confirmed: "bg-primary/10 text-primary",
  "in-progress": "bg-green-500/10 text-green-700",
  completed: "bg-muted text-muted-foreground",
  "no-show": "bg-destructive/10 text-destructive",
};

export default function SchedulingPage() {
  const [shifts, setShifts] = useState<Shift[]>(DEMO_SHIFTS);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [view, setView] = useState<"calendar" | "list">("list");
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newShift, setNewShift] = useState({
    staffName: "", role: "DSP", date: format(new Date(), "yyyy-MM-dd"),
    startTime: "07:00", endTime: "15:00", location: "", clientName: "",
  });

  const handleCreateShift = (e: React.FormEvent) => {
    e.preventDefault();
    const shift: Shift = {
      id: crypto.randomUUID(),
      staffName: newShift.staffName || "Open Shift",
      role: newShift.role,
      date: new Date(newShift.date),
      startTime: newShift.startTime,
      endTime: newShift.endTime,
      location: newShift.location,
      status: "scheduled",
      clientName: newShift.clientName || undefined,
    };
    setShifts((prev) => [...prev, shift]);
    setIsDialogOpen(false);
    toast.success("Shift created successfully");
  };

  const filteredShifts = shifts.filter((s) => {
    const matchesSearch = s.staffName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.location.toLowerCase().includes(searchTerm.toLowerCase());
    if (view === "calendar" && selectedDate) {
      return matchesSearch && isSameDay(s.date, selectedDate);
    }
    return matchesSearch;
  });

  const openShifts = shifts.filter((s) => s.staffName === "Open Shift").length;
  const activeStaff = new Set(shifts.filter((s) => s.staffName !== "Open Shift").map((s) => s.staffName)).size;
  const totalHours = shifts.reduce((acc, s) => {
    const [sh, sm] = s.startTime.split(":").map(Number);
    const [eh, em] = s.endTime.split(":").map(Number);
    let diff = (eh * 60 + em) - (sh * 60 + sm);
    if (diff < 0) diff += 24 * 60;
    return acc + diff / 60;
  }, 0);

  const datesWithShifts = shifts.map((s) => s.date);

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Staff Scheduling</h1>
          <p className="text-muted-foreground">Manage shifts, track coverage, and prevent gaps</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />New Shift</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Create New Shift</DialogTitle></DialogHeader>
            <form onSubmit={handleCreateShift} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Staff Member</Label>
                  <Input placeholder="Name (leave blank for open shift)" value={newShift.staffName} onChange={(e) => setNewShift({ ...newShift, staffName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Role *</Label>
                  <Select value={newShift.role} onValueChange={(v) => setNewShift({ ...newShift, role: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DSP">DSP</SelectItem>
                      <SelectItem value="QIDP">QIDP</SelectItem>
                      <SelectItem value="RN">RN</SelectItem>
                      <SelectItem value="Admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Date *</Label>
                  <Input type="date" required value={newShift.date} onChange={(e) => setNewShift({ ...newShift, date: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Location *</Label>
                  <Input required placeholder="e.g. Community Home A" value={newShift.location} onChange={(e) => setNewShift({ ...newShift, location: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Start Time *</Label>
                  <Input type="time" required value={newShift.startTime} onChange={(e) => setNewShift({ ...newShift, startTime: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>End Time *</Label>
                  <Input type="time" required value={newShift.endTime} onChange={(e) => setNewShift({ ...newShift, endTime: e.target.value })} />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Client (optional)</Label>
                  <Input placeholder="Client name" value={newShift.clientName} onChange={(e) => setNewShift({ ...newShift, clientName: e.target.value })} />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button type="submit">Create Shift</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Users className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{activeStaff}</p><p className="text-xs text-muted-foreground">Active Staff</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <Clock className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{totalHours.toFixed(0)}</p><p className="text-xs text-muted-foreground">Total Hours</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <AlertTriangle className="h-8 w-8 text-destructive" />
          <div><p className="text-2xl font-bold">{openShifts}</p><p className="text-xs text-muted-foreground">Open Shifts</p></div>
        </CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3">
          <CalendarDays className="h-8 w-8 text-primary" />
          <div><p className="text-2xl font-bold">{shifts.length}</p><p className="text-xs text-muted-foreground">Total Shifts</p></div>
        </CardContent></Card>
      </div>

      {/* View toggle + search */}
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
        <Tabs value={view} onValueChange={(v) => setView(v as "calendar" | "list")} className="w-auto">
          <TabsList>
            <TabsTrigger value="list"><List className="h-4 w-4 mr-1" />List</TabsTrigger>
            <TabsTrigger value="calendar"><CalendarDays className="h-4 w-4 mr-1" />Calendar</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search staff or location..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
        </div>
      </div>

      <div className={view === "calendar" ? "grid md:grid-cols-[320px_1fr] gap-6" : ""}>
        {view === "calendar" && (
          <Card>
            <CardContent className="pt-4">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                modifiers={{ hasShift: datesWithShifts }}
                modifiersClassNames={{ hasShift: "bg-primary/20 font-bold" }}
              />
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {view === "calendar" && selectedDate
                ? `Shifts for ${format(selectedDate, "EEEE, MMM d, yyyy")}`
                : "All Scheduled Shifts"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredShifts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CalendarDays className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No shifts found for this period.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Staff</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredShifts.map((shift) => (
                    <TableRow key={shift.id} className={shift.staffName === "Open Shift" ? "bg-destructive/5" : ""}>
                      <TableCell className="font-medium">{shift.staffName}</TableCell>
                      <TableCell><Badge variant="outline">{shift.role}</Badge></TableCell>
                      <TableCell>{format(shift.date, "MMM d, yyyy")}</TableCell>
                      <TableCell>{shift.startTime} – {shift.endTime}</TableCell>
                      <TableCell>{shift.location}</TableCell>
                      <TableCell>{shift.clientName || "—"}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[shift.status]}>{shift.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
