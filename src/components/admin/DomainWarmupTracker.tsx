import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { 
  Flame, 
  Plus, 
  Calendar, 
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Pause,
  Play,
  RefreshCw
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format, addDays } from "date-fns";

interface WarmupDay {
  id: string;
  domain: string;
  warmup_day: number;
  target_volume: number;
  actual_volume: number;
  delivery_rate: number;
  bounce_rate: number;
  spam_rate: number;
  reputation_score: number;
  status: string;
  scheduled_date: string;
  completed_at: string | null;
  notes: string | null;
}

// Standard warmup schedule (volume targets per day)
const WARMUP_SCHEDULE = [
  { day: 1, volume: 50 },
  { day: 2, volume: 100 },
  { day: 3, volume: 200 },
  { day: 4, volume: 350 },
  { day: 5, volume: 500 },
  { day: 6, volume: 750 },
  { day: 7, volume: 1000 },
  { day: 8, volume: 1500 },
  { day: 9, volume: 2000 },
  { day: 10, volume: 3000 },
  { day: 11, volume: 4500 },
  { day: 12, volume: 6000 },
  { day: 13, volume: 8000 },
  { day: 14, volume: 10000 },
];

export function DomainWarmupTracker() {
  const [warmupData, setWarmupData] = useState<WarmupDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [newDomain, setNewDomain] = useState("");
  const [creating, setCreating] = useState(false);
  const { toast } = useToast();

  const fetchWarmupData = async () => {
    const { data, error } = await supabase
      .from("domain_warmup_schedule")
      .select("*")
      .order("domain")
      .order("warmup_day");

    if (!error && data) {
      setWarmupData(data as WarmupDay[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchWarmupData();
  }, []);

  const createWarmupPlan = async () => {
    if (!newDomain.trim()) return;
    setCreating(true);

    try {
      const today = new Date();
      const entries = WARMUP_SCHEDULE.map((schedule, idx) => ({
        domain: newDomain.trim(),
        warmup_day: schedule.day,
        target_volume: schedule.volume,
        actual_volume: 0,
        scheduled_date: format(addDays(today, idx), "yyyy-MM-dd"),
        status: idx === 0 ? "in_progress" : "pending",
      }));

      const { error } = await supabase
        .from("domain_warmup_schedule")
        .insert(entries);

      if (error) throw error;

      toast({
        title: "Warmup Plan Created",
        description: `14-day warmup schedule created for ${newDomain}`,
      });

      setNewDomain("");
      await fetchWarmupData();
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to create warmup plan",
        variant: "destructive",
      });
    }

    setCreating(false);
  };

  const updateDayStatus = async (id: string, status: string) => {
    await supabase
      .from("domain_warmup_schedule")
      .update({ 
        status,
        completed_at: status === "completed" ? new Date().toISOString() : null,
      })
      .eq("id", id);

    await fetchWarmupData();
  };

  const updateActualVolume = async (id: string, volume: number) => {
    await supabase
      .from("domain_warmup_schedule")
      .update({ actual_volume: volume })
      .eq("id", id);
  };

  // Group by domain
  const domains = [...new Set(warmupData.map(d => d.domain))];

  const getDomainProgress = (domain: string) => {
    const domainData = warmupData.filter(d => d.domain === domain);
    const completed = domainData.filter(d => d.status === "completed").length;
    return (completed / domainData.length) * 100;
  };

  const getDomainHealth = (domain: string) => {
    const domainData = warmupData.filter(d => d.domain === domain);
    const avgReputation = domainData.reduce((sum, d) => sum + d.reputation_score, 0) / domainData.length;
    const avgBounceRate = domainData.reduce((sum, d) => sum + d.bounce_rate, 0) / domainData.length;
    
    if (avgReputation >= 90 && avgBounceRate < 2) return { status: "Excellent", color: "text-green-500" };
    if (avgReputation >= 70 && avgBounceRate < 5) return { status: "Good", color: "text-yellow-500" };
    if (avgReputation >= 50) return { status: "Fair", color: "text-orange-500" };
    return { status: "Poor", color: "text-red-500" };
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500/20 text-green-400">Completed</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-500/20 text-blue-400">In Progress</Badge>;
      case "paused":
        return <Badge className="bg-yellow-500/20 text-yellow-400">Paused</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-orange-500" />
            Domain Warmup Tracker
          </CardTitle>
          <CardDescription>
            Gradually increase email volume to build sender reputation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Enter domain (e.g., marketing.yourcompany.com)"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              className="flex-1"
            />
            <Button onClick={createWarmupPlan} disabled={creating || !newDomain.trim()}>
              <Plus className="h-4 w-4 mr-2" />
              Create 14-Day Plan
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Creates a standard warmup schedule starting with 50 emails/day and scaling to 10,000/day over 2 weeks
          </p>
        </CardContent>
      </Card>

      {/* Warmup Schedule Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Standard Warmup Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {WARMUP_SCHEDULE.map((day) => (
              <div key={day.day} className="text-center p-2 bg-muted rounded-lg min-w-[70px]">
                <div className="text-[10px] text-muted-foreground">Day {day.day}</div>
                <div className="text-sm font-bold">{day.volume.toLocaleString()}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Domain Progress */}
      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading warmup data...</div>
      ) : domains.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Flame className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No warmup plans created yet</p>
            <p className="text-sm mt-1">Enter a domain above to create a 14-day warmup schedule</p>
          </CardContent>
        </Card>
      ) : (
        domains.map((domain) => {
          const domainData = warmupData.filter(d => d.domain === domain);
          const progress = getDomainProgress(domain);
          const health = getDomainHealth(domain);
          const currentDay = domainData.find(d => d.status === "in_progress");

          return (
            <Card key={domain}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{domain}</CardTitle>
                    <CardDescription>
                      {progress.toFixed(0)}% complete • Health: <span className={health.color}>{health.status}</span>
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={fetchWarmupData}>
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
                <Progress value={progress} className="h-2 mt-2" />
              </CardHeader>
              <CardContent>
                {currentDay && (
                  <div className="mb-4 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="h-4 w-4 text-blue-400" />
                      <span className="font-medium">Current: Day {currentDay.warmup_day}</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Target:</span>{" "}
                        <span className="font-medium">{currentDay.target_volume.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Sent:</span>{" "}
                        <span className="font-medium">{currentDay.actual_volume.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Delivery:</span>{" "}
                        <span className="font-medium text-green-400">{currentDay.delivery_rate}%</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Reputation:</span>{" "}
                        <span className="font-medium">{currentDay.reputation_score}/100</span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button 
                        size="sm" 
                        onClick={() => updateDayStatus(currentDay.id, "completed")}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        Mark Complete
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => updateDayStatus(currentDay.id, "paused")}
                      >
                        <Pause className="h-4 w-4 mr-1" />
                        Pause
                      </Button>
                    </div>
                  </div>
                )}

                <ScrollArea className="h-[250px]">
                  <div className="space-y-2">
                    {domainData.map((day) => (
                      <div 
                        key={day.id}
                        className={`flex items-center justify-between p-3 border rounded-lg ${
                          day.status === "in_progress" ? "bg-blue-500/5 border-blue-500/30" :
                          day.status === "completed" ? "bg-green-500/5 border-green-500/30" :
                          day.status === "paused" ? "bg-yellow-500/5 border-yellow-500/30" :
                          ""
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-center min-w-[50px]">
                            <div className="text-xs text-muted-foreground">Day</div>
                            <div className="text-lg font-bold">{day.warmup_day}</div>
                          </div>
                          <div>
                            <div className="text-sm">
                              <span className="text-muted-foreground">Target:</span>{" "}
                              <span className="font-medium">{day.target_volume.toLocaleString()}</span>
                              {day.actual_volume > 0 && (
                                <span className="text-muted-foreground"> • Sent: {day.actual_volume.toLocaleString()}</span>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {format(new Date(day.scheduled_date), "MMM d, yyyy")}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {day.bounce_rate > 5 && (
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                          )}
                          <div className="text-right text-xs">
                            <div className={day.reputation_score >= 80 ? "text-green-400" : day.reputation_score >= 50 ? "text-yellow-400" : "text-red-400"}>
                              Rep: {day.reputation_score}
                            </div>
                            {day.bounce_rate > 0 && (
                              <div className="text-muted-foreground">
                                Bounce: {day.bounce_rate}%
                              </div>
                            )}
                          </div>
                          {getStatusBadge(day.status)}
                          {day.status === "pending" && (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => updateDayStatus(day.id, "in_progress")}
                            >
                              <Play className="h-3 w-3" />
                            </Button>
                          )}
                          {day.status === "paused" && (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => updateDayStatus(day.id, "in_progress")}
                            >
                              <Play className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          );
        })
      )}

      {/* Tips Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            Warmup Best Practices
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
              <span>Start with your most engaged subscribers who are likely to open and click</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
              <span>Monitor bounce rates closely - pause if bounces exceed 5%</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
              <span>Maintain consistent sending patterns - avoid sudden volume spikes</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
              <span>Use authentication (SPF, DKIM, DMARC) before starting warmup</span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
              <span>If reputation drops below 70, reduce volume by 50% for 2-3 days</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
