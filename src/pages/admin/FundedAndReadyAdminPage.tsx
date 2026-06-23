import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Download, Edit, Trash2 } from "lucide-react";

type Session = any;
type Guest = any;
type Reg = any;

const STATUS = ["upcoming", "live", "replay", "closed"];
const PRICING = ["free", "paid", "focusos_included"];

export default function FundedAndReadyAdminPage() {
  const [series, setSeries] = useState<any>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [regs, setRegs] = useState<Reg[]>([]);
  const [loading, setLoading] = useState(true);
  const [editSession, setEditSession] = useState<Session | null>(null);
  const [editGuest, setEditGuest] = useState<Guest | null>(null);

  const load = async () => {
    setLoading(true);
    const { data: s } = await supabase.from("webinar_series" as any).select("*").eq("slug", "funded-and-ready").maybeSingle();
    setSeries(s);
    if (s) {
      const [{ data: sess }, { data: gs }, { data: rs }] = await Promise.all([
        supabase.from("webinar_sessions" as any).select("*").eq("series_id", (s as any).id).order("scheduled_at"),
        supabase.from("webinar_guest_speakers" as any).select("*").order("name"),
        supabase.from("webinar_series_registrations" as any).select("*").eq("series_id", (s as any).id).order("created_at", { ascending: false }),
      ]);
      setSessions(sess || []);
      setGuests(gs || []);
      setRegs(rs || []);
    }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const saveSession = async (form: any) => {
    const payload = {
      series_id: series.id,
      session_number: Number(form.session_number),
      scheduled_at: form.scheduled_at,
      title: form.title,
      focus_area: form.focus_area || null,
      description: form.description || null,
      status: form.status,
      pricing_model: form.pricing_model,
      price_cents: Number(form.price_cents || 0),
      zoom_url: form.zoom_url || null,
      replay_url: form.replay_url || null,
      bonus_text: form.bonus_text || null,
      cta_label: form.cta_label || null,
      cta_url: form.cta_url || null,
      guest_speaker_id: form.guest_speaker_id || null,
    };
    const { error } = form.id
      ? await supabase.from("webinar_sessions" as any).update(payload).eq("id", form.id)
      : await supabase.from("webinar_sessions" as any).insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    setEditSession(null);
    load();
  };

  const deleteSession = async (id: string) => {
    if (!confirm("Delete this session?")) return;
    const { error } = await supabase.from("webinar_sessions" as any).delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  const saveGuest = async (form: any) => {
    const payload = {
      name: form.name, title: form.title || null, company: form.company || null,
      photo_url: form.photo_url || null, bio: form.bio || null,
      expertise: form.expertise || null, contact_url: form.contact_url || null,
      disclaimer_override: form.disclaimer_override || null,
    };
    const { error } = form.id
      ? await supabase.from("webinar_guest_speakers" as any).update(payload).eq("id", form.id)
      : await supabase.from("webinar_guest_speakers" as any).insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    setEditGuest(null);
    load();
  };

  const deleteGuest = async (id: string) => {
    if (!confirm("Delete this guest?")) return;
    const { error } = await supabase.from("webinar_guest_speakers" as any).delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  const exportCsv = () => {
    const headers = ["created_at", "first_name", "last_name", "email", "phone", "audience_type", "registration_type", "session_ids"];
    const rows = regs.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `funded-and-ready-registrants-${Date.now()}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  if (loading) return <div className="p-6">Loading…</div>;
  if (!series) return <div className="p-6">Series not found.</div>;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Funded and Ready — Admin</h1>
          <p className="text-muted-foreground text-sm">{series.title}</p>
        </div>
        <Tabs defaultValue="sessions">
          <TabsList>
            <TabsTrigger value="sessions">Sessions ({sessions.length})</TabsTrigger>
            <TabsTrigger value="guests">Guest Speakers ({guests.length})</TabsTrigger>
            <TabsTrigger value="registrations">Registrations ({regs.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="sessions" className="space-y-3">
            <Button onClick={() => setEditSession({ status: "upcoming", pricing_model: "free", session_number: sessions.length + 1 })}>
              <Plus className="h-4 w-4" /> Add session
            </Button>
            {sessions.map((s) => (
              <Card key={s.id}>
                <CardContent className="p-4 flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge>{s.status}</Badge>
                      <Badge variant="outline">{s.pricing_model}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {new Date(s.scheduled_at).toLocaleString()}
                      </span>
                    </div>
                    <h3 className="font-semibold">{s.title}</h3>
                    <p className="text-sm text-muted-foreground">{s.focus_area}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" onClick={() => setEditSession(s)}><Edit className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => deleteSession(s.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="guests" className="space-y-3">
            <Button onClick={() => setEditGuest({})}><Plus className="h-4 w-4" /> Add guest</Button>
            {guests.map((g) => (
              <Card key={g.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {g.photo_url && <img src={g.photo_url} alt="" className="w-12 h-12 rounded-full object-cover" />}
                    <div>
                      <h3 className="font-semibold">{g.name}</h3>
                      <p className="text-sm text-muted-foreground">{[g.title, g.company].filter(Boolean).join(" • ")}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" onClick={() => setEditGuest(g)}><Edit className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => deleteGuest(g.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="registrations" className="space-y-3">
            <Button onClick={exportCsv} variant="outline"><Download className="h-4 w-4" /> Export CSV</Button>
            <Card>
              <CardContent className="p-0">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr className="text-left">
                      <th className="p-2">Date</th>
                      <th className="p-2">Name</th>
                      <th className="p-2">Email</th>
                      <th className="p-2">Audience</th>
                      <th className="p-2">Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {regs.map((r) => (
                      <tr key={r.id} className="border-t">
                        <td className="p-2">{new Date(r.created_at).toLocaleDateString()}</td>
                        <td className="p-2">{r.first_name} {r.last_name}</td>
                        <td className="p-2">{r.email}</td>
                        <td className="p-2">{r.audience_type}</td>
                        <td className="p-2">{r.registration_type === "full_series" ? "Full series" : `${(r.session_ids || []).length} session(s)`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Session editor */}
      <Dialog open={!!editSession} onOpenChange={(v) => !v && setEditSession(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editSession?.id ? "Edit" : "New"} session</DialogTitle></DialogHeader>
          {editSession && <SessionForm value={editSession} guests={guests} onChange={setEditSession} onSave={saveSession} />}
        </DialogContent>
      </Dialog>
      <Dialog open={!!editGuest} onOpenChange={(v) => !v && setEditGuest(null)}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editGuest?.id ? "Edit" : "New"} guest</DialogTitle></DialogHeader>
          {editGuest && <GuestForm value={editGuest} onChange={setEditGuest} onSave={saveGuest} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SessionForm({ value, guests, onChange, onSave }: any) {
  const f = value;
  const set = (k: string, v: any) => onChange({ ...f, [k]: v });
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Session #</Label><Input type="number" value={f.session_number || ""} onChange={(e) => set("session_number", e.target.value)} /></div>
        <div><Label>Scheduled at</Label><Input type="datetime-local" value={f.scheduled_at?.slice(0, 16) || ""} onChange={(e) => set("scheduled_at", e.target.value)} /></div>
      </div>
      <div><Label>Title</Label><Input value={f.title || ""} onChange={(e) => set("title", e.target.value)} /></div>
      <div><Label>Focus area</Label><Input value={f.focus_area || ""} onChange={(e) => set("focus_area", e.target.value)} /></div>
      <div><Label>Description</Label><Textarea value={f.description || ""} onChange={(e) => set("description", e.target.value)} rows={4} /></div>
      <div className="grid grid-cols-3 gap-3">
        <div><Label>Status</Label>
          <Select value={f.status} onValueChange={(v) => set("status", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{STATUS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div><Label>Pricing</Label>
          <Select value={f.pricing_model} onValueChange={(v) => set("pricing_model", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PRICING.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div><Label>Price ($)</Label><Input type="number" value={(f.price_cents || 0) / 100} onChange={(e) => set("price_cents", Math.round(Number(e.target.value) * 100))} /></div>
      </div>
      <div><Label>Zoom URL</Label><Input value={f.zoom_url || ""} onChange={(e) => set("zoom_url", e.target.value)} /></div>
      <div><Label>Replay URL</Label><Input value={f.replay_url || ""} onChange={(e) => set("replay_url", e.target.value)} /></div>
      <div><Label>Bonus</Label><Input value={f.bonus_text || ""} onChange={(e) => set("bonus_text", e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>CTA label</Label><Input value={f.cta_label || ""} onChange={(e) => set("cta_label", e.target.value)} /></div>
        <div><Label>CTA URL</Label><Input value={f.cta_url || ""} onChange={(e) => set("cta_url", e.target.value)} /></div>
      </div>
      <div><Label>Guest speaker</Label>
        <Select value={f.guest_speaker_id || "none"} onValueChange={(v) => set("guest_speaker_id", v === "none" ? null : v)}>
          <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            {guests.map((g: any) => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <DialogFooter><Button onClick={() => onSave(f)}>Save</Button></DialogFooter>
    </div>
  );
}

function GuestForm({ value, onChange, onSave }: any) {
  const f = value;
  const set = (k: string, v: any) => onChange({ ...f, [k]: v });
  return (
    <div className="space-y-3">
      <div><Label>Name</Label><Input value={f.name || ""} onChange={(e) => set("name", e.target.value)} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Title</Label><Input value={f.title || ""} onChange={(e) => set("title", e.target.value)} /></div>
        <div><Label>Company</Label><Input value={f.company || ""} onChange={(e) => set("company", e.target.value)} /></div>
      </div>
      <div><Label>Photo URL</Label><Input value={f.photo_url || ""} onChange={(e) => set("photo_url", e.target.value)} placeholder="https://…" /></div>
      <div><Label>Expertise</Label><Input value={f.expertise || ""} onChange={(e) => set("expertise", e.target.value)} /></div>
      <div><Label>Bio</Label><Textarea value={f.bio || ""} onChange={(e) => set("bio", e.target.value)} rows={3} /></div>
      <div><Label>Contact URL</Label><Input value={f.contact_url || ""} onChange={(e) => set("contact_url", e.target.value)} /></div>
      <div><Label>Disclaimer override</Label><Textarea value={f.disclaimer_override || ""} onChange={(e) => set("disclaimer_override", e.target.value)} rows={2} /></div>
      <DialogFooter><Button onClick={() => onSave(f)}>Save</Button></DialogFooter>
    </div>
  );
}
