import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Star,
  Volume2,
  VolumeX,
  ChevronDown,
  MessageSquare,
  User,
  ClipboardList,
  Shield,
  Target,
  Lightbulb,
  HelpCircle,
  ThumbsUp,
  ThumbsDown,
  Minus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useProviderSelection } from "@/contexts/ProviderSelectionContext";

interface AuditQuestion {
  id: string;
  question: string;
  context: string;
  goodResponse: string;
  badResponse: string;
  tips: string[];
}

interface AuditScenario {
  id: string;
  title: string;
  level: "bad" | "average" | "great";
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  summary: string;
  narrative: string;
  why: string;
  what: string;
  where: string;
  consultation: string;
  how: string;
  execution: string;
  oversight: string;
  outcome: string;
  lessons: string[];
  questions: AuditQuestion[];
}

const AUDIT_SCENARIOS: AuditScenario[] = [
  {
    id: "bad",
    title: "Crisis Audit",
    level: "bad",
    icon: <AlertTriangle className="w-5 h-5" />,
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    summary: "Multiple citations, immediate jeopardy findings, and required plan of correction",
    narrative: "Sunrise Care Agency received an unannounced survey following a Major Unusual Incident. The surveyor arrived at 8:30 AM on a Monday. Within the first hour, they discovered incomplete medication administration records, expired staff certifications, and an individual without current documentation. By afternoon, the survey expanded to a full certification review.",
    why: "This scenario occurs when agencies neglect daily compliance routines, fail to maintain documentation systems, and lack internal audit processes. Often triggered by an MUI that exposes systemic issues.",
    what: "The surveyor will examine individual records, staff files, medication logs, training records, policies, and physical environment. They're looking for patterns of non-compliance, not isolated incidents.",
    where: "Surveys can occur at any service location - main office, residential sites, day programs, or during community outings. Be prepared at all locations.",
    consultation: "Before the survey: contact your compliance consultant immediately. During: answer only what's asked, don't volunteer. After: seek legal and compliance guidance before responding.",
    how: "The survey process involves document review, staff interviews, individual interviews, observation of services, and environmental inspection. It can take hours to days depending on findings.",
    execution: "Staff were unprepared, couldn't locate documents, gave inconsistent answers, and appeared nervous. Leadership wasn't available for first two hours. No designated compliance point person.",
    oversight: "The agency lacked a systematic oversight process. No internal audits, no expiration tracking, no documentation review schedule. Problems accumulated until the survey exposed them all.",
    outcome: "Agency received 12 citations including 2 immediate jeopardy findings. Required to submit Plan of Correction within 10 days. Placed on enhanced monitoring for 6 months. Lost one contract.",
    lessons: [
      "Implement daily documentation checks",
      "Create certification expiration tracking system",
      "Designate compliance point person at each site",
      "Conduct monthly internal audits",
      "Train all staff on survey response protocols"
    ],
    questions: [
      {
        id: "bad-1",
        question: "Can you show me the MAR for Individual X for the past 30 days?",
        context: "Surveyor is checking medication administration documentation",
        goodResponse: "Yes, I'll pull that right away. Our MARs are organized by individual in this binder. Here's the complete record with all administrations documented, including the nurse's initials and any PRN notes.",
        badResponse: "Um, I think those are in the office somewhere. Sarah usually handles the MARs. Let me call her... She's not answering. Can you come back later?",
        tips: [
          "Know where all documentation is stored",
          "Have backup access to all records",
          "MARs should be accessible within minutes, not hours"
        ]
      },
      {
        id: "bad-2",
        question: "I see staff member John Smith. Can you show me his current CPR certification?",
        context: "Surveyor is verifying staff credentials",
        goodResponse: "Absolutely. Our staff credential files are organized alphabetically. Here's John's file with his current CPR card - you can see it's valid through next March. We track all expirations 90 days out.",
        badResponse: "John's been here for years, I'm sure he's certified. I don't know where those files are kept. Maybe in the administrator's office? She's on vacation this week.",
        tips: [
          "Maintain organized staff credential files",
          "Track expiration dates proactively",
          "Multiple staff should know file locations"
        ]
      },
      {
        id: "bad-3",
        question: "What is your process when an MUI occurs?",
        context: "Surveyor is assessing incident response protocols",
        goodResponse: "We follow DODD's MUI requirements exactly. Staff immediately secure safety, then notify the supervisor within the hour. The administrator enters it in DODD's system within the required timeframe. We have a checklist we follow every time, and I can show you our documentation.",
        badResponse: "Well, it depends on what happened. Usually someone tells someone and eventually it gets reported. I'm not really sure of the exact steps.",
        tips: [
          "All staff should know MUI reporting steps",
          "Have written protocols readily available",
          "Document your process compliance"
        ]
      }
    ]
  },
  {
    id: "average",
    title: "Standard Audit",
    level: "average",
    icon: <Minus className="w-5 h-5" />,
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
    summary: "Minor citations, areas for improvement identified, routine follow-up required",
    narrative: "Valley Services received their scheduled certification renewal survey. The surveyor arrived as expected and began a systematic review. While most documentation was in order, several gaps were identified: two staff training records were missing signatures, one ISP hadn't been updated after a goal change, and fire drill documentation was incomplete for one month.",
    why: "Average audits result from good-faith compliance efforts that have gaps due to process inconsistencies, staff turnover, or documentation oversights. The agency has systems but they're not fully maintained.",
    what: "The surveyor conducted a standard review across all certification areas. Documentation existed but had minor deficiencies. Staff knew their roles but weren't always certain about specific requirements.",
    where: "The survey covered the main administrative office and one residential site. Both locations had most required elements but showed inconsistent practices between sites.",
    consultation: "Agency had a compliance consultant but only contacted them quarterly. Regular check-ins could have caught issues before the survey.",
    how: "Survey took 1.5 days. Surveyor was thorough but not adversarial. Most questions were answered adequately with minor delays locating some documents.",
    execution: "Staff were generally prepared but showed uncertainty on some questions. Leadership was present and responsive. A few documents required time to locate.",
    oversight: "Agency conducts quarterly audits but not monthly reviews. Some issues fell between audit cycles. Tracking systems exist but aren't consistently updated.",
    outcome: "Agency received 4 minor citations. Plan of Correction required within 30 days. All items were correctible within normal operations. No enhanced monitoring required.",
    lessons: [
      "Move from quarterly to monthly internal audits",
      "Implement real-time documentation tracking",
      "Standardize processes across all sites",
      "Create checklist for common citation areas",
      "Regular staff competency checks"
    ],
    questions: [
      {
        id: "avg-1",
        question: "How do you ensure ISPs are updated when there are changes to individual needs?",
        context: "Surveyor is checking ISP maintenance processes",
        goodResponse: "We have a quarterly ISP review schedule, and any significant change triggers an immediate team meeting. Let me show you our tracking spreadsheet - you can see the last update was two weeks ago when we added a new goal. The SSA was notified and we have their acknowledgment here.",
        badResponse: "We review them when the annual meeting comes up. If something changes in between, we try to note it somewhere, but I'd have to check when the last update was.",
        tips: [
          "Maintain ISP change logs",
          "Document SSA communications",
          "Have clear triggers for ISP updates"
        ]
      },
      {
        id: "avg-2",
        question: "Can you explain your quality improvement process?",
        context: "Surveyor is assessing QI program implementation",
        goodResponse: "We have a formal QI plan that we update annually. We track incidents, satisfaction surveys, and compliance metrics quarterly. Here's our most recent QI report - you can see we identified medication errors as an area for improvement and implemented a double-check system that reduced errors by 40%.",
        badResponse: "We have a QI plan somewhere from when we got certified. We should probably update it. We do try to fix things when we notice problems.",
        tips: [
          "Keep QI plan current and active",
          "Document measurable improvements",
          "Review and update at least quarterly"
        ]
      },
      {
        id: "avg-3",
        question: "Show me documentation of your fire drill for March.",
        context: "Surveyor is checking safety compliance",
        goodResponse: "Here's our fire drill log. March's drill was on the 15th - we documented the time, who participated, evacuation route used, and total evacuation time of 2 minutes 30 seconds. We also noted one issue we identified and corrected: the back door stuck briefly.",
        badResponse: "Let me find that... I know we did one. Here's something, but it looks like it's only partially filled out. I think we forgot to write down the time that month.",
        tips: [
          "Complete drill documentation immediately",
          "Use standardized forms",
          "Review logs monthly for completeness"
        ]
      }
    ]
  },
  {
    id: "great",
    title: "Exemplary Audit",
    level: "great",
    icon: <Star className="w-5 h-5" />,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    summary: "No citations, commendations received, held up as model provider",
    narrative: "Horizon Support Services received an unannounced survey. Within 15 minutes, the compliance coordinator had assembled all requested documentation. Staff confidently answered questions and demonstrated thorough knowledge of individuals' needs. The surveyor commented on the organized systems and engaged staff throughout the visit.",
    why: "Exemplary audits result from systematic, proactive compliance culture. Daily routines, regular training, and continuous improvement are embedded in operations. Compliance isn't an event - it's how the agency operates.",
    what: "Every documentation area was current, complete, and easily accessible. Staff demonstrated not just compliance knowledge but understanding of why requirements exist and how they benefit individuals.",
    where: "All sites showed consistent practices. The surveyor visited three locations and found identical systems and staff competency at each.",
    consultation: "Agency maintains ongoing relationship with compliance consultant, meeting monthly to review metrics and address emerging issues before they become problems.",
    how: "Survey completed in half a day. Surveyor had few follow-up questions because initial documentation was so thorough. Time was spent observing quality of services rather than searching for problems.",
    execution: "Dedicated compliance coordinator greeted surveyor, had documentation staged, and facilitated efficient review. All staff were trained in survey response and demonstrated competency.",
    oversight: "Weekly compliance checks, monthly internal audits, quarterly comprehensive reviews. Real-time tracking dashboards flag issues immediately. Culture of accountability at all levels.",
    outcome: "Zero citations. Surveyor provided written commendation noting innovative practices. Agency asked to present at state conference. Cited as example for other providers.",
    lessons: [
      "Build compliance into daily operations",
      "Invest in staff training and competency",
      "Use technology for real-time tracking",
      "Create culture where everyone owns compliance",
      "Continuous improvement, not just compliance"
    ],
    questions: [
      {
        id: "great-1",
        question: "How do you ensure staff are competent to work with each individual?",
        context: "Surveyor is checking training and competency systems",
        goodResponse: "Every staff member completes comprehensive orientation including individual-specific training before working independently. Let me show you our competency tracking system - here's how we document initial training, observe performance, and require ongoing refreshers. For Individual X specifically, staff complete specialized training on their communication system and we verify competency quarterly.",
        badResponse: "N/A - this represents the exemplary response",
        tips: [
          "Document competency verification, not just training attendance",
          "Individual-specific training is essential",
          "Regular competency reassessment prevents drift"
        ]
      },
      {
        id: "great-2",
        question: "Tell me about your incident prevention strategies.",
        context: "Surveyor is assessing proactive safety culture",
        goodResponse: "We analyze every incident for root cause and track trends monthly. Let me show you our prevention dashboard - you can see we identified fall risk patterns and implemented environmental modifications that reduced falls by 60%. We also have a near-miss reporting system so we catch concerns before incidents occur. Staff are empowered to flag issues immediately through our safety committee.",
        badResponse: "N/A - this represents the exemplary response",
        tips: [
          "Move from reactive to proactive safety",
          "Data-driven prevention is compelling",
          "Engage staff in safety ownership"
        ]
      },
      {
        id: "great-3",
        question: "How do individuals have input into their services?",
        context: "Surveyor is checking person-centered practices",
        goodResponse: "Person-centered planning is core to everything we do. Each individual has a communication plan that ensures their voice is heard regardless of communication style. We document preferences in their profile and review monthly. Here's an example: Maria indicated she wanted more community activities, so we worked with her team to add weekly outings. You can see her satisfaction survey shows this was meaningful to her.",
        badResponse: "N/A - this represents the exemplary response",
        tips: [
          "Document how you adapt to individual communication needs",
          "Show evidence of individual choice",
          "Connect preference to action"
        ]
      }
    ]
  }
];

interface AuditScenariosProps {
  isDemo?: boolean;
}

export function AuditScenarios({ isDemo = false }: AuditScenariosProps) {
  const { selectedProvider, getProviderInfo } = useProviderSelection();
  const providerInfo = selectedProvider ? getProviderInfo(selectedProvider) : null;
  const [activeScenario, setActiveScenario] = useState<string>("average");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);

  const speakText = async (text: string, id: string) => {
    if (!window.speechSynthesis) {
      toast.error("Text-to-speech not supported");
      return;
    }

    if (isSpeaking && currentAudio === id) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setCurrentAudio(null);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const processedText = addNaturalPauses(text);
    const utterance = createNaturalUtterance(processedText);

    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentAudio(id);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setCurrentAudio(null);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setCurrentAudio(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const speakFullScenario = async (scenario: AuditScenario) => {
    const fullScript = `
      ${scenario.title}. ${scenario.summary}.
      
      The Scenario: ${scenario.narrative}
      
      Why this happens: ${scenario.why}
      
      What surveyors examine: ${scenario.what}
      
      The outcome: ${scenario.outcome}
      
      Key lessons: ${scenario.lessons.join(". ")}
    `;
    await speakText(fullScript, `full-${scenario.id}`);
  };

  const currentScenario = AUDIT_SCENARIOS.find(s => s.id === activeScenario) || AUDIT_SCENARIOS[1];

  return (
    <div className="space-y-6">
      {/* Header with Provider Badge */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-amber-500/10">
          <Shield className="w-5 h-5 text-amber-500" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold">Audit Preparation Scenarios</h3>
            {providerInfo && (
              <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                {providerInfo.shortLabel}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Learn from real-world audit outcomes and practice responses
          </p>
        </div>
      </div>

      {/* Scenario Selector */}
      <Tabs value={activeScenario} onValueChange={setActiveScenario}>
        <TabsList className="grid w-full grid-cols-3">
          {AUDIT_SCENARIOS.map((scenario) => (
            <TabsTrigger 
              key={scenario.id} 
              value={scenario.id}
              className={cn(
                "gap-2 data-[state=active]:bg-opacity-20",
                scenario.id === "bad" && "data-[state=active]:bg-red-500/20 data-[state=active]:text-red-500",
                scenario.id === "average" && "data-[state=active]:bg-yellow-500/20 data-[state=active]:text-yellow-500",
                scenario.id === "great" && "data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-500"
              )}
            >
              {scenario.icon}
              <span className="hidden sm:inline">{scenario.title}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeScenario}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <TabsContent value={activeScenario} className="mt-6 space-y-6">
              {/* Scenario Header */}
              <Card className={cn("border-l-4", 
                currentScenario.level === "bad" && "border-l-red-500",
                currentScenario.level === "average" && "border-l-yellow-500",
                currentScenario.level === "great" && "border-l-emerald-500"
              )}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", currentScenario.bgColor)}>
                        <span className={currentScenario.color}>{currentScenario.icon}</span>
                      </div>
                      <div>
                        <CardTitle>{currentScenario.title}</CardTitle>
                        <CardDescription>{currentScenario.summary}</CardDescription>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => speakFullScenario(currentScenario)}
                      className="gap-2"
                    >
                      {isSpeaking && currentAudio === `full-${currentScenario.id}` ? (
                        <><VolumeX className="w-4 h-4" /> Stop</>
                      ) : (
                        <><Volume2 className="w-4 h-4" /> Listen</>
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{currentScenario.narrative}</p>
                </CardContent>
              </Card>

              {/* Framework Cards */}
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { key: "why", label: "Why This Happens", icon: <HelpCircle className="w-4 h-4" /> },
                  { key: "what", label: "What Surveyors Examine", icon: <ClipboardList className="w-4 h-4" /> },
                  { key: "where", label: "Where Surveys Occur", icon: <Target className="w-4 h-4" /> },
                  { key: "consultation", label: "Consultation Guidance", icon: <MessageSquare className="w-4 h-4" /> },
                  { key: "how", label: "How The Process Works", icon: <Lightbulb className="w-4 h-4" /> },
                  { key: "execution", label: "Execution During Survey", icon: <User className="w-4 h-4" /> },
                  { key: "oversight", label: "Oversight Assessment", icon: <Shield className="w-4 h-4" /> },
                ].map(({ key, label, icon }) => (
                  <Card key={key} className="bg-muted/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        {icon}
                        {label}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        {currentScenario[key as keyof AuditScenario] as string}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 h-7 text-xs"
                        onClick={() => speakText(
                          `${label}. ${currentScenario[key as keyof AuditScenario]}`,
                          `${currentScenario.id}-${key}`
                        )}
                      >
                        {isSpeaking && currentAudio === `${currentScenario.id}-${key}` ? (
                          <VolumeX className="w-3 h-3 mr-1" />
                        ) : (
                          <Volume2 className="w-3 h-3 mr-1" />
                        )}
                        {isSpeaking && currentAudio === `${currentScenario.id}-${key}` ? "Stop" : "Listen"}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Outcome */}
              <Card className={cn(
                currentScenario.level === "bad" && "bg-red-500/5 border-red-500/20",
                currentScenario.level === "average" && "bg-yellow-500/5 border-yellow-500/20",
                currentScenario.level === "great" && "bg-emerald-500/5 border-emerald-500/20"
              )}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    {currentScenario.level === "bad" ? <ThumbsDown className="w-4 h-4" /> : 
                     currentScenario.level === "great" ? <ThumbsUp className="w-4 h-4" /> : 
                     <Minus className="w-4 h-4" />}
                    Outcome
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm font-medium">{currentScenario.outcome}</p>
                </CardContent>
              </Card>

              {/* Key Lessons */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" />
                    Key Lessons
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {currentScenario.lessons.map((lesson, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className={cn("w-4 h-4 mt-0.5 flex-shrink-0", currentScenario.color)} />
                        {lesson}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Auditor Questions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Auditor Questions & Responses
                  </CardTitle>
                  <CardDescription>
                    Practice these common questions and learn how to respond effectively
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {currentScenario.questions.map((q, idx) => (
                      <AccordionItem key={q.id} value={q.id}>
                        <AccordionTrigger className="text-left">
                          <div className="flex items-start gap-3">
                            <Badge variant="outline" className="flex-shrink-0">Q{idx + 1}</Badge>
                            <span className="text-sm font-medium">{q.question}</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4 pt-2">
                          <p className="text-xs text-muted-foreground italic">{q.context}</p>
                          
                          <div className="space-y-3">
                            <div className="p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                  <ThumbsUp className="w-3 h-3" /> Good Response
                                </span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 text-xs"
                                  onClick={() => speakText(q.goodResponse, `${q.id}-good`)}
                                >
                                  {isSpeaking && currentAudio === `${q.id}-good` ? (
                                    <VolumeX className="w-3 h-3" />
                                  ) : (
                                    <Volume2 className="w-3 h-3" />
                                  )}
                                </Button>
                              </div>
                              <p className="text-sm">{q.goodResponse}</p>
                            </div>

                            {currentScenario.level !== "great" && (
                              <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1">
                                    <ThumbsDown className="w-3 h-3" /> Poor Response
                                  </span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 text-xs"
                                    onClick={() => speakText(q.badResponse, `${q.id}-bad`)}
                                  >
                                    {isSpeaking && currentAudio === `${q.id}-bad` ? (
                                      <VolumeX className="w-3 h-3" />
                                    ) : (
                                      <Volume2 className="w-3 h-3" />
                                    )}
                                  </Button>
                                </div>
                                <p className="text-sm">{q.badResponse}</p>
                              </div>
                            )}

                            <div className="p-3 bg-muted/50 rounded-lg">
                              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1 mb-2">
                                <Lightbulb className="w-3 h-3" /> Pro Tips
                              </span>
                              <ul className="space-y-1">
                                {q.tips.map((tip, i) => (
                                  <li key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                                    <span>•</span> {tip}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </TabsContent>
          </motion.div>
        </AnimatePresence>
      </Tabs>
    </div>
  );
}
