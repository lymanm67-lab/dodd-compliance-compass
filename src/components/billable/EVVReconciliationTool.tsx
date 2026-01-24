import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useToast } from "@/hooks/use-toast";
import {
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Search,
  RefreshCw,
  Download,
  FileCheck,
  MapPin,
  Timer,
  User,
  Calendar,
  ArrowRight,
  Zap,
  TrendingUp,
  Filter,
} from "lucide-react";
import { format, parseISO, differenceInMinutes } from "date-fns";
import { cn } from "@/lib/utils";

interface Claim {
  id: string;
  clientName: string;
  serviceDate: string;
  serviceCode: string;
  units: number;
  amount: number;
  status: string;
  startTime?: string;
  endTime?: string;
}

interface EVVRecord {
  id: string;
  claimId?: string;
  clientName: string;
  serviceDate: string;
  checkInTime: string;
  checkOutTime: string;
  checkInLocation: { lat: number; lng: number };
  checkOutLocation: { lat: number; lng: number };
  verified: boolean;
  worker: string;
}

interface ReconciliationResult {
  claimId: string;
  evvRecordId: string | null;
  status: "matched" | "partial" | "unmatched" | "missing_evv";
  issues: string[];
  autoFixable: boolean;
  suggestedFix?: string;
}

// Generate mock EVV data based on claims
const generateMockEVVRecords = (claims: Claim[]): EVVRecord[] => {
  return claims.slice(0, Math.floor(claims.length * 0.85)).map((claim, index) => {
    const hasTimeMismatch = Math.random() < 0.15;
    const hasLocationIssue = Math.random() < 0.1;

    return {
      id: `evv-${claim.id}`,
      claimId: claim.id,
      clientName: claim.clientName,
      serviceDate: claim.serviceDate,
      checkInTime: claim.startTime || "09:00",
      checkOutTime: hasTimeMismatch
        ? "11:30"
        : claim.endTime || "11:00",
      checkInLocation: { lat: 40.7128, lng: -74.006 },
      checkOutLocation: hasLocationIssue
        ? { lat: 41.0, lng: -75.0 }
        : { lat: 40.7128, lng: -74.006 },
      verified: !hasTimeMismatch && !hasLocationIssue,
      worker: `Worker ${index % 5 + 1}`,
    };
  });
};

const statusConfig = {
  matched: {
    icon: CheckCircle2,
    label: "Matched",
    color: "bg-[hsl(var(--traffic-green))] text-white",
    bgClass: "bg-[hsl(var(--traffic-green))]/10 border-[hsl(var(--traffic-green))]/30",
  },
  partial: {
    icon: AlertTriangle,
    label: "Partial Match",
    color: "bg-[hsl(var(--traffic-yellow))] text-foreground",
    bgClass: "bg-[hsl(var(--traffic-yellow))]/10 border-[hsl(var(--traffic-yellow))]/30",
  },
  unmatched: {
    icon: XCircle,
    label: "Unmatched",
    color: "bg-destructive text-destructive-foreground",
    bgClass: "bg-destructive/10 border-destructive/30",
  },
  missing_evv: {
    icon: Clock,
    label: "Missing EVV",
    color: "bg-muted text-muted-foreground",
    bgClass: "bg-muted/50 border-muted-foreground/30",
  },
};

export function EVVReconciliationTool() {
  const { toast } = useToast();
  const [claims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [isReconciling, setIsReconciling] = useState(false);
  const [results, setResults] = useState<ReconciliationResult[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Generate EVV records
  const evvRecords = useMemo(() => generateMockEVVRecords(claims), [claims]);

  // Run reconciliation
  const runReconciliation = async () => {
    setIsReconciling(true);

    // Simulate processing time
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const reconciliationResults: ReconciliationResult[] = claims.map((claim) => {
      const evvRecord = evvRecords.find((e) => e.claimId === claim.id);

      if (!evvRecord) {
        return {
          claimId: claim.id,
          evvRecordId: null,
          status: "missing_evv" as const,
          issues: ["No EVV record found for this claim"],
          autoFixable: false,
        };
      }

      const issues: string[] = [];
      let autoFixable = true;

      // Check time match
      if (claim.startTime && evvRecord.checkInTime !== claim.startTime) {
        issues.push(`Check-in time mismatch: EVV ${evvRecord.checkInTime} vs Claim ${claim.startTime}`);
      }
      if (claim.endTime && evvRecord.checkOutTime !== claim.endTime) {
        issues.push(`Check-out time mismatch: EVV ${evvRecord.checkOutTime} vs Claim ${claim.endTime}`);
      }

      // Check verification
      if (!evvRecord.verified) {
        issues.push("EVV record not verified");
        autoFixable = false;
      }

      // Check location
      const locationDistance = Math.abs(evvRecord.checkInLocation.lat - evvRecord.checkOutLocation.lat);
      if (locationDistance > 0.1) {
        issues.push("Significant location discrepancy detected");
        autoFixable = false;
      }

      if (issues.length === 0) {
        return {
          claimId: claim.id,
          evvRecordId: evvRecord.id,
          status: "matched" as const,
          issues: [],
          autoFixable: false,
        };
      }

      return {
        claimId: claim.id,
        evvRecordId: evvRecord.id,
        status: issues.length > 1 ? "unmatched" : "partial",
        issues,
        autoFixable,
        suggestedFix: autoFixable ? "Update claim times to match EVV record" : undefined,
      };
    });

    setResults(reconciliationResults);
    setIsReconciling(false);

    const matchedCount = reconciliationResults.filter((r) => r.status === "matched").length;
    toast({
      title: "Reconciliation Complete",
      description: `${matchedCount}/${claims.length} claims fully matched with EVV records`,
    });
  };

  // Statistics
  const stats = useMemo(() => {
    const matched = results.filter((r) => r.status === "matched").length;
    const partial = results.filter((r) => r.status === "partial").length;
    const unmatched = results.filter((r) => r.status === "unmatched").length;
    const missingEVV = results.filter((r) => r.status === "missing_evv").length;
    const autoFixable = results.filter((r) => r.autoFixable).length;
    const matchRate = results.length > 0 ? (matched / results.length) * 100 : 0;

    return { matched, partial, unmatched, missingEVV, autoFixable, matchRate, total: results.length };
  }, [results]);

  // Filtered results
  const filteredResults = useMemo(() => {
    return results.filter((result) => {
      const claim = claims.find((c) => c.id === result.claimId);
      const matchesSearch =
        !searchQuery ||
        claim?.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        result.claimId.includes(searchQuery);
      const matchesStatus = statusFilter === "all" || result.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [results, searchQuery, statusFilter, claims]);

  const getClaimById = (id: string) => claims.find((c) => c.id === id);

  const applyAutoFix = (claimId: string) => {
    setResults((prev) =>
      prev.map((r) =>
        r.claimId === claimId
          ? { ...r, status: "matched" as const, issues: [], autoFixable: false }
          : r
      )
    );
    toast({
      title: "Fix Applied",
      description: "Claim updated to match EVV record",
    });
  };

  const exportResults = () => {
    const csv = [
      ["Claim ID", "Client", "Status", "Issues", "Auto-Fixable"].join(","),
      ...results.map((r) => {
        const claim = getClaimById(r.claimId);
        return [
          r.claimId,
          claim?.clientName || "Unknown",
          r.status,
          `"${r.issues.join("; ")}"`,
          r.autoFixable ? "Yes" : "No",
        ].join(",");
      }),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `evv-reconciliation-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();

    toast({
      title: "Export Complete",
      description: "Reconciliation results exported to CSV",
    });
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-xl flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            EVV Reconciliation Tool
          </CardTitle>
          <div className="flex gap-2">
            <Button onClick={runReconciliation} disabled={isReconciling || claims.length === 0}>
              {isReconciling ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Reconciling...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Run Reconciliation
                </>
              )}
            </Button>
            {results.length > 0 && (
              <Button variant="outline" onClick={exportResults}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Stats Overview */}
        {results.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
            <div className="p-3 rounded-lg bg-[hsl(var(--traffic-green))]/10 border border-[hsl(var(--traffic-green))]/30">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                <span className="text-xs font-medium text-muted-foreground">Matched</span>
              </div>
              <p className="text-2xl font-bold text-[hsl(var(--traffic-green))]">{stats.matched}</p>
            </div>
            <div className="p-3 rounded-lg bg-[hsl(var(--traffic-yellow))]/10 border border-[hsl(var(--traffic-yellow))]/30">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="h-4 w-4 text-[hsl(var(--traffic-yellow))]" />
                <span className="text-xs font-medium text-muted-foreground">Partial</span>
              </div>
              <p className="text-2xl font-bold text-[hsl(var(--traffic-yellow))]">{stats.partial}</p>
            </div>
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30">
              <div className="flex items-center gap-2 mb-1">
                <XCircle className="h-4 w-4 text-destructive" />
                <span className="text-xs font-medium text-muted-foreground">Unmatched</span>
              </div>
              <p className="text-2xl font-bold text-destructive">{stats.unmatched}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50 border border-muted-foreground/30">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">Missing EVV</span>
              </div>
              <p className="text-2xl font-bold text-muted-foreground">{stats.missingEVV}</p>
            </div>
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/30">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium text-muted-foreground">Match Rate</span>
              </div>
              <p className="text-2xl font-bold text-primary">{stats.matchRate.toFixed(0)}%</p>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {results.length > 0 && (
          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Overall Match Rate</span>
              <span className="font-medium">{stats.matchRate.toFixed(1)}%</span>
            </div>
            <Progress value={stats.matchRate} className="h-3" />
          </div>
        )}

        {/* Auto-fix Banner */}
        {stats.autoFixable > 0 && (
          <div className="mb-4 p-3 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-accent" />
              <span className="text-sm">
                <strong>{stats.autoFixable}</strong> issues can be auto-fixed
              </span>
            </div>
            <Button size="sm" variant="outline">
              Apply All Fixes
            </Button>
          </div>
        )}

        {/* Search and Filter */}
        {results.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by client or claim ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Tabs value={statusFilter} onValueChange={setStatusFilter}>
              <TabsList>
                <TabsTrigger value="all">All ({results.length})</TabsTrigger>
                <TabsTrigger value="partial">Issues ({stats.partial + stats.unmatched})</TabsTrigger>
                <TabsTrigger value="missing_evv">Missing ({stats.missingEVV})</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        )}

        {/* Results List */}
        {results.length === 0 ? (
          <div className="text-center py-12">
            <FileCheck className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="font-medium text-foreground mb-2">No Reconciliation Data</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              {claims.length === 0
                ? "Add billing claims first to run EVV reconciliation"
                : "Click 'Run Reconciliation' to match claims with EVV records"}
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[400px]">
            <div className="space-y-2">
              {filteredResults.map((result) => {
                const claim = getClaimById(result.claimId);
                const config = statusConfig[result.status];
                const Icon = config.icon;

                return (
                  <div
                    key={result.claimId}
                    className={cn("p-3 rounded-lg border", config.bgClass)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center flex-shrink-0">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">
                              {claim?.clientName || "Unknown Client"}
                            </span>
                            <Badge className={cn("text-xs", config.color)}>{config.label}</Badge>
                          </div>
                          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {claim?.serviceDate
                                ? format(parseISO(claim.serviceDate), "MMM d, yyyy")
                                : "N/A"}
                            </span>
                            <span className="flex items-center gap-1">
                              <Timer className="h-3 w-3" />
                              {claim?.units || 0} units
                            </span>
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {result.evvRecordId ? "EVV Linked" : "No EVV"}
                            </span>
                          </div>
                          {result.issues.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {result.issues.map((issue, idx) => (
                                <p key={idx} className="text-xs text-destructive flex items-start gap-1">
                                  <AlertTriangle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                  {issue}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      {result.autoFixable && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => applyAutoFix(result.claimId)}
                        >
                          <Zap className="h-3 w-3 mr-1" />
                          Fix
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
