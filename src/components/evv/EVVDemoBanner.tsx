import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Database, Trash2, Loader2, Users, Calendar, UserCheck } from "lucide-react";
import { useEVVDemoData } from "@/hooks/useEVVDemoData";

export function EVVDemoBanner() {
  const { isLoading, isDemoActive, loadDemoData, clearDemoData, checkDemoDataExists } = useEVVDemoData();

  useEffect(() => {
    checkDemoDataExists();
  }, []);

  return (
    <div className={`mb-6 rounded-lg border p-4 ${isDemoActive ? "bg-emerald-500/10 border-emerald-500/30" : "bg-muted/50 border-border"}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          {isDemoActive ? (
            <Database className="h-5 w-5 text-emerald-600 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
          )}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-medium">
                {isDemoActive ? "Demo Mode Active" : "Try Demo Mode"}
              </h3>
              {isDemoActive && (
                <Badge variant="secondary" className="bg-emerald-500/20 text-emerald-700">
                  Sample Data Loaded
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {isDemoActive 
                ? "You're viewing sample EVV data. Clear it anytime to start fresh."
                : "Load sample clients, caregivers, and visits to explore EVV features."}
            </p>
            {isDemoActive && (
              <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  5 Demo Clients
                </span>
                <span className="flex items-center gap-1">
                  <UserCheck className="h-3 w-3" />
                  5 Demo Caregivers
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  15 Demo Visits
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {isDemoActive ? (
            <Button
              variant="outline"
              size="sm"
              onClick={clearDemoData}
              disabled={isLoading}
              className="text-destructive hover:text-destructive"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4 mr-2" />
              )}
              Clear Demo Data
            </Button>
          ) : (
            <Button
              variant="default"
              size="sm"
              onClick={loadDemoData}
              disabled={isLoading}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Database className="h-4 w-4 mr-2" />
              )}
              Load Demo Data
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
