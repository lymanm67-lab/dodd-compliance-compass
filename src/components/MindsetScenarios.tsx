import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  ChevronDown, 
  ChevronUp, 
  ClipboardCheck, 
  Users, 
  AlertTriangle,
  Clock,
  DollarSign,
  FileText,
  GraduationCap,
  Heart,
  ArrowRight,
  Sparkles,
  TrendingUp
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MindsetScenariosTTS } from "./MindsetScenariosTTS";

interface TransformationScenario {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  icantThought: string;
  icantBehavior: string;
  icantConsequence: string;
  iwillThought: string;
  iwillAction: string;
  iwillOutcome: string;
  doddContext: string;
  transformationTip: string;
  category: "survey" | "staffing" | "compliance" | "financial" | "training";
}

const transformationScenarios: TransformationScenario[] = [
  {
    id: "survey-anxiety",
    title: "The Dreaded Survey",
    icon: ClipboardCheck,
    category: "survey",
    icantThought: "I can't handle another survey. We're going to fail again.",
    icantBehavior: "Procrastinating on documentation, avoiding self-audits, hoping the surveyor doesn't notice gaps.",
    icantConsequence: "Repeat citations, last-minute panic, staff burnout during survey week.",
    iwillThought: "I will prepare systematically so surveys become status checks, not crises.",
    iwillAction: "Schedule monthly mock audits, maintain a living audit binder, train staff on documentation daily.",
    iwillOutcome: "Surveys become routine validations of ongoing excellence. Zero-citation reviews are achievable.",
    doddContext: "DODD surveys assess compliance with OAC 5123 rules. Proactive preparation transforms fear into confidence.",
    transformationTip: "Start with one domain per week. Use the Site Prep Checklist to break the mountain into molehills."
  },
  {
    id: "staffing-crisis",
    title: "The Staffing Shortage",
    icon: Users,
    category: "staffing",
    icantThought: "I can't find good DSPs. Nobody wants to work in this field anymore.",
    icantBehavior: "Hiring anyone with a pulse, skipping thorough onboarding, accepting high turnover as normal.",
    icantConsequence: "Quality suffers, incidents increase, remaining staff burn out faster.",
    iwillThought: "I will create a workplace where people want to stay and grow.",
    iwillAction: "Build a mentorship program, offer meaningful training, recognize achievements publicly, pay competitively.",
    iwillOutcome: "Lower turnover, stronger culture, word-of-mouth recruitment from satisfied employees.",
    doddContext: "DODD requires adequate staffing ratios and trained DSPs. Culture drives retention more than pay alone.",
    transformationTip: "Exit interviews reveal truths. Ask departing staff what would have made them stay."
  },
  {
    id: "citation-cycle",
    title: "The Repeat Citation",
    icon: AlertTriangle,
    category: "compliance",
    icantThought: "I can't fix this—we get cited for the same thing every year.",
    icantBehavior: "Writing a POC that sounds good but doesn't change systems, blaming staff, hoping next year is different.",
    icantConsequence: "Pattern citations escalate to sanctions, increased oversight, potential decertification.",
    iwillThought: "I will find the root cause and fix the system, not just the symptom.",
    iwillAction: "Use 5-Why analysis, involve frontline staff in solutions, create accountability checkpoints, measure progress monthly.",
    iwillOutcome: "Breaking the cycle permanently. Citations become learning opportunities that strengthen the agency.",
    doddContext: "DODD tracks pattern citations. Demonstrating systemic correction shows growth and builds surveyor trust.",
    transformationTip: "Ask 'Why did this happen?' five times. The real cause is usually 3-4 layers deep."
  },
  {
    id: "budget-fears",
    title: "The Budget Squeeze",
    icon: DollarSign,
    category: "financial",
    icantThought: "I can't afford to invest in compliance—we barely break even.",
    icantBehavior: "Cutting training budgets, delaying system upgrades, understaffing to save money.",
    icantConsequence: "Compliance failures cost more than prevention. Fines, lost contracts, reputation damage.",
    iwillThought: "I will invest strategically because non-compliance costs more than prevention.",
    iwillAction: "Calculate the true cost of citations, find free resources, prioritize high-impact improvements.",
    iwillOutcome: "Compliance becomes a competitive advantage that attracts referrals and contracts.",
    doddContext: "Many DODD resources are free. County Boards often offer training support. Investment returns through stability.",
    transformationTip: "Track one month of 'firefighting' hours. Convert that time cost to see what compliance gaps really cost."
  },
  {
    id: "training-overload",
    title: "The Training Backlog",
    icon: GraduationCap,
    category: "training",
    icantThought: "I can't keep up with all these training requirements. It's impossible.",
    icantBehavior: "Letting certifications lapse, doing last-minute cramming, treating training as a checkbox exercise.",
    icantConsequence: "Non-compliant staff, service delivery gaps, incidents from untrained workers.",
    iwillThought: "I will build training into our rhythm so it never becomes a crisis.",
    iwillAction: "Create a training calendar, set automated reminders, make learning part of team meetings, celebrate completions.",
    iwillOutcome: "Always-current certifications, confident staff, reduced liability, culture of continuous learning.",
    doddContext: "DODD requires specific training within set timeframes. A system beats memory every time.",
    transformationTip: "Use the Training Matrix tool to visualize all requirements. Color-coding makes gaps obvious."
  },
  {
    id: "change-resistance",
    title: "The Change Resisters",
    icon: Heart,
    category: "staffing",
    icantThought: "I can't get my team to change. They've always done it this way.",
    icantBehavior: "Mandating changes without explanation, punishing non-compliance, giving up on resistant staff.",
    icantConsequence: "Underground resistance, malicious compliance, toxic culture, good staff leave.",
    iwillThought: "I will lead change by showing the 'why' and involving people in the 'how'.",
    iwillAction: "Share the vision, ask for input, pilot changes with volunteers, celebrate early wins, be patient.",
    iwillOutcome: "Change champions emerge organically. Culture shifts from 'have to' to 'want to'.",
    doddContext: "Sustainable compliance requires buy-in at all levels. Forced compliance is fragile.",
    transformationTip: "Find your 2-3 informal leaders. Win them first, and they'll bring others along."
  },
  {
    id: "documentation-dread",
    title: "The Documentation Mountain",
    icon: FileText,
    category: "compliance",
    icantThought: "I can't keep up with all this paperwork. We're drowning in documentation.",
    icantBehavior: "Backdating notes, copying from previous entries, treating documentation as separate from care.",
    icantConsequence: "Audit failures, billing denials, inability to prove quality care was delivered.",
    iwillThought: "I will make documentation part of service delivery, not an afterthought.",
    iwillAction: "Train staff on real-time documentation, use templates, build documentation time into schedules, review weekly.",
    iwillOutcome: "Clean records that tell the story of excellent care. Billing flows smoothly. Audits are stress-free.",
    doddContext: "DODD rule: 'If it wasn't documented, it didn't happen.' Good documentation protects staff and individuals.",
    transformationTip: "The best note is written within 15 minutes of the service. Build this habit one shift at a time."
  },
  {
    id: "time-scarcity",
    title: "The Time Trap",
    icon: Clock,
    category: "compliance",
    icantThought: "I can't find time for compliance work. I'm too busy putting out fires.",
    icantBehavior: "Reactive leadership, no scheduled compliance time, crisis-driven priorities.",
    icantConsequence: "Small issues become big ones. Prevention never happens. Exhaustion from constant emergencies.",
    iwillThought: "I will invest time in prevention so I spend less time on problems.",
    iwillAction: "Block 2 hours weekly for compliance review, delegate operational tasks, say no to time-wasters.",
    iwillOutcome: "Fewer crises, more strategic thinking, work-life balance improves, team respects protected time.",
    doddContext: "Compliance leadership requires dedicated time. Agencies that protect this time outperform those that don't.",
    transformationTip: "Track your 'interrupt log' for one week. Patterns reveal what to delegate or eliminate."
  }
];

const categoryColors = {
  survey: "bg-amber-500",
  staffing: "bg-blue-500",
  compliance: "bg-primary",
  financial: "bg-[hsl(var(--traffic-green))]",
  training: "bg-purple-500"
};

const categoryLabels = {
  survey: "Surveys & Audits",
  staffing: "Staffing & Culture",
  compliance: "Compliance Systems",
  financial: "Financial",
  training: "Training"
};

export function MindsetScenarios() {
  const [expandedScenario, setExpandedScenario] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filteredScenarios = selectedCategory === "all" 
    ? transformationScenarios 
    : transformationScenarios.filter(s => s.category === selectedCategory);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <Badge className="mb-3 bg-accent/20 text-accent">Real-World Examples</Badge>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Transformation Scenarios
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          See the I CAN'T → I WILL framework in action with real situations HCBS agency leaders face every day.
        </p>
      </div>

      {/* TTS Guide */}
      <MindsetScenariosTTS />

      {/* Category Filter */}
      <div className="bg-muted/30 rounded-xl p-3 sm:p-4">
        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
          <Button
            variant={selectedCategory === "all" ? "default" : "ghost"}
            size="sm"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "h-8 px-3 text-xs sm:text-sm font-medium transition-all",
              selectedCategory === "all" 
                ? "shadow-sm" 
                : "hover:bg-background/80"
            )}
          >
            All
          </Button>
          <div className="hidden sm:block w-px h-6 bg-border self-center mx-1" />
          {Object.entries(categoryLabels).map(([key, label]) => (
            <Button
              key={key}
              variant={selectedCategory === key ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedCategory(key)}
              className={cn(
                "h-8 px-2.5 sm:px-3 text-xs sm:text-sm gap-1.5 transition-all",
                selectedCategory === key 
                  ? "shadow-sm" 
                  : "hover:bg-background/80"
              )}
            >
              <span className={cn(
                "w-2 h-2 rounded-full flex-shrink-0",
                categoryColors[key as keyof typeof categoryColors]
              )} />
              <span className="hidden xs:inline sm:inline">{label}</span>
              <span className="xs:hidden sm:hidden">
                {key === "survey" ? "Surveys" : 
                 key === "staffing" ? "Staff" : 
                 key === "compliance" ? "Compliance" : 
                 key === "financial" ? "Financial" : "Training"}
              </span>
            </Button>
          ))}
        </div>
      </div>

      {/* Scenarios Grid */}
      <div className="grid gap-4">
        {filteredScenarios.map((scenario) => {
          const isExpanded = expandedScenario === scenario.id;
          const Icon = scenario.icon;
          
          return (
            <Card 
              key={scenario.id}
              className={cn(
                "transition-all duration-300 cursor-pointer hover:shadow-lg",
                isExpanded && "ring-2 ring-primary/50"
              )}
              onClick={() => setExpandedScenario(isExpanded ? null : scenario.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center",
                      categoryColors[scenario.category] + "/20"
                    )}>
                      <Icon className={cn(
                        "h-5 w-5",
                        scenario.category === "financial" ? "text-[hsl(var(--traffic-green))]" : "text-primary"
                      )} />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{scenario.title}</CardTitle>
                      <Badge variant="outline" className="mt-1 text-xs">
                        {categoryLabels[scenario.category]}
                      </Badge>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="shrink-0">
                    {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </Button>
                </div>
                
                {/* Preview when collapsed */}
                {!isExpanded && (
                  <p className="text-sm text-muted-foreground mt-2 italic">
                    "{scenario.icantThought}" → "{scenario.iwillThought}"
                  </p>
                )}
              </CardHeader>

              {/* Expanded Content */}
              {isExpanded && (
                <CardContent className="pt-0 space-y-6" onClick={(e) => e.stopPropagation()}>
                  {/* I CAN'T Section */}
                  <div className="bg-destructive/5 rounded-lg p-4 border border-destructive/20">
                    <h4 className="font-semibold text-destructive flex items-center gap-2 mb-3">
                      <span className="w-6 h-6 rounded-full bg-destructive/20 flex items-center justify-center text-sm">✗</span>
                      The I CAN'T Pattern
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="font-medium text-foreground">The Thought:</span>
                        <p className="text-destructive italic">"{scenario.icantThought}"</p>
                      </div>
                      <div>
                        <span className="font-medium text-foreground">The Behavior:</span>
                        <p className="text-muted-foreground">{scenario.icantBehavior}</p>
                      </div>
                      <div>
                        <span className="font-medium text-foreground">The Consequence:</span>
                        <p className="text-destructive/80">{scenario.icantConsequence}</p>
                      </div>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex justify-center">
                    <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-full">
                      <span className="text-destructive font-bold">I CAN'T</span>
                      <ArrowRight className="h-4 w-4 text-accent animate-pulse" />
                      <span className="text-[hsl(var(--traffic-green))] font-bold">I WILL</span>
                    </div>
                  </div>

                  {/* I WILL Section */}
                  <div className="bg-[hsl(var(--traffic-green))]/5 rounded-lg p-4 border border-[hsl(var(--traffic-green))]/20">
                    <h4 className="font-semibold text-[hsl(var(--traffic-green))] flex items-center gap-2 mb-3">
                      <span className="w-6 h-6 rounded-full bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center text-sm">✓</span>
                      The I WILL Transformation
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="font-medium text-foreground">The New Thought:</span>
                        <p className="text-[hsl(var(--traffic-green))] italic">"{scenario.iwillThought}"</p>
                      </div>
                      <div>
                        <span className="font-medium text-foreground">The Action:</span>
                        <p className="text-muted-foreground">{scenario.iwillAction}</p>
                      </div>
                      <div>
                        <span className="font-medium text-foreground">The Outcome:</span>
                        <p className="text-[hsl(var(--traffic-green))]/80">{scenario.iwillOutcome}</p>
                      </div>
                    </div>
                  </div>

                  {/* Context & Tip */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
                      <h5 className="font-semibold text-sm flex items-center gap-2 mb-2">
                        <FileText className="h-4 w-4 text-primary" />
                        DODD Context
                      </h5>
                      <p className="text-sm text-muted-foreground">{scenario.doddContext}</p>
                    </div>
                    <div className="bg-accent/5 rounded-lg p-4 border border-accent/20">
                      <h5 className="font-semibold text-sm flex items-center gap-2 mb-2">
                        <Sparkles className="h-4 w-4 text-accent" />
                        Transformation Tip
                      </h5>
                      <p className="text-sm text-muted-foreground">{scenario.transformationTip}</p>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {/* Summary Card */}
      <Card className="bg-gradient-to-br from-[hsl(var(--traffic-green))]/10 via-accent/5 to-primary/10 border-[hsl(var(--traffic-green))]/30">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[hsl(var(--traffic-green))]/20 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-[hsl(var(--traffic-green))]" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Your Transformation Starts with One Thought</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Every scenario above started with a leader recognizing their I CAN'T pattern. 
                Which one resonates with you? That's your starting point. Change the thought, 
                change the behavior, change the outcome.
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-[hsl(var(--traffic-green))]/20 text-[hsl(var(--traffic-green))] border-[hsl(var(--traffic-green))]/30">
                  8 Transformation Scenarios
                </Badge>
                <Badge variant="outline">Real DD Provider Examples</Badge>
                <Badge variant="outline">Actionable Steps</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
