import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Star, TrendingUp, Mail, MousePointer, Eye, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ScoredLead {
  id: string;
  email: string;
  segment: string;
  opens_count: number;
  clicks_count: number;
  page_visits: number;
  lead_score: number;
  last_activity_at: string | null;
  converted_at: string | null;
}

const SCORING_RULES = {
  email_open: 5,
  email_click: 15,
  page_visit: 10,
  snapshot_start: 25,
  signup: 50,
};

export function LeadScoringSystem() {
  const [leads, setLeads] = useState<ScoredLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const { toast } = useToast();

  const fetchLeads = async () => {
    const { data, error } = await supabase
      .from("lead_behavior_segments")
      .select("*")
      .order("lead_score", { ascending: false })
      .limit(50);

    if (!error && data) {
      setLeads(data as ScoredLead[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const recalculateScores = async () => {
    setRecalculating(true);
    
    try {
      // Fetch all leads and recalculate scores
      const { data: allLeads, error } = await supabase
        .from("lead_behavior_segments")
        .select("*");

      if (error) throw error;

      // Update each lead's score
      for (const lead of allLeads || []) {
        const newScore = 
          (lead.opens_count || 0) * SCORING_RULES.email_open +
          (lead.clicks_count || 0) * SCORING_RULES.email_click +
          (lead.page_visits || 0) * SCORING_RULES.page_visit +
          (lead.converted_at ? SCORING_RULES.signup : 0);

        await supabase
          .from("lead_behavior_segments")
          .update({ 
            lead_score: newScore,
            last_activity_at: new Date().toISOString()
          })
          .eq("id", lead.id);
      }

      toast({
        title: "Scores Recalculated",
        description: `Updated scores for ${allLeads?.length || 0} leads`,
      });

      await fetchLeads();
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to recalculate scores",
        variant: "destructive",
      });
    }
    
    setRecalculating(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 50) return "text-yellow-500";
    if (score >= 25) return "text-orange-500";
    return "text-muted-foreground";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return { label: "Hot Lead 🔥", variant: "default" as const };
    if (score >= 50) return { label: "Warm Lead", variant: "secondary" as const };
    if (score >= 25) return { label: "Engaged", variant: "outline" as const };
    return { label: "Cold", variant: "outline" as const };
  };

  const hotLeads = leads.filter(l => l.lead_score >= 80).length;
  const warmLeads = leads.filter(l => l.lead_score >= 50 && l.lead_score < 80).length;
  const engagedLeads = leads.filter(l => l.lead_score >= 25 && l.lead_score < 50).length;

  return (
    <div className="space-y-6">
      {/* Scoring Rules */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-500" />
            Lead Scoring Rules
          </CardTitle>
          <CardDescription>
            Points assigned for each engagement action
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <Mail className="h-5 w-5 mx-auto mb-1 text-blue-500" />
              <div className="text-lg font-bold">+{SCORING_RULES.email_open}</div>
              <div className="text-xs text-muted-foreground">Email Open</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <MousePointer className="h-5 w-5 mx-auto mb-1 text-purple-500" />
              <div className="text-lg font-bold">+{SCORING_RULES.email_click}</div>
              <div className="text-xs text-muted-foreground">Email Click</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <Eye className="h-5 w-5 mx-auto mb-1 text-green-500" />
              <div className="text-lg font-bold">+{SCORING_RULES.page_visit}</div>
              <div className="text-xs text-muted-foreground">Page Visit</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <TrendingUp className="h-5 w-5 mx-auto mb-1 text-orange-500" />
              <div className="text-lg font-bold">+{SCORING_RULES.snapshot_start}</div>
              <div className="text-xs text-muted-foreground">Snapshot Start</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <Star className="h-5 w-5 mx-auto mb-1 text-yellow-500" />
              <div className="text-lg font-bold">+{SCORING_RULES.signup}</div>
              <div className="text-xs text-muted-foreground">Signup</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Score Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-green-500/30 bg-green-500/5">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-green-500">{hotLeads}</div>
            <div className="text-sm text-muted-foreground">Hot Leads (80+ pts) 🔥</div>
          </CardContent>
        </Card>
        <Card className="border-yellow-500/30 bg-yellow-500/5">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-yellow-500">{warmLeads}</div>
            <div className="text-sm text-muted-foreground">Warm Leads (50-79 pts)</div>
          </CardContent>
        </Card>
        <Card className="border-orange-500/30 bg-orange-500/5">
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-orange-500">{engagedLeads}</div>
            <div className="text-sm text-muted-foreground">Engaged (25-49 pts)</div>
          </CardContent>
        </Card>
      </div>

      {/* Lead List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Scored Leads</CardTitle>
            <CardDescription>Top 50 leads by engagement score</CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={recalculateScores}
            disabled={recalculating}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${recalculating ? 'animate-spin' : ''}`} />
            Recalculate
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading leads...</div>
          ) : leads.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No leads tracked yet</div>
          ) : (
            <ScrollArea className="h-[400px]">
              <div className="space-y-3">
                {leads.map((lead) => {
                  const badge = getScoreBadge(lead.lead_score);
                  return (
                    <div 
                      key={lead.id} 
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{lead.email}</span>
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                          {lead.converted_at && (
                            <Badge className="bg-green-500">Converted</Badge>
                          )}
                        </div>
                        <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                          <span>📧 {lead.opens_count || 0} opens</span>
                          <span>🖱️ {lead.clicks_count || 0} clicks</span>
                          <span>👁️ {lead.page_visits || 0} visits</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getScoreColor(lead.lead_score)}`}>
                          {lead.lead_score}
                        </div>
                        <div className="text-xs text-muted-foreground">points</div>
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
