import { Button } from "@/components/ui/button";
import { CampaignList } from "./CampaignList";
import { EmailCampaign } from "@/hooks/useEmailCampaigns";
import { Plus } from "lucide-react";
import { CampaignTTSGuide } from "./CampaignTTSGuide";

interface CampaignsListViewProps {
  campaigns: EmailCampaign[];
  loading: boolean;
  onNewCampaign: () => void;
  onEdit: (campaign: EmailCampaign) => void;
  onDelete: (id: string) => void;
  onSend: (id: string) => void;
  onViewStats: (campaign: EmailCampaign) => void;
  onUseTemplate?: (templateData: { name: string; subject: string; template: string }) => void;
}

export function CampaignsListView({
  campaigns,
  loading,
  onNewCampaign,
  onEdit,
  onDelete,
  onSend,
  onViewStats,
  onUseTemplate,
}: CampaignsListViewProps) {
  const handleUseTemplate = (example: { name: string; subject: string; template: string }) => {
    if (onUseTemplate) {
      onUseTemplate({ name: example.name, subject: example.subject, template: example.template });
    } else {
      onNewCampaign();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Campaigns</h2>
          <p className="text-sm text-muted-foreground">{campaigns.length} total campaigns</p>
        </div>
        <Button size="sm" onClick={onNewCampaign}>
          <Plus className="h-4 w-4 mr-1" /> New Campaign
        </Button>
      </div>

      <CampaignTTSGuide onUseTemplate={handleUseTemplate} />

      <CampaignList
        campaigns={campaigns}
        loading={loading}
        onEdit={onEdit}
        onDelete={onDelete}
        onSend={onSend}
        onViewStats={onViewStats}
      />
    </div>
  );
}
