import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmailCampaign, CampaignRecipient, useEmailCampaigns } from "@/hooks/useEmailCampaigns";
import { ArrowLeft, Mail, CheckCircle, MousePointer, AlertTriangle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface CampaignStatsProps {
  campaign: EmailCampaign;
  onBack: () => void;
}

export function CampaignStats({ campaign, onBack }: CampaignStatsProps) {
  const [recipients, setRecipients] = useState<CampaignRecipient[]>([]);
  const { getRecipients } = useEmailCampaigns();

  useEffect(() => {
    getRecipients(campaign.id).then(setRecipients);
  }, [campaign.id]);

  const openRate = campaign.total_sent > 0 ? Math.round((campaign.total_opened / campaign.total_sent) * 100) : 0;
  const clickRate = campaign.total_sent > 0 ? Math.round((campaign.total_clicked / campaign.total_sent) * 100) : 0;
  const bounceRate = campaign.total_sent > 0 ? Math.round((campaign.total_bounced / campaign.total_sent) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <h2 className="text-lg font-bold">{campaign.name}</h2>
        <Badge className="bg-green-500/10 text-green-500">Sent</Badge>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-primary">{campaign.total_sent}</div>
            <div className="text-sm text-muted-foreground">Sent</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-green-500">{openRate}%</div>
            <div className="text-sm text-muted-foreground">Open Rate</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-blue-500">{clickRate}%</div>
            <div className="text-sm text-muted-foreground">Click Rate</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-destructive">{bounceRate}%</div>
            <div className="text-sm text-muted-foreground">Bounce Rate</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Recipients</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground border-b">
                <tr>
                  <th className="text-left p-2">Email</th>
                  <th className="text-left p-2">Status</th>
                  <th className="text-left p-2">Opened</th>
                  <th className="text-left p-2">Clicked</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recipients.map(r => (
                  <tr key={r.id} className="hover:bg-muted/50">
                    <td className="p-2">
                      <div className="font-medium">{r.email}</div>
                      {r.name && <div className="text-xs text-muted-foreground">{r.name}</div>}
                    </td>
                    <td className="p-2">
                      {r.status === "sent" && <Badge className="text-[10px] bg-green-500/10 text-green-500"><CheckCircle className="h-3 w-3 mr-1" />Sent</Badge>}
                      {r.status === "bounced" && <Badge className="text-[10px] bg-destructive/10 text-destructive"><AlertTriangle className="h-3 w-3 mr-1" />Bounced</Badge>}
                      {r.status === "pending" && <Badge variant="outline" className="text-[10px]">Pending</Badge>}
                    </td>
                    <td className="p-2 text-xs text-muted-foreground">
                      {r.opened_at ? formatDistanceToNow(new Date(r.opened_at), { addSuffix: true }) : "—"}
                    </td>
                    <td className="p-2 text-xs text-muted-foreground">
                      {r.clicked_at ? formatDistanceToNow(new Date(r.clicked_at), { addSuffix: true }) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
