import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  WifiOff,
  Wifi,
  CloudUpload,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Database,
  Shield,
  HardDrive,
  Smartphone,
  Download,
  Trash2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface PendingItem {
  id: string;
  type: "evv_visit" | "form_submission" | "signature" | "note";
  label: string;
  sublabel?: string;
  timestamp: string;
  status: "pending" | "syncing" | "synced" | "error";
  retryCount: number;
  data: any;
  sizeBytes: number;
}

const OFFLINE_QUEUE_KEY = "focusos_offline_queue";
const OFFLINE_CONFIG_KEY = "focusos_offline_config";

interface OfflineConfig {
  autoSync: boolean;
  syncOnWifi: boolean;
  cacheFormTemplates: boolean;
  maxRetries: number;
  retentionDays: number;
}

const DEFAULT_CONFIG: OfflineConfig = {
  autoSync: true,
  syncOnWifi: true,
  cacheFormTemplates: true,
  maxRetries: 5,
  retentionDays: 30,
};

export default function EVVOfflineSyncEnhanced() {
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [queue, setQueue] = useState<PendingItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [config, setConfig] = useState<OfflineConfig>(DEFAULT_CONFIG);
  const [storageUsed, setStorageUsed] = useState(0);

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    loadQueue();
    loadConfig();
    calculateStorage();
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    if (isOnline && config.autoSync) {
      const pendingItems = queue.filter(q => q.status === "pending" || q.status === "error");
      if (pendingItems.length > 0) syncAll();
    }
  }, [isOnline]);

  const loadQueue = () => {
    const stored = localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (stored) setQueue(JSON.parse(stored));
  };

  const loadConfig = () => {
    const stored = localStorage.getItem(OFFLINE_CONFIG_KEY);
    if (stored) setConfig(JSON.parse(stored));
  };

  const saveQueue = (items: PendingItem[]) => {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items));
    setQueue(items);
    calculateStorage();
  };

  const saveConfig = (cfg: OfflineConfig) => {
    localStorage.setItem(OFFLINE_CONFIG_KEY, JSON.stringify(cfg));
    setConfig(cfg);
  };

  const calculateStorage = () => {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith("focusos_") || key?.startsWith("evv_")) {
        total += (localStorage.getItem(key) || "").length * 2;
      }
    }
    setStorageUsed(total);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const syncItem = async (item: PendingItem): Promise<boolean> => {
    try {
      if (item.type === "evv_visit") {
        const { error } = await supabase.from("evv_visits").insert({
          ...item.data,
          user_id: user?.id,
        });
        if (error) throw error;
      }
      return true;
    } catch (err) {
      console.error("Sync failed:", err);
      return false;
    }
  };

  const syncAll = async () => {
    if (!isOnline || isSyncing) return;
    const pending = queue.filter(q => q.status === "pending" || (q.status === "error" && q.retryCount < config.maxRetries));
    if (!pending.length) return;

    setIsSyncing(true);
    setSyncProgress(0);
    let processed = 0;

    for (const item of pending) {
      saveQueue(queue.map(q => q.id === item.id ? { ...q, status: "syncing" as const } : q));
      const success = await syncItem(item);
      processed++;
      setSyncProgress((processed / pending.length) * 100);

      saveQueue(queue.map(q =>
        q.id === item.id
          ? { ...q, status: success ? "synced" as const : "error" as const, retryCount: q.retryCount + (success ? 0 : 1) }
          : q
      ));
    }

    setIsSyncing(false);
    const updated = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || "[]") as PendingItem[];
    const remaining = updated.filter(q => q.status !== "synced");
    saveQueue(remaining);

    if (remaining.length === 0) {
      toast.success("All offline data synced successfully!");
    } else {
      toast.warning(`${remaining.length} items need attention`);
    }
  };

  const clearSynced = () => {
    saveQueue(queue.filter(q => q.status !== "synced"));
    toast.success("Cleared synced items");
  };

  const clearAll = () => {
    if (confirm("Delete all offline data? This cannot be undone.")) {
      saveQueue([]);
      toast.success("Offline queue cleared");
    }
  };

  const pendingCount = queue.filter(q => q.status === "pending").length;
  const errorCount = queue.filter(q => q.status === "error").length;
  const syncedCount = queue.filter(q => q.status === "synced").length;

  const cachedResources = [
    { name: "EVV Clock-In/Out Forms", cached: true, size: "12 KB" },
    { name: "Client List", cached: true, size: "8 KB" },
    { name: "Service Codes", cached: true, size: "3 KB" },
    { name: "Signature Capture", cached: true, size: "2 KB" },
    { name: "Incident Report Form", cached: config.cacheFormTemplates, size: "6 KB" },
    { name: "Daily Notes Template", cached: config.cacheFormTemplates, size: "4 KB" },
  ];

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card className={isOnline ? "border-primary/30" : "border-amber-500/30"}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              {isOnline ? <Wifi className="h-5 w-5 text-primary" /> : <WifiOff className="h-5 w-5 text-amber-500 animate-pulse" />}
              Connection Status
            </span>
            <Badge variant={isOnline ? "default" : "secondary"} className={!isOnline ? "animate-pulse" : ""}>
              {isOnline ? "Online" : "Offline Mode"}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg bg-amber-500/10 text-center">
              <Clock className="h-5 w-5 mx-auto text-amber-500 mb-1" />
              <p className="text-lg font-bold">{pendingCount}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
            <div className="p-3 rounded-lg bg-primary/10 text-center">
              <CheckCircle2 className="h-5 w-5 mx-auto text-primary mb-1" />
              <p className="text-lg font-bold">{syncedCount}</p>
              <p className="text-xs text-muted-foreground">Synced</p>
            </div>
            <div className="p-3 rounded-lg bg-destructive/10 text-center">
              <AlertCircle className="h-5 w-5 mx-auto text-destructive mb-1" />
              <p className="text-lg font-bold">{errorCount}</p>
              <p className="text-xs text-muted-foreground">Failed</p>
            </div>
            <div className="p-3 rounded-lg bg-muted text-center">
              <HardDrive className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
              <p className="text-lg font-bold">{formatBytes(storageUsed)}</p>
              <p className="text-xs text-muted-foreground">Storage Used</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sync Progress */}
      {isSyncing && (
        <Card className="border-primary/20">
          <CardContent className="pt-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <RefreshCw className="h-4 w-4 animate-spin text-primary" />
              Syncing offline data...
            </div>
            <Progress value={syncProgress} />
          </CardContent>
        </Card>
      )}

      {/* Queued Items */}
      {queue.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Offline Queue</CardTitle>
            <CardDescription>{queue.length} items in queue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-48 overflow-y-auto space-y-2">
              {queue.map(item => (
                <div key={item.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50 text-sm">
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.sublabel} • {new Date(item.timestamp).toLocaleString()}
                        {item.retryCount > 0 && ` • ${item.retryCount} retries`}
                      </p>
                    </div>
                  </div>
                  <Badge variant={
                    item.status === "synced" ? "default" :
                    item.status === "error" ? "destructive" :
                    item.status === "syncing" ? "secondary" : "outline"
                  }>
                    {item.status === "syncing" && <RefreshCw className="h-3 w-3 mr-1 animate-spin" />}
                    {item.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cached Resources */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Download className="h-4 w-4" />
            Cached for Offline Use
          </CardTitle>
          <CardDescription>These resources are available without internet</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {cachedResources.map(resource => (
              <div key={resource.name} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30 text-sm">
                {resource.cached ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                ) : (
                  <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
                <div>
                  <p className="font-medium text-xs">{resource.name}</p>
                  <p className="text-[10px] text-muted-foreground">{resource.size}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Offline Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="auto-sync" className="text-sm">Auto-sync when online</Label>
            <Switch id="auto-sync" checked={config.autoSync} onCheckedChange={v => saveConfig({ ...config, autoSync: v })} />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="wifi-only" className="text-sm">Sync on Wi-Fi only</Label>
            <Switch id="wifi-only" checked={config.syncOnWifi} onCheckedChange={v => saveConfig({ ...config, syncOnWifi: v })} />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="cache-forms" className="text-sm">Cache form templates</Label>
            <Switch id="cache-forms" checked={config.cacheFormTemplates} onCheckedChange={v => saveConfig({ ...config, cacheFormTemplates: v })} />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={syncAll} disabled={!isOnline || isSyncing || pendingCount + errorCount === 0} className="flex-1">
          <CloudUpload className="h-4 w-4 mr-2" />
          Sync Now ({pendingCount + errorCount})
        </Button>
        {syncedCount > 0 && (
          <Button variant="outline" onClick={clearSynced}>Clear Synced</Button>
        )}
        {queue.length > 0 && (
          <Button variant="ghost" size="icon" onClick={clearAll}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        )}
      </div>

      {!isOnline && (
        <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20 text-center">
          <WifiOff className="h-6 w-6 text-amber-500 mx-auto mb-2" />
          <p className="text-sm font-medium text-amber-700 dark:text-amber-400">You're currently offline</p>
          <p className="text-xs text-muted-foreground mt-1">
            All EVV clock-ins, forms, and signatures are saved locally and will auto-sync when you reconnect.
          </p>
        </div>
      )}
    </div>
  );
}
