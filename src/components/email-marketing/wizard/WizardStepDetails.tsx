import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WizardData } from "../CampaignWizard";
import { FileText, Mail } from "lucide-react";

interface Props {
  data: WizardData;
  onChange: (updates: Partial<WizardData>) => void;
}

export function WizardStepDetails({ data, onChange }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Campaign Details
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Set the basic information for your email campaign.
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">General</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="campaign-name">Campaign Name *</Label>
            <Input
              id="campaign-name"
              value={data.name}
              onChange={e => onChange({ name: e.target.value })}
              placeholder="e.g., February Compliance Newsletter"
              className="mt-1"
            />
            <p className="text-[11px] text-muted-foreground mt-1">Internal name — recipients won't see this</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Mail className="h-4 w-4" /> Email Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="from-name">From Name</Label>
            <Input
              id="from-name"
              value={data.fromName}
              onChange={e => onChange({ fromName: e.target.value })}
              placeholder="FocusOS™"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="subject">Subject Line *</Label>
            <Input
              id="subject"
              value={data.subject}
              onChange={e => onChange({ subject: e.target.value })}
              placeholder="Your compelling subject line..."
              className="mt-1"
            />
            <div className="flex items-center justify-between mt-1">
              <p className="text-[11px] text-muted-foreground">Use merge tags: {"{{name}}"}, {"{{company}}"}</p>
              <p className={`text-[11px] ${data.subject.length > 60 ? "text-destructive" : "text-muted-foreground"}`}>
                {data.subject.length}/60
              </p>
            </div>
          </div>
          <div>
            <Label htmlFor="preheader">Preview Text</Label>
            <Input
              id="preheader"
              value={data.preheader}
              onChange={e => onChange({ preheader: e.target.value })}
              placeholder="Text shown after the subject in inbox..."
              className="mt-1"
            />
            <p className="text-[11px] text-muted-foreground mt-1">Appears as a preview in some email clients</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
