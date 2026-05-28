import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSubscription } from "@/hooks/useSubscription";
import { useDemo } from "@/contexts/DemoContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Send, Phone, MessageSquare, Mail, Upload, Users, Zap, Search, Trash2, Volume2, Loader2, Settings, Lock, ExternalLink, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { OutreachTTSInstructions } from "@/components/outreach/OutreachTTSInstructions";
import { TwilioIntegrationTTS } from "@/components/outreach/TwilioIntegrationTTS";
import { TwilioCredentialForm } from "@/components/outreach/TwilioCredentialForm";
import { SequenceTemplates } from "@/components/outreach/SequenceTemplates";
import { EmailTemplateBuilder } from "@/components/outreach/EmailTemplateBuilder";
import { EmailMarketingIntegrationTTS } from "@/components/outreach/EmailMarketingIntegrationTTS";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";


interface OutreachLead {
  id: string;
  email: string | null;
  phone: string | null;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  source: string;
  status: string;
  score: number;
  tags: string[];
  engagement_score: number;
  score_label: string;
  email_opens: number;
  email_clicks: number;
  sms_replies: number;
  calls_answered: number;
  created_at: string;
}

const SCORE_LABELS: Record<string, { label: string; className: string }> = {
  cold: { label: "Cold", className: "bg-blue-500/20 text-blue-400" },
  cool: { label: "Cool", className: "bg-cyan-500/20 text-cyan-400" },
  warm: { label: "Warm", className: "bg-yellow-500/20 text-yellow-400" },
  hot: { label: "Hot", className: "bg-orange-500/20 text-orange-400" },
  red_hot: { label: "Red Hot", className: "bg-red-500/20 text-red-400" },
};

const DEFAULT_7_TOUCH = [
  { step: 1, channel: "email", day: 0, label: "Initial Email" },
  { step: 2, channel: "sms", day: 1, label: "SMS Follow-up" },
  { step: 3, channel: "email", day: 3, label: "Educational Email" },
  { step: 4, channel: "call", day: 5, label: "Phone Call #1" },
  { step: 5, channel: "sms", day: 7, label: "SMS Check-in" },
  { step: 6, channel: "email", day: 10, label: "Final Offer Email" },
  { step: 7, channel: "call", day: 14, label: "Final Call" },
];

interface OutreachSequence {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

interface OutreachStep {
  id: string;
  sequence_id: string;
  step_order: number;
  channel: string;
  delay_days: number;
  subject: string | null;
  body: string | null;
}

interface OutreachEnrollment {
  id: string;
  lead_id: string;
  sequence_id: string;
  current_step: number;
  status: string;
  enrolled_at: string;
  next_step_at: string | null;
}

// Demo data for demo mode
const DEMO_LEADS: OutreachLead[] = [
  { id: "demo-1", email: "sarah.mitchell@sunrisecare.com", phone: "+15551234567", first_name: "Sarah", last_name: "Mitchell", company: "Sunrise Care Services", source: "website", status: "active", score: 85, tags: ["provider", "ohio"], engagement_score: 85, score_label: "red_hot", email_opens: 8, email_clicks: 4, sms_replies: 3, calls_answered: 2, created_at: new Date(Date.now() - 14 * 86400000).toISOString() },
  { id: "demo-2", email: "marcus.johnson@ohiovalleyidd.org", phone: "+15559876543", first_name: "Marcus", last_name: "Johnson", company: "Ohio Valley IDD", source: "csv_import", status: "active", score: 62, tags: ["idd", "medicaid"], engagement_score: 62, score_label: "hot", email_opens: 5, email_clicks: 2, sms_replies: 2, calls_answered: 1, created_at: new Date(Date.now() - 10 * 86400000).toISOString() },
  { id: "demo-3", email: "jennifer.wu@communityliving.net", phone: "+15552223333", first_name: "Jennifer", last_name: "Wu", company: "Community Living Partners", source: "referral", status: "active", score: 38, tags: ["residential"], engagement_score: 38, score_label: "warm", email_opens: 3, email_clicks: 1, sms_replies: 1, calls_answered: 0, created_at: new Date(Date.now() - 21 * 86400000).toISOString() },
  { id: "demo-4", email: "robert.chen@midwestdsp.com", phone: "+15554445555", first_name: "Robert", last_name: "Chen", company: "Midwest DSP Agency", source: "firecrawl", status: "active", score: 18, tags: ["new-agency"], engagement_score: 18, score_label: "cool", email_opens: 2, email_clicks: 0, sms_replies: 0, calls_answered: 0, created_at: new Date(Date.now() - 5 * 86400000).toISOString() },
  { id: "demo-5", email: "david.park@lakesideres.org", phone: "+15556667777", first_name: "David", last_name: "Park", company: "Lakeside Residential", source: "manual", status: "active", score: 5, tags: [], engagement_score: 5, score_label: "cold", email_opens: 1, email_clicks: 0, sms_replies: 0, calls_answered: 0, created_at: new Date(Date.now() - 2 * 86400000).toISOString() },
];

const DEMO_SEQUENCES: OutreachSequence[] = [
  { id: "demo-seq-1", name: "New Agency Outreach", description: "7-touch aggressive sequence for new provider leads. Email, SMS, and calls on an accelerating schedule.", is_active: true, created_at: new Date(Date.now() - 30 * 86400000).toISOString() },
  { id: "demo-seq-2", name: "Re-engagement Campaign", description: "5-touch win-back sequence for leads that went quiet after initial contact.", is_active: true, created_at: new Date(Date.now() - 15 * 86400000).toISOString() },
];

const DEMO_ENROLLMENTS: OutreachEnrollment[] = [
  { id: "demo-enr-1", lead_id: "demo-1", sequence_id: "demo-seq-1", current_step: 5, status: "active", enrolled_at: new Date(Date.now() - 12 * 86400000).toISOString(), next_step_at: new Date(Date.now() + 1 * 86400000).toISOString() },
  { id: "demo-enr-2", lead_id: "demo-2", sequence_id: "demo-seq-1", current_step: 3, status: "active", enrolled_at: new Date(Date.now() - 6 * 86400000).toISOString(), next_step_at: new Date(Date.now() + 2 * 86400000).toISOString() },
  { id: "demo-enr-3", lead_id: "demo-3", sequence_id: "demo-seq-2", current_step: 5, status: "completed", enrolled_at: new Date(Date.now() - 25 * 86400000).toISOString(), next_step_at: null },
  { id: "demo-enr-4", lead_id: "demo-5", sequence_id: "demo-seq-1", current_step: 1, status: "active", enrolled_at: new Date(Date.now() - 1 * 86400000).toISOString(), next_step_at: new Date(Date.now() + 1 * 86400000).toISOString() },
];

const OutreachPipelinePage = () => {
  const { toast } = useToast();
  const { hasFeatureAccess } = useSubscription();
  const { isDemoMode } = useDemo();
  const { liveMode } = useLiveMode("livedemo:outreach");
  const [leads, setLeads] = useState<OutreachLead[]>([]);
  const [sequences, setSequences] = useState<OutreachSequence[]>([]);
  const [enrollments, setEnrollments] = useState<OutreachEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddLead, setShowAddLead] = useState(false);
  const [showAddSequence, setShowAddSequence] = useState(false);
  const [showAddSteps, setShowAddSteps] = useState<string | null>(null);
  const [steps, setSteps] = useState<OutreachStep[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [callScript, setCallScript] = useState("Hello, this is a follow-up call from Focused Driven Compliance Advisors. We wanted to discuss your compliance consultation request. Please call us back at your convenience. Thank you.");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // New lead form
  const [newLead, setNewLead] = useState({ email: "", phone: "", first_name: "", last_name: "", company: "" });
  // New sequence form
  const [newSequence, setNewSequence] = useState({ name: "", description: "" });
  // New step form
  const [newStep, setNewStep] = useState({ channel: "email", delay_days: 0, subject: "", body: "" });

  const previewCallAudio = async () => {
    setIsPlayingPreview(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/preview-call-audio`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ script: callScript }),
        }
      );
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to generate preview");
      }
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      if (audioRef.current) {
        audioRef.current.pause();
        URL.revokeObjectURL(audioRef.current.src);
      }
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => setIsPlayingPreview(false);
      await audio.play();
    } catch (error: any) {
      toast({ title: "Preview Error", description: error.message, variant: "destructive" });
      setIsPlayingPreview(false);
    }
  };

  const fetchData = async () => {
    if (isDemoMode) {
      setLeads(DEMO_LEADS);
      setSequences(DEMO_SEQUENCES);
      setEnrollments(DEMO_ENROLLMENTS);
      setLoading(false);
      return;
    }
    setLoading(true);
    const [leadsRes, seqRes, enrollRes] = await Promise.all([
      supabase.from("outreach_leads").select("*").order("created_at", { ascending: false }),
      supabase.from("outreach_sequences").select("*").order("created_at", { ascending: false }),
      supabase.from("outreach_enrollments").select("*").order("enrolled_at", { ascending: false }),
    ]);
    setLeads((leadsRes.data as unknown as OutreachLead[]) || []);
    setSequences((seqRes.data as unknown as OutreachSequence[]) || []);
    setEnrollments((enrollRes.data as unknown as OutreachEnrollment[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [isDemoMode]);

  const fetchSteps = async (sequenceId: string) => {
    const { data } = await supabase
      .from("outreach_steps")
      .select("*")
      .eq("sequence_id", sequenceId)
      .order("step_order", { ascending: true });
    setSteps((data as unknown as OutreachStep[]) || []);
  };

  const addLead = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    const { error } = await supabase.from("outreach_leads").insert({
      ...newLead,
      user_id: userData.user.id,
      source: "manual",
    } as never);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Lead added" });
      setShowAddLead(false);
      setNewLead({ email: "", phone: "", first_name: "", last_name: "", company: "" });
      fetchData();
    }
  };

  const addSequence = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    const { error } = await supabase.from("outreach_sequences").insert({
      ...newSequence,
      user_id: userData.user.id,
    } as never);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Sequence created" });
      setShowAddSequence(false);
      setNewSequence({ name: "", description: "" });
      fetchData();
    }
  };

  const addStep = async () => {
    if (!showAddSteps) return;
    const maxOrder = steps.length > 0 ? Math.max(...steps.map(s => s.step_order)) : 0;
    const { error } = await supabase.from("outreach_steps").insert({
      sequence_id: showAddSteps,
      step_order: maxOrder + 1,
      channel: newStep.channel,
      delay_days: newStep.delay_days,
      subject: newStep.subject,
      body: newStep.body,
    } as never);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Step added" });
      setNewStep({ channel: "email", delay_days: 0, subject: "", body: "" });
      fetchSteps(showAddSteps);
    }
  };

  const enrollLead = async (leadId: string, sequenceId: string) => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    const { error } = await supabase.from("outreach_enrollments").insert({
      user_id: userData.user.id,
      lead_id: leadId,
      sequence_id: sequenceId,
      next_step_at: new Date().toISOString(),
    } as never);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Lead enrolled in sequence" });
      fetchData();
    }
  };

  const deleteLead = async (id: string) => {
    await supabase.from("outreach_leads").delete().eq("id", id);
    fetchData();
  };

  const sendQuickSMS = async (phone: string, message: string) => {
    const { error } = await supabase.functions.invoke("twilio-outreach", {
      body: { action: "sms", to: phone, body: message },
    });
    if (error) {
      toast({ title: "SMS Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "SMS sent!" });
    }
  };

  const sendQuickCall = async (phone: string) => {
    const { error } = await supabase.functions.invoke("twilio-outreach", {
      body: { action: "call", to: phone },
    });
    if (error) {
      toast({ title: "Call Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Call initiated!" });
    }
  };

  const handleCSVImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split("\n").filter(l => l.trim());
    if (lines.length < 2) return;

    const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const rows = lines.slice(1).map(line => {
      const values = line.split(",").map(v => v.trim().replace(/^"|"$/g, ""));
      const row: Record<string, string> = {};
      headers.forEach((h, i) => { row[h] = values[i] || ""; });
      return {
        user_id: userData.user!.id,
        email: row.email || null,
        phone: row.phone || null,
        first_name: row.first_name || row.firstname || null,
        last_name: row.last_name || row.lastname || null,
        company: row.company || null,
        source: "csv_import",
      };
    });

    const { error } = await supabase.from("outreach_leads").insert(rows as never[]);
    if (error) {
      toast({ title: "Import error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: `${rows.length} leads imported` });
      fetchData();
    }
    e.target.value = "";
  };

  const filteredLeads = leads.filter(l =>
    !searchQuery ||
    (l.first_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.last_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.email || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.company || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const statusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500/20 text-green-400";
      case "completed": return "bg-blue-500/20 text-blue-400";
      case "paused": return "bg-yellow-500/20 text-yellow-400";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:outreach-pipeline" />
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
            <Send className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Outreach Pipeline</h1>
            <p className="text-muted-foreground">Automated multi-channel lead engagement</p>
          </div>
        </div>
        <div className="flex gap-2">
          <label className="cursor-pointer">
            <input type="file" accept=".csv" className="hidden" onChange={handleCSVImport} />
            <Button variant="outline" asChild>
              <span><Upload className="h-4 w-4 mr-2" />Import CSV</span>
            </Button>
          </label>
        </div>
      </div>

      {/* TTS Instructions - Demo Mode */}
      <OutreachTTSInstructions autoPlay />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-transparent">
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-full bg-blue-500/15 flex items-center justify-center mx-auto mb-2">
              <Users className="h-5 w-5 text-blue-500" />
            </div>
            <div className="text-2xl font-bold">{leads.length}</div>
            <div className="text-sm text-foreground">Total Leads</div>
          </CardContent>
        </Card>
        <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-full bg-amber-500/15 flex items-center justify-center mx-auto mb-2">
              <Zap className="h-5 w-5 text-amber-500" />
            </div>
            <div className="text-2xl font-bold">{sequences.length}</div>
            <div className="text-sm text-foreground">Sequences</div>
          </CardContent>
        </Card>
        <Card className="border-green-500/20 bg-gradient-to-br from-green-500/5 to-transparent">
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-full bg-green-500/15 flex items-center justify-center mx-auto mb-2">
              <Send className="h-5 w-5 text-green-500" />
            </div>
            <div className="text-2xl font-bold">{enrollments.filter(e => e.status === "active").length}</div>
            <div className="text-sm text-foreground">Active Enrollments</div>
          </CardContent>
        </Card>
        <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-transparent">
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-full bg-purple-500/15 flex items-center justify-center mx-auto mb-2">
              <CheckCircle2 className="h-5 w-5 text-purple-500" />
            </div>
            <div className="text-2xl font-bold">{enrollments.filter(e => e.status === "completed").length}</div>
            <div className="text-sm text-foreground">Completed</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="leads">
        <TabsList>
          <TabsTrigger value="leads"><Users className="h-4 w-4 mr-1 text-blue-500" />Leads</TabsTrigger>
          <TabsTrigger value="sequences"><Zap className="h-4 w-4 mr-1 text-amber-500" />Sequences</TabsTrigger>
          <TabsTrigger value="pipeline"><Mail className="h-4 w-4 mr-1 text-green-500" />Templates</TabsTrigger>
          <TabsTrigger value="enrollments"><Send className="h-4 w-4 mr-1 text-purple-500" />Enrollments</TabsTrigger>
          <TabsTrigger value="settings"><Settings className="h-4 w-4 mr-1 text-orange-500" />Settings</TabsTrigger>
        </TabsList>

        {/* TEMPLATES TAB - Customizable Sequences */}
        <TabsContent value="pipeline" className="space-y-6">
          <Card>
            <CardHeader><CardTitle>7-Touch Aggressive Sequence (Default)</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {DEFAULT_7_TOUCH.map((t, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="flex flex-col items-center min-w-[100px] p-3 rounded-lg bg-muted text-center">
                      {t.channel === "email" && <Mail className="h-5 w-5 text-primary mb-1" />}
                      {t.channel === "sms" && <MessageSquare className="h-5 w-5 text-primary mb-1" />}
                      {t.channel === "call" && <Phone className="h-5 w-5 text-primary mb-1" />}
                      <span className="text-xs font-medium">{t.label}</span>
                      <span className="text-[10px] text-muted-foreground">Day {t.day}</span>
                    </div>
                    {i < DEFAULT_7_TOUCH.length - 1 && <span className="text-muted-foreground">→</span>}
                  </div>
                ))}
              </div>
              <p className="text-sm text-foreground mt-4">
                🔥 <strong>Hot leads (60+ score)</strong> get 50% faster pacing. Scoring: email opens (5pts), clicks (15pts), SMS replies (20pts), calls answered (25pts).
              </p>
            </CardContent>
          </Card>

          <SequenceTemplates onUseTemplate={(template) => {
            setNewSequence({ name: template.name, description: template.description });
          }} />

          <EmailTemplateBuilder />
        </TabsContent>

        {/* LEADS TAB */}
        <TabsContent value="leads" className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search leads..." className="pl-10" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
            <Dialog open={showAddLead} onOpenChange={setShowAddLead}>
              <DialogTrigger asChild>
                <Button><Plus className="h-4 w-4 mr-2" />Add Lead</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add New Lead</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>First Name</Label><Input value={newLead.first_name} onChange={e => setNewLead(p => ({ ...p, first_name: e.target.value }))} /></div>
                    <div><Label>Last Name</Label><Input value={newLead.last_name} onChange={e => setNewLead(p => ({ ...p, last_name: e.target.value }))} /></div>
                  </div>
                  <div><Label>Email</Label><Input type="email" value={newLead.email} onChange={e => setNewLead(p => ({ ...p, email: e.target.value }))} /></div>
                  <div><Label>Phone</Label><Input value={newLead.phone} onChange={e => setNewLead(p => ({ ...p, phone: e.target.value }))} placeholder="+1234567890" /></div>
                  <div><Label>Company</Label><Input value={newLead.company} onChange={e => setNewLead(p => ({ ...p, company: e.target.value }))} /></div>
                  <Button onClick={addLead} className="w-full">Add Lead</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLeads.map(lead => {
                  const sl = SCORE_LABELS[lead.score_label] || SCORE_LABELS.cold;
                  return (
                  <TableRow key={lead.id}>
                    <TableCell className="font-medium">{lead.first_name} {lead.last_name}</TableCell>
                    <TableCell>{lead.email}</TableCell>
                    <TableCell>{lead.phone}</TableCell>
                    <TableCell>{lead.company}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge className={sl.className}>{sl.label}</Badge>
                        <span className="text-xs text-muted-foreground">{lead.engagement_score || 0}</span>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline">{lead.source}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {lead.phone && (
                          <>
                            <Button size="icon" variant="ghost" onClick={() => sendQuickSMS(lead.phone!, `Hi ${lead.first_name || "there"}, following up from Focused Driven Compliance.`)}>
                              <MessageSquare className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => sendQuickCall(lead.phone!)}>
                              <Phone className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        {sequences.length > 0 && (
                          <Select onValueChange={(seqId) => enrollLead(lead.id, seqId)}>
                            <SelectTrigger className="w-[120px] h-8">
                              <SelectValue placeholder="Enroll..." />
                            </SelectTrigger>
                            <SelectContent>
                              {sequences.map(s => (
                                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                        <Button size="icon" variant="ghost" onClick={() => deleteLead(lead.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  );
                })}
                {filteredLeads.length === 0 && (
                  <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No leads yet. Add manually or import a CSV.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* SEQUENCES TAB */}
        <TabsContent value="sequences" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={showAddSequence} onOpenChange={setShowAddSequence}>
              <DialogTrigger asChild>
                <Button><Plus className="h-4 w-4 mr-2" />New Sequence</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Create Outreach Sequence</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div><Label>Name</Label><Input value={newSequence.name} onChange={e => setNewSequence(p => ({ ...p, name: e.target.value }))} placeholder="e.g. New Agency Outreach" /></div>
                  <div><Label>Description</Label><Textarea value={newSequence.description} onChange={e => setNewSequence(p => ({ ...p, description: e.target.value }))} /></div>
                  <Button onClick={addSequence} className="w-full">Create Sequence</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {sequences.map(seq => (
              <Card key={seq.id}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div>
                    <CardTitle className="text-lg">{seq.name}</CardTitle>
                    {seq.description && <p className="text-sm text-foreground">{seq.description}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={seq.is_active ? "default" : "secondary"}>{seq.is_active ? "Active" : "Paused"}</Badge>
                    <Dialog open={showAddSteps === seq.id} onOpenChange={(open) => {
                      setShowAddSteps(open ? seq.id : null);
                      if (open) fetchSteps(seq.id);
                    }}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm"><Plus className="h-4 w-4 mr-1" />Steps</Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader><DialogTitle>Sequence Steps: {seq.name}</DialogTitle></DialogHeader>
                        <div className="space-y-3">
                          {steps.map(step => (
                            <div key={step.id} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                              <div className="flex-shrink-0">
                                {step.channel === "email" && <Mail className="h-5 w-5 text-blue-400" />}
                                {step.channel === "sms" && <MessageSquare className="h-5 w-5 text-green-400" />}
                                {step.channel === "call" && <Phone className="h-5 w-5 text-orange-400" />}
                              </div>
                              <div className="flex-1">
                                <div className="font-medium text-sm">Step {step.step_order}: {step.channel.toUpperCase()}</div>
                                <div className="text-xs text-muted-foreground">
                                  {step.delay_days === 0 ? "Immediately" : `After ${step.delay_days} day${step.delay_days > 1 ? "s" : ""}`}
                                  {step.subject && ` — ${step.subject}`}
                                </div>
                              </div>
                            </div>
                          ))}
                          <div className="border-t pt-3 space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <Label>Channel</Label>
                                <Select value={newStep.channel} onValueChange={v => setNewStep(p => ({ ...p, channel: v }))}>
                                  <SelectTrigger><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="email">Email</SelectItem>
                                    <SelectItem value="sms">SMS</SelectItem>
                                    <SelectItem value="call">Phone Call</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label>Delay (days)</Label>
                                <Input type="number" min={0} value={newStep.delay_days} onChange={e => setNewStep(p => ({ ...p, delay_days: parseInt(e.target.value) || 0 }))} />
                              </div>
                            </div>
                            {newStep.channel === "email" && (
                              <div><Label>Subject</Label><Input value={newStep.subject} onChange={e => setNewStep(p => ({ ...p, subject: e.target.value }))} /></div>
                            )}
                            <div><Label>Body / Message</Label><Textarea value={newStep.body} onChange={e => setNewStep(p => ({ ...p, body: e.target.value }))} placeholder="Use {{first_name}}, {{company}} for merge tags" /></div>
                            <Button onClick={addStep} className="w-full" size="sm">Add Step</Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
              </Card>
            ))}
            {sequences.length === 0 && (
              <Card><CardContent className="text-center py-8 text-muted-foreground">No sequences yet. Create one to start automated outreach.</CardContent></Card>
            )}
          </div>
        </TabsContent>

        {/* ENROLLMENTS TAB */}
        <TabsContent value="enrollments">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lead</TableHead>
                  <TableHead>Sequence</TableHead>
                  <TableHead>Step</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Enrolled</TableHead>
                  <TableHead>Next Step</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enrollments.map(enr => {
                  const lead = leads.find(l => l.id === enr.lead_id);
                  const seq = sequences.find(s => s.id === enr.sequence_id);
                  return (
                    <TableRow key={enr.id}>
                      <TableCell>{lead ? `${lead.first_name || ""} ${lead.last_name || ""}`.trim() || lead.email : "—"}</TableCell>
                      <TableCell>{seq?.name || "—"}</TableCell>
                      <TableCell>Step {enr.current_step}</TableCell>
                      <TableCell><Badge className={statusColor(enr.status)}>{enr.status}</Badge></TableCell>
                      <TableCell>{format(new Date(enr.enrolled_at), "MMM d, yyyy")}</TableCell>
                      <TableCell>{enr.next_step_at ? format(new Date(enr.next_step_at), "MMM d, h:mm a") : "—"}</TableCell>
                    </TableRow>
                  );
                })}
                {enrollments.length === 0 && (
                  <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No enrollments yet. Assign leads to sequences from the Leads tab.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* SETTINGS TAB */}
        <TabsContent value="settings" className="space-y-6">
          {/* Twilio TTS Walkthrough */}
          <TwilioIntegrationTTS />

          {/* Twilio Setup Guide */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Phone className="h-5 w-5" /> Twilio Integration Setup</CardTitle>
              <CardDescription>Connect your Twilio account to enable automated SMS and voice calls in your outreach sequences.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted">
                  <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Step 1: Create a Twilio Account</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Sign up at{" "}
                      <a href="https://www.twilio.com/try-twilio" target="_blank" rel="noopener noreferrer" className="text-primary underline inline-flex items-center gap-1">
                        twilio.com <ExternalLink className="h-3 w-3" />
                      </a>
                      . You'll get a free trial with $15.50 in credit to test SMS and voice calls.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted">
                  <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Step 2: Get a Twilio Phone Number</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      In your Twilio Console, go to <strong>Phone Numbers → Manage → Buy a Number</strong>. Choose a number with SMS and Voice capabilities. Cost: ~$1.15/month.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted">
                  <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Step 3: Copy Your Credentials</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      From your{" "}
                      <a href="https://console.twilio.com/" target="_blank" rel="noopener noreferrer" className="text-primary underline inline-flex items-center gap-1">
                        Twilio Console Dashboard <ExternalLink className="h-3 w-3" />
                      </a>
                      , copy your <strong>Account SID</strong> and <strong>Auth Token</strong>. You'll also need your Twilio phone number in E.164 format (e.g., +15551234567).
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted">
                  <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Step 4: Contact Support to Configure</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Once you have your credentials, reach out to our support team and we'll securely configure them in your account. Your credentials are encrypted and never stored in plain text.
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-lg border border-primary/30 bg-primary/5">
                <p className="text-sm"><strong>💡 Pricing Note:</strong> Twilio charges per message/call. SMS: ~$0.0079/message, Voice: ~$0.014/minute. Most outreach sequences cost less than $1 per lead for the full 7-touch sequence.</p>
              </div>
            </CardContent>
          </Card>

          {/* Twilio Credential Storage */}
          <TwilioCredentialForm />

          {/* Call Preview - Gated */}
          <Card className={!hasFeatureAccess("outreach_call_preview") ? "opacity-75" : ""}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="h-5 w-5" /> Call Script Preview
                {!hasFeatureAccess("outreach_call_preview") && (
                  <Badge variant="secondary" className="gap-1 ml-2"><Lock className="h-3 w-3" /> Agency Plan</Badge>
                )}
              </CardTitle>
              <CardDescription>Hear exactly what leads will hear when they receive an automated call. Edit the script to customize your message.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {hasFeatureAccess("outreach_call_preview") ? (
                <>
                  <Textarea
                    value={callScript}
                    onChange={e => setCallScript(e.target.value)}
                    placeholder="Enter the call script to preview..."
                    rows={4}
                  />
                  <Button
                    onClick={previewCallAudio}
                    disabled={isPlayingPreview || !callScript.trim()}
                    className="gap-2"
                  >
                    {isPlayingPreview ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Generating Audio...</>
                    ) : (
                      <><Volume2 className="h-4 w-4" /> Play Call Preview</>
                    )}
                  </Button>
                </>
              ) : (
                <div className="text-center py-6 space-y-3">
                  <Lock className="h-10 w-10 mx-auto text-muted-foreground" />
                  <p className="text-sm text-foreground">
                    Call Script Preview is available on the <strong>Agency plan</strong> and above. Upgrade to hear and customize your automated call scripts before they go live.
                  </p>
                  <Button variant="outline" asChild>
                    <a href="/pricing">View Plans</a>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Email Marketing Integration Guide */}
          <EmailMarketingIntegrationTTS />

          {/* Resend Email Setup */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Mail className="h-5 w-5" /> Email Integration (Resend)</CardTitle>
              <CardDescription>Email outreach is pre-configured and ready to use. No additional setup required for sending emails through your sequences.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-primary">
                <CheckCircle2 className="h-4 w-4" />
                <span>Email integration is active and configured</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default OutreachPipelinePage;

