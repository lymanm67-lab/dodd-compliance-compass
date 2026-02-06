import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CampaignList } from "@/components/email-marketing/CampaignList";
import { CampaignComposer } from "@/components/email-marketing/CampaignComposer";
import { CampaignStats } from "@/components/email-marketing/CampaignStats";
import { useEmailCampaigns, EmailCampaign } from "@/hooks/useEmailCampaigns";
import { Plus, Mail, BarChart3 } from "lucide-react";

export default function EmailMarketingPage() {
  const { campaigns, loading, deleteCampaign, sendCampaign, fetchCampaigns } = useEmailCampaigns();
  const [view, setView] = useState<"list" | "compose" | "stats">("list");
  const [editingCampaign, setEditingCampaign] = useState<EmailCampaign | null>(null);
  const [statsCampaign, setStatsCampaign] = useState<EmailCampaign | null>(null);

  const handleEdit = (campaign: EmailCampaign) => {
    setEditingCampaign(campaign);
    setView("compose");
  };

  const handleNew = () => {
    setEditingCampaign(null);
    setView("compose");
  };

  const handleViewStats = (campaign: EmailCampaign) => {
    setStatsCampaign(campaign);
    setView("stats");
  };

  const handleClose = () => {
    setView("list");
    setEditingCampaign(null);
    setStatsCampaign(null);
    fetchCampaigns();
  };

  const handleSend = async (id: string) => {
    if (confirm("Send this campaign now? This action cannot be undone.")) {
      await sendCampaign(id);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this campaign?")) {
      await deleteCampaign(id);
    }
  };

  const sentCampaigns = campaigns.filter(c => c.status === "sent");
  const totalSent = sentCampaigns.reduce((sum, c) => sum + c.total_sent, 0);
  const totalOpened = sentCampaigns.reduce((sum, c) => sum + c.total_opened, 0);
  const avgOpenRate = totalSent > 0 ? Math.round((totalOpened / totalSent) * 100) : 0;

  return (
    <div className="container max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Mail className="h-6 w-6 text-primary" />
            Email Marketing
          </h1>
          <p className="text-muted-foreground text-sm">
            Create and send targeted email campaigns to clients and webinar registrants
          </p>
        </div>
        {view === "list" && (
          <Button onClick={handleNew}>
            <Plus className="h-4 w-4 mr-2" /> New Campaign
          </Button>
        )}
      </div>

      {view === "list" && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="border rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-primary">{campaigns.length}</div>
              <div className="text-sm text-muted-foreground">Total Campaigns</div>
            </div>
            <div className="border rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-500">{totalSent}</div>
              <div className="text-sm text-muted-foreground">Emails Sent</div>
            </div>
            <div className="border rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-500">{avgOpenRate}%</div>
              <div className="text-sm text-muted-foreground">Avg Open Rate</div>
            </div>
          </div>
          <CampaignList
            campaigns={campaigns}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSend={handleSend}
            onViewStats={handleViewStats}
          />
        </>
      )}

      {view === "compose" && (
        <CampaignComposer editingCampaign={editingCampaign} onClose={handleClose} />
      )}

      {view === "stats" && statsCampaign && (
        <CampaignStats campaign={statsCampaign} onBack={handleClose} />
      )}
    </div>
  );
}
