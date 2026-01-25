import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Activity, 
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Bell,
  Filter
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useDemo } from "@/contexts/DemoContext";
import { format, formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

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
  lastUpdated?: string;
  isDemo?: boolean;
}

interface StatusChange {
  claimId: string;
  clientName: string;
  serviceType: string;
  amount: number;
  oldStatus: string;
  newStatus: string;
  timestamp: string;
}

const statusConfig = {
  pending: {
    label: "Pending",
    icon: Clock,
    color: "text-amber-600",
    bg: "bg-amber-100 dark:bg-amber-900/30",
    border: "border-amber-300 dark:border-amber-700",
  },
  paid: {
    label: "Paid",
    icon: CheckCircle2,
    color: "text-emerald-600",
    bg: "bg-emerald-100 dark:bg-emerald-900/30",
    border: "border-emerald-300 dark:border-emerald-700",
  },
  denied: {
    label: "Denied",
    icon: XCircle,
    color: "text-rose-600",
    bg: "bg-rose-100 dark:bg-rose-900/30",
    border: "border-rose-300 dark:border-rose-700",
  },
  suspended: {
    label: "Suspended",
    icon: AlertTriangle,
    color: "text-orange-600",
    bg: "bg-orange-100 dark:bg-orange-900/30",
    border: "border-orange-300 dark:border-orange-700",
  },
};

export function RealTimeClaimTracker() {
  const [storedClaims, setClaims] = useLocalStorage<Claim[]>("billing-claims", []);
  const [statusChanges, setStatusChanges] = useLocalStorage<StatusChange[]>("claim-status-changes", []);
  const { isDemoMode } = useDemo();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  
  // Filter claims based on demo mode
  const claims = isDemoMode 
    ? storedClaims 
    : storedClaims.filter(c => !c.isDemo);

  // Simulate real-time updates with polling
  useEffect(() => {
    const interval = setInterval(() => {
      // In a real app, this would fetch from an API
      // For demo, we just update the lastRefresh timestamp
      setLastRefresh(new Date());
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const filteredClaims = useMemo(() => {
    let result = [...claims];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(c => 
        c.clientName.toLowerCase().includes(query) ||
        c.serviceType.toLowerCase().includes(query) ||
        c.id.toLowerCase().includes(query)
      );
    }
    
    if (statusFilter) {
      result = result.filter(c => c.status === statusFilter);
    }
    
    // Sort by most recent first
    return result.sort((a, b) => 
      new Date(b.submittedDate).getTime() - new Date(a.submittedDate).getTime()
    );
  }, [claims, searchQuery, statusFilter]);

  const statusCounts = useMemo(() => {
    return {
      pending: claims.filter(c => c.status === "pending").length,
      paid: claims.filter(c => c.status === "paid").length,
      denied: claims.filter(c => c.status === "denied").length,
      suspended: claims.filter(c => c.status === "suspended").length,
    };
  }, [claims]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setLastRefresh(new Date());
    setIsRefreshing(false);
  };

  const simulateStatusUpdate = (claimId: string) => {
    const claim = claims.find(c => c.id === claimId);
    if (!claim) return;

    const statusOrder = ["pending", "paid", "denied", "suspended"] as const;
    const currentIndex = statusOrder.indexOf(claim.status);
    const newStatus = statusOrder[(currentIndex + 1) % statusOrder.length];

    // Record the change
    const change: StatusChange = {
      claimId: claim.id,
      clientName: claim.clientName,
      serviceType: claim.serviceType,
      amount: claim.amount,
      oldStatus: claim.status,
      newStatus,
      timestamp: new Date().toISOString(),
    };

    setStatusChanges(prev => [change, ...prev].slice(0, 50));

    // Update the claim
    setClaims(prev => prev.map(c => 
      c.id === claimId 
        ? { ...c, status: newStatus, lastUpdated: new Date().toISOString() }
        : c
    ));
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Real-Time Claim Tracker</h2>
                <p className="text-sm text-muted-foreground">
                  Last updated {formatDistanceToNow(lastRefresh, { addSuffix: true })}
                </p>
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="gap-2"
            >
              <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={statusFilter === null ? "default" : "outline"}
          size="sm"
          onClick={() => setStatusFilter(null)}
        >
          All ({claims.length})
        </Button>
        {Object.entries(statusConfig).map(([status, config]) => (
          <Button
            key={status}
            variant={statusFilter === status ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(status)}
            className="gap-1"
          >
            <config.icon className={cn("w-3 h-3", statusFilter !== status && config.color)} />
            {config.label} ({statusCounts[status as keyof typeof statusCounts]})
          </Button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by client, service, or claim ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Claims List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Claims ({filteredClaims.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                {filteredClaims.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No claims found</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredClaims.map((claim) => {
                      const config = statusConfig[claim.status];
                      const StatusIcon = config.icon;
                      
                      return (
                        <div 
                          key={claim.id}
                          className={cn(
                            "p-4 rounded-lg border transition-all",
                            config.bg,
                            config.border,
                            "hover:shadow-md"
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className={cn(
                                "w-10 h-10 rounded-full flex items-center justify-center",
                                config.bg
                              )}>
                                <StatusIcon className={cn("w-5 h-5", config.color)} />
                              </div>
                              <div>
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <span className="font-medium">{claim.clientName}</span>
                                  <Badge variant="outline" className="text-xs">
                                    {claim.id.slice(0, 8)}
                                  </Badge>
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
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {claim.serviceType}
                                </p>
                                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                  <span>Service: {format(new Date(claim.serviceDate), "MMM d, yyyy")}</span>
                                  {claim.lastUpdated && (
                                    <span>
                                      Updated: {formatDistanceToNow(new Date(claim.lastUpdated), { addSuffix: true })}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-bold">{formatCurrency(claim.amount)}</p>
                              <Badge className={cn("mt-1", config.bg, config.color)}>
                                {config.label}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="mt-2 text-xs"
                                onClick={() => simulateStatusUpdate(claim.id)}
                              >
                                Simulate Update
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Status Change Feed */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Bell className="w-4 h-4" />
                Recent Updates
              </CardTitle>
              <CardDescription>
                Live status change notifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                {statusChanges.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No recent updates</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {statusChanges.map((change, index) => {
                      const oldConfig = statusConfig[change.oldStatus as keyof typeof statusConfig];
                      const newConfig = statusConfig[change.newStatus as keyof typeof statusConfig];
                      
                      return (
                        <div 
                          key={`${change.claimId}-${index}`}
                          className="p-3 rounded-lg border bg-muted/50"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={cn(oldConfig.bg, oldConfig.color, "text-xs")}>
                              {oldConfig.label}
                            </Badge>
                            <span className="text-xs">→</span>
                            <Badge className={cn(newConfig.bg, newConfig.color, "text-xs")}>
                              {newConfig.label}
                            </Badge>
                          </div>
                          <p className="text-sm font-medium">{change.clientName}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(change.amount)} • {change.serviceType.split(' - ')[0]}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDistanceToNow(new Date(change.timestamp), { addSuffix: true })}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
