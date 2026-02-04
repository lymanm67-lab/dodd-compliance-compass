import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  AlertTriangle, 
  ShieldX, 
  DollarSign, 
  FileX, 
  ChevronDown, 
  ChevronUp,
  Volume2,
  VolumeX,
  Lightbulb
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { speakText, stopSpeaking } from "@/lib/speechUtils";

interface Pitfall {
  id: string;
  category: "compliance" | "financial" | "documentation";
  title: string;
  scenario: string;
  consequence: string;
  prevention: string;
  realWorldExample?: string;
  severity: "critical" | "high" | "medium";
}

const PITFALLS: Pitfall[] = [
  // Compliance pitfalls
  {
    id: "hiring-before-bci",
    category: "compliance",
    title: "Hiring Staff Before BCI/FBI Clearance",
    scenario: "You're eager to start serving individuals, so you let a promising candidate begin shadowing before their background check clears.",
    consequence: "The candidate can't have ANY client contact until clearance. If discovered, you face immediate service suspension and potential decertification. Even 'just observing' counts as contact.",
    prevention: "Use the HR Hub Background Check Tracker to monitor clearance status. Never allow ANY contact—even introductions—until paperwork shows 'Cleared'.",
    realWorldExample: "An Ohio agency lost their certification for 6 months after a surveyor discovered staff had client contact 2 days before BCI clearance arrived.",
    severity: "critical"
  },
  {
    id: "serving-before-certification",
    category: "compliance",
    title: "Providing Services Before DODD Certification",
    scenario: "Your provider agreement is submitted but not yet approved. A family asks you to start services immediately because they're desperate.",
    consequence: "Services provided before certification are NOT billable—ever. You've just provided free services and may have jeopardized your pending application.",
    prevention: "Track your certification status in the Startup Journey. Use the Compliance Calendar to set alerts for expected approval dates.",
    severity: "critical"
  },
  {
    id: "expired-training",
    category: "compliance",
    title: "Staff Working with Expired Training",
    scenario: "Annual training renewals slip through the cracks during a busy period. Three staff members' CPR certifications expired last month.",
    consequence: "Staff with expired required training cannot provide services. Surveyors check training dates closely—this is a common citation area.",
    prevention: "Use the Training Matrix with automated expiration alerts. Set reminders 60 and 30 days before expiration.",
    realWorldExample: "A provider received a Plan of Correction requirement when 4 of 12 staff had expired First Aid certifications during a routine survey.",
    severity: "high"
  },
  // Financial pitfalls
  {
    id: "mco-enrollment-delay",
    category: "financial",
    title: "Missing MCO Enrollment Deadlines",
    scenario: "You focus on DODD certification first, planning to 'get to MCO contracts later.' By the time you're ready to bill, you're not enrolled with any MCOs.",
    consequence: "MCO credentialing takes 4-12 weeks. That's 1-3 months of services you can't bill. For a typical agency, that's $15,000-$50,000 in delayed revenue.",
    prevention: "Start MCO credentialing applications THE SAME WEEK you submit your DODD provider agreement. Use the MCO Contract Tracker in the Billing Center.",
    realWorldExample: "A new NEMT provider waited 3 months to start MCO enrollment. They provided 847 trips before realizing they couldn't bill—$42,350 in unbillable services.",
    severity: "critical"
  },
  {
    id: "billing-without-evv",
    category: "financial",
    title: "Billing Without EVV Verification",
    scenario: "Staff forget to clock in/out on EVV, so you submit claims based on schedules and paper logs instead.",
    consequence: "Claims without matching EVV data will be denied. Repeated issues trigger audits and potential fraud investigations.",
    prevention: "Use the EVV Dashboard daily to catch missing clock-ins immediately. Train staff that no EVV = no billing = no paycheck.",
    severity: "critical"
  },
  {
    id: "delayed-billing",
    category: "financial",
    title: "Delayed Claim Submission",
    scenario: "Documentation backs up. You finally get around to submitting claims for services from 3 months ago.",
    consequence: "Most MCOs have 90-180 day timely filing limits. Miss them and claims are denied regardless of service quality. That revenue is gone forever.",
    prevention: "Set a weekly billing routine. Use the Billing Calendar to track submission deadlines by MCO.",
    realWorldExample: "An agency lost $28,000 in a single quarter because their admin was 'too busy' to submit claims until the timely filing window closed.",
    severity: "high"
  },
  // Documentation pitfalls
  {
    id: "no-isp-before-services",
    category: "documentation",
    title: "Starting Services Without ISP Documentation",
    scenario: "A Service Coordinator asks you to start 'right away' for an individual. You begin services with just verbal authorization.",
    consequence: "Services provided without ISP documentation are not billable and constitute a compliance violation. 'The SC said it was okay' is not a defense.",
    prevention: "Require written ISP or Service Plan documentation BEFORE first service. Use the EHR module to track ISP receipt dates.",
    severity: "critical"
  },
  {
    id: "missing-incident-reports",
    category: "documentation",
    title: "Failing to Report Incidents Within Timeframes",
    scenario: "An individual has a fall with minor injury on Friday evening. Staff mention it casually on Monday. 'It wasn't that serious.'",
    consequence: "Most incidents require 24-hour reporting. Missing the window triggers citations and demonstrates poor compliance culture.",
    prevention: "Train ALL staff: when in doubt, report it. Use the Incident Reporting module—it's easier to withdraw an unnecessary report than explain a missing one.",
    realWorldExample: "A provider faced MUI investigation because a 'minor' fall wasn't reported, and the individual later showed signs of head injury.",
    severity: "critical"
  },
  {
    id: "documentation-timing",
    category: "documentation",
    title: "Backdating or Batch Documentation",
    scenario: "Staff document 'at the end of the week' because it's more convenient than documenting after each service.",
    consequence: "Backdated documentation is technically falsification. Surveyors can tell—timestamps don't lie. Batch documentation lacks the detail of real-time notes.",
    prevention: "Implement 'document before you clock out' policy. Use mobile-friendly documentation in the Logs module.",
    severity: "high"
  }
];

const categoryConfig = {
  compliance: {
    icon: ShieldX,
    label: "Compliance",
    color: "text-red-600",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30"
  },
  financial: {
    icon: DollarSign,
    label: "Financial",
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30"
  },
  documentation: {
    icon: FileX,
    label: "Documentation",
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30"
  }
};

export function PlaybookPitfalls() {
  const [expandedPitfall, setExpandedPitfall] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);

  const filteredPitfalls = selectedCategory === "all" 
    ? PITFALLS 
    : PITFALLS.filter(p => p.category === selectedCategory);

  const handleSpeak = (pitfall: Pitfall) => {
    if (isSpeaking === pitfall.id) {
      stopSpeaking();
      setIsSpeaking(null);
      return;
    }

    const text = `Common pitfall: ${pitfall.title}. 
      Here's the scenario: ${pitfall.scenario}
      The consequence: ${pitfall.consequence}
      How to prevent it: ${pitfall.prevention}`;
    
    setIsSpeaking(pitfall.id);
    speakText(text);
  };

  return (
    <Card className="border-destructive/20">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <CardTitle className="text-xl">Common Pitfalls to Avoid</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Learn from others' mistakes—these are the most common paperwork errors
              </p>
            </div>
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={selectedCategory === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory("all")}
            >
              All
            </Button>
            {Object.entries(categoryConfig).map(([key, config]) => (
              <Button
                key={key}
                variant={selectedCategory === key ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(key)}
                className={selectedCategory === key ? "" : `${config.color}`}
              >
                <config.icon className="h-4 w-4 mr-1" />
                {config.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredPitfalls.map((pitfall, index) => {
            const config = categoryConfig[pitfall.category];
            const isExpanded = expandedPitfall === pitfall.id;
            
            return (
              <motion.div
                key={pitfall.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: index * 0.05 }}
              >
                <Collapsible open={isExpanded} onOpenChange={() => setExpandedPitfall(isExpanded ? null : pitfall.id)}>
                  <div className={`border rounded-lg overflow-hidden ${config.borderColor}`}>
                    <CollapsibleTrigger className="w-full">
                      <div className={`p-4 ${config.bgColor} flex items-center justify-between`}>
                        <div className="flex items-center gap-3">
                          <config.icon className={`h-5 w-5 ${config.color}`} />
                          <div className="text-left">
                            <h4 className="font-medium">{pitfall.title}</h4>
                            <p className="text-sm text-muted-foreground line-clamp-1">{pitfall.scenario}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant="outline" 
                            className={pitfall.severity === "critical" ? "bg-red-500/20 text-red-600" : "bg-amber-500/20 text-amber-600"}
                          >
                            {pitfall.severity}
                          </Badge>
                          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    
                    <CollapsibleContent>
                      <div className="p-4 space-y-4 bg-card">
                        <div>
                          <h5 className="font-medium text-sm text-muted-foreground mb-1">The Scenario</h5>
                          <p className="text-sm">{pitfall.scenario}</p>
                        </div>
                        
                        <div className="p-3 bg-destructive/5 rounded-lg border border-destructive/20">
                          <h5 className="font-medium text-sm text-destructive mb-1 flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4" />
                            Consequence
                          </h5>
                          <p className="text-sm">{pitfall.consequence}</p>
                        </div>
                        
                        <div className="p-3 bg-emerald-500/5 rounded-lg border border-emerald-500/20">
                          <h5 className="font-medium text-sm text-emerald-600 mb-1 flex items-center gap-2">
                            <Lightbulb className="h-4 w-4" />
                            Prevention
                          </h5>
                          <p className="text-sm">{pitfall.prevention}</p>
                        </div>
                        
                        {pitfall.realWorldExample && (
                          <div className="p-3 bg-muted/50 rounded-lg">
                            <h5 className="font-medium text-sm text-muted-foreground mb-1">Real-World Example</h5>
                            <p className="text-sm italic">"{pitfall.realWorldExample}"</p>
                          </div>
                        )}
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSpeak(pitfall)}
                          className="w-full"
                        >
                          {isSpeaking === pitfall.id ? (
                            <>
                              <VolumeX className="h-4 w-4 mr-2" />
                              Stop Listening
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-4 w-4 mr-2" />
                              Listen to This Pitfall
                            </>
                          )}
                        </Button>
                      </div>
                    </CollapsibleContent>
                  </div>
                </Collapsible>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
