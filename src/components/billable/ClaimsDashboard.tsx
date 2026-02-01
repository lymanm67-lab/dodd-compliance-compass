import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle, 
  CheckCircle, 
  Clock,
  XCircle,
  BarChart3,
  Plus,
  Trash2,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  Calendar
} from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useDemo } from "@/contexts/DemoContext";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
  isDemo?: boolean;
}

interface EVVDiscrepancy {
  id: string;
  type: "time" | "location" | "missing" | "mismatch";
  staffName: string;
  clientName: string;
  serviceDate: string;
  description: string;
  resolved: boolean;
  addedAt: string;
}

const serviceTypes = [
  "HPC - Homemaker Personal Care",
  "Respite - In-Home",
  "Respite - Camp",
  "Adult Day Support",
  "Vocational Habilitation",
  "Remote Support",
  "Transportation",
  "Nursing - RN",
  "Nursing - LPN",
];

export function ClaimsDashboard() {
  const [storedClaims, setClaims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [storedEvvDiscrepancies] = useLocalStorage<EVVDiscrepancy[]>("evv-discrepancies", []);
  const { isDemoMode } = useDemo();
  
  // Filter claims based on demo mode:
  // - When demo mode is ON: show all claims (both demo and user)
  // - When demo mode is OFF: show only user-entered claims (isDemo !== true)
  const claims = isDemoMode 
    ? storedClaims 
    : storedClaims.filter(c => !c.isDemo);
  const evvDiscrepancies = isDemoMode ? storedEvvDiscrepancies : [];
  
  const [newClaim, setNewClaim] = useState<Partial<Claim>>({
    serviceType: serviceTypes[0],
    status: "pending",
    evvMatched: true,
  });

  // Calculate metrics
  const metrics = useMemo(() => {
    const totalClaims = claims.length;
    const paidClaims = claims.filter(c => c.status === "paid");
    const deniedClaims = claims.filter(c => c.status === "denied");
    const pendingClaims = claims.filter(c => c.status === "pending");
    const suspendedClaims = claims.filter(c => c.status === "suspended");

    const totalBilled = claims.reduce((sum, c) => sum + c.amount, 0);
    const totalPaid = paidClaims.reduce((sum, c) => sum + c.amount, 0);
    const totalDenied = deniedClaims.reduce((sum, c) => sum + c.amount, 0);
    const totalPending = pendingClaims.reduce((sum, c) => sum + c.amount, 0);

    const evvMatchRate = claims.length > 0 
      ? Math.round((claims.filter(c => c.evvMatched).length / claims.length) * 100) 
      : 100;
    
    const denialRate = totalClaims > 0 
      ? Math.round((deniedClaims.length / totalClaims) * 100) 
      : 0;
    
    const collectionRate = totalBilled > 0 
      ? Math.round((totalPaid / totalBilled) * 100) 
      : 0;

    const unresolvedEvv = evvDiscrepancies.filter(d => !d.resolved).length;

    return {
      totalClaims,
      paidClaims: paidClaims.length,
      deniedClaims: deniedClaims.length,
      pendingClaims: pendingClaims.length,
      suspendedClaims: suspendedClaims.length,
      totalBilled,
      totalPaid,
      totalDenied,
      totalPending,
      evvMatchRate,
      denialRate,
      collectionRate,
      unresolvedEvv,
    };
  }, [claims, evvDiscrepancies]);

  // Health score calculation
  const healthScore = useMemo(() => {
    let score = 100;
    
    // Deduct for denial rate (each % over 5% = -2 points)
    if (metrics.denialRate > 5) {
      score -= (metrics.denialRate - 5) * 2;
    }
    
    // Deduct for EVV mismatch rate
    if (metrics.evvMatchRate < 95) {
      score -= (95 - metrics.evvMatchRate);
    }
    
    // Deduct for unresolved EVV issues
    score -= metrics.unresolvedEvv * 3;
    
    // Deduct for suspended claims
    score -= metrics.suspendedClaims * 5;
    
    return Math.max(0, Math.min(100, Math.round(score)));
  }, [metrics]);

  const getHealthStatus = (score: number) => {
    if (score >= 90) return { label: "Excellent", color: "text-green-600", bg: "bg-green-500" };
    if (score >= 75) return { label: "Good", color: "text-blue-600", bg: "bg-blue-500" };
    if (score >= 50) return { label: "Needs Attention", color: "text-amber-600", bg: "bg-amber-500" };
    return { label: "Critical", color: "text-destructive", bg: "bg-destructive" };
  };

  const healthStatus = getHealthStatus(healthScore);

  const addClaim = () => {
    if (!newClaim.clientName || !newClaim.serviceDate || !newClaim.amount) {
      toast.error("Please fill in required fields");
      return;
    }

    const claim: Claim = {
      id: crypto.randomUUID(),
      serviceDate: newClaim.serviceDate!,
      submittedDate: new Date().toISOString().split('T')[0],
      clientName: newClaim.clientName!,
      serviceType: newClaim.serviceType || serviceTypes[0],
      amount: Number(newClaim.amount),
      units: Number(newClaim.units) || 1,
      status: newClaim.status as Claim["status"],
      evvMatched: newClaim.evvMatched ?? true,
      denialReason: newClaim.denialReason,
    };

    setClaims([claim, ...claims]);
    setNewClaim({
      serviceType: serviceTypes[0],
      status: "pending",
      evvMatched: true,
    });
    toast.success("Claim added");
  };

  const updateClaimStatus = (id: string, status: Claim["status"]) => {
    setClaims(claims.map(c => c.id === id ? { ...c, status } : c));
    toast.success("Claim status updated");
  };

  const deleteClaim = (id: string) => {
    setClaims(claims.filter(c => c.id !== id));
    toast.success("Claim removed");
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          Claims Status Dashboard
        </CardTitle>
        <CardDescription>
          Track claims, monitor billing health, and identify issues early
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Health Score Banner */}
        <div className={`rounded-xl p-4 ${healthScore >= 75 ? 'bg-gradient-to-r from-green-500/10 to-blue-500/10' : 'bg-gradient-to-r from-amber-500/10 to-red-500/10'}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">Billing Health Score</p>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-4xl font-bold ${healthStatus.color}`}>{healthScore}</span>
                <Badge variant="outline" className={healthStatus.color}>{healthStatus.label}</Badge>
              </div>
            </div>
            <div className={`h-16 w-16 rounded-full flex items-center justify-center ${healthStatus.bg}/20`}>
              {healthScore >= 75 ? (
                <TrendingUp className={`w-8 h-8 ${healthStatus.color}`} />
              ) : (
                <TrendingDown className={`w-8 h-8 ${healthStatus.color}`} />
              )}
            </div>
          </div>
          <Progress value={healthScore} className="mt-3 h-2" />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Critical</span>
            <span>Needs Attention</span>
            <span>Good</span>
            <span>Excellent</span>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span className="text-xs font-medium">Paid</span>
            </div>
            <p className="text-xl font-bold mt-1">{metrics.paidClaims}</p>
            <p className="text-xs text-muted-foreground">{formatCurrency(metrics.totalPaid)}</p>
          </div>
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <div className="flex items-center gap-2 text-amber-600">
              <Clock className="w-4 h-4" />
              <span className="text-xs font-medium">Pending</span>
            </div>
            <p className="text-xl font-bold mt-1">{metrics.pendingClaims}</p>
            <p className="text-xs text-muted-foreground">{formatCurrency(metrics.totalPending)}</p>
          </div>
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <div className="flex items-center gap-2 text-destructive">
              <XCircle className="w-4 h-4" />
              <span className="text-xs font-medium">Denied</span>
            </div>
            <p className="text-xl font-bold mt-1">{metrics.deniedClaims}</p>
            <p className="text-xs text-muted-foreground">{formatCurrency(metrics.totalDenied)}</p>
          </div>
          <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <div className="flex items-center gap-2 text-blue-600">
              <DollarSign className="w-4 h-4" />
              <span className="text-xs font-medium">Collection Rate</span>
            </div>
            <p className="text-xl font-bold mt-1">{metrics.collectionRate}%</p>
            <p className="text-xs text-muted-foreground">{formatCurrency(metrics.totalBilled)} billed</p>
          </div>
        </div>

        {/* Key Indicators */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-lg border bg-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">Denial Rate</span>
              {metrics.denialRate <= 5 ? (
                <ArrowDownRight className="w-4 h-4 text-green-600" />
              ) : (
                <ArrowUpRight className="w-4 h-4 text-destructive" />
              )}
            </div>
            <p className={`text-lg font-bold ${metrics.denialRate <= 5 ? 'text-green-600' : 'text-destructive'}`}>
              {metrics.denialRate}%
            </p>
            <p className="text-xs text-muted-foreground">Target: ≤5%</p>
          </div>
          <div className="p-3 rounded-lg border bg-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">EVV Match</span>
              {metrics.evvMatchRate >= 95 ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              )}
            </div>
            <p className={`text-lg font-bold ${metrics.evvMatchRate >= 95 ? 'text-green-600' : 'text-amber-600'}`}>
              {metrics.evvMatchRate}%
            </p>
            <p className="text-xs text-muted-foreground">Target: ≥95%</p>
          </div>
          <div className="p-3 rounded-lg border bg-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">EVV Issues</span>
              {metrics.unresolvedEvv === 0 ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              )}
            </div>
            <p className={`text-lg font-bold ${metrics.unresolvedEvv === 0 ? 'text-green-600' : 'text-amber-600'}`}>
              {metrics.unresolvedEvv}
            </p>
            <p className="text-xs text-muted-foreground">Unresolved</p>
          </div>
        </div>

        <Tabs defaultValue="claims" className="space-y-4">
          <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-2">
            <TabsTrigger value="claims" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[80px] gap-1">
              <FileText className="w-3 h-3" />
              Claims
            </TabsTrigger>
            <TabsTrigger value="add" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[80px] gap-1">
              <Plus className="w-3 h-3" />
              Add
            </TabsTrigger>
          </TabsList>

          <TabsContent value="claims" className="space-y-3">
            {claims.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="font-medium">No claims tracked yet</p>
                <p className="text-sm">Add claims to start monitoring billing health</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                {claims.slice(0, 20).map((claim) => (
                  <div 
                    key={claim.id} 
                    className="p-3 rounded-lg border bg-card flex items-center gap-3"
                  >
                    <div className={`p-1.5 rounded-full flex-shrink-0 ${
                      claim.status === "paid" ? "bg-green-500/10" :
                      claim.status === "denied" ? "bg-destructive/10" :
                      claim.status === "suspended" ? "bg-orange-500/10" :
                      "bg-amber-500/10"
                    }`}>
                      {claim.status === "paid" ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : claim.status === "denied" ? (
                        <XCircle className="w-4 h-4 text-destructive" />
                      ) : claim.status === "suspended" ? (
                        <AlertTriangle className="w-4 h-4 text-orange-600" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className="text-sm font-medium">{claim.clientName}</span>
                        {claim.isDemo && (
                          <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                            Demo
                          </Badge>
                        )}
                        {claim.isDemo === false && (
                          <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/30">
                            Your Data
                          </Badge>
                        )}
                        {!claim.evvMatched && (
                          <Badge variant="outline" className="text-xs text-amber-600 border-amber-600">
                            EVV Mismatch
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{new Date(claim.serviceDate).toLocaleDateString()}</span>
                        <span>•</span>
                        <span className="truncate">{claim.serviceType.split(' - ')[0]}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(claim.amount)}</p>
                      <div className="flex gap-1 mt-1">
                        <select
                          value={claim.status}
                          onChange={(e) => updateClaimStatus(claim.id, e.target.value as Claim["status"])}
                          className="text-xs rounded border px-1 py-0.5 bg-background"
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="denied">Denied</option>
                          <option value="suspended">Suspended</option>
                        </select>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-destructive"
                              onClick={() => deleteClaim(claim.id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Delete Claim</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="add" className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="clientName">Client Name *</Label>
                <Input
                  id="clientName"
                  placeholder="e.g. John Doe"
                  value={newClaim.clientName || ""}
                  onChange={(e) => setNewClaim({ ...newClaim, clientName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="serviceDate">Service Date *</Label>
                <Input
                  id="serviceDate"
                  type="date"
                  value={newClaim.serviceDate || ""}
                  onChange={(e) => setNewClaim({ ...newClaim, serviceDate: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="serviceType">Service Type</Label>
                <select
                  id="serviceType"
                  value={newClaim.serviceType}
                  onChange={(e) => setNewClaim({ ...newClaim, serviceType: e.target.value })}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {serviceTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  value={newClaim.status}
                  onChange={(e) => setNewClaim({ ...newClaim, status: e.target.value as Claim["status"] })}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="denied">Denied</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount ($) *</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={newClaim.amount || ""}
                  onChange={(e) => setNewClaim({ ...newClaim, amount: parseFloat(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="units">Units</Label>
                <Input
                  id="units"
                  type="number"
                  placeholder="1"
                  value={newClaim.units || ""}
                  onChange={(e) => setNewClaim({ ...newClaim, units: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="evvMatched">EVV Matched</Label>
                <select
                  id="evvMatched"
                  value={newClaim.evvMatched ? "yes" : "no"}
                  onChange={(e) => setNewClaim({ ...newClaim, evvMatched: e.target.value === "yes" })}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
            </div>
            {newClaim.status === "denied" && (
              <div className="space-y-2">
                <Label htmlFor="denialReason">Denial Reason</Label>
                <Input
                  id="denialReason"
                  placeholder="e.g. Missing documentation"
                  value={newClaim.denialReason || ""}
                  onChange={(e) => setNewClaim({ ...newClaim, denialReason: e.target.value })}
                />
              </div>
            )}
            <Button onClick={addClaim} className="w-full gap-2">
              <Plus className="w-4 h-4" />
              Add Claim
            </Button>
          </TabsContent>
        </Tabs>

        {/* Alerts */}
        {(metrics.denialRate > 5 || metrics.unresolvedEvv > 0 || metrics.evvMatchRate < 95) && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Action Items
            </h4>
            <div className="space-y-2">
              {metrics.denialRate > 5 && (
                <div className="p-2 rounded-lg bg-destructive/10 text-sm flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                  <span>Denial rate ({metrics.denialRate}%) exceeds target (5%). Review denied claims for patterns.</span>
                </div>
              )}
              {metrics.unresolvedEvv > 0 && (
                <div className="p-2 rounded-lg bg-amber-500/10 text-sm flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>{metrics.unresolvedEvv} unresolved EVV discrepancies. Resolve before submitting claims.</span>
                </div>
              )}
              {metrics.evvMatchRate < 95 && (
                <div className="p-2 rounded-lg bg-amber-500/10 text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>EVV match rate ({metrics.evvMatchRate}%) below target (95%). Train staff on proper check-in/out.</span>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
