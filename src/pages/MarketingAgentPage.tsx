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
  Bot, Play, Clock, CheckCircle2, XCircle, FileText,
  Mail, Share2, Loader2, Calendar, TrendingUp,
} from "lucide-react";
import { format } from "date-fns";

interface MarketingRun {
  id: string;
  started_at: string;
  completed_at: string | null;
  status: string;
  blog_post_id: string | null;
  email_campaign_id: string | null;
  social_media_pack: { linkedin?: string; twitter?: string; facebook?: string } | null;
  blog_topic: string | null;
  email_subject: string | null;
  emails_sent: number | null;
  error_message: string | null;
  created_at: string;
}

export default function MarketingAgentPage() {
  const queryClient = useQueryClient();
  const [expandedRun, setExpandedRun] = useState<string | null>(null);

  const { data: runs, isLoading } = useQuery({
    queryKey: ["marketing-agent-runs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("marketing_agent_runs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data as unknown as MarketingRun[];
    },
  });

  const triggerMutation = useMutation({
    mutationFn: async () => {
      const res = await supabase.functions.invoke("weekly-marketing-agent", {
        body: { trigger: "manual" },
      });
      if (res.error) throw new Error(res.error.message);
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(`Marketing agent completed! Blog: "${data.blog_title}", ${data.emails_sent} emails sent.`);
      queryClient.invalidateQueries({ queryKey: ["marketing-agent-runs"] });
    },
    onError: (err) => {
      toast.error(`Marketing agent failed: ${err.message}`);
      queryClient.invalidateQueries({ queryKey: ["marketing-agent-runs"] });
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

  return (
    <>
      <Helmet>
        <title>Marketing Agent | FocusOS™</title>
      </Helmet>
      <div className="container mx-auto p-4 md:p-6 max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Bot className="h-6 w-6 text-accent" />
              Weekly Marketing Agent
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Auto-generates blog posts, email campaigns, and social media content every Monday at 9 AM ET.
            </p>
          </div>
          <Button
            onClick={() => triggerMutation.mutate()}
            disabled={triggerMutation.isPending}
            className="gap-2"
          >
            {triggerMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Run Now
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-4 pb-4 flex items-center gap-3">
              <FileText className="h-8 w-8 text-accent/70" />
              <div>
                <p className="text-2xl font-bold">{runs?.filter(r => r.status === "completed").length || 0}</p>
                <p className="text-xs text-muted-foreground">Blog Posts Created</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-4 flex items-center gap-3">
              <Mail className="h-8 w-8 text-accent/70" />
              <div>
                <p className="text-2xl font-bold">
                  {runs?.reduce((sum, r) => sum + (r.emails_sent || 0), 0) || 0}
                </p>
                <p className="text-xs text-muted-foreground">Total Emails Sent</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-4 flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-accent/70" />
              <div>
                <p className="text-2xl font-bold">{runs?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Total Runs</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Schedule info */}
        <Card className="bg-muted/30">
          <CardContent className="py-3 flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              Next scheduled run: <span className="font-medium text-foreground">Monday 9:00 AM ET</span>
            </span>
            <span className="text-muted-foreground mx-2">•</span>
            <span className="text-muted-foreground">
              Channels: <Badge variant="outline" className="text-xs mx-0.5">Blog</Badge>
              <Badge variant="outline" className="text-xs mx-0.5">Email</Badge>
              <Badge variant="outline" className="text-xs mx-0.5">Social</Badge>
            </span>
          </CardContent>
        </Card>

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
                <p>No runs yet. Click "Run Now" to trigger the first marketing cycle.</p>
              </CardContent>
            </Card>
          )}

          {runs?.map((run) => (
            <Card
              key={run.id}
              className="cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => setExpandedRun(expandedRun === run.id ? null : run.id)}
            >
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {statusIcon(run.status)}
                    <div>
                      <p className="font-medium text-sm">{run.blog_topic || "Marketing Run"}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(run.started_at), "MMM d, yyyy 'at' h:mm a")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {run.emails_sent != null && run.emails_sent > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        <Mail className="h-3 w-3 mr-1" />{run.emails_sent} sent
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
                          <Share2 className="h-3.5 w-3.5" /> Social Media Pack
                        </p>
                        {run.social_media_pack.linkedin && (
                          <div className="bg-muted/50 p-3 rounded text-xs">
                            <p className="font-medium text-muted-foreground mb-1">LinkedIn</p>
                            <p className="whitespace-pre-wrap">{run.social_media_pack.linkedin}</p>
                          </div>
                        )}
                        {run.social_media_pack.twitter && (
                          <div className="bg-muted/50 p-3 rounded text-xs">
                            <p className="font-medium text-muted-foreground mb-1">X / Twitter</p>
                            <p className="whitespace-pre-wrap">{run.social_media_pack.twitter}</p>
                          </div>
                        )}
                        {run.social_media_pack.facebook && (
                          <div className="bg-muted/50 p-3 rounded text-xs">
                            <p className="font-medium text-muted-foreground mb-1">Facebook</p>
                            <p className="whitespace-pre-wrap">{run.social_media_pack.facebook}</p>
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
