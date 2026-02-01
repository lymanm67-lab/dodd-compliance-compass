import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "sonner";
import {
  Gavel,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Send,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  ArrowRight,
  FileCheck,
  Timer,
  TrendingUp,
  Scale,
} from "lucide-react";
import { format } from "date-fns";

interface Claim {
  id: string;
  claimNumber?: string;
  clientName: string;
  serviceDate: string;
  amount: number;
  status: "pending" | "paid" | "denied" | "suspended";
  denialReason?: string;
  submittedDate: string;
}

interface AppealRecord {
  id: string;
  claimId: string;
  claimNumber: string;
  clientName: string;
  originalAmount: number;
  denialReason: string;
  appealLevel: "first" | "second" | "external";
  status: "draft" | "submitted" | "under_review" | "won" | "lost";
  appealReason: string;
  supportingDocs: string[];
  submittedDate?: string;
  responseDeadline?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

const denialReasonGuidance: Record<string, { strategy: string; docs: string[]; successRate: number }> = {
  "Missing documentation": {
    strategy: "Gather all missing documentation and submit with detailed cover letter explaining the delay.",
    docs: ["Service logs", "EVV records", "Staff signatures", "Client consent forms"],
    successRate: 78,
  },
  "Service not covered": {
    strategy: "Review waiver services and ISP to confirm service authorization. Appeal with authorization documentation.",
    docs: ["ISP with service authorization", "Waiver enrollment confirmation", "Prior authorization if required"],
    successRate: 45,
  },
  "Duplicate claim": {
    strategy: "Review claim history, provide evidence this is a unique service date/time, or acknowledge and withdraw.",
    docs: ["Service calendar", "Staff schedule", "EVV location data"],
    successRate: 62,
  },
  "Prior Authorization": {
    strategy: "Request retroactive authorization or document emergency circumstances that prevented timely renewal.",
    docs: ["Prior authorization requests", "SSA correspondence", "Emergency documentation"],
    successRate: 35,
  },
  "EVV Mismatch": {
    strategy: "Provide manual attestation with supervisor verification. Document system issues if applicable.",
    docs: ["Manual EVV attestation", "Supervisor verification", "System error logs"],
    successRate: 71,
  },
  "Invalid Modifier": {
    strategy: "Verify current rate schedule and resubmit with correct billing codes.",
    docs: ["Current rate schedule", "Service code documentation"],
    successRate: 85,
  },
};

export function ClaimAppealsWorkflow() {
  const [claims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [appeals, setAppeals] = useLocalStorage<AppealRecord[]>("claim-appeals", []);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [appealForm, setAppealForm] = useState({
    appealLevel: "first" as "first" | "second" | "external",
    appealReason: "",
    supportingDocs: [] as string[],
    notes: "",
  });
  const [newDoc, setNewDoc] = useState("");

  const deniedClaims = claims.filter((c) => c.status === "denied");

  const stats = useMemo(() => {
    const total = appeals.length;
    const won = appeals.filter((a) => a.status === "won").length;
    const lost = appeals.filter((a) => a.status === "lost").length;
    const pending = appeals.filter((a) => ["draft", "submitted", "under_review"].includes(a.status)).length;
    const totalRecovered = appeals
      .filter((a) => a.status === "won")
      .reduce((sum, a) => sum + a.originalAmount, 0);
    const winRate = (won + lost) > 0 ? Math.round((won / (won + lost)) * 100) : 0;

    return { total, won, pending, totalRecovered, winRate };
  }, [appeals]);

  const selectClaimForAppeal = (claim: Claim) => {
    setSelectedClaim(claim);
    const guidance = claim.denialReason ? denialReasonGuidance[claim.denialReason] : null;
    setAppealForm({
      appealLevel: "first",
      appealReason: guidance?.strategy || "",
      supportingDocs: guidance?.docs || [],
      notes: "",
    });
  };

  const addDocument = () => {
    if (newDoc.trim()) {
      setAppealForm((prev) => ({
        ...prev,
        supportingDocs: [...prev.supportingDocs, newDoc.trim()],
      }));
      setNewDoc("");
    }
  };

  const removeDocument = (index: number) => {
    setAppealForm((prev) => ({
      ...prev,
      supportingDocs: prev.supportingDocs.filter((_, i) => i !== index),
    }));
  };

  const createAppeal = () => {
    if (!selectedClaim) return;

    const newAppeal: AppealRecord = {
      id: crypto.randomUUID(),
      claimId: selectedClaim.id,
      claimNumber: selectedClaim.claimNumber || `CLM-${selectedClaim.id.slice(0, 6).toUpperCase()}`,
      clientName: selectedClaim.clientName,
      originalAmount: selectedClaim.amount,
      denialReason: selectedClaim.denialReason || "Unknown",
      appealLevel: appealForm.appealLevel,
      status: "draft",
      appealReason: appealForm.appealReason,
      supportingDocs: appealForm.supportingDocs,
      notes: appealForm.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setAppeals([...appeals, newAppeal]);
    setSelectedClaim(null);
    setAppealForm({
      appealLevel: "first",
      appealReason: "",
      supportingDocs: [],
      notes: "",
    });
    toast.success("Appeal created successfully");
  };

  const submitAppeal = (id: string) => {
    setAppeals(
      appeals.map((a) =>
        a.id === id
          ? {
              ...a,
              status: "submitted" as const,
              submittedDate: new Date().toISOString(),
              responseDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : a
      )
    );
    toast.success("Appeal submitted! Track response deadline in your calendar.");
  };

  const updateAppealStatus = (id: string, status: AppealRecord["status"]) => {
    setAppeals(
      appeals.map((a) =>
        a.id === id ? { ...a, status, updatedAt: new Date().toISOString() } : a
      )
    );
    toast.success(`Appeal marked as ${status}`);
  };

  const deleteAppeal = (id: string) => {
    setAppeals(appeals.filter((a) => a.id !== id));
    toast.success("Appeal deleted");
  };

  const escalateAppeal = (id: string) => {
    const appeal = appeals.find((a) => a.id === id);
    if (!appeal) return;

    const nextLevel = appeal.appealLevel === "first" ? "second" : "external";
    setAppeals(
      appeals.map((a) =>
        a.id === id
          ? {
              ...a,
              appealLevel: nextLevel,
              status: "draft" as const,
              updatedAt: new Date().toISOString(),
            }
          : a
      )
    );
    toast.success(`Appeal escalated to ${nextLevel} level`);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getStatusConfig = (status: AppealRecord["status"]) => {
    const configs = {
      draft: { label: "Draft", color: "bg-muted text-muted-foreground", icon: FileText },
      submitted: { label: "Submitted", color: "bg-blue-500/10 text-blue-600", icon: Send },
      under_review: { label: "Under Review", color: "bg-amber-500/10 text-amber-600", icon: Clock },
      won: { label: "Won", color: "bg-green-500/10 text-green-600", icon: CheckCircle2 },
      lost: { label: "Lost", color: "bg-red-500/10 text-red-600", icon: XCircle },
    };
    return configs[status];
  };

  const getLevelConfig = (level: AppealRecord["appealLevel"]) => {
    const configs = {
      first: { label: "1st Level", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
      second: { label: "2nd Level", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
      external: { label: "External Review", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
    };
    return configs[level];
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/20">
                <Scale className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total Appeals</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border-amber-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/20">
                <Timer className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.pending}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/20">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatCurrency(stats.totalRecovered)}</p>
                <p className="text-xs text-muted-foreground">Recovered</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/20">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.winRate}%</p>
                <p className="text-xs text-muted-foreground">Win Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="appeals" className="space-y-4">
        <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-2">
          <TabsTrigger value="appeals" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[100px] gap-1">
            <Gavel className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
            Appeals ({appeals.length})
          </TabsTrigger>
          <TabsTrigger value="denied" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[100px] gap-1">
            <XCircle className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
            Denied ({deniedClaims.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appeals" className="space-y-4">
          {appeals.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <Gavel className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="font-semibold mb-2">No Appeals Yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Select a denied claim to start the appeals process
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {appeals.map((appeal) => {
                const statusConfig = getStatusConfig(appeal.status);
                const levelConfig = getLevelConfig(appeal.appealLevel);
                const StatusIcon = statusConfig.icon;

                return (
                  <Card key={appeal.id} className="overflow-hidden">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${statusConfig.color}`}>
                            <StatusIcon className="h-5 w-5" />
                          </div>
                          <div>
                            <CardTitle className="text-base flex items-center gap-2">
                              {appeal.claimNumber}
                              <Badge className={levelConfig.color}>{levelConfig.label}</Badge>
                            </CardTitle>
                            <CardDescription>{appeal.clientName}</CardDescription>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">{formatCurrency(appeal.originalAmount)}</p>
                          <Badge className={statusConfig.color}>{statusConfig.label}</Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground mb-1">Denial Reason</p>
                          <p className="font-medium">{appeal.denialReason}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-1">Appeal Strategy</p>
                          <p className="font-medium line-clamp-2">{appeal.appealReason}</p>
                        </div>
                      </div>

                      {appeal.supportingDocs.length > 0 && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Supporting Documents</p>
                          <div className="flex flex-wrap gap-2">
                            {appeal.supportingDocs.map((doc, i) => (
                              <Badge key={i} variant="outline" className="gap-1">
                                <FileCheck className="h-3 w-3" />
                                {doc}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {appeal.responseDeadline && (
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>Response deadline: {format(new Date(appeal.responseDeadline), "MMM d, yyyy")}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 pt-2 border-t">
                        {appeal.status === "draft" && (
                          <>
                            <Button size="sm" onClick={() => submitAppeal(appeal.id)} className="gap-1">
                              <Send className="h-4 w-4" />
                              Submit Appeal
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => deleteAppeal(appeal.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        {appeal.status === "submitted" && (
                          <Button size="sm" variant="outline" onClick={() => updateAppealStatus(appeal.id, "under_review")}>
                            <Clock className="h-4 w-4 mr-1" />
                            Mark Under Review
                          </Button>
                        )}
                        {["submitted", "under_review"].includes(appeal.status) && (
                          <>
                            <Button size="sm" variant="outline" className="text-green-600 hover:text-green-700" onClick={() => updateAppealStatus(appeal.id, "won")}>
                              <CheckCircle2 className="h-4 w-4 mr-1" />
                              Won
                            </Button>
                            <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700" onClick={() => updateAppealStatus(appeal.id, "lost")}>
                              <XCircle className="h-4 w-4 mr-1" />
                              Lost
                            </Button>
                          </>
                        )}
                        {appeal.status === "lost" && appeal.appealLevel !== "external" && (
                          <Button size="sm" variant="outline" onClick={() => escalateAppeal(appeal.id)}>
                            <ArrowRight className="h-4 w-4 mr-1" />
                            Escalate to {appeal.appealLevel === "first" ? "2nd Level" : "External Review"}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="denied" className="space-y-4">
          {/* Selected Claim Form */}
          {selectedClaim && (
            <Card className="border-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gavel className="h-5 w-5" />
                  Create Appeal for Claim
                </CardTitle>
                <CardDescription>
                  {selectedClaim.clientName} • {formatCurrency(selectedClaim.amount)} • 
                  Denied: {selectedClaim.denialReason}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedClaim.denialReason && denialReasonGuidance[selectedClaim.denialReason] && (
                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-4 w-4 text-blue-600" />
                      <span className="font-medium text-blue-600">Appeal Guidance</span>
                      <Badge className="ml-auto bg-green-500/20 text-green-700">
                        {denialReasonGuidance[selectedClaim.denialReason].successRate}% Success Rate
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {denialReasonGuidance[selectedClaim.denialReason].strategy}
                    </p>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Appeal Level</Label>
                    <Select
                      value={appealForm.appealLevel}
                      onValueChange={(v) => setAppealForm({ ...appealForm, appealLevel: v as "first" | "second" | "external" })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="first">1st Level Appeal</SelectItem>
                        <SelectItem value="second">2nd Level Appeal</SelectItem>
                        <SelectItem value="external">External Review</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Appeal Reason / Strategy</Label>
                  <Textarea
                    value={appealForm.appealReason}
                    onChange={(e) => setAppealForm({ ...appealForm, appealReason: e.target.value })}
                    placeholder="Describe why this denial should be overturned..."
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Supporting Documents</Label>
                  <div className="flex gap-2">
                    <Input
                      value={newDoc}
                      onChange={(e) => setNewDoc(e.target.value)}
                      placeholder="Add document name..."
                      onKeyDown={(e) => e.key === "Enter" && addDocument()}
                    />
                    <Button variant="outline" onClick={addDocument}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {appealForm.supportingDocs.map((doc, i) => (
                      <Badge key={i} variant="secondary" className="gap-1">
                        {doc}
                        <button onClick={() => removeDocument(i)} className="ml-1 hover:text-destructive">
                          <XCircle className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Additional Notes</Label>
                  <Textarea
                    value={appealForm.notes}
                    onChange={(e) => setAppealForm({ ...appealForm, notes: e.target.value })}
                    placeholder="Any additional notes..."
                    rows={2}
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <Button onClick={createAppeal} className="gap-2">
                    <Gavel className="h-4 w-4" />
                    Create Appeal
                  </Button>
                  <Button variant="outline" onClick={() => setSelectedClaim(null)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Denied Claims List */}
          {deniedClaims.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-green-500" />
                <h3 className="font-semibold mb-2">No Denied Claims</h3>
                <p className="text-sm text-muted-foreground">
                  Great job! You don't have any denied claims to appeal.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {deniedClaims.map((claim) => {
                const hasAppeal = appeals.some((a) => a.claimId === claim.id);
                const guidance = claim.denialReason ? denialReasonGuidance[claim.denialReason] : null;

                return (
                  <Card 
                    key={claim.id} 
                    className={`transition-colors ${hasAppeal ? "opacity-60" : "hover:border-primary cursor-pointer"}`}
                    onClick={() => !hasAppeal && selectClaimForAppeal(claim)}
                  >
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-red-500/10">
                            <XCircle className="h-5 w-5 text-red-500" />
                          </div>
                          <div>
                            <p className="font-medium">{claim.clientName}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(claim.serviceDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{formatCurrency(claim.amount)}</p>
                          <p className="text-xs text-muted-foreground">{claim.denialReason}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {guidance && (
                            <Badge variant="outline" className="text-xs">
                              {guidance.successRate}% success
                            </Badge>
                          )}
                          {hasAppeal ? (
                            <Badge variant="secondary">Appeal Created</Badge>
                          ) : (
                            <Button size="sm" variant="outline" className="gap-1">
                              <Gavel className="h-4 w-4" />
                              Appeal
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
