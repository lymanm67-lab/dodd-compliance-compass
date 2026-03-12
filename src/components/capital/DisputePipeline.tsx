import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ArrowRight, ArrowLeft, CheckCircle, Clock, AlertTriangle, Scale, FileText, Send, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format, addDays, differenceInDays } from "date-fns";
import { DisputeLetterGenerator } from "./DisputeLetterGenerator";

const PIPELINE_STEPS = [
  { id: 1, label: "Select Accounts", icon: FileText },
  { id: 2, label: "Choose Reasons", icon: AlertTriangle },
  { id: 3, label: "Generate Letters", icon: Send },
  { id: 4, label: "Track & Respond", icon: Clock },
];

const REASON_CODES = [
  { code: "NOT_MINE", label: "Not My Account" },
  { code: "BALANCE_WRONG", label: "Incorrect Balance" },
  { code: "PAID_IN_FULL", label: "Paid in Full" },
  { code: "LATE_PAYMENT_WRONG", label: "Incorrect Late Payment" },
  { code: "IDENTITY_THEFT", label: "Identity Theft" },
  { code: "STATUS_WRONG", label: "Incorrect Status" },
  { code: "DATE_WRONG", label: "Incorrect Date" },
  { code: "DUPLICATE", label: "Duplicate Account" },
  { code: "METRO2_VIOLATION", label: "Metro2 Violation" },
];

export function DisputePipeline() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [accountReasons, setAccountReasons] = useState<Record<string, { reason: string; explanation: string }>>({});
  const [showLetterGen, setShowLetterGen] = useState(false);
  const [letterAccount, setLetterAccount] = useState<any>(null);

  const { data: accounts = [] } = useQuery({
    queryKey: ["credit-accounts", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase.from("credit_accounts").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const { data: disputes = [] } = useQuery({
    queryKey: ["credit-disputes", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase.from("credit_disputes").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const createDisputes = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("Not authenticated");
      const rows = selectedAccounts
        .filter((id) => accountReasons[id]?.reason)
        .map((id) => {
          const acc = accounts.find((a: any) => a.id === id);
          const r = accountReasons[id];
          return {
            user_id: user.id,
            account_id: id,
            bureau: acc?.bureau || "equifax",
            dispute_reason: r.reason,
            explanation: r.explanation || null,
            status: "draft",
          };
        });
      if (rows.length === 0) throw new Error("No disputes configured");
      const { error } = await supabase.from("credit_disputes").insert(rows);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Disputes created! Generate letters in Step 3.");
      queryClient.invalidateQueries({ queryKey: ["credit-disputes"] });
      setStep(3);
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateDisputeStatus = useMutation({
    mutationFn: async ({ id, status, outcome }: { id: string; status: string; outcome?: string }) => {
      const updates: any = { status };
      if (status === "submitted") {
        updates.submitted_date = new Date().toISOString();
        updates.response_due_date = addDays(new Date(), 30).toISOString();
      }
      if (outcome) updates.outcome = outcome;
      if (status === "resolved" || status === "denied") {
        updates.response_received = new Date().toISOString();
      }
      const { error } = await supabase.from("credit_disputes").update(updates).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["credit-disputes"] });
      toast.success("Dispute updated");
    },
  });

  const toggleAccount = (id: string) => {
    setSelectedAccounts((prev) => prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]);
  };

  const negativeAccounts = accounts.filter((a: any) => ["collection", "charge-off", "late", "delinquent"].includes(a.account_status?.toLowerCase() || ""));
  const activeDisputes = disputes.filter((d: any) => d.status === "submitted");
  const overdueDisputes = activeDisputes.filter((d: any) => d.response_due_date && differenceInDays(new Date(d.response_due_date), new Date()) < 0);

  return (
    <div className="space-y-6">
      {/* Pipeline Progress */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            {PIPELINE_STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center">
                <button
                  onClick={() => setStep(s.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${step === s.id ? "bg-primary text-primary-foreground" : step > s.id ? "bg-emerald-500/20 text-emerald-400" : "bg-muted text-muted-foreground"}`}
                >
                  <s.icon className="h-4 w-4" />
                  {s.label}
                </button>
                {i < PIPELINE_STEPS.length - 1 && <ArrowRight className="h-4 w-4 mx-2 text-muted-foreground" />}
              </div>
            ))}
          </div>
          <Progress value={(step / PIPELINE_STEPS.length) * 100} className="h-1" />
        </CardContent>
      </Card>

      {/* Step 1: Select Accounts */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Select Accounts to Dispute</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {negativeAccounts.length > 0 && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-muted-foreground">
                <AlertTriangle className="h-4 w-4 inline mr-1 text-amber-400" />
                {negativeAccounts.length} account(s) flagged with negative status — recommended for review
              </div>
            )}
            {accounts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No accounts imported. Upload a credit report first.</p>
            ) : (
              accounts.map((acc: any) => (
                <div
                  key={acc.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${selectedAccounts.includes(acc.id) ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"}`}
                  onClick={() => toggleAccount(acc.id)}
                >
                  <Checkbox checked={selectedAccounts.includes(acc.id)} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{acc.account_name}</div>
                    <div className="text-xs text-muted-foreground">{acc.account_type} • {acc.bureau} • ${Number(acc.balance || 0).toLocaleString()}</div>
                  </div>
                  <Badge variant={["collection", "charge-off", "late"].includes(acc.account_status?.toLowerCase()) ? "destructive" : "secondary"} className="text-xs">
                    {acc.account_status}
                  </Badge>
                </div>
              ))
            )}
            <div className="flex justify-end pt-2">
              <Button onClick={() => setStep(2)} disabled={selectedAccounts.length === 0}>
                Next: Choose Reasons <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Choose Reason Codes */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Assign Dispute Reasons</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedAccounts.map((id) => {
              const acc = accounts.find((a: any) => a.id === id);
              const current = accountReasons[id] || { reason: "", explanation: "" };
              return (
                <div key={id} className="p-4 border rounded-lg space-y-3">
                  <div className="font-medium text-sm">{acc?.account_name} <span className="text-muted-foreground">({acc?.bureau})</span></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Reason Code</Label>
                      <Select value={current.reason} onValueChange={(v) => setAccountReasons({ ...accountReasons, [id]: { ...current, reason: v } })}>
                        <SelectTrigger><SelectValue placeholder="Select reason..." /></SelectTrigger>
                        <SelectContent>
                          {REASON_CODES.map((r) => <SelectItem key={r.code} value={r.code}>{r.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Explanation (optional)</Label>
                      <Textarea
                        value={current.explanation}
                        onChange={(e) => setAccountReasons({ ...accountReasons, [id]: { ...current, explanation: e.target.value } })}
                        placeholder="Brief description..."
                        rows={2}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="flex justify-between pt-2">
              <Button variant="outline" onClick={() => setStep(1)}><ArrowLeft className="h-4 w-4 mr-1" /> Back</Button>
              <Button onClick={() => createDisputes.mutate()} disabled={createDisputes.isPending || !selectedAccounts.some((id) => accountReasons[id]?.reason)}>
                Create Disputes & Continue <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Generate Letters */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Generate & Send Dispute Letters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {disputes.filter((d: any) => d.status === "draft").length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No draft disputes. Go back and create disputes, or check Step 4 for active ones.</p>
            ) : (
              disputes.filter((d: any) => d.status === "draft").map((d: any) => {
                const acc = accounts.find((a: any) => a.id === d.account_id);
                return (
                  <div key={d.id} className="flex items-center gap-3 p-3 border rounded-lg">
                    <FileText className="h-5 w-5 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{acc?.account_name || d.dispute_reason}</div>
                      <div className="text-xs text-muted-foreground capitalize">{d.bureau} • {d.dispute_reason}</div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs"
                        onClick={() => { setLetterAccount({ dispute: d, account: acc }); setShowLetterGen(true); }}
                      >
                        <FileText className="h-3 w-3 mr-1" /> Generate Letter
                      </Button>
                      <Button
                        size="sm"
                        className="text-xs"
                        onClick={() => updateDisputeStatus.mutate({ id: d.id, status: "submitted" })}
                      >
                        <Send className="h-3 w-3 mr-1" /> Mark Submitted
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
            <Separator />
            <div className="text-xs text-muted-foreground space-y-1">
              <div className="font-semibold">📬 Submission Options:</div>
              <div>• <strong>Certified Mail:</strong> Recommended — provides legal proof of delivery</div>
              <div>• <strong>Online Portals:</strong> <a href="https://www.equifax.com/personal/credit-report-services/credit-dispute/" target="_blank" className="text-primary underline">Equifax</a> | <a href="https://www.experian.com/disputes/main.html" target="_blank" className="text-primary underline">Experian</a> | <a href="https://www.transunion.com/credit-disputes/dispute-your-credit" target="_blank" className="text-primary underline">TransUnion</a></div>
              <div>• <strong>Phone:</strong> Equifax (866) 349-5191 | Experian (888) 397-3742 | TransUnion (800) 916-8800</div>
            </div>
            <div className="flex justify-between pt-2">
              <Button variant="outline" onClick={() => setStep(2)}><ArrowLeft className="h-4 w-4 mr-1" /> Back</Button>
              <Button onClick={() => setStep(4)}>
                Track Responses <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Track & Respond */}
      {step === 4 && (
        <div className="space-y-4">
          {overdueDisputes.length > 0 && (
            <Card className="border-red-500/30 bg-red-500/5">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-red-400 font-semibold text-sm mb-2">
                  <AlertTriangle className="h-4 w-4" /> {overdueDisputes.length} Overdue Response(s)
                </div>
                <p className="text-xs text-muted-foreground">
                  Bureau failed to respond within 30 days — this is an FCRA violation (§611). You can escalate to CFPB or generate an Intent to Sue letter.
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-400" /> Active Disputes ({activeDisputes.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {disputes.filter((d: any) => ["submitted", "resolved", "denied"].includes(d.status)).map((d: any) => {
                const acc = accounts.find((a: any) => a.id === d.account_id);
                const daysLeft = d.response_due_date ? differenceInDays(new Date(d.response_due_date), new Date()) : null;
                const isOverdue = daysLeft !== null && daysLeft < 0;
                return (
                  <div key={d.id} className="p-3 border rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm">{acc?.account_name || d.dispute_reason}</div>
                        <div className="text-xs text-muted-foreground capitalize">{d.bureau} • Submitted {d.submitted_date ? format(new Date(d.submitted_date), "MMM d, yyyy") : "—"}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {d.status === "submitted" && daysLeft !== null && (
                          <Badge variant={isOverdue ? "destructive" : daysLeft <= 5 ? "destructive" : "secondary"} className="text-xs">
                            {isOverdue ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
                          </Badge>
                        )}
                        {d.status === "resolved" && <Badge className="bg-emerald-500/20 text-emerald-400 text-xs"><CheckCircle className="h-3 w-3 mr-1" /> Resolved</Badge>}
                        {d.status === "denied" && <Badge variant="destructive" className="text-xs">Denied</Badge>}
                      </div>
                    </div>
                    {d.status === "submitted" && (
                      <div className="flex gap-1 flex-wrap">
                        <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => updateDisputeStatus.mutate({ id: d.id, status: "resolved", outcome: "corrected" })}>
                          <CheckCircle className="h-3 w-3 mr-1" /> Resolved
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => updateDisputeStatus.mutate({ id: d.id, status: "denied", outcome: "verified" })}>
                          Denied/Verified
                        </Button>
                        {isOverdue && (
                          <>
                            <Button size="sm" variant="outline" className="text-xs h-7 text-amber-400" onClick={() => { setLetterAccount({ dispute: { ...d, letterType: "method_of_verification" }, account: acc }); setShowLetterGen(true); }}>
                              <Scale className="h-3 w-3 mr-1" /> MOV Letter
                            </Button>
                            <Button size="sm" variant="outline" className="text-xs h-7 text-red-400" onClick={() => { setLetterAccount({ dispute: { ...d, letterType: "cfpb_complaint" }, account: acc }); setShowLetterGen(true); }}>
                              <ExternalLink className="h-3 w-3 mr-1" /> Escalate to CFPB
                            </Button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {disputes.filter((d: any) => ["submitted", "resolved", "denied"].includes(d.status)).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No submitted disputes yet. Complete Steps 1-3 first.</p>
              )}
            </CardContent>
          </Card>
          <div className="flex justify-start">
            <Button variant="outline" onClick={() => setStep(1)}><ArrowLeft className="h-4 w-4 mr-1" /> Start New Round</Button>
          </div>
        </div>
      )}

      {/* Letter Generator Dialog */}
      <DisputeLetterGenerator
        open={showLetterGen}
        onOpenChange={setShowLetterGen}
        prefilledBureau={letterAccount?.dispute?.bureau}
        prefilledAccount={letterAccount?.account?.account_name}
        prefilledReason={letterAccount?.dispute?.dispute_reason}
      />
    </div>
  );
}
