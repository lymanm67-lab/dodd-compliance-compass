import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check, ChevronRight, ArrowLeft } from "lucide-react";
import { WizardStepDetails } from "./wizard/WizardStepDetails";
import { WizardStepTemplate } from "./wizard/WizardStepTemplate";
import { WizardStepDesign } from "./wizard/WizardStepDesign";
import { WizardStepAudience } from "./wizard/WizardStepAudience";
import { WizardStepSummary } from "./wizard/WizardStepSummary";
import { EmailCampaign, useEmailCampaigns } from "@/hooks/useEmailCampaigns";
import { SelectedRecipient } from "./AudienceSelector";
import { useToast } from "@/hooks/use-toast";

const STEPS = [
  { id: "details", label: "Details" },
  { id: "template", label: "Template" },
  { id: "design", label: "Design" },
  { id: "audience", label: "Audience" },
  { id: "summary", label: "Summary" },
];

export interface WizardData {
  name: string;
  subject: string;
  preheader: string;
  fromName: string;
  templateId: string;
  bodyHtml: string;
  recipients: SelectedRecipient[];
  scheduleDate: string;
  scheduleTime: string;
  isScheduled: boolean;
  cc: string;
  bcc: string;
}

interface CampaignWizardProps {
  editingCampaign?: EmailCampaign | null;
  templatePreset?: { name: string; subject: string; template: string } | null;
  onClose: () => void;
}

export function CampaignWizard({ editingCampaign, templatePreset, onClose }: CampaignWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<WizardData>({
    name: editingCampaign?.name || templatePreset?.name || "",
    subject: editingCampaign?.subject || templatePreset?.subject || "",
    preheader: "",
    fromName: "FocusOS™",
    templateId: editingCampaign?.template_type || templatePreset?.template || "",
    bodyHtml: editingCampaign?.body_html || "",
    recipients: [],
    scheduleDate: "",
    scheduleTime: "",
    isScheduled: false,
    cc: "",
    bcc: "",
  });
  const [saving, setSaving] = useState(false);
  const { createCampaign, updateCampaign, addRecipients, sendCampaign } = useEmailCampaigns();
  const { toast } = useToast();

  const updateData = (updates: Partial<WizardData>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return data.name.length > 0 && data.subject.length > 0;
      case 1: return data.templateId.length > 0;
      case 2: return data.bodyHtml.length > 0;
      case 3: return data.recipients.length > 0;
      default: return true;
    }
  };

  const handleSend = async (asDraft: boolean = false) => {
    setSaving(true);
    const campaignData = {
      name: data.name,
      subject: data.subject,
      body_html: data.bodyHtml,
      template_type: data.templateId,
      audience_type: "mixed",
      audience_config: {},
      status: "draft" as const,
      scheduled_for: data.isScheduled && data.scheduleDate
        ? new Date(`${data.scheduleDate}T${data.scheduleTime || "09:00"}`).toISOString()
        : null,
    };

    let campaignId = editingCampaign?.id;
    if (editingCampaign) {
      await updateCampaign(editingCampaign.id, campaignData);
    } else {
      const created = await createCampaign(campaignData);
      if (!created) { setSaving(false); return; }
      campaignId = created.id;
    }

    if (campaignId && data.recipients.length > 0) {
      await addRecipients(campaignId, data.recipients.map(r => ({
        email: r.email,
        name: r.name,
        merge_data: r.merge_data,
      })));
    }

    if (!asDraft && campaignId) {
      await sendCampaign(campaignId, { cc: data.cc, bcc: data.bcc });
    }

    setSaving(false);
    onClose();
  };

  return (
    <div className="flex flex-col h-full">
      {/* Wizard Header */}
      <div className="border-b bg-card px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="sm" onClick={onClose}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to Campaigns
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => handleSend(true)} disabled={saving}>
              Save Draft
            </Button>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-0">
          {STEPS.map((step, i) => (
            <div key={step.id} className="flex items-center">
              <button
                onClick={() => i < currentStep && setCurrentStep(i)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all",
                  i === currentStep
                    ? "bg-primary text-primary-foreground font-medium"
                    : i < currentStep
                    ? "bg-primary/10 text-primary cursor-pointer hover:bg-primary/20"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {i < currentStep ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <span className="w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold">
                    {i + 1}
                  </span>
                )}
                <span className="hidden sm:inline">{step.label}</span>
              </button>
              {i < STEPS.length - 1 && (
                <ChevronRight className="h-4 w-4 text-muted-foreground mx-1" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto">
          {currentStep === 0 && <WizardStepDetails data={data} onChange={updateData} />}
          {currentStep === 1 && <WizardStepTemplate data={data} onChange={updateData} />}
          {currentStep === 2 && <WizardStepDesign data={data} onChange={updateData} />}
          {currentStep === 3 && <WizardStepAudience data={data} onChange={updateData} />}
          {currentStep === 4 && (
            <WizardStepSummary
              data={data}
              onChange={updateData}
              onSend={() => handleSend(false)}
              saving={saving}
            />
          )}
        </div>
      </div>

      {/* Footer Nav */}
      <div className="border-t bg-card px-6 py-3 flex justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
          disabled={currentStep === 0}
        >
          Previous
        </Button>
        {currentStep < STEPS.length - 1 ? (
          <Button
            onClick={() => setCurrentStep(currentStep + 1)}
            disabled={!canProceed()}
          >
            Continue <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        ) : (
          <Button onClick={() => handleSend(false)} disabled={saving || !canProceed()}>
            {data.isScheduled ? "Schedule Campaign" : `Send to ${data.recipients.length} Contacts`}
          </Button>
        )}
      </div>
    </div>
  );
}
