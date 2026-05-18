import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Eye, ExternalLink, Save, Plus, Trash2, Loader2, Inbox, Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";

type TrustCenter = {
  id?: string;
  user_id?: string;
  slug: string;
  agency_name: string;
  tagline: string;
  logo_url: string;
  primary_color: string;
  is_published: boolean;
  contact_email: string;
  contact_phone: string;
  website_url: string;
  show_hipaa: boolean;
  show_soc2: boolean;
  show_baa: boolean;
  show_mui_stats: boolean;
  show_certifications: boolean;
  custom_intro: string;
};

type Section = {
  id?: string;
  trust_center_id?: string;
  user_id?: string;
  section_type: string;
  title: string;
  body: string;
  icon: string;
  sort_order: number;
  is_visible: boolean;
  is_gated: boolean;
  _new?: boolean;
};

type DocRequest = {
  id: string;
  requester_name: string;
  requester_email: string;
  requester_company: string | null;
  document_requested: string;
  purpose: string | null;
  status: string;
  created_at: string;
};

const DEFAULTS: TrustCenter = {
  slug: "",
  agency_name: "",
  tagline: "",
  logo_url: "",
  primary_color: "#0f1b3d",
  is_published: false,
  contact_email: "",
  contact_phone: "",
  website_url: "",
  show_hipaa: true,
  show_soc2: true,
  show_baa: true,
  show_mui_stats: false,
  show_certifications: true,
  custom_intro: "",
};

export default function TrustCenterEditorPage() {
  const { user } = useAuth();
  const [tc, setTc] = useState<TrustCenter>(DEFAULTS);
  const [sections, setSections] = useState<Section[]>([]);
  const [requests, setRequests] = useState<DocRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase.from("trust_centers").select("*").eq("user_id", user.id).maybeSingle();
      if (data) {
        setTc({ ...DEFAULTS, ...data });
        const [{ data: secs }, { data: reqs }] = await Promise.all([
          supabase.from("trust_center_sections").select("*").eq("trust_center_id", data.id).order("sort_order"),
          supabase.from("trust_center_doc_requests").select("*").eq("trust_center_id", data.id).order("created_at", { ascending: false }),
        ]);
        setSections((secs as Section[]) ?? []);
        setRequests((reqs as DocRequest[]) ?? []);
      }
      setLoading(false);
    })();
  }, [user]);

  const save = async () => {
    if (!user) return;
    if (!tc.agency_name || !tc.slug) {
      toast.error("Agency name and slug are required");
      return;
    }
    setSaving(true);
    const payload = { ...tc, user_id: user.id };
    let centerId = tc.id;
    if (tc.id) {
      const { error } = await supabase.from("trust_centers").update(payload).eq("id", tc.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
    } else {
      const { data, error } = await supabase.from("trust_centers").insert(payload).select().single();
      if (error) { toast.error(error.message); setSaving(false); return; }
      centerId = data.id;
      setTc({ ...tc, id: data.id });
    }

    // Sync sections
    for (const s of sections) {
      const row = { ...s, trust_center_id: centerId!, user_id: user.id };
      delete (row as any)._new;
      if (s.id && !s._new) {
        await supabase.from("trust_center_sections").update(row).eq("id", s.id);
      } else {
        delete (row as any).id;
        await supabase.from("trust_center_sections").insert(row);
      }
    }
    setSaving(false);
    toast.success("Trust Center saved");
  };

  const addSection = () => {
    setSections([...sections, {
      section_type: "custom",
      title: "New Section",
      body: "",
      icon: "FileText",
      sort_order: sections.length,
      is_visible: true,
      is_gated: false,
      _new: true,
    }]);
  };

  const removeSection = async (idx: number) => {
    const s = sections[idx];
    if (s.id && !s._new) {
      await supabase.from("trust_center_sections").delete().eq("id", s.id);
    }
    setSections(sections.filter((_, i) => i !== idx));
    toast.success("Section removed");
  };

  const updateRequest = async (id: string, status: string) => {
    await supabase.from("trust_center_doc_requests").update({ status }).eq("id", id);
    setRequests(requests.map(r => r.id === id ? { ...r, status } : r));
    toast.success(`Request ${status}`);
  };

  const publicUrl = tc.slug ? `${window.location.origin}/trust/${tc.slug}` : "";

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="Trust Center"
        description="Build a public-facing security & compliance page that buyers, partners, and counties can review."
        icon={ShieldCheck}
        phase="sustain"
      />

      <Card className="border-2 border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50">
        <CardContent className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${tc.is_published ? "bg-emerald-500" : "bg-slate-400"}`}>
              <Globe className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="font-semibold text-slate-900">
                {tc.is_published ? "Published" : "Draft"}
              </div>
              {tc.is_published && tc.slug ? (
                <a href={publicUrl} target="_blank" rel="noreferrer" className="text-sm text-violet-700 hover:underline flex items-center gap-1">
                  {publicUrl} <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <div className="text-sm text-slate-600">Toggle publish to make your trust page live</div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Switch checked={tc.is_published} onCheckedChange={v => setTc({ ...tc, is_published: v })} />
              <Label className="text-sm">Published</Label>
            </div>
            <Button onClick={save} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Save
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="branding">
        <TabsList>
          <TabsTrigger value="branding">Branding</TabsTrigger>
          <TabsTrigger value="certifications">Certifications</TabsTrigger>
          <TabsTrigger value="sections">Sections ({sections.length})</TabsTrigger>
          <TabsTrigger value="requests">
            Requests
            {requests.filter(r => r.status === "pending").length > 0 && (
              <Badge className="ml-2 h-5">{requests.filter(r => r.status === "pending").length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="branding" className="space-y-4 pt-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Identity</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Agency name *</Label>
                  <Input value={tc.agency_name} onChange={e => setTc({ ...tc, agency_name: e.target.value })} />
                </div>
                <div>
                  <Label>URL slug * <span className="text-xs text-muted-foreground">(lowercase, dashes only)</span></Label>
                  <Input value={tc.slug} onChange={e => setTc({ ...tc, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder="my-agency" />
                </div>
              </div>
              <div>
                <Label>Tagline</Label>
                <Input value={tc.tagline} onChange={e => setTc({ ...tc, tagline: e.target.value })} placeholder="Trusted HCBS provider serving Central Ohio since 2018" />
              </div>
              <div>
                <Label>Intro paragraph</Label>
                <Textarea rows={4} value={tc.custom_intro} onChange={e => setTc({ ...tc, custom_intro: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Logo URL</Label>
                  <Input value={tc.logo_url} onChange={e => setTc({ ...tc, logo_url: e.target.value })} placeholder="https://..." />
                </div>
                <div>
                  <Label>Primary color (hex)</Label>
                  <div className="flex gap-2">
                    <Input value={tc.primary_color} onChange={e => setTc({ ...tc, primary_color: e.target.value })} />
                    <input type="color" value={tc.primary_color} onChange={e => setTc({ ...tc, primary_color: e.target.value })} className="h-10 w-12 rounded border" />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Contact email</Label>
                  <Input type="email" value={tc.contact_email} onChange={e => setTc({ ...tc, contact_email: e.target.value })} />
                </div>
                <div>
                  <Label>Contact phone</Label>
                  <Input value={tc.contact_phone} onChange={e => setTc({ ...tc, contact_phone: e.target.value })} />
                </div>
                <div>
                  <Label>Website</Label>
                  <Input value={tc.website_url} onChange={e => setTc({ ...tc, website_url: e.target.value })} placeholder="https://..." />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="certifications" className="space-y-4 pt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Show / hide trust badges</CardTitle>
              <CardDescription>Toggle which compliance signals appear on your public page.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { key: "show_certifications", label: "Certifications section (master toggle)" },
                { key: "show_hipaa", label: "HIPAA Compliant badge" },
                { key: "show_soc2", label: "SOC 2 Type II badge" },
                { key: "show_baa", label: "BAA Available badge" },
                { key: "show_mui_stats", label: "MUI/UI Incident stats (advanced)" },
              ].map(c => (
                <div key={c.key} className="flex items-center justify-between p-3 rounded-lg border">
                  <Label>{c.label}</Label>
                  <Switch
                    checked={(tc as any)[c.key]}
                    onCheckedChange={v => setTc({ ...tc, [c.key]: v } as any)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sections" className="space-y-4 pt-4">
          <div className="flex justify-end">
            <Button onClick={addSection} size="sm"><Plus className="h-4 w-4 mr-2" />Add Section</Button>
          </div>
          {sections.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-muted-foreground">
              No sections yet. Add policies, procedures, or document links.
            </CardContent></Card>
          ) : sections.map((s, idx) => (
            <motion.div key={s.id ?? `new-${idx}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <Input
                      value={s.title}
                      onChange={e => { const c = [...sections]; c[idx].title = e.target.value; setSections(c); }}
                      placeholder="Section title"
                      className="font-medium"
                    />
                    <Button variant="ghost" size="icon" onClick={() => removeSection(idx)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                  <Textarea
                    rows={3}
                    value={s.body}
                    onChange={e => { const c = [...sections]; c[idx].body = e.target.value; setSections(c); }}
                    placeholder="Description, link, or summary"
                  />
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Switch checked={s.is_visible} onCheckedChange={v => { const c = [...sections]; c[idx].is_visible = v; setSections(c); }} />
                      <Label className="text-sm">Visible</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={s.is_gated} onCheckedChange={v => { const c = [...sections]; c[idx].is_gated = v; setSections(c); }} />
                      <Label className="text-sm">Gated (requires request)</Label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </TabsContent>

        <TabsContent value="requests" className="space-y-3 pt-4">
          {requests.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-muted-foreground">
              <Inbox className="h-10 w-10 mx-auto mb-3 opacity-50" />
              No document requests yet.
            </CardContent></Card>
          ) : requests.map(r => (
            <Card key={r.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-slate-900">{r.requester_name}</span>
                      <span className="text-sm text-muted-foreground">{r.requester_email}</span>
                      {r.requester_company && <Badge variant="outline">{r.requester_company}</Badge>}
                      <Badge variant={r.status === "approved" ? "default" : r.status === "denied" ? "destructive" : "secondary"}>
                        {r.status}
                      </Badge>
                    </div>
                    <div className="text-sm mt-1"><span className="font-medium">Wants:</span> {r.document_requested}</div>
                    {r.purpose && <div className="text-sm text-muted-foreground mt-1">"{r.purpose}"</div>}
                    <div className="text-xs text-muted-foreground mt-1">{formatDistanceToNow(new Date(r.created_at))} ago</div>
                  </div>
                  {r.status === "pending" && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => updateRequest(r.id, "denied")}>Deny</Button>
                      <Button size="sm" onClick={() => updateRequest(r.id, "approved")}>Approve</Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
