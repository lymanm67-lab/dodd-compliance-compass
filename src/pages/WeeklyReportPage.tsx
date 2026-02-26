import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Bot, Mail, Megaphone, FileText, Search,
  CalendarDays, CheckCircle2, XCircle, TrendingUp,
  Loader2, BarChart3,
} from "lucide-react";
import { format, startOfWeek, endOfWeek, subWeeks, isWithinInterval } from "date-fns";

interface AgentRun {
  id: string;
  started_at: string;
  completed_at: string | null;
  status: string;
  specialist: string;
  blog_topic: string | null;
  email_subject: string | null;
  emails_sent: number | null;
  social_media_pack: Record<string, unknown> | null;
  error_message: string | null;
}

const AGENT_META: Record<string, { name: string; icon: typeof Mail; color: string; bgColor: string }> = {
  marketing: { name: "Mara", icon: Mail, color: "text-blue-400", bgColor: "bg-blue-500/10" },
  pr: { name: "Preston", icon: Megaphone, color: "text-purple-400", bgColor: "bg-purple-500/10" },
  blog: { name: "Blake", icon: FileText, color: "text-emerald-400", bgColor: "bg-emerald-500/10" },
  seo: { name: "Sierra", icon: Search, color: "text-amber-400", bgColor: "bg-amber-500/10" },
};

function getWeekRanges(count: number) {
  const weeks: { start: Date; end: Date; label: string }[] = [];
  for (let i = 0; i < count; i++) {
    const ref = subWeeks(new Date(), i);
    const start = startOfWeek(ref, { weekStartsOn: 1 });
    const end = endOfWeek(ref, { weekStartsOn: 1 });
    weeks.push({
      start,
      end,
      label: i === 0
        ? "This Week"
        : i === 1
        ? "Last Week"
        : `Week of ${format(start, "MMM d")}`,
    });
  }
  return weeks;
}

export default function WeeklyReportPage() {
  const { data: runs, isLoading } = useQuery({
    queryKey: ["weekly-report-runs"],
    queryFn: async () => {
      const since = subWeeks(new Date(), 8).toISOString();
      const { data, error } = await supabase
        .from("marketing_agent_runs")
        .select("*")
        .gte("started_at", since)
        .order("started_at", { ascending: false });
      if (error) throw error;
      return data as unknown as AgentRun[];
    },
  });

  const weeks = getWeekRanges(8);

  return (
    <>
      <Helmet>
        <title>Weekly Team Report | FocusOS™</title>
        <meta name="description" content="Weekly summary of AI employee output across marketing, PR, blog, and SEO." />
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-5xl space-y-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-accent" />
            Weekly Team Report
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            What your AI employees accomplished each week.
          </p>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {!isLoading && weeks.map((week) => {
          const weekRuns = (runs || []).filter((r) =>
            isWithinInterval(new Date(r.started_at), { start: week.start, end: week.end })
          );
          const completed = weekRuns.filter((r) => r.status === "completed");
          const failed = weekRuns.filter((r) => r.status === "failed");
          const totalEmails = weekRuns.reduce((sum, r) => sum + (r.emails_sent || 0), 0);

          if (weekRuns.length === 0) return null;

          return (
            <Card key={week.label}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CalendarDays className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <CardTitle className="text-lg">{week.label}</CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {format(week.start, "MMM d")} – {format(week.end, "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      {completed.length}
                    </span>
                    {failed.length > 0 && (
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <XCircle className="h-4 w-4 text-destructive" />
                        {failed.length}
                      </span>
                    )}
                    {totalEmails > 0 && (
                      <Badge variant="secondary" className="gap-1">
                        <Mail className="h-3 w-3" />
                        {totalEmails} sent
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Per-agent breakdown */}
                {Object.entries(AGENT_META).map(([key, meta]) => {
                  const agentRuns = weekRuns.filter((r) => r.specialist === key);
                  if (agentRuns.length === 0) return null;
                  const Icon = meta.icon;

                  return (
                    <div key={key}>
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`p-1.5 rounded ${meta.bgColor}`}>
                          <Icon className={`h-3.5 w-3.5 ${meta.color}`} />
                        </div>
                        <span className="font-semibold text-sm">{meta.name}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {agentRuns.filter((r) => r.status === "completed").length}/{agentRuns.length} completed
                        </Badge>
                      </div>
                      <div className="ml-9 space-y-1.5">
                        {agentRuns.map((run) => (
                          <div key={run.id} className="flex items-start gap-2 text-sm">
                            {run.status === "completed" ? (
                              <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 text-emerald-500 shrink-0" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5 mt-0.5 text-destructive shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-foreground truncate">
                                {run.blog_topic || run.email_subject || `${meta.name} run`}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(run.started_at), "EEE, MMM d 'at' h:mm a")}
                                {run.emails_sent ? ` · ${run.emails_sent} emails` : ""}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {/* Summary stats row */}
                <Separator />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {Object.entries(AGENT_META).map(([key, meta]) => {
                    const count = weekRuns.filter((r) => r.specialist === key && r.status === "completed").length;
                    const Icon = meta.icon;
                    return (
                      <div key={key} className="flex items-center gap-2 text-sm">
                        <Icon className={`h-4 w-4 ${meta.color}`} />
                        <span className="text-muted-foreground">{meta.name}:</span>
                        <span className="font-semibold">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {!isLoading && (!runs || runs.length === 0) && (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              <Bot className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No agent activity yet. Reports will appear after the first Monday run.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
