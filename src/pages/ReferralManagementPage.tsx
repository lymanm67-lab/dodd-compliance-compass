import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Plus, UserPlus, TrendingUp, DollarSign, ArrowLeft, Users, Target, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";
import { DemoDataBadge } from "@/components/DemoDataBadge";
import { LiveDemoToggle, useLiveMode } from "@/components/LiveDemoToggle";


const PIPELINE_STATUSES = [
  { value: "new", label: "New", color: "bg-blue-500/10 text-blue-700" },
  { value: "contacted", label: "Contacted", color: "bg-yellow-500/10 text-yellow-700" },
  { value: "assessment", label: "Assessment", color: "bg-purple-500/10 text-purple-700" },
  { value: "enrolled", label: "Enrolled", color: "bg-green-500/10 text-green-700" },
  { value: "declined", label: "Declined", color: "bg-destructive/10 text-destructive" },
];

const SOURCE_TYPES = [
  { value: "county_board", label: "County Board" },
  { value: "hospital", label: "Hospital" },
  { value: "physician", label: "Physician" },
  { value: "self_referral", label: "Self Referral" },
  { value: "family", label: "Family" },
  { value: "marketing", label: "Marketing" },
  { value: "other", label: "Other" },
];

export default function ReferralManagementPage() {
  const { liveMode } = useLiveMode("livedemo:referral-management");
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("pipeline");
  const [showSourceDialog, setShowSourceDialog] = useState(false);
  const [showReferralDialog, setShowReferralDialog] = useState(false);
  const [sourceForm, setSourceForm] = useState({ source_name: "", source_type: "other", contact_name: "", contact_email: "", contact_phone: "", notes: "" });
  const [referralForm, setReferralForm] = useState({ client_name: "", service_type: "", source_id: "", estimated_monthly_revenue: "", notes: "" });

  const { data: sources = [] } = useQuery({
    queryKey: ["referral-sources"],
    queryFn: async () => {
      const { data, error } = await supabase.from("referral_sources").select("*").order("source_name");
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: pipeline = [] } = useQuery({
    queryKey: ["referral-pipeline"],
    queryFn: async () => {
      const { data, error } = await supabase.from("referral_pipeline").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const addSourceMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("referral_sources").insert({
        user_id: user!.id, source_name: sourceForm.source_name, source_type: sourceForm.source_type,
        contact_name: sourceForm.contact_name || null, contact_email: sourceForm.contact_email || null,
        contact_phone: sourceForm.contact_phone || null, notes: sourceForm.notes || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["referral-sources"] });
      toast.success("Referral source added");
      setShowSourceDialog(false);
      setSourceForm({ source_name: "", source_type: "other", contact_name: "", contact_email: "", contact_phone: "", notes: "" });
    },
    onError: () => toast.error("Failed to add source"),
  });

  const addReferralMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("referral_pipeline").insert({
        user_id: user!.id, client_name: referralForm.client_name, service_type: referralForm.service_type || null,
        source_id: referralForm.source_id || null,
        estimated_monthly_revenue: referralForm.estimated_monthly_revenue ? parseFloat(referralForm.estimated_monthly_revenue) : null,
        notes: referralForm.notes || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["referral-pipeline"] });
      toast.success("Referral added to pipeline");
      setShowReferralDialog(false);
      setReferralForm({ client_name: "", service_type: "", source_id: "", estimated_monthly_revenue: "", notes: "" });
    },
    onError: () => toast.error("Failed to add referral"),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const updates: Record<string, unknown> = { status };
      if (status === "contacted") updates.contacted_date = new Date().toISOString();
      if (status === "assessment") updates.assessment_date = new Date().toISOString();
      if (status === "enrolled") updates.enrolled_date = new Date().toISOString();
      const { error } = await supabase.from("referral_pipeline").update(updates).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["referral-pipeline"] });
      toast.success("Status updated");
    },
  });

  const deleteReferralMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("referral_pipeline").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["referral-pipeline"] });
      toast.success("Referral removed");
    },
  });

  const enrolled = pipeline.filter(r => r.status === "enrolled");
  const totalPipelineRevenue = pipeline.filter(r => r.status !== "declined").reduce((sum, r) => sum + (r.estimated_monthly_revenue || 0), 0);
  const conversionRate = pipeline.length > 0 ? Math.round((enrolled.length / pipeline.length) * 100) : 0;

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        {!liveMode ? <DemoDataBadge /> : <div />}
        <LiveDemoToggle storageKey="livedemo:referral-management" />
      </div>
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Referral Management</h1>
          <p className="text-muted-foreground">Track referral sources, pipeline, and conversion analytics</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showSourceDialog} onOpenChange={setShowSourceDialog}>
            <DialogTrigger asChild><Button variant="outline"><Users className="h-4 w-4 mr-2" />Add Source</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Referral Source</DialogTitle></DialogHeader>
              <form onSubmit={e => { e.preventDefault(); addSourceMutation.mutate(); }} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Name *</Label><Input required value={sourceForm.source_name} onChange={e => setSourceForm({ ...sourceForm, source_name: e.target.value })} placeholder="e.g. Franklin County Board" /></div>
                  <div className="space-y-2"><Label>Type</Label>
                    <Select value={sourceForm.source_type} onValueChange={v => setSourceForm({ ...sourceForm, source_type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{SOURCE_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>Contact Name</Label><Input value={sourceForm.contact_name} onChange={e => setSourceForm({ ...sourceForm, contact_name: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Email</Label><Input type="email" value={sourceForm.contact_email} onChange={e => setSourceForm({ ...sourceForm, contact_email: e.target.value })} /></div>
                </div>
                <Button type="submit" className="w-full" disabled={addSourceMutation.isPending}>Add Source</Button>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog open={showReferralDialog} onOpenChange={setShowReferralDialog}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />New Referral</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Referral</DialogTitle></DialogHeader>
              <form onSubmit={e => { e.preventDefault(); addReferralMutation.mutate(); }} className="space-y-4">
                <div className="space-y-2"><Label>Client Name *</Label><Input required value={referralForm.client_name} onChange={e => setReferralForm({ ...referralForm, client_name: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Service Type</Label><Input value={referralForm.service_type} onChange={e => setReferralForm({ ...referralForm, service_type: e.target.value })} placeholder="e.g. Homemaker/Personal Care" /></div>
                  <div className="space-y-2"><Label>Est. Monthly Revenue</Label><Input type="number" value={referralForm.estimated_monthly_revenue} onChange={e => setReferralForm({ ...referralForm, estimated_monthly_revenue: e.target.value })} placeholder="$0.00" /></div>
                </div>
                <div className="space-y-2"><Label>Referral Source</Label>
                  <Select value={referralForm.source_id} onValueChange={v => setReferralForm({ ...referralForm, source_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
                    <SelectContent>{sources.map(s => <SelectItem key={s.id} value={s.id}>{s.source_name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Notes</Label><Textarea value={referralForm.notes} onChange={e => setReferralForm({ ...referralForm, notes: e.target.value })} rows={2} /></div>
                <Button type="submit" className="w-full" disabled={addReferralMutation.isPending}>Add to Pipeline</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6 flex items-center gap-3"><UserPlus className="h-8 w-8 text-primary" /><div><p className="text-2xl font-bold">{pipeline.length}</p><p className="text-xs text-muted-foreground">Total Referrals</p></div></CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3"><Target className="h-8 w-8 text-green-600" /><div><p className="text-2xl font-bold">{enrolled.length}</p><p className="text-xs text-muted-foreground">Enrolled</p></div></CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3"><TrendingUp className="h-8 w-8 text-primary" /><div><p className="text-2xl font-bold">{conversionRate}%</p><p className="text-xs text-muted-foreground">Conversion Rate</p></div></CardContent></Card>
        <Card><CardContent className="pt-6 flex items-center gap-3"><DollarSign className="h-8 w-8 text-green-600" /><div><p className="text-2xl font-bold">${totalPipelineRevenue.toLocaleString()}</p><p className="text-xs text-muted-foreground">Pipeline Revenue/mo</p></div></CardContent></Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="pipeline">Pipeline ({pipeline.length})</TabsTrigger>
          <TabsTrigger value="sources">Sources ({sources.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline">
          <Card>
            <CardContent className="pt-6">
              {pipeline.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <UserPlus className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p className="text-lg font-medium">No referrals yet</p>
                  <p className="text-sm">Add your first referral to start tracking your pipeline.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Est. Revenue</TableHead>
                      <TableHead>Referred</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[80px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pipeline.map(ref => {
                      const source = sources.find(s => s.id === ref.source_id);
                      const statusConfig = PIPELINE_STATUSES.find(s => s.value === ref.status);
                      return (
                        <TableRow key={ref.id}>
                          <TableCell className="font-medium">{ref.client_name}</TableCell>
                          <TableCell>{ref.service_type || "—"}</TableCell>
                          <TableCell>{source?.source_name || "—"}</TableCell>
                          <TableCell>{ref.estimated_monthly_revenue ? `$${ref.estimated_monthly_revenue.toLocaleString()}/mo` : "—"}</TableCell>
                          <TableCell className="text-sm text-foreground">{format(new Date(ref.referred_date), "MMM d, yyyy")}</TableCell>
                          <TableCell>
                            <Select value={ref.status} onValueChange={v => updateStatusMutation.mutate({ id: ref.id, status: v })}>
                              <SelectTrigger className="w-[130px] h-8">
                                <Badge className={statusConfig?.color}>{statusConfig?.label}</Badge>
                              </SelectTrigger>
                              <SelectContent>
                                {PIPELINE_STATUSES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" onClick={() => deleteReferralMutation.mutate(ref.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sources">
          <Card>
            <CardContent className="pt-6">
              {sources.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p className="text-lg font-medium">No referral sources</p>
                  <p className="text-sm">Add county boards, hospitals, and other referral sources.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Source Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Referrals</TableHead>
                      <TableHead>Conversions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sources.map(source => (
                      <TableRow key={source.id}>
                        <TableCell className="font-medium">{source.source_name}</TableCell>
                        <TableCell><Badge variant="outline">{SOURCE_TYPES.find(t => t.value === source.source_type)?.label || source.source_type}</Badge></TableCell>
                        <TableCell className="text-sm">{source.contact_name || "—"}{source.contact_email ? ` (${source.contact_email})` : ""}</TableCell>
                        <TableCell>{source.total_referrals}</TableCell>
                        <TableCell>{source.total_conversions}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
