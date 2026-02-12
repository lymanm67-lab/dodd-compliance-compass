import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Volume2, VolumeX, Lightbulb, ChevronDown, ChevronUp, Rocket, Mail, Users, BarChart3, Zap, Presentation } from "lucide-react";
import { speakText, stopSpeaking, isSpeaking } from "@/lib/speechUtils";

const CAMPAIGN_EXAMPLES = [
  {
    name: "Feb 24 Webinar Invite",
    subject: "You're Invited: From 40 Hours to 5 — Live Demo, Feb 24 at 11 AM",
    description: "Invite your DODD provider list to the live demo webinar. Uses warmup-safe phased sending.",
    audience: "All DODD Contacts",
    icon: Presentation,
    template: "webinar-invite",
  },
  {
    name: "DODD Provider Welcome Drip",
    subject: "Welcome to FocusOS™ — Your Compliance Partner",
    description: "Introduce your platform to newly scraped DODD providers. Builds trust and drives first engagement.",
    audience: "All DODD Contacts",
    icon: Rocket,
    template: "welcome",
  },
  {
    name: "Compliance Deadline Reminder",
    subject: "⚠️ Important: Upcoming DODD Compliance Deadline",
    description: "Alert providers about upcoming regulatory deadlines. High open rates due to urgency.",
    audience: "Active Providers",
    icon: Zap,
    template: "alert",
  },
  {
    name: "Monthly Newsletter",
    subject: "FocusOS™ Monthly: New Features & Industry Updates",
    description: "Keep contacts engaged with product updates, tips, and I-D-D industry news.",
    audience: "Subscribed Contacts",
    icon: Mail,
    template: "newsletter",
  },
  {
    name: "Re-engagement Campaign",
    subject: "We miss you! Here's what's new at FocusOS™",
    description: "Win back contacts who haven't opened emails in 30+ days with a special offer.",
    audience: "Inactive Contacts (30+ days)",
    icon: Users,
    template: "reengagement",
  },
];

const TTS_SCRIPTS = {
  overview: `Welcome to Campaigns. This is where you create, manage, and send email campaigns to your contacts. 
    You can create a new campaign by clicking the New Campaign button. 
    Each campaign walks you through 5 steps: Details, Template, Design, Audience, and Summary. 
    Let me show you some example campaigns you can create right away.`,
  
  examples: `Here are four proven campaign templates designed for I-D-D providers. 
    First, the Welcome Drip, which introduces your platform to newly imported DODD contacts. 
    Second, a Compliance Deadline Reminder, perfect for urgent regulatory alerts. 
    Third, a Monthly Newsletter to keep contacts engaged with updates and tips. 
    And fourth, a Re-engagement Campaign to win back inactive contacts. 
    Click Use Template on any example to pre-fill a new campaign.`,

  workflow: `Here's the typical campaign workflow. 
    Step one, go to Contacts and import your DODD providers using the scraper or CSV import. 
    Step two, come to Campaigns and click New Campaign. 
    Step three, fill in your campaign name and subject line. 
    Step four, choose a template and customize the email design. 
    Step five, select your audience from your imported contacts, lists, or tags. 
    Step six, review the summary and either save as draft or send immediately. 
    You can also schedule campaigns for a future date and time.`,
};

interface CampaignTTSGuideProps {
  onUseTemplate: (example: typeof CAMPAIGN_EXAMPLES[0]) => void;
}

export function CampaignTTSGuide({ onUseTemplate }: CampaignTTSGuideProps) {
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

    // Monitor speech end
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
            <CardTitle className="text-sm">Campaign Guide & Examples</CardTitle>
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
              variant={activeScript === "workflow" ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => handleSpeak("workflow")}
            >
              <Volume2 className="h-3 w-3 mr-1" /> Workflow
            </Button>
          </div>

          {/* Example Campaign Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CAMPAIGN_EXAMPLES.map((example) => {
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
                        <p className="text-[10px] text-muted-foreground truncate">Subject: {example.subject}</p>
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground mb-2 line-clamp-2">{example.description}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-[9px]">
                        <Users className="h-2.5 w-2.5 mr-0.5" /> {example.audience}
                      </Badge>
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

          {/* Quick Workflow Steps */}
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground overflow-x-auto pb-1">
            <span className="font-medium text-foreground whitespace-nowrap">Quick workflow:</span>
            {["Import Contacts", "New Campaign", "Choose Template", "Select Audience", "Send"].map((step, i) => (
              <span key={step} className="flex items-center gap-1 whitespace-nowrap">
                {i > 0 && <span className="text-primary">→</span>}
                <Badge variant="outline" className="text-[9px] h-5">{step}</Badge>
              </span>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
