import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Hospital, Clock, AlertTriangle, TrendingUp } from "lucide-react";

export function MedicaidPipelinePanel() {
  const [claims, setClaims] = useState({
    submitted: 45,
    pending: 18,
    approved: 22,
    denied: 5,
    avgReimbursementDays: 42,
    avgClaimAmount: 1250,
  });

  const totalReceivables = (claims.submitted + claims.pending) * claims.avgClaimAmount;
  const approvalRate = claims.submitted > 0 ? Math.round((claims.approved / (claims.approved + claims.denied)) * 100) : 0;
  const denialRate = 100 - approvalRate;
  const expectedPaymentDate = new Date();
  expectedPaymentDate.setDate(expectedPaymentDate.getDate() + claims.avgReimbursementDays);

  const delayProbability = claims.avgReimbursementDays > 45 ? "High" : claims.avgReimbursementDays > 30 ? "Medium" : "Low";
  const delayColor = delayProbability === "High" ? "text-red-400" : delayProbability === "Medium" ? "text-amber-400" : "text-green-400";

  return (
    <div className="space-y-6">
      {/* Pipeline Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-blue-400">{claims.submitted}</div>
            <div className="text-xs text-muted-foreground">Submitted</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-amber-400">{claims.pending}</div>
            <div className="text-xs text-muted-foreground">Pending</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-green-400">{claims.approved}</div>
            <div className="text-xs text-muted-foreground">Approved</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-red-400">{claims.denied}</div>
            <div className="text-xs text-muted-foreground">Denied</div>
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
          <CardTitle className="text-sm">Adjust Pipeline Data</CardTitle>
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
