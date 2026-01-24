import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { 
  RefreshCcw, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  FileEdit,
  Send,
  Clock,
  ChevronRight,
  Sparkles,
  FileCheck,
  ArrowRight
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface Claim {
  id: string;
  serviceDate: string;
  submittedDate: string;
  clientName: string;
  serviceType: string;
  amount: number;
  units: number;
  status: "pending" | "paid" | "denied" | "suspended";
  denialReason?: string;
  evvMatched: boolean;
}

interface ResubmissionRecord {
  id: string;
  originalClaimId: string;
  clientName: string;
  serviceType: string;
  originalAmount: number;
  correctedAmount: number;
  denialReason: string;
  correctionNotes: string;
  status: "draft" | "ready" | "submitted";
  createdAt: string;
  submittedAt?: string;
}

const denialReasonSuggestions: Record<string, { cause: string; fix: string; fields: string[] }> = {
  "Prior Authorization": {
    cause: "Service was not authorized or authorization expired",
    fix: "Verify authorization dates and attach valid authorization number",
    fields: ["authorizationNumber", "authorizationDate"],
  },
  "EVV Mismatch": {
    cause: "EVV times don't match claimed service hours",
    fix: "Correct units to match EVV check-in/check-out times",
    fields: ["units", "evvNotes"],
  },
  "Duplicate Claim": {
    cause: "Claim already submitted for this service date",
    fix: "Verify this is unique or void original claim first",
    fields: ["originalClaimRef"],
  },
  "Invalid Modifier": {
    cause: "Procedure code modifier is incorrect",
    fix: "Review HCPCS codes and apply correct modifier",
    fields: ["procedureCode", "modifier"],
  },
  "Timely Filing": {
    cause: "Claim submitted after 365-day filing limit",
    fix: "Submit exception request with documentation",
    fields: ["exceptionReason"],
  },
  "Missing Documentation": {
    cause: "Required supporting documents not attached",
    fix: "Attach ISP reference, physician order, or service notes",
    fields: ["documentationNotes"],
  },
};

export function ClaimResubmission() {
  const [claims, setClaims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [resubmissions, setResubmissions] = useLocalStorage<ResubmissionRecord[]>("claim-resubmissions", []);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [correctionForm, setCorrectionForm] = useState({
    correctedAmount: "",
    correctionNotes: "",
    authorizationNumber: "",
    procedureCode: "",
    documentationNotes: "",
  });

  const deniedClaims = claims.filter(c => c.status === "denied" || c.status === "suspended");
  
  const stats = useMemo(() => ({
    denied: deniedClaims.length,
    inProgress: resubmissions.filter(r => r.status === "draft" || r.status === "ready").length,
    submitted: resubmissions.filter(r => r.status === "submitted").length,
    potentialRecovery: deniedClaims.reduce((sum, c) => sum + c.amount, 0),
  }), [deniedClaims, resubmissions]);

  const selectClaimForResubmission = (claim: Claim) => {
    setSelectedClaim(claim);
    setCorrectionForm({
      correctedAmount: claim.amount.toString(),
      correctionNotes: "",
      authorizationNumber: "",
      procedureCode: "",
      documentationNotes: "",
    });
  };

  const getSuggestion = () => {
    if (!selectedClaim?.denialReason) return null;
    return denialReasonSuggestions[selectedClaim.denialReason] || null;
  };

  const createResubmission = () => {
    if (!selectedClaim) return;

    const resubmission: ResubmissionRecord = {
      id: crypto.randomUUID(),
      originalClaimId: selectedClaim.id,
      clientName: selectedClaim.clientName,
      serviceType: selectedClaim.serviceType,
      originalAmount: selectedClaim.amount,
      correctedAmount: parseFloat(correctionForm.correctedAmount) || selectedClaim.amount,
      denialReason: selectedClaim.denialReason || "Unknown",
      correctionNotes: correctionForm.correctionNotes,
      status: "draft",
      createdAt: new Date().toISOString(),
    };

    setResubmissions([resubmission, ...resubmissions]);
    setSelectedClaim(null);
    setCorrectionForm({
      correctedAmount: "",
      correctionNotes: "",
      authorizationNumber: "",
      procedureCode: "",
      documentationNotes: "",
    });
    toast.success("Resubmission draft created");
  };

  const markAsReady = (id: string) => {
    setResubmissions(resubmissions.map(r => 
      r.id === id ? { ...r, status: "ready" as const } : r
    ));
    toast.success("Marked as ready for submission");
  };

  const submitResubmission = (id: string) => {
    setResubmissions(resubmissions.map(r => 
      r.id === id ? { ...r, status: "submitted" as const, submittedAt: new Date().toISOString() } : r
    ));
    toast.success("Resubmission submitted to MITS queue");
  };

  const deleteResubmission = (id: string) => {
    setResubmissions(resubmissions.filter(r => r.id !== id));
    toast.success("Resubmission removed");
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const suggestion = getSuggestion();

  return (
    <Card className="border-orange-500/20">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <RefreshCcw className="w-5 h-5 text-orange-600" />
          Claim Resubmission Workflow
        </CardTitle>
        <CardDescription>
          Correct denied claims with AI-guided fixes and resubmit to MITS
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-3">
          <div className="text-center p-3 rounded-lg bg-destructive/10">
            <p className="text-xl font-bold text-destructive">{stats.denied}</p>
            <p className="text-xs text-muted-foreground">Denied Claims</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-amber-500/10">
            <p className="text-xl font-bold text-amber-600">{stats.inProgress}</p>
            <p className="text-xs text-muted-foreground">In Progress</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-green-500/10">
            <p className="text-xl font-bold text-green-600">{stats.submitted}</p>
            <p className="text-xs text-muted-foreground">Resubmitted</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-primary/10">
            <p className="text-xl font-bold text-primary">{formatCurrency(stats.potentialRecovery)}</p>
            <p className="text-xs text-muted-foreground">Potential Recovery</p>
          </div>
        </div>

        {/* Selected Claim Correction Form */}
        {selectedClaim && (
          <div className="p-4 rounded-lg border border-orange-500/30 bg-orange-500/5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium flex items-center gap-2">
                  <FileEdit className="w-4 h-4 text-orange-600" />
                  Correcting Claim
                </h4>
                <p className="text-sm text-muted-foreground">
                  {selectedClaim.clientName} • {selectedClaim.serviceType}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedClaim(null)}>
                Cancel
              </Button>
            </div>

            {/* Denial Reason & Suggestion */}
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                <span className="text-sm font-medium">Denial Reason:</span>
                <Badge variant="destructive">{selectedClaim.denialReason || "Unknown"}</Badge>
              </div>
              {suggestion && (
                <div className="mt-3 p-3 rounded-lg bg-background/80">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">Suggested Fix</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">
                    <strong>Cause:</strong> {suggestion.cause}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    <strong>Fix:</strong> {suggestion.fix}
                  </p>
                </div>
              )}
            </div>

            {/* Correction Form */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-xs">Original Amount</Label>
                <Input value={formatCurrency(selectedClaim.amount)} disabled className="bg-muted" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Corrected Amount</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={correctionForm.correctedAmount}
                  onChange={(e) => setCorrectionForm({ ...correctionForm, correctedAmount: e.target.value })}
                  placeholder="Enter corrected amount"
                />
              </div>
            </div>

            {suggestion?.fields.includes("authorizationNumber") && (
              <div className="space-y-2">
                <Label className="text-xs">Authorization Number</Label>
                <Input
                  value={correctionForm.authorizationNumber}
                  onChange={(e) => setCorrectionForm({ ...correctionForm, authorizationNumber: e.target.value })}
                  placeholder="Enter authorization number"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-xs">Correction Notes</Label>
              <Textarea
                value={correctionForm.correctionNotes}
                onChange={(e) => setCorrectionForm({ ...correctionForm, correctionNotes: e.target.value })}
                placeholder="Describe corrections made and attach supporting documentation references..."
                className="min-h-[80px]"
              />
            </div>

            <Button onClick={createResubmission} className="w-full gap-2">
              <FileCheck className="w-4 h-4" />
              Create Resubmission Draft
            </Button>
          </div>
        )}

        {/* Denied Claims List */}
        {!selectedClaim && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <XCircle className="w-4 h-4 text-destructive" />
              Denied Claims ({deniedClaims.length})
            </h4>

            {deniedClaims.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <CheckCircle className="w-10 h-10 mx-auto mb-2 text-green-500" />
                <p className="font-medium">No denied claims!</p>
                <p className="text-sm">All claims are in good standing</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                {deniedClaims.map((claim) => (
                  <div 
                    key={claim.id}
                    className="p-3 rounded-lg border bg-card flex items-center gap-3 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => selectClaimForResubmission(claim)}
                  >
                    <div className="p-1.5 rounded-full bg-destructive/10">
                      <XCircle className="w-4 h-4 text-destructive" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-medium">{claim.clientName}</span>
                        <Badge variant="outline" className="text-xs">
                          {claim.denialReason || "Unknown"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {new Date(claim.serviceDate).toLocaleDateString()} • {claim.serviceType.split(' - ')[0]}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-destructive">{formatCurrency(claim.amount)}</p>
                      <Button variant="ghost" size="sm" className="text-xs gap-1 p-0 h-auto">
                        Correct <ChevronRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Resubmission Queue */}
        {resubmissions.length > 0 && !selectedClaim && (
          <div className="space-y-3 pt-4 border-t">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <RefreshCcw className="w-4 h-4 text-orange-600" />
              Resubmission Queue ({resubmissions.length})
            </h4>

            <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
              {resubmissions.map((resub) => (
                <div 
                  key={resub.id}
                  className="p-3 rounded-lg border bg-card flex items-center gap-3"
                >
                  <div className={`p-1.5 rounded-full ${
                    resub.status === "submitted" ? "bg-green-500/10" :
                    resub.status === "ready" ? "bg-blue-500/10" :
                    "bg-amber-500/10"
                  }`}>
                    {resub.status === "submitted" ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : resub.status === "ready" ? (
                      <Send className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-medium">{resub.clientName}</span>
                      <Badge 
                        variant={resub.status === "submitted" ? "default" : "secondary"}
                        className="text-xs capitalize"
                      >
                        {resub.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {resub.serviceType.split(' - ')[0]} • {formatCurrency(resub.correctedAmount)}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {resub.status === "draft" && (
                      <Button size="sm" variant="outline" onClick={() => markAsReady(resub.id)}>
                        Ready
                      </Button>
                    )}
                    {resub.status === "ready" && (
                      <Button size="sm" onClick={() => submitResubmission(resub.id)} className="gap-1">
                        <Send className="w-3 h-3" />
                        Submit
                      </Button>
                    )}
                    {resub.status !== "submitted" && (
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-destructive"
                        onClick={() => deleteResubmission(resub.id)}
                      >
                        ×
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
