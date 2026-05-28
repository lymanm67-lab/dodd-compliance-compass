import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ClipboardList, Plus, AlertTriangle, CheckCircle2, Clock, User, Users } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ShiftNoteDialog } from "@/components/shift-notes/ShiftNoteDialog";
import { InlineLoadingState } from "@/components/AuthLoadingState";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { demoSharedShiftNotes, demoSharedShiftNoteAcks } from "@/data/demoSharedShiftNotes";
import { ShiftNoteAckPanel } from "@/components/shift-notes/ShiftNoteAckPanel";


interface ShiftNote {
  id: string;
  client_id: string | null;
  service_date: string;
  service_type: string;
  shift_start: string | null;
  shift_end: string | null;
  caregiver_name: string | null;
  narrative: string;
  goals_worked: string[] | null;
  adls_completed: string[] | null;
  mood: string | null;
  incident_flag: boolean;
  supervisor_review_status: string;
  client?: { first_name: string; last_name: string } | null;
}
export default function ShiftNotesPage() {
  const { liveMode } = useLiveMode("livedemo:shift-notes");
  const [liveNotes, setLiveNotes] = useState<ShiftNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<ShiftNote | null>(null);
  const [clientFilter, setClientFilter] = useState<string>("all");

  // When Demo is selected, show the shared-care sample dataset; otherwise show real DB rows.
  const notes: ShiftNote[] = liveMode ? liveNotes : (demoSharedShiftNotes as unknown as ShiftNote[]);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("shift_notes")
      .select("*, client:evv_clients(first_name, last_name)")
      .order("service_date", { ascending: false })
      .limit(200);
    if (error) toast.error("Failed to load shift notes");
    else setLiveNotes((data as any) || []);
    setLoading(false);
  };


  useEffect(() => { load(); }, []);

  const handleNew = () => { setEditingNote(null); setDialogOpen(true); };
  const handleEdit = (n: ShiftNote) => { setEditingNote(n); setDialogOpen(true); };

  // Build unique individual list for the filter dropdown
  const individuals = Array.from(
    new Map(
      notes
        .filter((n) => n.client_id && n.client)
        .map((n) => [n.client_id!, `${n.client!.first_name} ${n.client!.last_name}`])
    ).entries()
  );

  const visibleNotes =
    clientFilter === "all"
      ? notes
      : clientFilter === "unassigned"
      ? notes.filter((n) => !n.client_id)
      : notes.filter((n) => n.client_id === clientFilter);

  const statusColor = (s: string) =>
    s === "approved" ? "bg-emerald-100 text-emerald-800"
    : s === "reviewed" ? "bg-blue-100 text-blue-800"
    : s === "flagged" ? "bg-red-100 text-red-800"
    : "bg-amber-100 text-amber-800";

  return (
    <div className="container max-w-6xl py-8 px-4">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? (
          <DemoDataBadge message="Sample shared shift notes from two demo homes — see how multiple caregivers build one continuous record per individual." />
        ) : (
          <div />
        )}
        <LiveDemoToggle storageKey="livedemo:shift-notes" />
      </div>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">

        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <ClipboardList className="h-7 w-7 text-primary" />
            Shift Notes
          </h1>
          <p className="text-muted-foreground mt-1">
            Document each shift worked with an individual — EVV-ready, DODD-aligned.
          </p>
        </div>

        <Button onClick={handleNew} size="lg">
          <Plus className="h-4 w-4 mr-2" /> New Shift Note
        </Button>
      </div>

      {/* Filter by individual / home served */}
      {individuals.length > 0 && (
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Filter by individual:</span>
          <Select value={clientFilter} onValueChange={setClientFilter}>
            <SelectTrigger className="w-[260px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All individuals ({notes.length})</SelectItem>
              <SelectItem value="unassigned">Unassigned</SelectItem>
              {individuals.map(([id, name]) => (
                <SelectItem key={id} value={id}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}



      {loading ? (
        <InlineLoadingState message="Loading shift notes…" />
      ) : notes.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center">
            <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-lg font-medium">No shift notes yet</p>
            <p className="text-sm text-muted-foreground mb-4">
              Log your first shift to start a compliant record of care.
            </p>
            <Button onClick={handleNew}>
              <Plus className="h-4 w-4 mr-2" /> Create First Note
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {visibleNotes.map((n) => (

            <Card
              key={n.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleEdit(n)}
            >
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    {n.client ? `${n.client.first_name} ${n.client.last_name}` : "Unassigned individual"}
                    <span className="text-xs font-normal text-muted-foreground ml-2">
                      {format(new Date(n.service_date), "MMM d, yyyy")}
                    </span>
                  </CardTitle>
                  <div className="flex gap-1.5 flex-wrap">
                    {n.incident_flag && (
                      <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                        <AlertTriangle className="h-3 w-3 mr-1" /> Incident
                      </Badge>
                    )}
                    <Badge className={statusColor(n.supervisor_review_status)}>
                      {n.supervisor_review_status === "approved" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                      {n.supervisor_review_status}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mb-2">
                  <span className="font-medium text-foreground">{n.service_type}</span>
                  {n.shift_start && n.shift_end && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {format(new Date(n.shift_start), "h:mm a")} – {format(new Date(n.shift_end), "h:mm a")}
                    </span>
                  )}
                  {n.caregiver_name && <span>by {n.caregiver_name}</span>}
                </div>
                <p className="text-sm text-foreground/80 line-clamp-2">{n.narrative}</p>
                <ShiftNoteAckPanel
                  noteId={n.id}
                  demo={!liveMode}
                  seedAcks={!liveMode ? demoSharedShiftNoteAcks[n.id] : undefined}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ShiftNoteDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        note={editingNote}
        onSaved={() => { setDialogOpen(false); load(); }}
      />
    </div>
  );
}
