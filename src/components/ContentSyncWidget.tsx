import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { 
  RefreshCw, 
  Check, 
  Clock, 
  AlertCircle,
  Database,
  Wifi,
  WifiOff,
  Loader2,
  ExternalLink
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { Link } from "react-router-dom";

interface SyncStatus {
  lastSynced: Date | null;
  contentCount: number;
  isOnline: boolean;
  categories: { name: string; count: number }[];
}

export function ContentSyncWidget() {
  const { user } = useAuth();
  const { hasFeatureAccess } = useSubscription();
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    lastSynced: null,
    contentCount: 0,
    isOnline: navigator.onLine,
    categories: [],
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  
  const hasLiveSync = hasFeatureAccess("live_dodd_sync");

  useEffect(() => {
    fetchSyncStatus();
    
    const handleOnline = () => setSyncStatus(prev => ({ ...prev, isOnline: true }));
    const handleOffline = () => setSyncStatus(prev => ({ ...prev, isOnline: false }));
    
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const fetchSyncStatus = async () => {
    try {
      // Get content counts by category
      const { data: content, error } = await supabase
        .from("dodd_content")
        .select("category, last_scraped");
      
      if (error) throw error;
      
      // Group by category
      const categoryMap = new Map<string, number>();
      let latestScrape: Date | null = null;
      
      content?.forEach((item) => {
        categoryMap.set(item.category, (categoryMap.get(item.category) || 0) + 1);
        const scrapeDate = new Date(item.last_scraped);
        if (!latestScrape || scrapeDate > latestScrape) {
          latestScrape = scrapeDate;
        }
      });
      
      const categories = Array.from(categoryMap.entries()).map(([name, count]) => ({
        name: name.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase()),
        count,
      }));
      
      setSyncStatus({
        lastSynced: latestScrape,
        contentCount: content?.length || 0,
        isOnline: navigator.onLine,
        categories,
      });
    } catch (error) {
      console.error("Error fetching sync status:", error);
    }
  };

  const handleManualSync = async () => {
    if (!hasLiveSync) {
      toast.error("Live sync requires Professional plan or higher");
      return;
    }
    
    if (!syncStatus.isOnline) {
      toast.error("No internet connection");
      return;
    }
    
    setIsSyncing(true);
    setSyncProgress(0);
    
    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setSyncProgress(prev => Math.min(prev + 10, 90));
      }, 500);
      
      const { data, error } = await supabase.functions.invoke("scrape-dodd");
      
      clearInterval(progressInterval);
      setSyncProgress(100);
      
      if (error) throw error;
      
      toast.success(`Synced ${data?.updated || 0} items from DODD`);
      await fetchSyncStatus();
    } catch (error: any) {
      console.error("Sync error:", error);
      toast.error("Sync failed: " + (error.message || "Unknown error"));
    } finally {
      setIsSyncing(false);
      setSyncProgress(0);
    }
  };

  const getSyncStatusBadge = () => {
    if (!syncStatus.isOnline) {
      return (
        <Badge variant="destructive" className="gap-1">
          <WifiOff className="h-3 w-3" />
          Offline
        </Badge>
      );
    }
    
    if (!syncStatus.lastSynced) {
      return (
        <Badge variant="secondary" className="gap-1">
          <Clock className="h-3 w-3" />
          Never Synced
        </Badge>
      );
    }
    
    const hoursSince = (Date.now() - syncStatus.lastSynced.getTime()) / (1000 * 60 * 60);
    
    if (hoursSince < 24) {
      return (
        <Badge variant="default" className="gap-1">
          <Check className="h-3 w-3" />
          Up to Date
        </Badge>
      );
    }
    
    if (hoursSince < 168) { // 7 days
      return (
        <Badge variant="secondary" className="gap-1">
          <Clock className="h-3 w-3" />
          Recent
        </Badge>
      );
    }
    
    return (
      <Badge variant="outline" className="gap-1">
        <AlertCircle className="h-3 w-3" />
        Outdated
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">DODD Content Sync</CardTitle>
          </div>
          {getSyncStatusBadge()}
        </div>
        <CardDescription>
          {hasLiveSync 
            ? "Real-time regulatory content from Ohio DODD" 
            : "Upgrade to Professional for live sync"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Sync Status */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Last synced:</span>
          <span className="font-medium">
            {syncStatus.lastSynced 
              ? formatDistanceToNow(syncStatus.lastSynced, { addSuffix: true })
              : "Never"}
          </span>
        </div>
        
        {/* Content Stats */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Total content items:</span>
          <span className="font-medium">{syncStatus.contentCount}</span>
        </div>
        
        {/* Connection Status */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Connection:</span>
          <span className={cn(
            "flex items-center gap-1 font-medium",
            syncStatus.isOnline ? "text-primary" : "text-destructive"
          )}>
            {syncStatus.isOnline ? (
              <>
                <Wifi className="h-3 w-3" /> Online
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3" /> Offline
              </>
            )}
          </span>
        </div>
        
        {/* Categories */}
        {syncStatus.categories.length > 0 && (
          <div className="pt-2 border-t">
            <p className="text-xs font-medium text-muted-foreground mb-2">Content by Category:</p>
            <div className="flex flex-wrap gap-1">
              {syncStatus.categories.slice(0, 5).map((cat) => (
                <Badge key={cat.name} variant="outline" className="text-xs">
                  {cat.name}: {cat.count}
                </Badge>
              ))}
              {syncStatus.categories.length > 5 && (
                <Badge variant="outline" className="text-xs">
                  +{syncStatus.categories.length - 5} more
                </Badge>
              )}
            </div>
          </div>
        )}
        
        {/* Sync Progress */}
        {isSyncing && (
          <div className="space-y-2">
            <Progress value={syncProgress} className="h-2" />
            <p className="text-xs text-center text-muted-foreground">
              Syncing content from DODD...
            </p>
          </div>
        )}
        
        {/* Actions */}
        <div className="flex gap-2 pt-2">
          {hasLiveSync ? (
            <Button 
              onClick={handleManualSync} 
              disabled={isSyncing || !syncStatus.isOnline}
              className="flex-1"
              size="sm"
            >
              {isSyncing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Sync Now
                </>
              )}
            </Button>
          ) : (
            <Button asChild variant="outline" className="flex-1" size="sm">
              <Link to="/pricing">
                Upgrade for Live Sync
              </Link>
            </Button>
          )}
          <Button asChild variant="ghost" size="sm">
            <Link to="/dodd-changes">
              <ExternalLink className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        
        {/* Auto-sync info */}
        <p className="text-xs text-center text-muted-foreground">
          {hasLiveSync 
            ? "Auto-syncs monthly on the 1st at 2:00 AM UTC"
            : "Free tier receives quarterly updates"}
        </p>
      </CardContent>
    </Card>
  );
}
