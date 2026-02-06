import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmailCampaign } from "@/hooks/useEmailCampaigns";
import { format, formatDistanceToNow } from "date-fns";
import { Mail, Send, Clock, Trash2, Eye, PenSquare, BarChart3 } from "lucide-react";

interface CampaignListProps {
  campaigns: EmailCampaign[];
  loading: boolean;
  onEdit: (campaign: EmailCampaign) => void;
  onDelete: (id: string) => void;
  onSend: (id: string) => void;
  onViewStats: (campaign: EmailCampaign) => void;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  draft: { label: "Draft", color: "bg-muted text-muted-foreground" },
  scheduled: { label: "Scheduled", color: "bg-blue-500/10 text-blue-500" },
  sending: { label: "Sending", color: "bg-yellow-500/10 text-yellow-500" },
  sent: { label: "Sent", color: "bg-green-500/10 text-green-500" },
  failed: { label: "Failed", color: "bg-destructive/10 text-destructive" },
};

export function CampaignList({ campaigns, loading, onEdit, onDelete, onSend, onViewStats }: CampaignListProps) {
  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Loading campaigns...</div>;
  }

  if (campaigns.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <Mail className="h-12 w-12 mx-auto mb-4 opacity-30" />
        <p className="text-lg font-medium">No campaigns yet</p>
        <p className="text-sm">Create your first email campaign to get started</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[600px]">
      <div className="space-y-3">
        {campaigns.map((campaign) => {
          const status = statusConfig[campaign.status] || statusConfig.draft;
          const openRate = campaign.total_sent > 0
            ? Math.round((campaign.total_opened / campaign.total_sent) * 100)
            : 0;

          return (
            <Card key={campaign.id} className="hover:border-primary/30 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm truncate">{campaign.name}</h3>
                      <Badge className={`text-[10px] ${status.color}`}>{status.label}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      Subject: {campaign.subject}
                    </p>
                    <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                      <span>{campaign.total_recipients} recipients</span>
                      {campaign.total_sent > 0 && (
                        <>
                          <span>{campaign.total_sent} sent</span>
                          <span>{openRate}% opened</span>
                          <span>{campaign.total_clicked} clicks</span>
                        </>
                      )}
                      <span>
                        {campaign.scheduled_for
                          ? `Scheduled ${format(new Date(campaign.scheduled_for), "MMM d, h:mm a")}`
                          : formatDistanceToNow(new Date(campaign.created_at), { addSuffix: true })
                        }
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1 ml-4">
                    {campaign.status === "sent" && (
                      <Button variant="ghost" size="icon" onClick={() => onViewStats(campaign)}>
                        <BarChart3 className="h-4 w-4" />
                      </Button>
                    )}
                    {campaign.status === "draft" && (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => onEdit(campaign)}>
                          <PenSquare className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => onSend(campaign.id)}>
                          <Send className="h-4 w-4 text-primary" />
                        </Button>
                      </>
                    )}
                    {(campaign.status === "draft" || campaign.status === "failed") && (
                      <Button variant="ghost" size="icon" onClick={() => onDelete(campaign.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </ScrollArea>
  );
}
