import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileWarning, Plus, Clock, CheckCircle, XCircle, FileText, Download, Workflow, Scale, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format, addDays, differenceInDays } from "date-fns";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { DisputeLetterGenerator } from "./DisputeLetterGenerator";
import { DisputePipeline } from "./DisputePipeline";
import { TabTTSGuidance } from "./TabTTSGuidance";
import { disputeManagerTTS } from "@/data/capitalTabTTSScripts";

const STATUS_COLORS: Record<string, string> = {
  draft: "hsl(215, 16%, 47%)",
  submitted: "hsl(38, 92%, 50%)",
  resolved: "hsl(142, 71%, 45%)",
  denied: "hsl(0, 84%, 60%)",
};

export function DisputeManager() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [showLetterGen, setShowLetterGen] = useState(false);
  const [letterDispute, setLetterDispute] = useState<any>(null);
  const [form, setForm] = useState({ bureau: "equifax", dispute_reason: "", metro2_violation: "", explanation: "" });

  const { data: disputes = [], isLoading } = useQuery({
    queryKey: ["credit-disputes", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("credit_disputes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const createDispute = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("Not authenticated");
      const { error } = await supabase.from("credit_disputes").insert({
        user_id: user.id,
        bureau: form.bureau,
        dispute_reason: form.dispute_reason,
        metro2_violation: form.metro2_violation,
        explanation: form.explanation,
        status: "draft",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Dispute created");
      queryClient.invalidateQueries({ queryKey: ["credit-disputes"] });
      setShowCreate(false);
      setForm({ bureau: "equifax", dispute_reason: "", metro2_violation: "", explanation: "" });
    },
    onError: (err: any) => toast.error(err.message),
  });

  const submitDispute = useMutation({
    mutationFn: async (id: string) => {
      const now = new Date();
      const { error } = await supabase
        .from("credit_disputes")
        .update({ status: "submitted", submitted_date: now.toISOString(), response_due_date: addDays(now, 30).toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Dispute marked as submitted — 30-day timer started");
      queryClient.invalidateQueries({ queryKey: ["credit-disputes"] });
    },
  });

  const statusIcon = (status: string) => {
    switch (status) {
      case "submitted": return <Clock className="h-4 w-4 text-amber-400" />;
      case "resolved": return <CheckCircle className="h-4 w-4 text-emerald-400" />;
      case "denied": return <XCircle className="h-4 w-4 text-red-400" />;
      default: return <FileText className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const draftCount = disputes.filter((d: any) => d.status === "draft").length;
  const submittedCount = disputes.filter((d: any) => d.status === "submitted").length;
  const resolvedCount = disputes.filter((d: any) => d.status === "resolved").length;
  const deniedCount = disputes.filter((d: any) => d.status === "denied").length;

  const pieData = [
    { name: "Draft", value: draftCount },
    { name: "Submitted", value: submittedCount },
    { name: "Resolved", value: resolvedCount },
    { name: "Denied", value: deniedCount },
  ].filter((d) => d.value > 0);

  const bureauCounts = disputes.reduce((acc: Record<string, number>, d: any) => {
    acc[d.bureau] = (acc[d.bureau] || 0) + 1;
    return acc;
  }, {});
  const bureauData = Object.entries(bureauCounts).map(([name, value]) => ({ name, value }));
  const bureauColors = ["hsl(210, 70%, 55%)", "hsl(0, 84%, 60%)", "hsl(38, 92%, 50%)"];

  return (
    <div className="space-y-6">
      <TabTTSGuidance config={disputeManagerTTS} accentColor="amber" />

      <Tabs defaultValue="pipeline" className="w-full">
        <TabsList>
          <TabsTrigger value="pipeline" className="text-xs"><Workflow className="h-3 w-3 mr-1" /> eOSCAR Pipeline</TabsTrigger>
          <TabsTrigger value="all" className="text-xs"><FileWarning className="h-3 w-3 mr-1" /> All Disputes</TabsTrigger>
          <TabsTrigger value="letters" className="text-xs"><Scale className="h-3 w-3 mr-1" /> Letter Generator</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline">
          <DisputePipeline />
        </TabsContent>

        <TabsContent value="letters">
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-sm">Online Dispute Portals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground">
                File disputes directly with each bureau through their official online consumer dispute portals.
                Online disputes are processed faster but may have fewer consumer protections than mail disputes.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <a
                  href="https://www.equifax.com/personal/credit-report-services/credit-dispute/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="h-5 w-5 text-red-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">Equifax</p>
                    <p className="text-xs text-muted-foreground truncate">equifax.com/credit-dispute</p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                </a>
                <a
                  href="https://www.experian.com/disputes/main.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="h-5 w-5 text-purple-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">Experian</p>
                    <p className="text-xs text-muted-foreground truncate">experian.com/disputes</p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                </a>
                <a
                  href="https://dispute.transunion.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="h-5 w-5 text-green-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">TransUnion</p>
                    <p className="text-xs text-muted-foreground truncate">dispute.transunion.com</p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                </a>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">FCRA Dispute Letter Generator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground">
                Generate legally-compliant dispute letters for all three bureaus. Supports Initial Dispute (§611), 
                Method of Verification, Debt Validation (§809), Intent to Sue, and CFPB Complaint letters.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {["equifax", "experian", "transunion"].map((bureau) => (
                  <Button
                    key={bureau}
                    variant="outline"
                    className="h-auto py-4 flex-col"
                    onClick={() => { setLetterDispute({ bureau }); setShowLetterGen(true); }}
                  >
                    <FileText className="h-6 w-6 mb-2 text-emerald-400" />
                    <span className="capitalize font-medium">{bureau}</span>
                    <span className="text-xs text-muted-foreground">Generate Letter</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="grid grid-cols-3 gap-4 flex-1 mr-4">
                <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/10 to-indigo-500/10"><CardContent className="pt-4 text-center"><div className="text-xl font-bold">{draftCount}</div><div className="text-xs text-muted-foreground">Drafts</div></CardContent></Card>
                <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-yellow-500/10"><CardContent className="pt-4 text-center"><div className="text-xl font-bold text-amber-400">{submittedCount}</div><div className="text-xs text-muted-foreground">Pending</div></CardContent></Card>
                <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-green-500/10"><CardContent className="pt-4 text-center"><div className="text-xl font-bold text-emerald-400">{resolvedCount}</div><div className="text-xs text-muted-foreground">Resolved</div></CardContent></Card>
              </div>
              <Dialog open={showCreate} onOpenChange={setShowCreate}>
                <DialogTrigger asChild>
                  <Button size="sm"><Plus className="h-4 w-4 mr-1" /> Quick Dispute</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Create Dispute</DialogTitle></DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Bureau</Label>
                      <Select value={form.bureau} onValueChange={(v) => setForm({ ...form, bureau: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="equifax">Equifax</SelectItem>
                          <SelectItem value="experian">Experian</SelectItem>
                          <SelectItem value="transunion">TransUnion</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Dispute Reason</Label>
                      <Input value={form.dispute_reason} onChange={(e) => setForm({ ...form, dispute_reason: e.target.value })} placeholder="e.g., Incorrect balance reported" />
                    </div>
                    <div>
                      <Label>Metro2 Violation (optional)</Label>
                      <Input value={form.metro2_violation} onChange={(e) => setForm({ ...form, metro2_violation: e.target.value })} placeholder="e.g., §6.4 Balance inconsistency" />
                    </div>
                    <div>
                      <Label>Explanation</Label>
                      <Textarea value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} placeholder="Describe the inconsistency..." rows={3} />
                    </div>
                    <Button onClick={() => createDispute.mutate()} disabled={!form.dispute_reason || createDispute.isPending} className="w-full">
                      Create Dispute
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {disputes.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader><CardTitle className="text-sm">Dispute Status</CardTitle></CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, value }) => `${name} (${value})`}>
                          {pieData.map((entry) => (
                            <Cell key={entry.name} fill={STATUS_COLORS[entry.name.toLowerCase()] || "hsl(var(--primary))"} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="text-sm">By Bureau</CardTitle></CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie data={bureauData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, value }) => `${name} (${value})`}>
                          {bureauData.map((_, i) => <Cell key={i} fill={bureauColors[i % bureauColors.length]} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            )}

            {disputes.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <FileWarning className="h-4 w-4 text-amber-400" /> All Disputes ({disputes.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Status</TableHead>
                        <TableHead>Bureau</TableHead>
                        <TableHead>Reason</TableHead>
                        <TableHead>Submitted</TableHead>
                        <TableHead>Timer</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {disputes.map((d: any) => {
                        const daysLeft = d.response_due_date ? Math.max(0, differenceInDays(new Date(d.response_due_date), new Date())) : null;
                        return (
                          <TableRow key={d.id}>
                            <TableCell className="flex items-center gap-1">
                              {statusIcon(d.status)}
                              <span className="text-xs capitalize">{d.status}</span>
                            </TableCell>
                            <TableCell className="text-xs capitalize">{d.bureau}</TableCell>
                            <TableCell className="text-xs max-w-[200px] truncate">{d.dispute_reason}</TableCell>
                            <TableCell className="text-xs">{d.submitted_date ? format(new Date(d.submitted_date), "MMM d, yyyy") : "—"}</TableCell>
                            <TableCell>
                              {daysLeft !== null ? (
                                <Badge variant={daysLeft <= 5 ? "destructive" : "secondary"} className="text-xs">{daysLeft}d left</Badge>
                              ) : "—"}
                            </TableCell>
                            <TableCell className="flex gap-1">
                              {d.status === "draft" && (
                                <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => submitDispute.mutate(d.id)}>Submit</Button>
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-xs h-7"
                                onClick={() => { setLetterDispute(d); setShowLetterGen(true); }}
                              >
                                <FileText className="h-3 w-3" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <FileWarning className="h-12 w-12 mx-auto mb-4 opacity-30" />
                  <p>No disputes yet. Use the eOSCAR Pipeline or create a quick dispute.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <DisputeLetterGenerator
        open={showLetterGen}
        onOpenChange={setShowLetterGen}
        prefilledBureau={letterDispute?.bureau}
        prefilledAccount={letterDispute?.account_name}
        prefilledReason={letterDispute?.dispute_reason}
      />
    </div>
  );
}
