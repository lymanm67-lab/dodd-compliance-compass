import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Trash2, Loader2, Database, Sparkles, RotateCcw } from "lucide-react";
import { useBillingDemoData } from "@/hooks/useBillingDemoData";

export function BillingDemoBanner() {
  const { isLoading, isDemoActive, loadDemoData, clearDemoData, checkDemoDataExists } = useBillingDemoData();

  useEffect(() => {
    checkDemoDataExists();
  }, []);

  return (
    <div className={`rounded-lg p-4 mb-6 ${
      isDemoActive 
        ? "bg-emerald-500/10 border border-emerald-500/30" 
        : "bg-muted/50 border border-border"
    }`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {isDemoActive ? (
            <div className="p-2 rounded-lg bg-emerald-500/20">
              <Sparkles className="h-5 w-5 text-emerald-600" />
            </div>
          ) : (
            <div className="p-2 rounded-lg bg-muted">
              <Database className="h-5 w-5 text-muted-foreground" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">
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
                ? "Viewing sample data: 12 claims, 6 MCO contracts (including Aetna & AmeriHealth), 5 remittances" 
                : "Load realistic sample billing data to explore all features"}
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          {isDemoActive ? (
            <>
              <Button 
                variant="outline" 
                size="sm"
                onClick={loadDemoData}
                disabled={isLoading}
                className="border-primary/30 text-primary hover:bg-primary/10"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RotateCcw className="h-4 w-4 mr-2" />
                )}
                Reset Demo
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={clearDemoData}
                disabled={isLoading}
                className="border-red-500/30 text-red-600 hover:bg-red-500/10"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4 mr-2" />
                )}
                Clear Demo
              </Button>
            </>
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
                <Play className="h-4 w-4 mr-2" />
              )}
              Load Demo
            </Button>
          )}
        </div>
      </div>

      {isDemoActive && (
        <div className="mt-4 pt-4 border-t border-emerald-500/20">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Claims</p>
              <p className="font-semibold">12 sample claims</p>
            </div>
            <div>
              <p className="text-muted-foreground">MCO Contracts</p>
              <p className="font-semibold">6 Ohio MCOs</p>
            </div>
            <div>
              <p className="text-muted-foreground">Remittances</p>
              <p className="font-semibold">5 payments</p>
            </div>
            <div>
              <p className="text-muted-foreground">Total Value</p>
              <p className="font-semibold">$2,022.50 billed</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
