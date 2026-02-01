import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Volume2, 
  VolumeX, 
  Pause, 
  Play, 
  Loader2, 
  AlertTriangle, 
  X,
  BookOpen,
  Lightbulb,
  AlertOctagon,
  Wrench
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const TTS_CONTENT = {
  overview: `
Welcome to MUI Incident Reporting. This workflow guides you through Ohio's Major Unusual Incident process as required by OAC 5123-17-02.

The workflow has six steps: Safety and Immediate Response, Supervisor Notification, Evidence Preservation, Filing the MUI Report, Internal Documentation, and Follow-up Actions.

There are 13 MUI categories ranging from deaths and abuse to rights violations and missing persons. Each category has specific reporting timeframes. Critical incidents like death, abuse, or exploitation must be reported within 24 hours. Other categories have a 3-day deadline.

Always prioritize safety first. Ensure the individual is safe and get medical attention if needed. Then notify your supervisor immediately, even before documentation. This verbal notification is required by regulation.

Remember: Every MUI requires both immediate verbal notification and written documentation within the required timeframe.
`,
  scenarios: `
Let me walk you through some common incident scenarios.

Scenario one: An individual falls during a community outing and appears to have a minor injury. First, assess for safety and provide first aid. Even if the injury seems minor, this could be a "Significant Injury" MUI if it requires medical treatment. Notify your supervisor immediately and document what happened, where, and who witnessed it.

Scenario two: During a routine visit, an individual discloses that another staff member yelled at them and grabbed their arm yesterday. This is a potential abuse allegation. Stop what you're doing and listen carefully. Do not interview the individual further or investigate yourself. Notify your supervisor immediately. Preserve any evidence and document the exact words used by the individual.

Scenario three: Medication count reveals three pills missing from a controlled substance. This is a potential misappropriation or theft situation. Secure the medication immediately. Do not confront anyone. Notify your supervisor and document the exact count, who had access, and the timeline.

Scenario four: An individual leaves the residence without notifying staff and cannot be located. Begin your agency's search protocol immediately. Notify supervisor and potentially law enforcement depending on vulnerability. Document the last known location, what they were wearing, and the timeline of discovery.

In all scenarios, remember the three priorities: safety first, notification second, documentation third.
`,
  pitfalls: `
Here are common pitfalls to avoid in MUI reporting.

Pitfall one: Waiting too long to notify your supervisor. Many staff want to gather all the facts first, but verbal notification must happen immediately. Your supervisor needs to know right away, even if you say "I don't have all the details yet."

Pitfall two: Investigating abuse allegations yourself. If someone discloses abuse, your job is to listen, document their exact words, and report upward. Never interview witnesses, confront the alleged perpetrator, or try to determine if the allegation is true.

Pitfall three: Incomplete documentation. Vague statements like "individual was upset" or "incident occurred in the afternoon" won't hold up. Document specific times, exact quotes, full names of everyone involved, and precise locations.

Pitfall four: Forgetting to preserve evidence. Physical evidence, medication counts, photos of injuries or scenes, and written statements should be secured immediately. Once evidence is contaminated or lost, it cannot be recovered.

Pitfall five: Missing the reporting deadline. 24 hours for critical incidents and 3 business days for others. These are hard deadlines. Late reports can result in citations, and more importantly, can harm the investigation.

Pitfall six: Not reporting because you're unsure if it qualifies as an MUI. When in doubt, report. It's better to over-report and have the County Board determine it doesn't qualify than to under-report and miss a true incident.
`,
  tools: `
This workflow provides several tools to help you report correctly.

The Category Selector helps you identify the correct MUI type. Click on a category to see its definition, examples, and the specific reporting deadline. Categories are color-coded by severity: red for critical 24-hour deadlines and amber for standard 3-day deadlines.

The Step-by-Step Workflow breaks the process into six manageable phases. Each step includes a checklist of required actions. You can mark items complete as you go, and the system tracks your progress.

The Documentation Forms provide structured fields for capturing all required information. This ensures you don't miss critical details that investigators need.

The Print Report function generates a formatted, OAC-compliant document you can submit to your County Board. It compiles all the information you've entered into a professional report format.

The Save Draft feature lets you save your progress and return later. This is helpful for complex incidents that require gathering additional information.

Finally, the timeline indicators show you exactly how much time remains before your filing deadline, helping you stay compliant with regulatory requirements.

Use these tools together to ensure complete, timely, and accurate incident reporting.
`
};

type ContentTab = keyof typeof TTS_CONTENT;

export function IncidentReportingTTSGuide() {
  const [activeTab, setActiveTab] = useState<ContentTab>("overview");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [playingTab, setPlayingTab] = useState<ContentTab | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback(async (tab: ContentTab) => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech is not supported in your browser");
      return;
    }

    // If same tab is playing, toggle pause
    if (playingTab === tab && isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }

    // If same tab is paused, resume
    if (playingTab === tab && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    // Start new playback
    setIsLoading(true);
    window.speechSynthesis.cancel();

    await waitForVoices();

    const utterance = createNaturalUtterance(TTS_CONTENT[tab].trim());
    utteranceRef.current = utterance;

    utterance.onstart = () => {
      setIsLoading(false);
      setIsPlaying(true);
      setIsPaused(false);
      setPlayingTab(tab);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setPlayingTab(null);
    };

    utterance.onerror = (event) => {
      console.error("Speech synthesis error:", event);
      setIsLoading(false);
      setIsPlaying(false);
      setIsPaused(false);
      setPlayingTab(null);
      toast.error("Failed to play audio. Please try again.");
    };

    window.speechSynthesis.speak(utterance);
  }, [isPlaying, isPaused, playingTab]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setPlayingTab(null);
  }, []);

  const scrollToTool = useCallback((toolId: string) => {
    const element = document.getElementById(toolId);
    if (element) {
      // Collapse the guide first
      setIsExpanded(false);
      // Scroll to element after a short delay
      setTimeout(() => {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        // Add highlight effect
        element.classList.add("ring-2", "ring-primary", "ring-offset-2");
        setTimeout(() => {
          element.classList.remove("ring-2", "ring-primary", "ring-offset-2");
        }, 2000);
      }, 300);
      toast.success(`Scrolled to ${toolId.replace(/-/g, " ")}`);
    } else {
      toast.info("This tool is available within the workflow steps");
    }
  }, []);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const getTabIcon = (tab: ContentTab) => {
    switch (tab) {
      case "overview": return <BookOpen className="h-4 w-4" />;
      case "scenarios": return <Lightbulb className="h-4 w-4" />;
      case "pitfalls": return <AlertOctagon className="h-4 w-4" />;
      case "tools": return <Wrench className="h-4 w-4" />;
    }
  };

  const getTabLabel = (tab: ContentTab) => {
    switch (tab) {
      case "overview": return "Overview";
      case "scenarios": return "Scenarios";
      case "pitfalls": return "Pitfalls";
      case "tools": return "Tools";
    }
  };

  const renderPlayButton = (tab: ContentTab) => {
    const isCurrentTabPlaying = playingTab === tab && isPlaying;
    const isCurrentTabPaused = playingTab === tab && isPaused;
    const isCurrentTabLoading = playingTab === tab && isLoading;

    if (isCurrentTabLoading) {
      return (
        <Button variant="outline" disabled size="sm" className="gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading...
        </Button>
      );
    }

    if (isCurrentTabPlaying || isCurrentTabPaused) {
      return (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => speak(tab)}
            className="gap-2"
          >
            {isCurrentTabPaused ? (
              <>
                <Play className="h-4 w-4" />
                Resume
              </>
            ) : (
              <>
                <Pause className="h-4 w-4" />
                Pause
              </>
            )}
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="destructive"
                size="icon"
                className="h-8 w-8"
                onClick={stop}
              >
                <VolumeX className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Stop</p>
            </TooltipContent>
          </Tooltip>
        </div>
      );
    }

    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => speak(tab)}
        className="gap-2"
        disabled={isLoading}
      >
        <Volume2 className="h-4 w-4" />
        Listen
      </Button>
    );
  };

  return (
    <Card className="bg-primary/5 border-primary/20 mb-6">
      <CardContent className="py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="font-medium text-foreground text-sm">MUI Reporting Guide</p>
              <p className="text-xs text-muted-foreground">
                Audio guidance for incident reporting, scenarios, pitfalls, and tools
              </p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? "Hide Guide" : "Show Guide"}
          </Button>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-4 pt-4 border-t border-primary/10">
                <div className="flex justify-between items-start mb-4">
                  <p className="font-medium text-sm text-foreground">
                    MUI Incident Reporting Training
                  </p>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => setIsExpanded(false)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Close</p>
                    </TooltipContent>
                  </Tooltip>
                </div>

                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ContentTab)}>
                  <TabsList className="grid grid-cols-4 mb-4">
                    {(["overview", "scenarios", "pitfalls", "tools"] as ContentTab[]).map((tab) => (
                      <Tooltip key={tab}>
                        <TooltipTrigger asChild>
                          <TabsTrigger value={tab} className="gap-1 text-xs sm:text-sm">
                            {getTabIcon(tab)}
                            <span className="hidden sm:inline">{getTabLabel(tab)}</span>
                          </TabsTrigger>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{getTabLabel(tab)}</p>
                        </TooltipContent>
                      </Tooltip>
                    ))}
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium text-foreground flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-primary" />
                        Overview & Process
                      </h4>
                      {renderPlayButton("overview")}
                    </div>
                    <div className="text-sm text-muted-foreground space-y-3">
                      <p>
                        The MUI workflow follows <strong className="text-foreground">OAC 5123-17-02</strong> requirements 
                        with 6 structured steps and 13 incident categories.
                      </p>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div className="p-3 bg-accent/50 rounded-lg">
                          <p className="font-medium text-foreground text-xs mb-2">🔴 Critical (24hr)</p>
                          <p className="text-xs">Death, Abuse, Neglect, Exploitation, Sexual Abuse, Missing Person</p>
                        </div>
                        <div className="p-3 bg-accent/50 rounded-lg">
                          <p className="font-medium text-foreground text-xs mb-2">🟡 Standard (3 days)</p>
                          <p className="text-xs">Significant Injury, Rights Violations, Law Enforcement, Unapproved Behavior Support</p>
                        </div>
                      </div>
                      <p className="text-xs">
                        <strong className="text-foreground">Key Priority Order:</strong> Safety → Supervisor Notification → Documentation
                      </p>
                    </div>
                  </TabsContent>

                  <TabsContent value="scenarios" className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium text-foreground flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-amber-500" />
                        Real-World Scenarios
                      </h4>
                      {renderPlayButton("scenarios")}
                    </div>
                    <div className="text-sm text-muted-foreground space-y-3">
                      <div className="space-y-2">
                        <div className="p-3 border rounded-lg">
                          <p className="font-medium text-foreground text-xs mb-1">Scenario 1: Fall with Injury</p>
                          <p className="text-xs">Assess safety → First aid → Notify supervisor → Document details (who, what, where, when)</p>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <p className="font-medium text-foreground text-xs mb-1">Scenario 2: Abuse Disclosure</p>
                          <p className="text-xs">Listen carefully → Don't investigate → Notify supervisor immediately → Document exact words</p>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <p className="font-medium text-foreground text-xs mb-1">Scenario 3: Missing Medication</p>
                          <p className="text-xs">Secure medication → Don't confront → Notify supervisor → Document count and access</p>
                        </div>
                        <div className="p-3 border rounded-lg">
                          <p className="font-medium text-foreground text-xs mb-1">Scenario 4: Missing Person</p>
                          <p className="text-xs">Begin search protocol → Notify supervisor/law enforcement → Document last known details</p>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="pitfalls" className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium text-foreground flex items-center gap-2">
                        <AlertOctagon className="h-4 w-4 text-destructive" />
                        Common Pitfalls to Avoid
                      </h4>
                      {renderPlayButton("pitfalls")}
                    </div>
                    <div className="text-sm text-muted-foreground space-y-2">
                      <div className="grid gap-2">
                        <div className="flex items-start gap-2 p-2 bg-destructive/5 rounded-lg">
                          <span className="text-destructive font-bold">✗</span>
                          <div>
                            <p className="font-medium text-foreground text-xs">Delayed Notification</p>
                            <p className="text-xs">Notify supervisor immediately—even without all facts</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 p-2 bg-destructive/5 rounded-lg">
                          <span className="text-destructive font-bold">✗</span>
                          <div>
                            <p className="font-medium text-foreground text-xs">Self-Investigating Abuse</p>
                            <p className="text-xs">Never interview witnesses or confront alleged perpetrators</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 p-2 bg-destructive/5 rounded-lg">
                          <span className="text-destructive font-bold">✗</span>
                          <div>
                            <p className="font-medium text-foreground text-xs">Vague Documentation</p>
                            <p className="text-xs">Include specific times, exact quotes, full names, precise locations</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 p-2 bg-destructive/5 rounded-lg">
                          <span className="text-destructive font-bold">✗</span>
                          <div>
                            <p className="font-medium text-foreground text-xs">Lost Evidence</p>
                            <p className="text-xs">Secure photos, medication counts, and statements immediately</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 p-2 bg-destructive/5 rounded-lg">
                          <span className="text-destructive font-bold">✗</span>
                          <div>
                            <p className="font-medium text-foreground text-xs">Under-Reporting</p>
                            <p className="text-xs">When in doubt, report—let the County Board determine qualification</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="tools" className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium text-foreground flex items-center gap-2">
                        <Wrench className="h-4 w-4 text-primary" />
                        Available Tools
                      </h4>
                      {renderPlayButton("tools")}
                    </div>
                    <p className="text-xs text-muted-foreground">Click any tool to scroll to it in the workflow below</p>
                    <div className="text-sm text-muted-foreground space-y-2">
                      <div className="grid sm:grid-cols-2 gap-2">
                        <button
                          onClick={() => scrollToTool("category-selector")}
                          className="p-3 border rounded-lg text-left hover:bg-accent/50 hover:border-primary/50 transition-colors cursor-pointer"
                        >
                          <p className="font-medium text-foreground text-xs mb-1">📋 Category Selector</p>
                          <p className="text-xs">Color-coded categories with definitions and deadlines</p>
                        </button>
                        <button
                          onClick={() => scrollToTool("workflow-stepper")}
                          className="p-3 border rounded-lg text-left hover:bg-accent/50 hover:border-primary/50 transition-colors cursor-pointer"
                        >
                          <p className="font-medium text-foreground text-xs mb-1">✓ Step-by-Step Workflow</p>
                          <p className="text-xs">6-phase process with checklists and progress tracking</p>
                        </button>
                        <button
                          onClick={() => scrollToTool("documentation-form")}
                          className="p-3 border rounded-lg text-left hover:bg-accent/50 hover:border-primary/50 transition-colors cursor-pointer"
                        >
                          <p className="font-medium text-foreground text-xs mb-1">📝 Documentation Forms</p>
                          <p className="text-xs">Structured fields for all required information</p>
                        </button>
                        <button
                          onClick={() => scrollToTool("print-report")}
                          className="p-3 border rounded-lg text-left hover:bg-accent/50 hover:border-primary/50 transition-colors cursor-pointer"
                        >
                          <p className="font-medium text-foreground text-xs mb-1">🖨️ Print Report</p>
                          <p className="text-xs">Generate OAC-compliant formatted documents</p>
                        </button>
                        <button
                          onClick={() => scrollToTool("save-draft")}
                          className="p-3 border rounded-lg text-left hover:bg-accent/50 hover:border-primary/50 transition-colors cursor-pointer"
                        >
                          <p className="font-medium text-foreground text-xs mb-1">💾 Save Draft</p>
                          <p className="text-xs">Save progress and return for complex incidents</p>
                        </button>
                        <button
                          onClick={() => scrollToTool("timeline-indicator")}
                          className="p-3 border rounded-lg text-left hover:bg-accent/50 hover:border-primary/50 transition-colors cursor-pointer"
                        >
                          <p className="font-medium text-foreground text-xs mb-1">⏱️ Timeline Indicators</p>
                          <p className="text-xs">Visual deadline tracking for compliance</p>
                        </button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
