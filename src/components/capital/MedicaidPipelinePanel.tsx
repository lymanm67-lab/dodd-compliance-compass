import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Hospital, Clock, AlertTriangle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const CLAIM_COLORS = ["hsl(210, 70%, 55%)", "hsl(38, 92%, 50%)", "hsl(142, 71%, 45%)", "hsl(0, 84%, 60%)"];

export function MedicaidPipelinePanel() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Try loading from agency_financials
  const { data: financials } = useQuery({
    queryKey: ["agency-financials", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase
        .from("agency_financials")
        .select("*")
        .eq("user_id", user.id)
        .order("snapshot_date", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const [claims, setClaims] = useState({
    submitted: financials?.claims_submitted ?? 45,
    pending: financials?.claims_pending ?? 18,
    approved: financials?.claims_approved ?? 22,
    denied: financials?.claims_denied ?? 5,
    avgReimbursementDays: financials?.avg_reimbursement_days ?? 42,
    avgClaimAmount: 1250,
  });

  const totalReceivables = (claims.submitted + claims.pending) * claims.avgClaimAmount;
  const totalClaims = claims.approved + claims.denied;
  const approvalRate = totalClaims > 0 ? Math.round((claims.approved / totalClaims) * 100) : 0;
  const denialRate = 100 - approvalRate;
  const expectedPaymentDate = new Date();
  expectedPaymentDate.setDate(expectedPaymentDate.getDate() + claims.avgReimbursementDays);

  const delayProbability = claims.avgReimbursementDays > 45 ? "High" : claims.avgReimbursementDays > 30 ? "Medium" : "Low";
  const delayColor = delayProbability === "High" ? "text-red-400" : delayProbability === "Medium" ? "text-amber-400" : "text-green-400";

  const pieData = [
    { name: "Submitted", value: claims.submitted },
    { name: "Pending", value: claims.pending },
    { name: "Approved", value: claims.approved },
    { name: "Denied", value: claims.denied },
  ];

  const barData = [
    { name: "Submitted", count: claims.submitted, amount: claims.submitted * claims.avgClaimAmount },
    { name: "Pending", count: claims.pending, amount: claims.pending * claims.avgClaimAmount },
    { name: "Approved", count: claims.approved, amount: claims.approved * claims.avgClaimAmount },
    { name: "Denied", count: claims.denied, amount: claims.denied * claims.avgClaimAmount },
  ];

  const saveSnapshot = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("Not authenticated");
      const { error } = await supabase.from("agency_financials").upsert({
        user_id: user.id,
        snapshot_date: new Date().toISOString().split("T")[0],
        claims_submitted: claims.submitted,
        claims_pending: claims.pending,
        claims_approved: claims.approved,
        claims_denied: claims.denied,
        avg_reimbursement_days: claims.avgReimbursementDays,
      }, { onConflict: "user_id,snapshot_date" });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Pipeline snapshot saved");
      queryClient.invalidateQueries({ queryKey: ["agency-financials"] });
    },
    onError: (err: any) => toast.error(err.message),
  });

  return (
    <div className="space-y-6">
      {/* Pipeline Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Submitted", value: claims.submitted, color: "text-blue-400" },
          { label: "Pending", value: claims.pending, color: "text-amber-400" },
          { label: "Approved", value: claims.approved, color: "text-green-400" },
          { label: "Denied", value: claims.denied, color: "text-red-400" },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="pt-6 text-center">
              <div className={`text-2xl font-bold ${item.color}`}>{item.value}</div>
              <div className="text-xs text-muted-foreground">{item.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-sm">Claims Distribution</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((_, i) => <Cell key={i} fill={CLAIM_COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Receivable Value by Status</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {barData.map((_, i) => <Cell key={i} fill={CLAIM_COLORS[i]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Total Receivables */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Hospital className="h-4 w-4 text-blue-400" />
              Receivable Pipeline Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">${totalReceivables.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground mt-1">Outstanding receivables</div>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span>Approval Rate</span>
                <span className={approvalRate >= 80 ? "text-green-400" : "text-amber-400"}>{approvalRate}%</span>
              </div>
              <Progress value={approvalRate} />
              <div className="flex justify-between text-xs">
                <span>Denial Rate</span>
                <span className="text-red-400">{denialRate}%</span>
              </div>
              <Progress value={denialRate} className="bg-muted" />
            </div>
          </CardContent>
        </Card>

        {/* Payment Predictor */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4 text-cyan-400" />
              Medicaid Payment Predictor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-xs text-muted-foreground">Expected Payment Date</div>
              <div className="text-lg font-semibold">{expectedPaymentDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Avg Reimbursement Cycle</div>
              <div className="font-semibold">{claims.avgReimbursementDays} days</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Delay Probability</div>
              <Badge variant="outline" className={delayColor}>{delayProbability}</Badge>
            </div>
            {denialRate > 10 && (
              <div className="flex items-start gap-2 text-xs text-amber-400 bg-amber-500/5 p-2 rounded">
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>Denial rate above 10% — review claim documentation quality</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Input Adjustments */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Adjust Pipeline Data</CardTitle>
            <button
              onClick={() => saveSnapshot.mutate()}
              disabled={saveSnapshot.isPending}
              className="text-xs text-primary hover:underline"
            >
              Save Snapshot
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { key: "submitted", label: "Claims Submitted" },
              { key: "pending", label: "Claims Pending" },
              { key: "approved", label: "Claims Approved" },
              { key: "denied", label: "Claims Denied" },
              { key: "avgReimbursementDays", label: "Avg Reimbursement Days" },
              { key: "avgClaimAmount", label: "Avg Claim Amount ($)" },
            ].map((field) => (
              <div key={field.key}>
                <Label className="text-xs">{field.label}</Label>
                <Input
                  type="number"
                  value={claims[field.key as keyof typeof claims]}
                  onChange={(e) => setClaims({ ...claims, [field.key]: Number(e.target.value) || 0 })}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
