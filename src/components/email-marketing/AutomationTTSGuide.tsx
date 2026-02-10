import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, Lightbulb, ChevronDown, ChevronUp, Workflow, Mail, Clock, GitBranch, Tag, Star, Zap, Users } from "lucide-react";
import { speakText, stopSpeaking, isSpeaking } from "@/lib/speechUtils";

const AUTOMATION_EXAMPLES = [
  {
    name: "Welcome Drip Series",
    trigger: "New Contact Added",
    description: "Automatically send a 3-email welcome sequence when a new provider is imported. Builds trust and drives first login.",
    steps: ["Send Welcome Email", "Wait 2 days", "Send Tips Email", "Wait 3 days", "Send Case Study"],
    icon: Mail,
  },
  {
    name: "Unopened Follow-Up",
    trigger: "Email Not Opened (48h)",
    description: "Re-send campaigns with a new subject line to contacts who didn't open the first time. Boosts open rates by 15-25%.",
    steps: ["Wait 48 hours", "Check if Opened", "Resend with New Subject"],
    icon: Clock,
  },
  {
    name: "Lead Scoring Automation",
    trigger: "Contact Clicks Link",
    description: "Automatically increase contact scores and tag hot leads when they click links. Tags contacts scoring 75+ as hot-leads.",
    steps: ["Adjust Score +10", "Check Score ≥ 75", "Add Tag: hot-lead", "Send Sales Alert"],
    icon: Star,
  },
  {
    name: "Re-engagement Workflow",
    trigger: "No Activity (30 days)",
    description: "Win back inactive contacts with a targeted sequence. Automatically unsubscribes contacts who remain unengaged.",
    steps: ["Send 'We Miss You' Email", "Wait 5 days", "Check if Opened", "Send Offer or Unsubscribe"],
    icon: Zap,
  },
];

const TTS_SCRIPTS = {
  overview: `Welcome to Automations. Automations let you build email workflows that run on autopilot. 
    Instead of manually sending follow-ups, you set up triggers and steps once, and the system handles the rest. 
    You can create automations from scratch or use pre-built templates. 
    Each automation starts with a trigger, like a new contact being added or a link being clicked, 
    then executes a series of steps like sending emails, waiting, or adding tags.`,

  examples: `Here are four automation examples designed for I-D-D provider outreach. 
    First, the Welcome Drip Series. When a new contact is imported from the DODD scraper, it automatically sends three emails over a week to build trust. 
    Second, the Unopened Follow-Up. If someone doesn't open your email within 48 hours, it resends with a new subject line, boosting open rates by 15 to 25 percent. 
    Third, Lead Scoring. When contacts click links in your emails, their score goes up by 10 points. Once they hit 75, they're tagged as hot-leads for your sales team. 
    Fourth, Re-engagement. If a contact goes silent for 30 days, this workflow sends a 'we miss you' email and either wins them back or cleans your list.`,

  building: `Here's how to build an automation step by step. 
    Step one, click New or choose a template. 
    Step two, name your automation and select a trigger. Triggers include new contact added, email opened, link clicked, tag applied, or manual start. 
    Step three, add steps to your workflow. You have five step types: 
    Send Email to deliver a message, Wait to add a delay in days, If-Else for conditional branching, 
    Add Tag to label contacts, and Adjust Score to change lead scores. 
    Step four, arrange your steps in order. They execute from top to bottom. 
    Step five, click Activate to start the automation. You can pause it anytime. 
    Pro tip: combine the DODD scraper with a Welcome Drip automation for hands-free provider onboarding.`,
};

interface AutomationTTSGuideProps {
  onUseTemplate: (example: typeof AUTOMATION_EXAMPLES[0]) => void;
}

export function AutomationTTSGuide({ onUseTemplate }: AutomationTTSGuideProps) {
  const [speaking, setSpeaking] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [activeScript, setActiveScript] = useState<string | null>(null);

  const handleSpeak = useCallback((scriptKey: keyof typeof TTS_SCRIPTS) => {
    if (isSpeaking()) {
      stopSpeaking();
      setSpeaking(false);
      setActiveScript(null);
      return;
    }
    setActiveScript(scriptKey);
    setSpeaking(true);
    speakText(TTS_SCRIPTS[scriptKey]);

    const check = setInterval(() => {
      if (!isSpeaking()) {
        setSpeaking(false);
        setActiveScript(null);
        clearInterval(check);
      }
    }, 500);
  }, []);

  const handleStop = useCallback(() => {
    stopSpeaking();
    setSpeaking(false);
    setActiveScript(null);
  }, []);

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-2 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm">Automation Guide & Examples</CardTitle>
          </div>
          <div className="flex items-center gap-1">
            {speaking && (
              <Button variant="ghost" size="sm" className="h-7 px-2" onClick={(e) => { e.stopPropagation(); handleStop(); }}>
                <VolumeX className="h-3.5 w-3.5 mr-1" /> Stop
              </Button>
            )}
            {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
          </div>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-4 pt-0">
          {/* TTS Narration Buttons */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={activeScript === "overview" ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => handleSpeak("overview")}
            >
              <Volume2 className="h-3 w-3 mr-1" /> Overview
            </Button>
            <Button
              variant={activeScript === "examples" ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => handleSpeak("examples")}
            >
              <Volume2 className="h-3 w-3 mr-1" /> Examples
            </Button>
            <Button
              variant={activeScript === "building" ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => handleSpeak("building")}
            >
              <Volume2 className="h-3 w-3 mr-1" /> How to Build
            </Button>
          </div>

          {/* Example Automation Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {AUTOMATION_EXAMPLES.map((example) => {
              const Icon = example.icon;
              return (
                <Card key={example.name} className="bg-background hover:border-primary/40 transition-colors">
                  <CardContent className="p-3">
                    <div className="flex items-start gap-2 mb-2">
                      <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Icon className="h-3.5 w-3.5 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-semibold truncate">{example.name}</h4>
                        <p className="text-[10px] text-muted-foreground">Trigger: {example.trigger}</p>
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground mb-2 line-clamp-2">{example.description}</p>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {example.steps.map((step, i) => (
                        <Badge key={i} variant="outline" className="text-[8px] h-4">{step}</Badge>
                      ))}
                    </div>
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 text-[10px] text-primary hover:text-primary"
                        onClick={() => onUseTemplate(example)}
                      >
                        Use Template →
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Step types reference */}
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground overflow-x-auto pb-1">
            <span className="font-medium text-foreground whitespace-nowrap">Step types:</span>
            {[
              { icon: Mail, label: "Send Email" },
              { icon: Clock, label: "Wait" },
              { icon: GitBranch, label: "If/Else" },
              { icon: Tag, label: "Add Tag" },
              { icon: Star, label: "Score" },
            ].map((step, i) => (
              <span key={step.label} className="flex items-center gap-0.5 whitespace-nowrap">
                {i > 0 && <span className="text-primary mx-0.5">•</span>}
                <step.icon className="h-2.5 w-2.5" />
                <span>{step.label}</span>
              </span>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
