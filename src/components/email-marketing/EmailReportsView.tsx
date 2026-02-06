import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmailCampaign } from "@/hooks/useEmailCampaigns";
import {
  BarChart3, Mail, Eye, MousePointer, AlertTriangle,
  TrendingUp, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

interface EmailReportsViewProps {
  campaigns: EmailCampaign[];
}

export function EmailReportsView({ campaigns }: EmailReportsViewProps) {
  const sentCampaigns = campaigns.filter(c => c.status === "sent");
  const totalSent = sentCampaigns.reduce((s, c) => s + c.total_sent, 0);
  const totalOpened = sentCampaigns.reduce((s, c) => s + c.total_opened, 0);
  const totalClicked = sentCampaigns.reduce((s, c) => s + c.total_clicked, 0);
  const totalBounced = sentCampaigns.reduce((s, c) => s + c.total_bounced, 0);
  const avgOpen = totalSent > 0 ? Math.round((totalOpened / totalSent) * 100) : 0;
  const avgClick = totalSent > 0 ? Math.round((totalClicked / totalSent) * 100) : 0;
  const avgBounce = totalSent > 0 ? Math.round((totalBounced / totalSent) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          Campaign Reports
        </h2>
        <p className="text-sm text-muted-foreground">Track performance across all campaigns</p>
      </div>

      {/* Aggregate metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          label="Total Emails Sent"
          value={totalSent.toLocaleString()}
          icon={<Mail className="h-4 w-4" />}
          color="text-primary"
        />
        <MetricCard
          label="Avg Open Rate"
          value={`${avgOpen}%`}
          icon={<Eye className="h-4 w-4" />}
          color="text-green-500"
          benchmark="Industry avg: 21%"
          isAbove={avgOpen >= 21}
        />
        <MetricCard
          label="Avg Click Rate"
          value={`${avgClick}%`}
          icon={<MousePointer className="h-4 w-4" />}
          color="text-blue-500"
          benchmark="Industry avg: 2.6%"
          isAbove={avgClick >= 2.6}
        />
        <MetricCard
          label="Bounce Rate"
          value={`${avgBounce}%`}
          icon={<AlertTriangle className="h-4 w-4" />}
          color="text-destructive"
          benchmark="Keep below 2%"
          isAbove={avgBounce <= 2}
        />
      </div>

      {/* Campaign performance table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Campaign Performance</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[400px]">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground border-b bg-muted/30 sticky top-0">
                <tr>
                  <th className="text-left p-3">Campaign</th>
                  <th className="text-left p-3">Sent</th>
                  <th className="text-left p-3">Opened</th>
                  <th className="text-left p-3">Clicked</th>
                  <th className="text-left p-3">Bounced</th>
                  <th className="text-left p-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {sentCampaigns.map(c => {
                  const openRate = c.total_sent > 0 ? Math.round((c.total_opened / c.total_sent) * 100) : 0;
                  const clickRate = c.total_sent > 0 ? Math.round((c.total_clicked / c.total_sent) * 100) : 0;
                  return (
                    <tr key={c.id} className="hover:bg-muted/30">
                      <td className="p-3">
                        <div className="font-medium">{c.name}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-[200px]">{c.subject}</div>
                      </td>
                      <td className="p-3 font-medium">{c.total_sent}</td>
                      <td className="p-3">
                        <span className="font-medium">{openRate}%</span>
                        <span className="text-xs text-muted-foreground ml-1">({c.total_opened})</span>
                      </td>
                      <td className="p-3">
                        <span className="font-medium">{clickRate}%</span>
                        <span className="text-xs text-muted-foreground ml-1">({c.total_clicked})</span>
                      </td>
                      <td className="p-3">
                        <span className={c.total_bounced > 0 ? "text-destructive font-medium" : "text-muted-foreground"}>
                          {c.total_bounced}
                        </span>
                      </td>
                      <td className="p-3 text-xs text-muted-foreground">
                        {c.sent_at ? format(new Date(c.sent_at), "MMM d, yyyy") : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {sentCampaigns.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <BarChart3 className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No sent campaigns to report on yet</p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ label, value, icon, color, benchmark, isAbove }: {
  label: string; value: string; icon: React.ReactNode; color: string;
  benchmark?: string; isAbove?: boolean;
}) {
  return (
    <Card>
      <CardContent className="pt-5 pb-4">
        <div className="flex items-center gap-2 mb-2">
          <span className={color}>{icon}</span>
          <span className="text-xs text-muted-foreground">{label}</span>
        </div>
        <div className="text-2xl font-bold">{value}</div>
        {benchmark && (
          <div className="flex items-center gap-1 mt-1">
            {isAbove ? (
              <ArrowUpRight className="h-3 w-3 text-green-500" />
            ) : (
              <ArrowDownRight className="h-3 w-3 text-destructive" />
            )}
            <span className="text-[10px] text-muted-foreground">{benchmark}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
