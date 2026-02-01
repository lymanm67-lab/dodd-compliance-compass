import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  WifiOff, 
  Wifi, 
  CloudUpload, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  RefreshCw 
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface PendingVisit {
  id: string;
  client_name: string;
  service_type: string;
  clock_in: string;
  clock_out?: string;
  status: "pending" | "syncing" | "synced" | "error";
  data: any;
}

const OFFLINE_STORAGE_KEY = "evv_offline_visits";

export function EVVOfflineSync() {
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingVisits, setPendingVisits] = useState<PendingVisit[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    
    loadPendingVisits();
    
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline && pendingVisits.filter(v => v.status === "pending").length > 0) {
      syncAllVisits();
    }
  }, [isOnline]);

  const loadPendingVisits = () => {
    const stored = localStorage.getItem(OFFLINE_STORAGE_KEY);
    if (stored) {
      setPendingVisits(JSON.parse(stored));
    }
  };

  const savePendingVisits = (visits: PendingVisit[]) => {
    localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(visits));
    setPendingVisits(visits);
  };

  // Public method to queue a visit for offline storage
  const queueOfflineVisit = (visitData: any, clientName: string) => {
    const newVisit: PendingVisit = {
      id: `offline_${Date.now()}`,
      client_name: clientName,
      service_type: visitData.service_type,
      clock_in: visitData.actual_clock_in,
      clock_out: visitData.actual_clock_out,
      status: "pending",
      data: visitData
    };
    
    const updated = [...pendingVisits, newVisit];
    savePendingVisits(updated);
    toast.info("Visit saved offline. Will sync when connected.");
  };

  const syncVisit = async (visit: PendingVisit): Promise<boolean> => {
    try {
      // Update status to syncing
      const updated = pendingVisits.map(v => 
        v.id === visit.id ? { ...v, status: "syncing" as const } : v
      );
      setPendingVisits(updated);

      const { error } = await supabase
        .from("evv_visits")
        .insert({
          ...visit.data,
          user_id: user?.id
        });

      if (error) throw error;

      // Mark as synced
      const synced = pendingVisits.map(v => 
        v.id === visit.id ? { ...v, status: "synced" as const } : v
      );
      savePendingVisits(synced);
      return true;
    } catch (error) {
      // Mark as error
      const errored = pendingVisits.map(v => 
        v.id === visit.id ? { ...v, status: "error" as const } : v
      );
      savePendingVisits(errored);
      return false;
    }
  };

  const syncAllVisits = async () => {
    if (!isOnline || isSyncing) return;
    
    const pending = pendingVisits.filter(v => v.status === "pending" || v.status === "error");
    if (pending.length === 0) return;

    setIsSyncing(true);
    setSyncProgress(0);

    let synced = 0;
    for (const visit of pending) {
      await syncVisit(visit);
      synced++;
      setSyncProgress((synced / pending.length) * 100);
    }

    setIsSyncing(false);
    
    // Clean up synced visits
    const remaining = pendingVisits.filter(v => v.status !== "synced");
    savePendingVisits(remaining);
    
    if (remaining.length === 0) {
      toast.success("All visits synced successfully!");
    } else {
      toast.warning(`${remaining.length} visits failed to sync`);
    }
  };

  const clearSyncedVisits = () => {
    const remaining = pendingVisits.filter(v => v.status !== "synced");
    savePendingVisits(remaining);
  };

  const pendingCount = pendingVisits.filter(v => v.status === "pending").length;
  const errorCount = pendingVisits.filter(v => v.status === "error").length;
  const syncedCount = pendingVisits.filter(v => v.status === "synced").length;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            {isOnline ? (
              <Wifi className="h-5 w-5 text-primary" />
            ) : (
              <WifiOff className="h-5 w-5 text-amber-500" />
            )}
            Offline Sync Status
          </span>
          <Badge variant={isOnline ? "default" : "secondary"}>
            {isOnline ? "Online" : "Offline"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status Summary */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-3 rounded-lg bg-amber-500/10">
            <Clock className="h-5 w-5 mx-auto text-amber-500 mb-1" />
            <p className="text-lg font-bold">{pendingCount}</p>
            <p className="text-xs text-muted-foreground">Pending</p>
          </div>
          <div className="p-3 rounded-lg bg-primary/10">
            <CheckCircle2 className="h-5 w-5 mx-auto text-primary mb-1" />
            <p className="text-lg font-bold">{syncedCount}</p>
            <p className="text-xs text-muted-foreground">Synced</p>
          </div>
          <div className="p-3 rounded-lg bg-destructive/10">
            <AlertCircle className="h-5 w-5 mx-auto text-destructive mb-1" />
            <p className="text-lg font-bold">{errorCount}</p>
            <p className="text-xs text-muted-foreground">Failed</p>
          </div>
        </div>

        {/* Sync Progress */}
        {isSyncing && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <RefreshCw className="h-4 w-4 animate-spin" />
              Syncing visits...
            </div>
            <Progress value={syncProgress} />
          </div>
        )}

        {/* Pending Visits List */}
        {pendingVisits.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Queued Visits</h4>
            <div className="max-h-40 overflow-y-auto space-y-2">
              {pendingVisits.map((visit) => (
                <div 
                  key={visit.id} 
                  className="flex items-center justify-between p-2 rounded-lg bg-muted/50 text-sm"
                >
                  <div>
                    <p className="font-medium">{visit.client_name}</p>
                    <p className="text-xs text-muted-foreground">{visit.service_type}</p>
                  </div>
                  <Badge 
                    variant={
                      visit.status === "synced" ? "default" : 
                      visit.status === "error" ? "destructive" : 
                      "secondary"
                    }
                  >
                    {visit.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            onClick={syncAllVisits}
            disabled={!isOnline || isSyncing || pendingCount === 0}
            className="flex-1"
          >
            <CloudUpload className="h-4 w-4 mr-2" />
            Sync Now
          </Button>
          {syncedCount > 0 && (
            <Button variant="outline" onClick={clearSyncedVisits}>
              Clear Synced
            </Button>
          )}
        </div>

        {!isOnline && (
          <p className="text-xs text-amber-500 text-center">
            You're offline. Visits will be saved locally and synced when connected.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// Export queue function for use by EVVClockInOut
export const queueOfflineVisit = (visitData: any, clientName: string) => {
  const stored = localStorage.getItem(OFFLINE_STORAGE_KEY);
  const visits: PendingVisit[] = stored ? JSON.parse(stored) : [];
  
  const newVisit: PendingVisit = {
    id: `offline_${Date.now()}`,
    client_name: clientName,
    service_type: visitData.service_type,
    clock_in: visitData.actual_clock_in,
    clock_out: visitData.actual_clock_out,
    status: "pending",
    data: visitData
  };
  
  localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify([...visits, newVisit]));
};
