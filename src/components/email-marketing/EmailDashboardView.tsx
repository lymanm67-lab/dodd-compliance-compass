import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmailCampaign } from "@/hooks/useEmailCampaigns";
import { EmailContact } from "@/hooks/useEmailContacts";
import { EmailAutomation } from "@/hooks/useEmailAutomations";
import {
  Send, Users, Workflow, Mail, TrendingUp,
  Eye, MousePointer, AlertTriangle, Plus, ArrowRight,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDistanceToNow } from "date-fns";
import { EmailMarketingView } from "./EmailMarketingSidebar";

interface EmailDashboardViewProps {
  campaigns: EmailCampaign[];
  contacts: EmailContact[];
  automations: EmailAutomation[];
  onNavigate: (view: EmailMarketingView) => void;
  onNewCampaign: () => void;
}

export function EmailDashboardView({
  campaigns,
  contacts,
  automations,
  onNavigate,
  onNewCampaign,
}: EmailDashboardViewProps) {
  const sentCampaigns = campaigns.filter(c => c.status === "sent");
  const totalSent = sentCampaigns.reduce((sum, c) => sum + c.total_sent, 0);
  const totalOpened = sentCampaigns.reduce((sum, c) => sum + c.total_opened, 0);
  const totalClicked = sentCampaigns.reduce((sum, c) => sum + c.total_clicked, 0);
  const avgOpenRate = totalSent > 0 ? Math.round((totalOpened / totalSent) * 100) : 0;
  const avgClickRate = totalSent > 0 ? Math.round((totalClicked / totalSent) * 100) : 0;
  const activeContacts = contacts.filter(c => c.status === "active").length;
  const activeAutomations = automations.filter(a => a.status === "active").length;

  const recentCampaigns = campaigns.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Hero metrics row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          icon={<Mail className="h-5 w-5" />}
          label="Total Sent"
          value={totalSent.toLocaleString()}
          color="text-primary"
          bgColor="bg-primary/10"
        />
        <MetricCard
          icon={<Eye className="h-5 w-5" />}
          label="Avg Open Rate"
          value={`${avgOpenRate}%`}
          color="text-green-500"
          bgColor="bg-green-500/10"
        />
        <MetricCard
          icon={<MousePointer className="h-5 w-5" />}
          label="Avg Click Rate"
          value={`${avgClickRate}%`}
          color="text-blue-500"
          bgColor="bg-blue-500/10"
        />
        <MetricCard
          icon={<Users className="h-5 w-5" />}
          label="Active Contacts"
          value={activeContacts.toLocaleString()}
          color="text-purple-500"
          bgColor="bg-purple-500/10"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Campaigns */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-semibold">Recent Campaigns</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => onNavigate("campaigns")}>
                View All <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </CardHeader>
            <CardContent>
              {recentCampaigns.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Send className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-medium">No campaigns yet</p>
                  <Button size="sm" className="mt-3" onClick={onNewCampaign}>
                    <Plus className="h-3 w-3 mr-1" /> Create First Campaign
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {recentCampaigns.map(c => {
                    const openRate = c.total_sent > 0 ? Math.round((c.total_opened / c.total_sent) * 100) : 0;
                    return (
                      <div key={c.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          c.status === "sent" ? "bg-green-500" :
                          c.status === "draft" ? "bg-muted-foreground" :
                          c.status === "sending" ? "bg-yellow-500" : "bg-destructive"
                        }`} />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">{c.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                          </div>
                        </div>
                        {c.status === "sent" && (
                          <div className="text-right text-xs">
                            <div className="font-medium">{openRate}% opened</div>
                            <div className="text-muted-foreground">{c.total_sent} sent</div>
                          </div>
                        )}
                        <Badge
                          className={`text-[10px] ${
                            c.status === "sent" ? "bg-green-500/10 text-green-500" :
                            c.status === "draft" ? "bg-muted text-muted-foreground" :
                            c.status === "sending" ? "bg-yellow-500/10 text-yellow-500" :
                            "bg-destructive/10 text-destructive"
                          }`}
                        >
                          {c.status}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions + Automations */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full justify-start overflow-hidden" size="sm" onClick={onNewCampaign}>
                <Plus className="h-4 w-4 mr-2 flex-shrink-0" /> <span className="truncate">New Campaign</span>
              </Button>
              <Button variant="outline" className="w-full justify-start overflow-hidden" size="sm" onClick={() => onNavigate("contacts")}>
                <Users className="h-4 w-4 mr-2 flex-shrink-0" /> <span className="truncate">Import Contacts</span>
              </Button>
              <Button variant="outline" className="w-full justify-start overflow-hidden" size="sm" onClick={() => onNavigate("automations")}>
                <Workflow className="h-4 w-4 mr-2 flex-shrink-0" /> <span className="truncate">Create Automation</span>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-semibold">Automations</CardTitle>
              <Badge variant="outline" className="text-[10px]">
                {activeAutomations} active
              </Badge>
            </CardHeader>
            <CardContent>
              {automations.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No automations created yet
                </p>
              ) : (
                <div className="space-y-2">
                  {automations.slice(0, 3).map(a => (
                    <div key={a.id} className="flex items-center gap-2 text-sm">
                      <div className={`w-1.5 h-1.5 rounded-full ${a.status === "active" ? "bg-green-500" : "bg-muted-foreground"}`} />
                      <span className="flex-1 truncate text-xs">{a.name}</span>
                      <span className="text-[10px] text-muted-foreground">{a.total_entered} entered</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, color, bgColor }: {
  icon: React.ReactNode; label: string; value: string; color: string; bgColor: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="rounded-lg bg-card p-3 md:p-4 border-0 shadow-none">
          <div className="flex items-center gap-2 md:gap-3">
            <div className={`p-2 md:p-2.5 rounded-lg ${bgColor} ${color} flex-shrink-0`}>
              {icon}
            </div>
            <div className="min-w-0">
              <div className="text-lg md:text-2xl font-bold truncate">{value}</div>
              <div className="text-[10px] md:text-xs text-muted-foreground truncate hidden sm:block">{label}</div>
            </div>
          </div>
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p>{label}: {value}</p>
      </TooltipContent>
    </Tooltip>
  );
}
