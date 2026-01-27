import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { Brain, TrendingUp, Target, RefreshCw, Sparkles, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format, differenceInDays, addDays } from "date-fns";

interface PredictiveLead {
  id: string;
  email: string;
  segment: string;
  lead_score: number;
  predictive_score: number;
  conversion_probability: number;
  engagement_velocity: number;
  days_since_first_activity: number;
  predicted_convert_date: string | null;
  opens_count: number;
  clicks_count: number;
  page_visits: number;
  first_open_at: string | null;
  last_activity_at: string | null;
  converted_at: string | null;
}

// Predictive model weights based on typical B2B conversion patterns
const PREDICTION_WEIGHTS = {
  recency: 0.30,      // How recent is last activity
  frequency: 0.25,    // How often they engage
  depth: 0.25,        // Clicks vs opens (deeper engagement)
  velocity: 0.20,     // Engagement acceleration
};

export function PredictiveLeadScoring() {
  const [leads, setLeads] = useState<PredictiveLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const { toast } = useToast();

  const fetchLeads = async () => {
    const { data, error } = await supabase
      .from("lead_behavior_segments")
      .select("*")
      .is("converted_at", null)
      .order("predictive_score", { ascending: false })
      .limit(50);

    if (!error && data) {
      setLeads(data as PredictiveLead[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const calculatePredictiveScores = async () => {
    setCalculating(true);

    try {
      const { data: allLeads, error } = await supabase
        .from("lead_behavior_segments")
        .select("*")
        .is("converted_at", null);

      if (error) throw error;

      for (const lead of allLeads || []) {
        // Calculate recency score (0-100)
        const lastActivity = lead.last_activity_at ? new Date(lead.last_activity_at) : new Date();
        const daysSinceActivity = differenceInDays(new Date(), lastActivity);
        const recencyScore = Math.max(0, 100 - (daysSinceActivity * 5)); // Decays 5 pts/day

        // Calculate frequency score (0-100)
        const totalEngagements = (lead.opens_count || 0) + (lead.clicks_count || 0) + (lead.page_visits || 0);
        const frequencyScore = Math.min(100, totalEngagements * 8);

        // Calculate depth score (0-100) - clicks are deeper than opens
        const opens = lead.opens_count || 0;
        const clicks = lead.clicks_count || 0;
        const depthRatio = opens > 0 ? (clicks / opens) : 0;
        const depthScore = Math.min(100, depthRatio * 200 + (lead.page_visits || 0) * 15);

        // Calculate velocity (engagement acceleration)
        const firstActivity = lead.first_open_at ? new Date(lead.first_open_at) : null;
        const daysActive = firstActivity ? Math.max(1, differenceInDays(new Date(), firstActivity)) : 1;
        const engagementsPerDay = totalEngagements / daysActive;
        const velocityScore = Math.min(100, engagementsPerDay * 50);

        // Weighted predictive score
        const predictiveScore = 
          recencyScore * PREDICTION_WEIGHTS.recency +
          frequencyScore * PREDICTION_WEIGHTS.frequency +
          depthScore * PREDICTION_WEIGHTS.depth +
          velocityScore * PREDICTION_WEIGHTS.velocity;

        // Convert to probability (sigmoid function for smooth 0-1 range)
        const probability = 1 / (1 + Math.exp(-0.08 * (predictiveScore - 50)));

        // Estimate days to conversion based on velocity
        const estimatedDaysToConvert = Math.max(1, Math.round(30 / (probability * 2 + 0.1)));
        const predictedDate = addDays(new Date(), estimatedDaysToConvert);

        await supabase
          .from("lead_behavior_segments")
          .update({
            predictive_score: Math.round(predictiveScore * 100) / 100,
            conversion_probability: Math.round(probability * 10000) / 10000,
            engagement_velocity: Math.round(velocityScore * 100) / 100,
            days_since_first_activity: daysActive,
            predicted_convert_date: probability > 0.3 ? format(predictedDate, "yyyy-MM-dd") : null,
          })
          .eq("id", lead.id);
      }

      toast({
        title: "Predictions Updated",
        description: `Calculated scores for ${allLeads?.length || 0} leads`,
      });

      await fetchLeads();
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to calculate predictions",
        variant: "destructive",
      });
    }

    setCalculating(false);
  };

  const getProbabilityColor = (prob: number) => {
    if (prob >= 0.7) return "text-green-500";
    if (prob >= 0.4) return "text-yellow-500";
    if (prob >= 0.2) return "text-orange-500";
    return "text-muted-foreground";
  };

  const getProbabilityBadge = (prob: number) => {
    if (prob >= 0.7) return { label: "Very Likely", variant: "default" as const };
    if (prob >= 0.4) return { label: "Likely", variant: "secondary" as const };
    if (prob >= 0.2) return { label: "Possible", variant: "outline" as const };
    return { label: "Unlikely", variant: "outline" as const };
  };

  const veryLikely = leads.filter(l => (l.conversion_probability || 0) >= 0.7).length;
  const likely = leads.filter(l => (l.conversion_probability || 0) >= 0.4 && (l.conversion_probability || 0) < 0.7).length;
  const possible = leads.filter(l => (l.conversion_probability || 0) >= 0.2 && (l.conversion_probability || 0) < 0.4).length;

  return (
    <div className="space-y-6">
      {/* Model Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-500" />
            Predictive Model Weights
          </CardTitle>
          <CardDescription>
            AI-powered scoring based on engagement patterns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-lg font-bold text-blue-400">{(PREDICTION_WEIGHTS.recency * 100).toFixed(0)}%</div>
              <div className="text-xs text-muted-foreground">Recency</div>
              <div className="text-[10px] text-muted-foreground mt-1">Last activity timing</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-lg font-bold text-green-400">{(PREDICTION_WEIGHTS.frequency * 100).toFixed(0)}%</div>
              <div className="text-xs text-muted-foreground">Frequency</div>
              <div className="text-[10px] text-muted-foreground mt-1">Total engagements</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-lg font-bold text-purple-400">{(PREDICTION_WEIGHTS.depth * 100).toFixed(0)}%</div>
              <div className="text-xs text-muted-foreground">Depth</div>
              <div className="text-[10px] text-muted-foreground mt-1">Click-to-open ratio</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-lg font-bold text-orange-400">{(PREDICTION_WEIGHTS.velocity * 100).toFixed(0)}%</div>
              <div className="text-xs text-muted-foreground">Velocity</div>
              <div className="text-[10px] text-muted-foreground mt-1">Engagement speed</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Prediction Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-green-500/30 bg-green-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-green-500" />
              <div className="text-3xl font-bold text-green-500">{veryLikely}</div>
            </div>
            <div className="text-sm text-muted-foreground">Very Likely (70%+)</div>
            <div className="text-xs text-green-400 mt-1">High priority for outreach</div>
          </CardContent>
        </Card>
        <Card className="border-yellow-500/30 bg-yellow-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-yellow-500" />
              <div className="text-3xl font-bold text-yellow-500">{likely}</div>
            </div>
            <div className="text-sm text-muted-foreground">Likely (40-69%)</div>
            <div className="text-xs text-yellow-400 mt-1">Nurture with content</div>
          </CardContent>
        </Card>
        <Card className="border-orange-500/30 bg-orange-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-orange-500" />
              <div className="text-3xl font-bold text-orange-500">{possible}</div>
            </div>
            <div className="text-sm text-muted-foreground">Possible (20-39%)</div>
            <div className="text-xs text-orange-400 mt-1">Keep engaged</div>
          </CardContent>
        </Card>
      </div>

      {/* Lead Predictions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Conversion Predictions</CardTitle>
            <CardDescription>Top 50 unconverted leads ranked by likelihood</CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={calculatePredictiveScores}
            disabled={calculating}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${calculating ? 'animate-spin' : ''}`} />
            Recalculate
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading predictions...</div>
          ) : leads.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No unconverted leads found</div>
          ) : (
            <ScrollArea className="h-[400px]">
              <div className="space-y-3">
                {leads.map((lead) => {
                  const badge = getProbabilityBadge(lead.conversion_probability || 0);
                  const prob = (lead.conversion_probability || 0) * 100;
                  return (
                    <div 
                      key={lead.id} 
                      className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{lead.email}</span>
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                        </div>
                        <div className={`text-xl font-bold ${getProbabilityColor(lead.conversion_probability || 0)}`}>
                          {prob.toFixed(1)}%
                        </div>
                      </div>
                      
                      <Progress value={prob} className="h-2 mb-3" />
                      
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs text-muted-foreground">
                        <div>
                          <span className="block text-[10px] uppercase">Score</span>
                          <span className="font-medium text-foreground">{(lead.predictive_score || 0).toFixed(1)}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase">Velocity</span>
                          <span className="font-medium text-foreground">{(lead.engagement_velocity || 0).toFixed(1)}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase">Days Active</span>
                          <span className="font-medium text-foreground">{lead.days_since_first_activity || 0}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] uppercase">Engagements</span>
                          <span className="font-medium text-foreground">
                            {(lead.opens_count || 0) + (lead.clicks_count || 0) + (lead.page_visits || 0)}
                          </span>
                        </div>
                        {lead.predicted_convert_date && (
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span className="font-medium text-foreground">
                              ~{format(new Date(lead.predicted_convert_date), "MMM d")}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
