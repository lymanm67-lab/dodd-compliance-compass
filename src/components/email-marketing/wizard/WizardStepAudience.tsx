import { WizardData } from "../CampaignWizard";
import { AudienceSelector } from "../AudienceSelector";
import { Users } from "lucide-react";

interface Props {
  data: WizardData;
  onChange: (updates: Partial<WizardData>) => void;
}

export function WizardStepAudience({ data, onChange }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          Select Your Audience
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Choose who will receive this campaign. Filter by CRM stage, webinar participation, or select contacts manually.
        </p>
      </div>

      <AudienceSelector
        onRecipientsChange={(recipients) => onChange({ recipients })}
        selectedCount={data.recipients.length}
      />
    </div>
  );
}
