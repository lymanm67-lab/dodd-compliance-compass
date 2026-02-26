import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";
import {
  Bot, Play, CheckCircle2, XCircle, FileText,
  Mail, Share2, Loader2, Search, Megaphone,
  TrendingUp, Clock,
} from "lucide-react";
import { format } from "date-fns";

interface MarketingRun {
  id: string;
  started_at: string;
  completed_at: string | null;
  status: string;
  specialist: string;
  blog_post_id: string | null;
  email_campaign_id: string | null;
  social_media_pack: Record<string, unknown> | null;
  blog_topic: string | null;
  email_subject: string | null;
  emails_sent: number | null;
  error_message: string | null;
  created_at: string;
}

const SPECIALISTS = [
  {
    id: "marketing" as const,
    name: "Mara — Marketing",
    description: "Creates and sends targeted email campaigns to all audiences",
    icon: Mail,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
  },
  {
    id: "pr" as const,
    name: "Preston — PR",
    description: "Writes press releases, announcements, and thought leadership",
    icon: Megaphone,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
  },
  {
    id: "blog" as const,
    name: "Blake — Blog",
    description: "Publishes SEO-optimized articles with social media packs",
    icon: FileText,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
  },
  {
    id: "seo" as const,
    name: "Sierra — SEO",
    description: "Analyzes keywords, content gaps, and optimization opportunities",
    icon: Search,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
  },
] as const;

export default function MarketingAgentPage() {
  const queryClient = useQueryClient();
  const [expandedRun, setExpandedRun] = useState<string | null>(null);
  const [runningSpecialist, setRunningSpecialist] = useState<string | null>(null);

  const { data: runs, isLoading } = useQuery({
    queryKey: ["marketing-agent-runs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("marketing_agent_runs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data as unknown as MarketingRun[];
    },
  });

  const triggerMutation = useMutation({
    mutationFn: async (specialist: string) => {
      setRunningSpecialist(specialist);
      const res = await supabase.functions.invoke("weekly-marketing-agent", {
        body: { specialist, trigger: "manual" },
      });
      if (res.error) throw new Error(res.error.message);
      return res.data;
    },
    onSuccess: (data, specialist) => {
      const name = SPECIALISTS.find(s => s.id === specialist)?.name || specialist;
      toast.success(`${name} completed successfully!`);
      queryClient.invalidateQueries({ queryKey: ["marketing-agent-runs"] });
      setRunningSpecialist(null);
    },
    onError: (err) => {
      toast.error(`Agent failed: ${err.message}`);
      queryClient.invalidateQueries({ queryKey: ["marketing-agent-runs"] });
      setRunningSpecialist(null);
    },
  });

  const statusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />;
      case "failed": return <XCircle className="h-4 w-4 text-destructive" />;
      case "running": return <Loader2 className="h-4 w-4 animate-spin text-accent" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const specialistBadge = (specialist: string) => {
    const s = SPECIALISTS.find(sp => sp.id === specialist);
    if (!s) return <Badge variant="outline">{specialist}</Badge>;
    const Icon = s.icon;
    return (
      <Badge variant="outline" className={`gap-1 ${s.color}`}>
        <Icon className="h-3 w-3" />
        {s.name.split(" ")[0]}
      </Badge>
    );
  };

  const getRunsForSpecialist = (id: string) =>
    runs?.filter(r => r.specialist === id) || [];

  return (
    <>
      <Helmet>
        <title>AI Employees | FocusOS™</title>
      </Helmet>
      <div className="container mx-auto p-4 md:p-6 max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bot className="h-6 w-6 text-accent" />
            AI Employees
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Four AI specialists that auto-run every Monday at 9 AM ET. You can also trigger them manually.
          </p>
        </div>

        {/* Specialist Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SPECIALISTS.map((spec) => {
            const Icon = spec.icon;
            const specRuns = getRunsForSpecialist(spec.id);
            const lastRun = specRuns[0];
            const completedCount = specRuns.filter(r => r.status === "completed").length;
            const isRunning = runningSpecialist === spec.id;

            return (
              <Card key={spec.id} className="relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-1 h-full ${spec.bgColor.replace("/10", "")}`} />
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-lg ${spec.bgColor}`}>
                        <Icon className={`h-5 w-5 ${spec.color}`} />
                      </div>
                      <div>
                        <CardTitle className="text-base">{spec.name}</CardTitle>
                        <p className="text-xs text-muted-foreground mt-0.5">{spec.description}</p>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" />
                        {completedCount} runs
                      </span>
                      {lastRun && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(lastRun.started_at), "MMM d")}
                        </span>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 h-8"
                      disabled={isRunning}
                      onClick={() => triggerMutation.mutate(spec.id)}
                    >
                      {isRunning ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                      {isRunning ? "Running..." : "Run"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Run History */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Run History</h2>

          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}

          {!isLoading && (!runs || runs.length === 0) && (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Bot className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No runs yet. Click "Run" on any specialist to get started.</p>
              </CardContent>
            </Card>
          )}

          {runs?.map((run) => (
            <Card
              key={run.id}
              className="cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => setExpandedRun(expandedRun === run.id ? null : run.id)}
            >
              <CardContent className="py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {statusIcon(run.status)}
                    <div>
                      <p className="font-medium text-sm">{run.blog_topic || "Agent Run"}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(run.started_at), "MMM d, yyyy 'at' h:mm a")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {specialistBadge(run.specialist)}
                    {run.emails_sent != null && run.emails_sent > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        <Mail className="h-3 w-3 mr-1" />{run.emails_sent}
                      </Badge>
                    )}
                    <Badge variant={run.status === "completed" ? "default" : run.status === "failed" ? "destructive" : "secondary"}>
                      {run.status}
                    </Badge>
                  </div>
                </div>

                {expandedRun === run.id && (
                  <div className="mt-4 space-y-3">
                    <Separator />
                    {run.error_message && (
                      <p className="text-sm text-destructive">{run.error_message}</p>
                    )}
                    {run.email_subject && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">Email Subject:</span>{" "}
                        <span className="font-medium">{run.email_subject}</span>
                      </div>
                    )}
                    {run.social_media_pack && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium flex items-center gap-1">
                          <Share2 className="h-3.5 w-3.5" /> Output
                        </p>
                        {/* Social pack for blog/PR */}
                        {(run.social_media_pack as Record<string, string>).linkedin && (
                          <>
                            {(["linkedin", "twitter", "facebook"] as const).map((platform) => {
                              const text = (run.social_media_pack as Record<string, string>)?.[platform];
                              if (!text) return null;
                              return (
                                <div key={platform} className="bg-muted/50 p-3 rounded text-xs">
                                  <div className="flex items-center justify-between mb-1">
                                    <p className="font-medium text-muted-foreground capitalize">{platform === "twitter" ? "𝕏 / Twitter" : platform}</p>
                                    <div className="flex gap-1">
                                      <Button variant="ghost" size="sm" className="h-6 text-[10px] px-2" onClick={() => { navigator.clipboard.writeText(text); toast.success(`${platform} post copied!`); }}>Copy</Button>
                                      <Button variant="outline" size="sm" className="h-6 text-[10px] px-2 gap-1" onClick={() => {
                                        const shareUrl = platform === "linkedin"
                                          ? `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent("https://focusosapp.com")}`
                                          : platform === "twitter"
                                          ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`
                                          : `https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(text)}`;
                                        window.open(shareUrl, "_blank", "width=600,height=400");
                                      }}><Share2 className="h-3 w-3" /> Share</Button>
                                    </div>
                                  </div>
                                  <p className="whitespace-pre-wrap">{text}</p>
                                </div>
                              );
                            })}
                          </>
                        )}
                        {/* SEO output */}
                        {(run.social_media_pack as Record<string, unknown>).summary && (
                          <div className="bg-muted/50 p-3 rounded text-xs">
                            <p className="font-medium text-muted-foreground mb-1">SEO Summary</p>
                            <p className="whitespace-pre-wrap">{(run.social_media_pack as Record<string, string>).summary}</p>
                          </div>
                        )}
                        {(run.social_media_pack as Record<string, unknown>).keyword_opportunities && (
                          <div className="bg-muted/50 p-3 rounded text-xs">
                            <p className="font-medium text-muted-foreground mb-1">Keyword Opportunities</p>
                            <div className="space-y-1 mt-1">
                              {((run.social_media_pack as Record<string, { keyword: string; priority: string; difficulty: string }[]>).keyword_opportunities || []).map((kw, i) => (
                                <div key={i} className="flex items-center gap-2">
                                  <Badge variant="outline" className="text-[10px]">{kw.priority}</Badge>
                                  <span>{kw.keyword}</span>
                                  <span className="text-muted-foreground">({kw.difficulty})</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    {run.completed_at && (
                      <p className="text-xs text-muted-foreground">
                        Completed: {format(new Date(run.completed_at), "MMM d, yyyy 'at' h:mm a")}
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
