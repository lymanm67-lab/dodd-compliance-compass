import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Lightbulb, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  ExternalLink,
  FileCheck,
  Users,
  CreditCard,
  Smartphone,
  GraduationCap,
  FileText,
  Calendar,
  Wrench,
  Volume2,
  VolumeX,
  Info
} from "lucide-react";
import { 
  ODH_SCENARIOS, 
  MCO_SCENARIOS, 
  ODJFS_SCENARIOS, 
  COMMON_PITFALLS,
  WORKFLOW_GUIDANCE,
  TOOLS_REFERENCE
} from "@/data/odhOdjfsDemoData";
import { speakText, stopSpeaking } from "@/lib/speechUtils";

const iconMap: Record<string, React.ReactNode> = {
  FileCheck: <FileCheck className="h-4 w-4" />,
  Users: <Users className="h-4 w-4" />,
  CreditCard: <CreditCard className="h-4 w-4" />,
  Smartphone: <Smartphone className="h-4 w-4" />,
  GraduationCap: <GraduationCap className="h-4 w-4" />,
  FileText: <FileText className="h-4 w-4" />,
};

interface ScenarioCardProps {
  scenario: {
    id: string;
    title: string;
    situation: string;
    challenge: string;
    correctAction: string;
    incorrectAction: string;
    outcome: string;
    pitfall: string;
    ttsGuidance?: string;
  };
  speakingId: string | null;
  onSpeak: (id: string, text: string) => void;
  onStopSpeaking: () => void;
}

function ScenarioCard({ scenario, speakingId, onSpeak, onStopSpeaking }: ScenarioCardProps) {
  const [showAnswer, setShowAnswer] = useState(false);
  const isSpeaking = speakingId === scenario.id;

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSpeaking) {
      onStopSpeaking();
    } else if (scenario.ttsGuidance) {
      onSpeak(scenario.id, scenario.ttsGuidance);
    }
  };

  return (
    <Card className="border-l-4 border-l-primary">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-yellow-500" />
            {scenario.title}
          </CardTitle>
          {scenario.ttsGuidance && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSpeak}
              className={isSpeaking ? "text-primary" : ""}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="h-4 w-4 mr-1" />
                  Stop
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 mr-1" />
                  Listen
                </>
              )}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Situation</p>
          <p className="text-sm">{scenario.situation}</p>
        </div>
        
        <div className="p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
          <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">Challenge</p>
          <p className="text-sm">{scenario.challenge}</p>
        </div>

        {!showAnswer ? (
          <Button variant="outline" size="sm" onClick={() => setShowAnswer(true)}>
            Show Best Practice
          </Button>
        ) : (
          <div className="space-y-3">
            <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/20">
              <p className="text-sm font-medium text-green-700 dark:text-green-400 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> Correct Action
              </p>
              <p className="text-sm">{scenario.correctAction}</p>
            </div>
            
            <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/20">
              <p className="text-sm font-medium text-red-700 dark:text-red-400 flex items-center gap-1">
                <XCircle className="h-3 w-3" /> Common Mistake
              </p>
              <p className="text-sm">{scenario.incorrectAction}</p>
            </div>
            
            <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <p className="text-sm font-medium text-blue-700 dark:text-blue-400">Outcome</p>
              <p className="text-sm">{scenario.outcome}</p>
            </div>
            
            <div className="flex items-start gap-2 p-2 bg-muted/50 rounded">
              <AlertTriangle className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground"><strong>Pitfall:</strong> {scenario.pitfall}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ODHODJFSEducation() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const handleSpeak = (id: string, text: string) => {
    stopSpeaking();
    speakText(text);
    setSpeakingId(id);
  };

  const handleStopSpeaking = () => {
    stopSpeaking();
    setSpeakingId(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" />
          Ohio Compliance Guide
        </CardTitle>
        <CardDescription>
          Scenarios, pitfalls, and workflow guidance for ODH/ODJFS/ODM compliance
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* TTS Instructions */}
        <div className="mb-4 p-3 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium">Audio Guidance Available</p>
              <p className="text-xs text-muted-foreground">
                Each scenario includes natural TTS narration. Click the <Volume2 className="h-3 w-3 inline" /> Listen button 
                on any scenario card to hear detailed guidance on how to handle the situation, what actions to take, 
                and common pitfalls to avoid.
              </p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="scenarios" className="w-full">
          <TabsList className="mb-4 flex-wrap h-auto">
            <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
            <TabsTrigger value="pitfalls">Pitfalls</TabsTrigger>
            <TabsTrigger value="workflow">Workflow</TabsTrigger>
            <TabsTrigger value="tools">Tools</TabsTrigger>
          </TabsList>
          
          <TabsContent value="scenarios" className="space-y-4">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="odh">
                <AccordionTrigger className="text-sm font-medium">
                  <div className="flex items-center gap-2 flex-1">
                    <FileCheck className="h-4 w-4 text-green-600" />
                    ODH Licensure Scenarios
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto h-6 px-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (speakingId === 'odh-intro') {
                          handleStopSpeaking();
                        } else {
                          handleSpeak('odh-intro', 'ODH Licensure Scenarios cover the Ohio Department of Health licensing requirements. These scenarios help you understand how to maintain your HEA-0411 and HEA-0412 licenses, handle inspections, and respond to deficiency reports.');
                        }
                      }}
                    >
                      {speakingId === 'odh-intro' ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </Button>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-3 pt-2">
                  {ODH_SCENARIOS.map((scenario) => (
                    <ScenarioCard 
                      key={scenario.id} 
                      scenario={scenario}
                      speakingId={speakingId}
                      onSpeak={handleSpeak}
                      onStopSpeaking={handleStopSpeaking}
                    />
                  ))}
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="mco">
                <AccordionTrigger className="text-sm font-medium">
                  <div className="flex items-center gap-2 flex-1">
                    <Users className="h-4 w-4 text-blue-600" />
                    MCO Credentialing Scenarios
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto h-6 px-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (speakingId === 'mco-intro') {
                          handleStopSpeaking();
                        } else {
                          handleSpeak('mco-intro', 'MCO Credentialing Scenarios address enrollment and credentialing with Ohio Medicaid Managed Care Organizations like Buckeye, CareSource, Molina, UnitedHealthcare, Aetna, and AmeriHealth. Learn how to handle recredentialing deadlines, CAQH attestations, and network participation requirements.');
                        }
                      }}
                    >
                      {speakingId === 'mco-intro' ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </Button>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-3 pt-2">
                  {MCO_SCENARIOS.map((scenario) => (
                    <ScenarioCard 
                      key={scenario.id} 
                      scenario={scenario}
                      speakingId={speakingId}
                      onSpeak={handleSpeak}
                      onStopSpeaking={handleStopSpeaking}
                    />
                  ))}
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="odjfs">
                <AccordionTrigger className="text-sm font-medium">
                  <div className="flex items-center gap-2 flex-1">
                    <Calendar className="h-4 w-4 text-purple-600" />
                    ODJFS Compliance Scenarios
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto h-6 px-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (speakingId === 'odjfs-intro') {
                          handleStopSpeaking();
                        } else {
                          handleSpeak('odjfs-intro', 'ODJFS Compliance Scenarios focus on Ohio Department of Job and Family Services requirements. These include EVV compliance, provider certification renewals, incident reporting deadlines, and documentation standards for home and community-based services.');
                        }
                      }}
                    >
                      {speakingId === 'odjfs-intro' ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    </Button>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-3 pt-2">
                  {ODJFS_SCENARIOS.map((scenario) => (
                    <ScenarioCard 
                      key={scenario.id} 
                      scenario={scenario}
                      speakingId={speakingId}
                      onSpeak={handleSpeak}
                      onStopSpeaking={handleStopSpeaking}
                    />
                  ))}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </TabsContent>
          
          <TabsContent value="pitfalls" className="space-y-3">
            <p className="text-sm text-muted-foreground mb-4">
              Common mistakes that lead to compliance issues, claim denials, and survey deficiencies.
            </p>
            
            <div className="grid gap-3 md:grid-cols-2">
              {COMMON_PITFALLS.map((pitfall) => (
                <Card key={pitfall.id} className="border-l-4 border-l-orange-500">
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-600">
                        {iconMap[pitfall.icon] || <AlertTriangle className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-sm">{pitfall.title}</h4>
                          <Badge variant="outline" className="text-[10px]">{pitfall.category}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">{pitfall.description}</p>
                        <div className="space-y-1">
                          <p className="text-xs"><strong className="text-red-600">Risk:</strong> {pitfall.consequence}</p>
                          <p className="text-xs"><strong className="text-green-600">Prevention:</strong> {pitfall.prevention}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="workflow" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Monthly Checklist
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {WORKFLOW_GUIDANCE.monthlyChecklist.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs">
                        <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Quarterly Checklist
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {WORKFLOW_GUIDANCE.quarterlyChecklist.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs">
                        <CheckCircle2 className="h-3 w-3 text-blue-500 shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Annual Checklist
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {WORKFLOW_GUIDANCE.annualChecklist.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs">
                        <CheckCircle2 className="h-3 w-3 text-purple-500 shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">New Agency Launch Timeline (5 Months)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {WORKFLOW_GUIDANCE.newAgencyTimeline.map((phase) => (
                    <div key={phase.month} className="flex items-start gap-4">
                      <div className="w-16 shrink-0">
                        <Badge variant="outline" className="w-full justify-center">
                          Month {phase.month}
                        </Badge>
                      </div>
                      <div className="flex-1 flex flex-wrap gap-1">
                        {phase.tasks.map((task, i) => (
                          <Badge key={i} variant="secondary" className="text-xs font-normal">
                            {task}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="tools" className="space-y-3">
            <p className="text-sm text-muted-foreground mb-4">
              Essential Ohio portals and tools for home health compliance.
            </p>
            
            <div className="grid gap-3 md:grid-cols-2">
              {TOOLS_REFERENCE.map((tool) => (
                <a
                  key={tool.id}
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Wrench className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-sm">{tool.name}</h4>
                      <ExternalLink className="h-3 w-3 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{tool.description}</p>
                    <p className="text-xs"><strong>When to use:</strong> {tool.whenToUse}</p>
                  </div>
                </a>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
