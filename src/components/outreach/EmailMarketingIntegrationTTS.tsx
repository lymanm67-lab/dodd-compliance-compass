import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, Mail, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const EMAIL_MARKETING_TTS_TEXT = `
Let me walk you through integrating your outreach pipeline with popular email marketing platforms like Active Campaign, Constant Contact, Mailchimp, and others.

Why integrate with an email marketing platform? Your outreach pipeline handles direct one-to-one outreach to individual leads. Email marketing platforms are designed for something different: sending newsletters, drip campaigns, and bulk communications to large lists. By integrating both, you get the best of both worlds. Use the outreach pipeline for personalized prospecting, and use your email marketing platform for nurturing subscribers at scale.

There are three main ways to connect your email marketing platform.

Method 1: API Key Integration. This is the most common method. Every major platform provides an API key that lets you sync data programmatically.

For Active Campaign: Log in to your Active Campaign account. Go to Settings, then Developer. You'll find your API URL and API Key. Copy both values. The API URL looks like your account name dot api dash us1 dot com. The API Key is a long alphanumeric string. Store both values securely using the credential form in your Settings tab. With these credentials, you can automatically add leads to Active Campaign lists, trigger automations when a lead reaches a certain score, and sync engagement data back to your outreach pipeline.

For Constant Contact: Log in to Constant Contact. Navigate to My Applications in the developer portal at app dot constantcontact dot com. Create a new application to get your API Key and Access Token. The access token may need to be refreshed periodically. Store the API Key and Access Token using the credential form.

For Mailchimp: Log in to Mailchimp. Go to Account, then Extras, then API Keys. Click Create A Key. Copy the API key. Note that Mailchimp API keys include a data center suffix like us19. Store the full API key securely.

Method 2: Webhook Integration. Webhooks let you push data in real-time whenever something happens in your outreach pipeline. For example, when a lead's score changes from Cold to Hot, a webhook can automatically notify your email marketing platform to move that contact to a different list or trigger a specific automation. Most platforms support incoming webhooks. Check your platform's automation or integration settings for webhook URLs.

Method 3: Zapier or Make Integration. If you prefer a no-code approach, you can use Zapier or Make (formerly Integromat) to connect your outreach pipeline with virtually any email marketing platform. Create a Zap or Scenario that triggers when a lead is created or updated, then maps the data to your email marketing platform's contact fields.

Best practices for integration. First, define clear handoff points. Decide at what lead score or stage a contact moves from outreach to email marketing. For example, once a lead responds to your outreach and becomes a Warm or Hot lead, sync them to your email marketing platform for ongoing nurture campaigns. Second, avoid duplicate communications. Make sure a lead isn't receiving both outreach pipeline messages and email marketing campaigns simultaneously. Use tags or segments to keep track. Third, map your data fields correctly. Match first name, last name, email, company, and score fields between systems. Most platforms use different field names, so double-check the mapping. Finally, test with a small batch first. Sync 5 to 10 contacts and verify everything works before enabling the full integration.
`;

const PLATFORMS = [
  { name: "Active Campaign", url: "https://www.activecampaign.com", desc: "Advanced automation, CRM, and email marketing" },
  { name: "Constant Contact", url: "https://www.constantcontact.com", desc: "Email marketing and list management" },
  { name: "Mailchimp", url: "https://mailchimp.com", desc: "Email campaigns, automations, and analytics" },
  { name: "HubSpot", url: "https://www.hubspot.com", desc: "Full CRM with email marketing" },
  { name: "ConvertKit", url: "https://convertkit.com", desc: "Creator-focused email marketing" },
];

export function EmailMarketingIntegrationTTS() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback(async () => {
    if (!("speechSynthesis" in window)) {
      toast.error("Text-to-speech is not supported in your browser");
      return;
    }
    if (isPlaying && !isPaused) { window.speechSynthesis.pause(); setIsPaused(true); return; }
    if (isPaused) { window.speechSynthesis.resume(); setIsPaused(false); return; }

    setIsLoading(true);
    try {
      await waitForVoices();
      window.speechSynthesis.cancel();
      const utterance = createNaturalUtterance(EMAIL_MARKETING_TTS_TEXT);
      utteranceRef.current = utterance;
      utterance.onstart = () => { setIsLoading(false); setIsPlaying(true); };
      utterance.onend = () => { setIsPlaying(false); setIsPaused(false); };
      utterance.onerror = (event) => {
        setIsLoading(false); setIsPlaying(false); setIsPaused(false);
        if (event.error !== "canceled") toast.error("Failed to play audio guide");
      };
      window.speechSynthesis.speak(utterance);
    } catch { setIsLoading(false); toast.error("Failed to initialize audio"); }
  }, [isPlaying, isPaused]);

  const stop = useCallback(() => { window.speechSynthesis.cancel(); setIsPlaying(false); setIsPaused(false); }, []);

  useEffect(() => { return () => { window.speechSynthesis.cancel(); }; }, []);

  return (
    <div className="space-y-4">
      {/* TTS Card */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <Card className="bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border-violet-500/30">
          <CardContent className="py-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                    <Mail className="h-5 w-5 text-violet-600" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">Email Marketing Integration Guide</p>
                    <p className="text-xs text-muted-foreground">
                      How to connect Active Campaign, Constant Contact, Mailchimp &amp; more
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isPlaying && (
                    <Button variant="ghost" size="sm" onClick={stop} className="h-8 w-8 p-0">
                      <VolumeX className="h-4 w-4" />
                    </Button>
                  )}
                  <Button onClick={speak} disabled={isLoading} size="sm" className="gap-2 bg-violet-600 hover:bg-violet-700 text-white">
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : isPlaying ? (isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />) : <Volume2 className="h-4 w-4" />}
                    {isLoading ? "Loading..." : isPlaying ? (isPaused ? "Resume" : "Pause") : "Listen"}
                  </Button>
                </div>
              </div>

              <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="sm" className="w-full justify-between text-xs text-muted-foreground hover:text-foreground">
                    {isExpanded ? "Hide guide text" : "Show guide text"}
                    {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 p-3 bg-background/50 rounded-lg text-sm text-muted-foreground whitespace-pre-line max-h-64 overflow-y-auto"
                      >
                        {EMAIL_MARKETING_TTS_TEXT.trim()}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CollapsibleContent>
              </Collapsible>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Supported Platforms */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Supported Email Marketing Platforms</CardTitle>
          <CardDescription>Connect your outreach pipeline with any of these platforms using their API keys.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {PLATFORMS.map(platform => (
              <a
                key={platform.name}
                href={platform.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border hover:border-primary/50 hover:bg-muted/50 transition-all group"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium group-hover:text-primary transition-colors">{platform.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{platform.desc}</p>
                </div>
                <ExternalLink className="h-3 w-3 text-muted-foreground flex-shrink-0" />
              </a>
            ))}
          </div>
          <div className="mt-4 p-3 rounded-lg bg-muted">
            <p className="text-xs text-muted-foreground">
              <strong>💡 Tip:</strong> Most platforms also support integration through <strong>Zapier</strong> or <strong>Make</strong> (formerly Integromat) for a no-code setup. Search for your platform in either tool's marketplace.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
