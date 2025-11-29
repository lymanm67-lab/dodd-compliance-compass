import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  History,
  ChevronDown,
  ChevronUp,
  Calendar
} from "lucide-react";
import { format } from "date-fns";
import { TrafficLight, domains } from "@/complianceContent";
import { motion, AnimatePresence } from "framer-motion";
import { ComparisonPDFExport } from "@/components/ComparisonPDFExport";

interface SnapshotResult {
  id: string;
  results: Record<string, TrafficLight>;
  created_at: string;
}

interface SnapshotComparisonProps {
  currentResults: Record<string, TrafficLight>;
  userEmail?: string;
}

const statusOrder: Record<TrafficLight, number> = {
  red: 0,
  yellow: 1,
  green: 2
};

const statusLabels: Record<TrafficLight, string> = {
  green: "Strong",
  yellow: "Needs Attention",
  red: "Critical"
};

const getStatusColor = (status: TrafficLight) => {
  switch (status) {
    case "green": return "text-[hsl(var(--traffic-green))]";
    case "yellow": return "text-[hsl(var(--traffic-yellow))]";
    case "red": return "text-[hsl(var(--traffic-red))]";
  }
};

const getStatusBg = (status: TrafficLight) => {
  switch (status) {
    case "green": return "bg-[hsl(var(--traffic-green))]/10";
    case "yellow": return "bg-[hsl(var(--traffic-yellow))]/10";
    case "red": return "bg-[hsl(var(--traffic-red))]/10";
  }
};

export function SnapshotComparison({ currentResults, userEmail }: SnapshotComparisonProps) {
  const [previousSnapshots, setPreviousSnapshots] = useState<SnapshotResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [selectedComparison, setSelectedComparison] = useState<SnapshotResult | null>(null);

  useEffect(() => {
    fetchPreviousSnapshots();
  }, [userEmail]);

  const fetchPreviousSnapshots = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      let query = supabase
        .from("snapshot_results")
        .select("id, results, created_at")
        .order("created_at", { ascending: false })
        .limit(10);

      if (user) {
        query = query.eq("user_id", user.id);
      } else if (userEmail) {
        query = query.eq("email", userEmail);
      } else {
        setLoading(false);
        return;
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching previous snapshots:", error);
      } else if (data && data.length > 1) {
        // Skip the first one as it's the current snapshot we just saved
        setPreviousSnapshots(data.slice(1) as SnapshotResult[]);
        if (data.length > 1) {
          setSelectedComparison(data[1] as SnapshotResult);
        }
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getChange = (current: TrafficLight, previous: TrafficLight) => {
    const currentOrder = statusOrder[current];
    const previousOrder = statusOrder[previous];
    
    if (currentOrder > previousOrder) return "improved";
    if (currentOrder < previousOrder) return "declined";
    return "same";
  };

  const getOverallTrend = () => {
    if (!selectedComparison) return null;
    
    let improved = 0;
    let declined = 0;
    let same = 0;

    domains.forEach(domain => {
      const current = currentResults[domain.id];
      const previous = (selectedComparison.results as Record<string, TrafficLight>)[domain.id];
      
      if (current && previous) {
        const change = getChange(current, previous);
        if (change === "improved") improved++;
        else if (change === "declined") declined++;
        else same++;
      }
    });

    return { improved, declined, same };
  };

  if (loading) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (previousSnapshots.length === 0) {
    return (
      <Card className="mb-8 border-dashed border-muted-foreground/30">
        <CardContent className="py-6">
          <div className="flex items-center gap-3 text-muted-foreground">
            <History className="h-5 w-5" />
            <div>
              <p className="font-medium">First Assessment</p>
              <p className="text-sm">Complete future snapshots to track your compliance progress over time.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const trend = getOverallTrend();

  return (
    <Card className="mb-8 overflow-hidden">
      <CardHeader 
        className="cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <History className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                Progress Comparison
                {trend && (
                  <div className="flex items-center gap-1 ml-2">
                    {trend.improved > 0 && (
                      <Badge variant="outline" className="bg-[hsl(var(--traffic-green))]/10 text-[hsl(var(--traffic-green))] border-[hsl(var(--traffic-green))]/30">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        {trend.improved} improved
                      </Badge>
                    )}
                    {trend.declined > 0 && (
                      <Badge variant="outline" className="bg-[hsl(var(--traffic-red))]/10 text-[hsl(var(--traffic-red))] border-[hsl(var(--traffic-red))]/30">
                        <TrendingDown className="h-3 w-3 mr-1" />
                        {trend.declined} declined
                      </Badge>
                    )}
                  </div>
                )}
              </CardTitle>
              <CardDescription>
                Comparing with your assessment from {selectedComparison && format(new Date(selectedComparison.created_at), "MMM d, yyyy")}
              </CardDescription>
            </div>
          </div>
          <Button variant="ghost" size="sm">
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <CardContent className="pt-0">
              {/* Previous assessments selector */}
              {previousSnapshots.length > 1 && (
                <div className="mb-4 pb-4 border-b">
                  <p className="text-sm text-muted-foreground mb-2">Compare with:</p>
                  <div className="flex flex-wrap gap-2">
                    {previousSnapshots.map((snapshot) => (
                      <Button
                        key={snapshot.id}
                        variant={selectedComparison?.id === snapshot.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedComparison(snapshot)}
                        className="text-xs"
                      >
                        <Calendar className="h-3 w-3 mr-1" />
                        {format(new Date(snapshot.created_at), "MMM d, yyyy")}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Domain comparison */}
              <div className="space-y-3">
                {domains.map(domain => {
                  const current = currentResults[domain.id];
                  const previous = selectedComparison ? (selectedComparison.results as Record<string, TrafficLight>)[domain.id] : null;
                  const change = previous ? getChange(current, previous) : null;

                  return (
                    <div 
                      key={domain.id} 
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/30"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-primary w-6">{domain.scaleKey}</span>
                        <span className="text-sm font-medium">{domain.title}</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {previous && (
                          <>
                            <span className={`text-xs px-2 py-1 rounded ${getStatusBg(previous)} ${getStatusColor(previous)}`}>
                              {statusLabels[previous]}
                            </span>
                            <span className="text-muted-foreground">→</span>
                          </>
                        )}
                        <span className={`text-xs px-2 py-1 rounded ${getStatusBg(current)} ${getStatusColor(current)}`}>
                          {statusLabels[current]}
                        </span>
                        
                        {change && (
                          <div className={`flex items-center ${
                            change === "improved" 
                              ? "text-[hsl(var(--traffic-green))]" 
                              : change === "declined" 
                              ? "text-[hsl(var(--traffic-red))]" 
                              : "text-muted-foreground"
                          }`}>
                            {change === "improved" && <TrendingUp className="h-4 w-4" />}
                            {change === "declined" && <TrendingDown className="h-4 w-4" />}
                            {change === "same" && <Minus className="h-4 w-4" />}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Summary */}
              {trend && (
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className={`p-3 rounded-lg ${getStatusBg("green")}`}>
                      <div className={`text-2xl font-bold ${getStatusColor("green")}`}>{trend.improved}</div>
                      <p className="text-xs text-muted-foreground">Improved</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50">
                      <div className="text-2xl font-bold text-muted-foreground">{trend.same}</div>
                      <p className="text-xs text-muted-foreground">No Change</p>
                    </div>
                    <div className={`p-3 rounded-lg ${getStatusBg("red")}`}>
                      <div className={`text-2xl font-bold ${getStatusColor("red")}`}>{trend.declined}</div>
                      <p className="text-xs text-muted-foreground">Declined</p>
                    </div>
                  </div>
                  
                  {/* Export Buttons */}
                  <div className="mt-4 pt-4 border-t flex justify-center gap-2">
                    <ComparisonPDFExport 
                      currentResults={currentResults}
                      previousSnapshots={previousSnapshots}
                      currentDate={new Date().toISOString()}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
