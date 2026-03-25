import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mail, MessageSquare, Phone, Bell, Calendar, Users, Zap, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SequenceTemplate {
  id: string;
  name: string;
  description: string;
  useCase: string;
  steps: { step: number; channel: string; day: number; label: string }[];
  icon: React.ReactNode;
  color: string;
}

const SEQUENCE_TEMPLATES: SequenceTemplate[] = [
  {
    id: "aggressive-7",
    name: "7-Touch Aggressive Outreach",
    description: "Full multi-channel sequence for converting new provider leads. Email, SMS, and calls on an accelerating schedule.",
    useCase: "Lead Conversion",
    icon: <Zap className="h-5 w-5" />,
    color: "text-red-400",
    steps: [
      { step: 1, channel: "email", day: 0, label: "Initial Email" },
      { step: 2, channel: "sms", day: 1, label: "SMS Follow-up" },
      { step: 3, channel: "email", day: 3, label: "Educational Email" },
      { step: 4, channel: "call", day: 5, label: "Phone Call #1" },
      { step: 5, channel: "sms", day: 7, label: "SMS Check-in" },
      { step: 6, channel: "email", day: 10, label: "Final Offer Email" },
      { step: 7, channel: "call", day: 14, label: "Final Call" },
    ],
  },
  {
    id: "gentle-3",
    name: "3-Touch Gentle Reminder",
    description: "Light-touch sequence for appointment reminders, document requests, or compliance check-ins. Non-intrusive cadence.",
    useCase: "Reminders",
    icon: <Bell className="h-5 w-5" />,
    color: "text-blue-400",
    steps: [
      { step: 1, channel: "email", day: 0, label: "Initial Reminder" },
      { step: 2, channel: "sms", day: 2, label: "SMS Nudge" },
      { step: 3, channel: "email", day: 5, label: "Final Reminder" },
    ],
  },
  {
    id: "notification-2",
    name: "2-Touch Notification",
    description: "Simple notification sequence for time-sensitive alerts. Compliance deadlines, policy changes, or urgent updates.",
    useCase: "Notifications",
    icon: <Calendar className="h-5 w-5" />,
    color: "text-amber-400",
    steps: [
      { step: 1, channel: "email", day: 0, label: "Alert Email" },
      { step: 2, channel: "sms", day: 1, label: "SMS Alert" },
    ],
  },
  {
    id: "onboarding-5",
    name: "5-Touch Onboarding Drip",
    description: "Welcome sequence for new clients or staff. Guides them through setup, training, and first steps over two weeks.",
    useCase: "Onboarding",
    icon: <Users className="h-5 w-5" />,
    color: "text-green-400",
    steps: [
      { step: 1, channel: "email", day: 0, label: "Welcome Email" },
      { step: 2, channel: "sms", day: 1, label: "Quick Start SMS" },
      { step: 3, channel: "email", day: 3, label: "Training Resources" },
      { step: 4, channel: "email", day: 7, label: "Week 1 Check-in" },
      { step: 5, channel: "call", day: 14, label: "Personal Check-in Call" },
    ],
  },
  {
    id: "reengagement-4",
    name: "4-Touch Re-engagement",
    description: "Win-back sequence for leads or clients who went quiet. Softer approach with value-first messaging.",
    useCase: "Re-engagement",
    icon: <Mail className="h-5 w-5" />,
    color: "text-purple-400",
    steps: [
      { step: 1, channel: "email", day: 0, label: "We Miss You Email" },
      { step: 2, channel: "sms", day: 3, label: "Quick Check-in SMS" },
      { step: 3, channel: "email", day: 7, label: "Value Offer Email" },
      { step: 4, channel: "call", day: 14, label: "Personal Outreach Call" },
    ],
  },
];

const channelIcon = (channel: string) => {
  switch (channel) {
    case "email": return <Mail className="h-4 w-4 text-primary" />;
    case "sms": return <MessageSquare className="h-4 w-4 text-primary" />;
    case "call": return <Phone className="h-4 w-4 text-primary" />;
    default: return null;
  }
};

interface SequenceTemplatesProps {
  onUseTemplate?: (template: SequenceTemplate) => void;
}

export function SequenceTemplates({ onUseTemplate }: SequenceTemplatesProps) {
  const { toast } = useToast();

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Sequence Templates</h3>
        <p className="text-sm text-muted-foreground">
          Choose a pre-built template or customize your own. Not every campaign needs 7 touchpoints — pick what fits your use case.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {SEQUENCE_TEMPLATES.map((template) => (
          <Card key={template.id} className="hover:border-primary/50 transition-colors">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={template.color}>{template.icon}</span>
                  <CardTitle className="text-base">{template.name}</CardTitle>
                </div>
                <Badge variant="outline">{template.useCase}</Badge>
              </div>
              <CardDescription className="text-xs">{template.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                {template.steps.map((step, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <div className="flex items-center gap-1 px-2 py-1 rounded bg-muted text-xs">
                      {channelIcon(step.channel)}
                      <span className="hidden sm:inline">{step.label}</span>
                      <span className="sm:hidden">{step.channel.toUpperCase()}</span>
                    </div>
                    {i < template.steps.length - 1 && <span className="text-muted-foreground text-xs">→</span>}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {template.steps.length} steps over {template.steps[template.steps.length - 1].day} days
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() => {
                    onUseTemplate?.(template);
                    toast({ title: "Template selected", description: `"${template.name}" is ready to customize in your Sequences tab.` });
                  }}
                >
                  <Copy className="h-3 w-3" /> Use Template
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
