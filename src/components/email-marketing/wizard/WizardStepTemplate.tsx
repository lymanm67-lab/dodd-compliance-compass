import { Card, CardContent } from "@/components/ui/card";
import DOMPurify from "dompurify";
import { Badge } from "@/components/ui/badge";
import { getTemplatesForProvider, ProviderEmailTemplate } from "@/lib/providerEmailTemplates";
import { WizardData } from "../CampaignWizard";
import { cn } from "@/lib/utils";
import { Palette, FileText, Bell, MessageSquare, Video, AlertTriangle, Code, Users, Heart, Car, Sun, Briefcase, Shield, Megaphone, Settings } from "lucide-react";
import { ProviderTypeId } from "@/constants/providerTypes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Props {
  data: WizardData;
  onChange: (updates: Partial<WizardData>) => void;
  providerType?: ProviderTypeId;
}

const categoryConfig: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  nurture: { label: "Lead Nurture", icon: Users, color: "text-cyan-500" },
  recruitment: { label: "Recruiting", icon: Megaphone, color: "text-blue-500" },
  compliance: { label: "Compliance", icon: Shield, color: "text-amber-500" },
  engagement: { label: "Engagement", icon: Heart, color: "text-pink-500" },
  operations: { label: "Operations", icon: Settings, color: "text-slate-500" },
  custom: { label: "Custom", icon: Code, color: "text-muted-foreground" },
};

const templateIcons: Record<string, React.ElementType> = {
  newsletter: FileText,
  announcement: Bell,
  "follow-up": MessageSquare,
  "webinar-replay": Video,
  "no-show": AlertTriangle,
  custom: Code,
};

export function WizardStepTemplate({ data, onChange, providerType }: Props) {
  const templates = getTemplatesForProvider(providerType || "consultant");
  const categories = [...new Set(templates.map(t => t.category))];

  const handleSelect = (template: ProviderEmailTemplate) => {
    onChange({
      templateId: template.id,
      bodyHtml: template.body_html,
      subject: data.subject || template.subject || "",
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
          Templates tailored for your provider type. Select one to get started.
        </p>
      </div>

      <Tabs defaultValue={categories[0]} className="w-full">
        <TabsList className="flex flex-wrap h-auto gap-1 bg-transparent p-0">
          {categories.map(cat => {
            const config = categoryConfig[cat] || categoryConfig.custom;
            const Icon = config.icon;
            return (
              <TabsTrigger
                key={cat}
                value={cat}
                className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-full px-3 py-1.5 text-xs"
              >
                <Icon className="h-3.5 w-3.5 mr-1" />
                {config.label}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {categories.map(cat => {
          const catTemplates = templates.filter(t => t.category === cat);
          return (
            <TabsContent key={cat} value={cat} className="mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {catTemplates.map(template => {
                  const Icon = templateIcons[template.id] || categoryConfig[template.category]?.icon || FileText;
                  const isSelected = data.templateId === template.id;
                  return (
                    <Card
                      key={template.id}
                      className={cn(
                        "cursor-pointer transition-all hover:shadow-md",
                        isSelected ? "ring-2 ring-primary border-primary" : "hover:border-primary/30"
                      )}
                      onClick={() => handleSelect(template)}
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
                            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(template.body_html.slice(0, 300)) }}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
