import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, RefreshCw, Database, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function AdminCacheToggle() {
  const [isClearing, setIsClearing] = useState(false);
  const [cacheEnabled, setCacheEnabled] = useState(true);
  const [cacheSize, setCacheSize] = useState<string | null>(null);

  useEffect(() => {
    // Load preference from localStorage
    const saved = localStorage.getItem("fdc_cache_enabled");
    if (saved !== null) {
      setCacheEnabled(saved === "true");
    }
    
    // Estimate cache size
    estimateCacheSize();
  }, []);

  const estimateCacheSize = async () => {
    if ("storage" in navigator && "estimate" in navigator.storage) {
      try {
        const estimate = await navigator.storage.estimate();
        if (estimate.usage) {
          const mb = (estimate.usage / (1024 * 1024)).toFixed(2);
          setCacheSize(`${mb} MB`);
        }
      } catch {
        setCacheSize("Unknown");
      }
    }
  };

  const handleToggleCache = (enabled: boolean) => {
    setCacheEnabled(enabled);
    localStorage.setItem("fdc_cache_enabled", enabled.toString());
    
    if (!enabled) {
      // Clear caches when disabling
      clearAllCaches();
    } else {
      toast.success("Caching enabled", {
        description: "App will cache resources for offline use"
      });
    }
  };

  const clearAllCaches = async () => {
    setIsClearing(true);
    
    try {
      // Clear service worker caches
      if ("caches" in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(cacheName => caches.delete(cacheName))
        );
      }

      // Clear localStorage app data (but keep auth + critical user progress)
      // NOTE: Users were losing their 90-Day Game Plan progress because this wiped game plan keys.
      const keysToKeep = [
        // auth/session
        "sb-",
        "supabase",
        "auth",
        // game plan progress
        "gamePlanProgress",
        "gamePlanTaskDetails",
        "gamePlanComplete",
      ];
      const keysToRemove: string[] = [];
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;

        const keep = keysToKeep.some((k) => (k.endsWith("-") ? key.startsWith(k) : key === k || key.startsWith(k)));
        if (!keep) keysToRemove.push(key);
      }
      
      keysToRemove.forEach(key => localStorage.removeItem(key));

      // Clear sessionStorage
      sessionStorage.clear();

      // Unregister service workers if caching is disabled
      if (!cacheEnabled && "serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const registration of registrations) {
          await registration.unregister();
        }
      }

      await estimateCacheSize();
      
      toast.success("Cache cleared", {
        description: "All cached data has been removed"
      });
    } catch (error) {
      console.error("Error clearing cache:", error);
      toast.error("Failed to clear cache");
    } finally {
      setIsClearing(false);
    }
  };

  const forceRefresh = () => {
    // Force a hard reload, bypassing cache
    window.location.reload();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Database className="h-5 w-5 text-primary" />
          Cache Management
        </CardTitle>
        <CardDescription>
          Control offline caching and clear stored data
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Cache Toggle */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="cache-toggle" className="text-base">Enable Caching</Label>
            <p className="text-sm text-muted-foreground">
              Cache resources for offline access and faster loading
            </p>
          </div>
          <Switch
            id="cache-toggle"
            checked={cacheEnabled}
            onCheckedChange={handleToggleCache}
          />
        </div>

        {/* Cache Size */}
        {cacheSize && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Current cache size:</span>
            <span className="font-medium">{cacheSize}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="outline"
            onClick={clearAllCaches}
            disabled={isClearing}
            className="flex-1 gap-2"
          >
            {isClearing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            Clear All Cache
          </Button>
          
          <Button
            variant="outline"
            onClick={forceRefresh}
            className="flex-1 gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Force Refresh
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          Note: Clearing cache will remove offline data but preserve your login session.
        </p>
      </CardContent>
    </Card>
  );
}
