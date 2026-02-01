import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Volume2, VolumeX, Pause, Play, Loader2, Calculator, ChevronDown, ChevronUp, AlertTriangle, Lightbulb, Target, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDemo } from "@/contexts/DemoContext";
import { Badge } from "@/components/ui/badge";

const INSTRUCTIONS_TEXT = `
Welcome to Startup Tools! This section helps you secure financing and track your County Board application—two critical steps in launching your agency.

The Loan Provider Integration connects you with financing partners who specialize in Ohio DD agency startups. Whether you need working capital, equipment financing, or a line of credit, these resources can help bridge the gap until Medicaid payments begin.

The County Board Tracker helps you monitor your application status with your local County Board of Developmental Disabilities. Most agencies need County Board approval before serving individuals, so tracking this timeline is essential.

Remember: funding and approvals often take longer than expected. Start these processes early—ideally 3 to 6 months before your planned launch date.
`;

const SCENARIOS = [
  {
    title: "The Bootstrap Founder",
    description: "Sarah has $50,000 saved and wants to start an Independent Provider agency. She's wondering if she needs additional financing.",
    outcome: "Using the Startup Cost Calculator, Sarah discovers her total startup costs are $35,000, leaving her with a $15,000 cushion. She decides to secure a small line of credit as backup but doesn't need a full loan.",
  },
  {
    title: "The Group Home Investor",
    description: "Marcus wants to open a 4-bed Group Home but the property alone costs $200,000. His County Board requires proof of financing before approving his application.",
    outcome: "Marcus uses the Loan Provider Integration to connect with an SBA lender specializing in healthcare real estate. He secures pre-approval, submits it to his County Board, and gets conditional approval within 60 days.",
  },
  {
    title: "The Career Changer",
    description: "Lisa is transitioning from nursing to starting her own agency. She's unfamiliar with County Board processes and doesn't know where to begin.",
    outcome: "Lisa uses the County Board Tracker to identify her local board, learn their requirements, and set milestone reminders. She discovers her county requires a site visit before approval—something she would have missed otherwise.",
  },
];

const EXAMPLES = [
  {
    title: "Financing Timeline",
    content: "Most DD agency loans take 30-90 days to close. SBA loans may take longer (60-120 days). Plan your timeline accordingly and apply early.",
  },
  {
    title: "County Board Requirements",
    content: "Each Ohio county has different requirements. Some need criminal background checks first, others require a business plan, and many want to see proof of training completion.",
  },
  {
    title: "Cash Flow Planning",
    content: "Medicaid payments typically arrive 30-60 days after service delivery. Ensure your financing covers at least 3 months of operating expenses before revenue begins.",
  },
];

const PITFALLS = [
  {
    title: "Waiting Too Long to Apply",
    description: "Many founders wait until they've completed DODD certification to approach lenders or County Boards. This can delay your launch by 3-6 months.",
    solution: "Start financing conversations and County Board outreach during your planning phase—not after certification.",
  },
  {
    title: "Underestimating Startup Costs",
    description: "New providers often budget for initial costs but forget about operating reserves, insurance, and the cash flow gap before Medicaid payments arrive.",
    solution: "Use the Startup Cost Calculator and add 20-30% buffer. Ensure financing covers at least 3-6 months of operations.",
  },
  {
    title: "Ignoring County-Specific Rules",
    description: "Each County Board has unique requirements. What works in Franklin County may not work in Cuyahoga County.",
    solution: "Contact your specific County Board early to understand their exact requirements and timeline expectations.",
  },
  {
    title: "Poor Documentation",
    description: "Lenders and County Boards reject applications with missing or incomplete documentation, causing significant delays.",
    solution: "Use the County Board Tracker checklist to ensure all required documents are gathered before submitting.",
  },
];

// Demo-specific enhanced data
const DEMO_LOAN_PROGRESS = {
  applicationStatus: "Pre-Approved",
  lender: "Ohio Small Business Finance",
  amount: "$125,000",
  rate: "7.5% APR",
  nextStep: "Final documentation review scheduled for next week",
  timeline: "Expected closing: 15 days",
};

const DEMO_COUNTY_BOARD_STATUS = {
  county: "Franklin County",
  applicationDate: "November 15, 2024",
  status: "Under Review",
  assignedContact: "Jennifer Martinez, Provider Relations",
  phone: "(614) 555-0147",
  nextMilestone: "Site visit scheduled December 8, 2024",
  requiredDocuments: [
    { name: "Business Plan", status: "Submitted" },
    { name: "Proof of Insurance", status: "Submitted" },
    { name: "Background Checks", status: "Pending - 2 staff" },
    { name: "Training Certificates", status: "In Progress" },
  ],
};

export function StartupToolsTTSInstructions() {
  const { isDemoMode } = useDemo();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(isDemoMode); // Auto-expand in demo mode
  const [activeTab, setActiveTab] = useState("overview");
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback(async (text: string = INSTRUCTIONS_TEXT) => {
    if (!("speechSynthesis" in window)) {
      toast.error("Text-to-speech is not supported in your browser");
      return;
    }

    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    setIsLoading(true);

    try {
      await waitForVoices();
      window.speechSynthesis.cancel();

      const utterance = createNaturalUtterance(text);
      utteranceRef.current = utterance;

      utterance.onstart = () => {
        setIsLoading(false);
        setIsPlaying(true);
      };

      utterance.onend = () => {
        setIsPlaying(false);
        setIsPaused(false);
      };

      utterance.onerror = (event) => {
        console.error("Speech synthesis error:", event);
        setIsLoading(false);
        setIsPlaying(false);
        setIsPaused(false);
        if (event.error !== "canceled") {
          toast.error("Failed to play audio guide");
        }
      };

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error("TTS error:", error);
      setIsLoading(false);
      toast.error("Failed to initialize audio");
    }
  }, [isPlaying, isPaused]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const getTabContent = (tab: string): string => {
    switch (tab) {
      case "scenarios":
        return SCENARIOS.map(s => `${s.title}. ${s.description} ${s.outcome}`).join(" Next scenario: ");
      case "examples":
        return EXAMPLES.map(e => `${e.title}. ${e.content}`).join(" ");
      case "pitfalls":
        return PITFALLS.map(p => `${p.title}. ${p.description} Solution: ${p.solution}`).join(" Next pitfall: ");
      default:
        return INSTRUCTIONS_TEXT;
    }
  };

  const handleTabListen = (tab: string) => {
    stop();
    setTimeout(() => speak(getTabContent(tab)), 100);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mb-6"
    >
      <Card className={`bg-gradient-to-r ${isDemoMode ? 'from-emerald-500/20 to-teal-500/20 border-emerald-500/50 shadow-lg shadow-emerald-500/10' : 'from-emerald-500/10 to-teal-500/10 border-emerald-500/30'}`}>
        <CardContent className="py-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full ${isDemoMode ? 'bg-emerald-500/30' : 'bg-emerald-500/20'} flex items-center justify-center flex-shrink-0`}>
                  <Calculator className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-foreground text-sm">Startup Tools Audio Guide</p>
                    {isDemoMode && (
                      <Badge variant="outline" className="border-emerald-500/50 bg-emerald-500/10 text-emerald-600 text-[10px] px-1.5 py-0 gap-1">
                        <FlaskConical className="h-2.5 w-2.5" />
                        Demo
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Learn about financing and County Board applications
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isPlaying && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={stop}
                    className="h-8 w-8 p-0"
                  >
                    <VolumeX className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  onClick={() => speak()}
                  disabled={isLoading}
                  size="sm"
                  className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : isPlaying ? (
                    isPaused ? (
                      <Play className="h-4 w-4" />
                    ) : (
                      <Pause className="h-4 w-4" />
                    )
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                  {isLoading ? "Loading..." : isPlaying ? (isPaused ? "Resume" : "Pause") : "Listen"}
                </Button>
              </div>
            </div>

            <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="w-full justify-between text-xs text-muted-foreground hover:text-foreground">
                  {isExpanded ? "Hide guide content" : "Show guide content"}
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
                      className="mt-3"
                    >
                      <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList className={`flex flex-wrap h-auto gap-1 w-full mb-4 ${isDemoMode ? 'sm:grid sm:grid-cols-5' : 'sm:grid sm:grid-cols-4'}`}>
                          <TabsTrigger value="overview" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px]">Overview</TabsTrigger>
                          <TabsTrigger value="scenarios" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px]">Scenarios</TabsTrigger>
                          <TabsTrigger value="examples" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px]">Examples</TabsTrigger>
                          <TabsTrigger value="pitfalls" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px]">Pitfalls</TabsTrigger>
                          {isDemoMode && (
                            <TabsTrigger value="demo-status" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[70px] text-emerald-600">
                              <FlaskConical className="h-3 w-3 mr-1 hidden sm:inline" />
                              Status
                            </TabsTrigger>
                          )}
                        </TabsList>

                        <TabsContent value="overview" className="space-y-3">
                          <div className="p-3 bg-background/50 rounded-lg text-sm text-foreground whitespace-pre-line">
                            {INSTRUCTIONS_TEXT.trim()}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTabListen("overview")}
                            className="gap-2"
                          >
                            <Volume2 className="h-3 w-3" />
                            Listen to Overview
                          </Button>
                        </TabsContent>

                        <TabsContent value="scenarios" className="space-y-3">
                          {SCENARIOS.map((scenario, index) => (
                            <div key={index} className="p-3 bg-background/50 rounded-lg border border-border/50">
                              <div className="flex items-start gap-2 mb-2">
                                <Target className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                                <h4 className="font-medium text-sm">{scenario.title}</h4>
                              </div>
                              <p className="text-xs text-foreground/90 mb-2">{scenario.description}</p>
                              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                                <strong>Outcome:</strong> {scenario.outcome}
                              </p>
                            </div>
                          ))}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTabListen("scenarios")}
                            className="gap-2"
                          >
                            <Volume2 className="h-3 w-3" />
                            Listen to Scenarios
                          </Button>
                        </TabsContent>

                        <TabsContent value="examples" className="space-y-3">
                          {EXAMPLES.map((example, index) => (
                            <div key={index} className="p-3 bg-background/50 rounded-lg border border-border/50">
                              <div className="flex items-start gap-2 mb-2">
                                <Lightbulb className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                                <h4 className="font-medium text-sm">{example.title}</h4>
                              </div>
                              <p className="text-xs text-foreground/90">{example.content}</p>
                            </div>
                          ))}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTabListen("examples")}
                            className="gap-2"
                          >
                            <Volume2 className="h-3 w-3" />
                            Listen to Examples
                          </Button>
                        </TabsContent>

                        <TabsContent value="pitfalls" className="space-y-3">
                          {PITFALLS.map((pitfall, index) => (
                            <div key={index} className="p-3 bg-background/50 rounded-lg border border-destructive/20">
                              <div className="flex items-start gap-2 mb-2">
                                <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                                <h4 className="font-medium text-sm text-destructive">{pitfall.title}</h4>
                              </div>
                              <p className="text-xs text-foreground/90 mb-2">{pitfall.description}</p>
                              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                                <strong>Solution:</strong> {pitfall.solution}
                              </p>
                            </div>
                          ))}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTabListen("pitfalls")}
                            className="gap-2"
                          >
                            <Volume2 className="h-3 w-3" />
                            Listen to Pitfalls
                          </Button>
                        </TabsContent>

                        {isDemoMode && (
                          <TabsContent value="demo-status" className="space-y-4">
                            <div className="p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                              <div className="flex items-center gap-2 mb-3">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                <h4 className="font-medium text-sm text-emerald-700 dark:text-emerald-300">Demo: Loan Application Progress</h4>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <div>
                                  <span className="text-muted-foreground">Status:</span>
                                  <span className="ml-2 font-medium text-emerald-600">{DEMO_LOAN_PROGRESS.applicationStatus}</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Lender:</span>
                                  <span className="ml-2 font-medium">{DEMO_LOAN_PROGRESS.lender}</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Amount:</span>
                                  <span className="ml-2 font-medium">{DEMO_LOAN_PROGRESS.amount}</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Rate:</span>
                                  <span className="ml-2 font-medium">{DEMO_LOAN_PROGRESS.rate}</span>
                                </div>
                              </div>
                              <div className="mt-2 text-xs">
                                <span className="text-muted-foreground">Next Step:</span>
                                <span className="ml-2">{DEMO_LOAN_PROGRESS.nextStep}</span>
                              </div>
                              <div className="mt-1 text-xs text-amber-600">
                                <span className="font-medium">{DEMO_LOAN_PROGRESS.timeline}</span>
                              </div>
                            </div>

                            <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
                              <div className="flex items-center gap-2 mb-3">
                                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                                <h4 className="font-medium text-sm text-blue-700 dark:text-blue-300">Demo: County Board Application</h4>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <div>
                                  <span className="text-muted-foreground">County:</span>
                                  <span className="ml-2 font-medium">{DEMO_COUNTY_BOARD_STATUS.county}</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Status:</span>
                                  <span className="ml-2 font-medium text-blue-600">{DEMO_COUNTY_BOARD_STATUS.status}</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Submitted:</span>
                                  <span className="ml-2">{DEMO_COUNTY_BOARD_STATUS.applicationDate}</span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Contact:</span>
                                  <span className="ml-2">{DEMO_COUNTY_BOARD_STATUS.assignedContact}</span>
                                </div>
                              </div>
                              <div className="mt-2 text-xs text-amber-600">
                                <span className="font-medium">Next: {DEMO_COUNTY_BOARD_STATUS.nextMilestone}</span>
                              </div>
                              <div className="mt-3">
                                <p className="text-xs text-muted-foreground mb-2">Required Documents:</p>
                                <div className="space-y-1">
                                  {DEMO_COUNTY_BOARD_STATUS.requiredDocuments.map((doc, i) => (
                                    <div key={i} className="flex items-center justify-between text-xs">
                                      <span>{doc.name}</span>
                                      <Badge 
                                        variant="outline" 
                                        className={`text-[10px] ${
                                          doc.status === 'Submitted' 
                                            ? 'border-emerald-500/50 text-emerald-600' 
                                            : doc.status === 'Pending - 2 staff'
                                            ? 'border-amber-500/50 text-amber-600'
                                            : 'border-blue-500/50 text-blue-600'
                                        }`}
                                      >
                                        {doc.status}
                                      </Badge>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </TabsContent>
                        )}
                      </Tabs>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
