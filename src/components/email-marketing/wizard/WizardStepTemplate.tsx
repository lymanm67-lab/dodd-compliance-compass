import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EMAIL_TEMPLATES } from "@/lib/emailTemplates";
import { WizardData } from "../CampaignWizard";
import { cn } from "@/lib/utils";
import { Palette, FileText, Bell, MessageSquare, Video, AlertTriangle, Code } from "lucide-react";

interface Props {
  data: WizardData;
  onChange: (updates: Partial<WizardData>) => void;
}

const templateIcons: Record<string, React.ElementType> = {
  newsletter: FileText,
  announcement: Bell,
  "follow-up": MessageSquare,
  "webinar-replay": Video,
  "no-show": AlertTriangle,
  custom: Code,
};

export function WizardStepTemplate({ data, onChange }: Props) {
  const handleSelect = (id: string) => {
    const template = EMAIL_TEMPLATES.find(t => t.id === id);
    onChange({
      templateId: id,
      bodyHtml: template?.body_html || data.bodyHtml,
      subject: data.subject || template?.subject || "",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Palette className="h-5 w-5 text-primary" />
          Choose a Template
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Start with a pre-built template or create from scratch.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {EMAIL_TEMPLATES.map(template => {
          const Icon = templateIcons[template.id] || FileText;
          const isSelected = data.templateId === template.id;
          return (
            <Card
              key={template.id}
              className={cn(
                "cursor-pointer transition-all hover:shadow-md",
                isSelected ? "ring-2 ring-primary border-primary" : "hover:border-primary/30"
              )}
              onClick={() => handleSelect(template.id)}
            >
              <CardContent className="pt-6 pb-5">
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "p-2.5 rounded-lg",
                    isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm">{template.name}</h3>
                      {isSelected && (
                        <Badge className="bg-primary/10 text-primary text-[10px]">Selected</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{template.description}</p>
                  </div>
                </div>
                {/* Mini preview */}
                <div className="mt-4 border rounded-md p-2 bg-muted/30 h-24 overflow-hidden">
                  <div
                    className="text-[8px] leading-tight opacity-60 scale-[0.7] origin-top-left"
                    dangerouslySetInnerHTML={{ __html: template.body_html.slice(0, 300) }}
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
