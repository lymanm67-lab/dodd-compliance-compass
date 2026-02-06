import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { POLL_SCENARIOS, POLL_INSTRUCTIONS } from "@/data/demoPollData";
import {
  Rocket,
  Monitor,
  Globe,
  Lightbulb,
  BarChart3,
  MessageSquare,
  CircleDot,
  CheckCircle,
  Zap,
} from "lucide-react";

const SECTION_ICONS: Record<string, React.ReactNode> = {
  gettingStarted: <Rocket className="h-4 w-4" />,
  duringPresentation: <Monitor className="h-4 w-4" />,
  virtualAudience: <Globe className="h-4 w-4" />,
  bestPractices: <Lightbulb className="h-4 w-4" />,
};

const SECTION_LABELS: Record<string, string> = {
  gettingStarted: "Getting Started",
  duringPresentation: "During Your Presentation",
  virtualAudience: "For Virtual Audiences",
  bestPractices: "Best Practices",
};

const TYPE_ICONS: Record<string, React.ReactNode> = {
  multiple_choice: <BarChart3 className="h-4 w-4" />,
  word_cloud: <MessageSquare className="h-4 w-4" />,
  yes_no: <CircleDot className="h-4 w-4" />,
};

export function PollInstructions() {
  return (
    <div className="space-y-8">
      {/* Step-by-step instructions */}
      <div>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          Step-by-Step Guide
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {Object.entries(POLL_INSTRUCTIONS).map(([key, steps]) => (
            <Card key={key}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  {SECTION_ICONS[key]}
                  {SECTION_LABELS[key]}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-2">
                  {steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-muted-foreground">{step}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Scenario Playbook */}
      <div>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Monitor className="h-5 w-5 text-primary" />
          Scenario Playbook
        </h2>
        <p className="text-sm text-muted-foreground mb-4">
          Pre-built scenarios for common presentation moments. Each includes a ready-to-use question, timing advice, and presenter tips.
        </p>

        <Accordion type="multiple" className="space-y-2">
          {POLL_SCENARIOS.map((scenario, i) => (
            <AccordionItem key={i} value={`scenario-${i}`} className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3 text-left">
                  {TYPE_ICONS[scenario.suggestedType]}
                  <div>
                    <div className="font-medium text-sm">{scenario.title}</div>
                    <div className="text-xs text-muted-foreground">{scenario.when}</div>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pb-4">
                <p className="text-sm text-muted-foreground">{scenario.description}</p>

                <div className="bg-muted/50 rounded-lg p-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Suggested Question:</p>
                  <p className="font-medium text-sm">"{scenario.suggestedQuestion}"</p>
                  {scenario.suggestedOptions.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {scenario.suggestedOptions.map((opt, j) => (
                        <Badge key={j} variant="outline" className="text-xs">{opt}</Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">Presenter Tips:</p>
                  <ul className="space-y-1">
                    {scenario.tips.map((tip, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
