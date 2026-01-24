import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Link2,
  Clock,
  MapPin,
  RefreshCw,
  Shield,
  TrendingUp,
  ArrowRight,
  FileWarning,
  Zap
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

interface EVVRecord {
  id: string;
  staffName: string;
  clientName: string;
  serviceDate: string;
  checkInTime: string;
  checkOutTime: string;
  location: string;
  verified: boolean;
}

interface MatchResult {
  claimId: string;
  evvRecordId: string | null;
  status: "matched" | "time_mismatch" | "location_issue" | "missing_evv" | "unverified";
  details: string;
  severity: "ok" | "warning" | "error";
}

// Simulated EVV records for demo
const generateMockEVVRecords = (claims: Claim[]): EVVRecord[] => {
  return claims.slice(0, Math.ceil(claims.length * 0.85)).map((claim, idx) => ({
    id: `evv-${claim.id}`,
    staffName: `Staff ${idx + 1}`,
    clientName: claim.clientName,
    serviceDate: claim.serviceDate,
    checkInTime: "09:00",
    checkOutTime: "12:00",
    location: idx % 5 === 0 ? "Unknown" : "123 Main St",
    verified: idx % 7 !== 0,
  }));
};

export function EVVClaimMatcher() {
  const [claims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [isMatching, setIsMatching] = useState(false);
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [autoFlag, setAutoFlag] = useState(true);
  const [showOnlyIssues, setShowOnlyIssues] = useState(true);

  const pendingClaims = claims.filter(c => c.status === "pending");

  const runMatching = async () => {
    if (pendingClaims.length === 0) {
      toast.error("No pending claims to match");
      return;
    }

    setIsMatching(true);
    
    // Simulate matching process
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const evvRecords = generateMockEVVRecords(pendingClaims);
    const results: MatchResult[] = pendingClaims.map(claim => {
      const matchingEvv = evvRecords.find(
        evv => evv.clientName === claim.clientName && evv.serviceDate === claim.serviceDate
      );

      if (!matchingEvv) {
        return {
          claimId: claim.id,
          evvRecordId: null,
          status: "missing_evv" as const,
          details: "No EVV record found for this service date",
          severity: "error" as const,
        };
      }

      if (!matchingEvv.verified) {
        return {
          claimId: claim.id,
          evvRecordId: matchingEvv.id,
          status: "unverified" as const,
          details: "EVV record exists but is not verified",
          severity: "warning" as const,
        };
      }

      if (matchingEvv.location === "Unknown") {
        return {
          claimId: claim.id,
          evvRecordId: matchingEvv.id,
          status: "location_issue" as const,
          details: "EVV location data is missing or invalid",
          severity: "warning" as const,
        };
      }

      // Simulate occasional time mismatches
      if (Math.random() < 0.1) {
        return {
          claimId: claim.id,
          evvRecordId: matchingEvv.id,
          status: "time_mismatch" as const,
          details: "Claimed units don't match EVV check-in/out times",
          severity: "warning" as const,
        };
      }

      return {
        claimId: claim.id,
        evvRecordId: matchingEvv.id,
        status: "matched" as const,
        details: "EVV record verified and matches claim",
        severity: "ok" as const,
      };
    });

    setMatchResults(results);
    setIsMatching(false);

    const issues = results.filter(r => r.severity !== "ok");
    if (issues.length > 0) {
      toast.warning(`Found ${issues.length} EVV discrepancies to review`);
    } else {
      toast.success("All claims matched with EVV records!");
    }
  };

  const stats = useMemo(() => {
    if (matchResults.length === 0) return null;
    
    const matched = matchResults.filter(r => r.status === "matched").length;
    const warnings = matchResults.filter(r => r.severity === "warning").length;
    const errors = matchResults.filter(r => r.severity === "error").length;
    const matchRate = Math.round((matched / matchResults.length) * 100);

    return { matched, warnings, errors, total: matchResults.length, matchRate };
  }, [matchResults]);

  const displayResults = showOnlyIssues 
    ? matchResults.filter(r => r.severity !== "ok")
    : matchResults;

  const getStatusConfig = (status: MatchResult["status"]) => {
    switch (status) {
      case "matched":
        return { icon: CheckCircle, color: "text-green-600", bg: "bg-green-500/10", label: "Matched" };
      case "time_mismatch":
        return { icon: Clock, color: "text-amber-600", bg: "bg-amber-500/10", label: "Time Mismatch" };
      case "location_issue":
        return { icon: MapPin, color: "text-blue-600", bg: "bg-blue-500/10", label: "Location Issue" };
      case "missing_evv":
        return { icon: XCircle, color: "text-destructive", bg: "bg-destructive/10", label: "Missing EVV" };
      case "unverified":
        return { icon: FileWarning, color: "text-orange-600", bg: "bg-orange-500/10", label: "Unverified" };
    }
  };

  const getClaimById = (id: string) => claims.find(c => c.id === id);

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-primary" />
              EVV-to-Claim Matcher
            </CardTitle>
            <CardDescription>
              Real-time matching to flag discrepancies before MITS submission
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Label className="flex items-center gap-2 text-xs">
              <Switch 
                checked={autoFlag} 
                onCheckedChange={setAutoFlag}
                className="scale-75"
              />
              Auto-flag
            </Label>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Action Bar */}
        <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
          <div>
            <p className="text-sm font-medium">{pendingClaims.length} pending claims</p>
            <p className="text-xs text-muted-foreground">Ready for EVV verification</p>
          </div>
          <Button 
            onClick={runMatching}
            disabled={isMatching || pendingClaims.length === 0}
            className="gap-2"
          >
            {isMatching ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Matching...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                Run Match
              </>
            )}
          </Button>
        </div>

        {/* Results Summary */}
        {stats && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-3">
              <div className="text-center p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                <CheckCircle className="w-5 h-5 text-green-600 mx-auto mb-1" />
                <p className="text-xl font-bold text-green-600">{stats.matched}</p>
                <p className="text-xs text-muted-foreground">Matched</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <AlertTriangle className="w-5 h-5 text-amber-600 mx-auto mb-1" />
                <p className="text-xl font-bold text-amber-600">{stats.warnings}</p>
                <p className="text-xs text-muted-foreground">Warnings</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                <XCircle className="w-5 h-5 text-destructive mx-auto mb-1" />
                <p className="text-xl font-bold text-destructive">{stats.errors}</p>
                <p className="text-xs text-muted-foreground">Errors</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-primary/10 border border-primary/20">
                <TrendingUp className="w-5 h-5 text-primary mx-auto mb-1" />
                <p className="text-xl font-bold text-primary">{stats.matchRate}%</p>
                <p className="text-xs text-muted-foreground">Match Rate</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>EVV Compliance</span>
                <span className={stats.matchRate >= 95 ? "text-green-600" : "text-amber-600"}>
                  {stats.matchRate}% (Target: ≥95%)
                </span>
              </div>
              <Progress value={stats.matchRate} className="h-2" />
            </div>
          </div>
        )}

        {/* Results List */}
        {matchResults.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2 text-sm">
                <Switch 
                  checked={showOnlyIssues} 
                  onCheckedChange={setShowOnlyIssues}
                  className="scale-75"
                />
                Show only issues
              </Label>
              <Badge variant="outline">{displayResults.length} items</Badge>
            </div>

            <div className="space-y-2 max-h-[280px] overflow-y-auto pr-2">
              {displayResults.map((result) => {
                const config = getStatusConfig(result.status);
                const Icon = config.icon;
                const claim = getClaimById(result.claimId);

                return (
                  <div 
                    key={result.claimId}
                    className={`p-3 rounded-lg border flex items-center gap-3 ${config.bg}`}
                  >
                    <div className={`p-1.5 rounded-full ${config.bg}`}>
                      <Icon className={`w-4 h-4 ${config.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-medium">{claim?.clientName || "Unknown"}</span>
                        <Badge variant="secondary" className="text-xs">{config.label}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{result.details}</p>
                      {claim && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {new Date(claim.serviceDate).toLocaleDateString()} • {claim.serviceType.split(' - ')[0]}
                        </p>
                      )}
                    </div>
                    {result.severity !== "ok" && (
                      <Button variant="ghost" size="sm" className="text-xs gap-1">
                        Review
                        <ArrowRight className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>

            {displayResults.length === 0 && showOnlyIssues && (
              <div className="text-center py-6 text-muted-foreground">
                <Shield className="w-10 h-10 mx-auto mb-2 text-green-500" />
                <p className="font-medium text-green-600">All Clear!</p>
                <p className="text-sm">No EVV discrepancies found</p>
              </div>
            )}
          </div>
        )}

        {matchResults.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Link2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">Run EVV Matching</p>
            <p className="text-sm">Verify claims against EVV records before submission</p>
          </div>
        )}

        {/* Info Box */}
        <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
          <div className="flex items-start gap-2">
            <Shield className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-muted-foreground">
              <p className="font-medium text-blue-600 mb-1">Pre-Submission Verification</p>
              <p>
                Running EVV matching before MITS submission helps prevent claim denials. 
                Claims with EVV discrepancies have a 40% higher denial rate.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
