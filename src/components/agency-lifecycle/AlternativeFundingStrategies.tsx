import { useState } from "react";
import { motion } from "framer-motion";
import {
  Lightbulb,
  Users,
  Building,
  Landmark,
  HandCoins,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ChevronDown,
  Volume2,
  VolumeX,
  ExternalLink,
  Info,
  TrendingUp,
  Shield,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { cn } from "@/lib/utils";
import { useProviderSelection } from "@/contexts/ProviderSelectionContext";

const TTS_SCRIPT = `Alternative Funding Strategies can help you launch your agency without depleting personal savings.

Traditional bank loans often require 2 years of business history, which new agencies don't have. However, several alternative options exist.

SBA Microloans offer up to 50,000 dollars with favorable terms for new businesses. Community Development Financial Institutions, or CDFIs, specialize in underserved entrepreneurs and may have more flexible requirements.

Family and friends financing can work, but always formalize agreements in writing. This protects relationships and clarifies expectations.

Crowdfunding through platforms like Kiva or community fundraising can generate startup capital, though amounts are typically smaller.

Some agencies use a phased launch approach, starting with fewer clients and staff to minimize initial capital needs, then scaling as revenue flows in.

Each funding source has trade-offs. Consider interest rates, repayment terms, and relationship impacts before committing. The scenarios section provides real-world examples of how Ohio providers have successfully funded their startups.`;

interface FundingOption {
  name: string;
  icon: React.ElementType;
  description: string;
  pros: string[];
  cons: string[];
  typicalAmount: string;
  timeline: string;
  requirements: string[];
  bestFor: string;
}

const fundingOptions: FundingOption[] = [
  {
    name: "SBA Microloans",
    icon: Landmark,
    description: "Small business loans through SBA-approved intermediaries, designed for new businesses",
    pros: [
      "Lower interest rates (8-13%)",
      "Longer repayment terms (up to 6 years)",
      "Technical assistance included",
      "Build business credit history"
    ],
    cons: [
      "Application process takes 30-90 days",
      "Requires business plan",
      "Personal guarantee required",
      "May need collateral"
    ],
    typicalAmount: "$5,000 - $50,000",
    timeline: "1-3 months",
    requirements: ["Business plan", "Personal credit 620+", "Collateral may be needed"],
    bestFor: "New owners with good credit wanting structured financing"
  },
  {
    name: "CDFI Loans",
    icon: Building,
    description: "Community Development Financial Institutions focus on underserved communities and new entrepreneurs",
    pros: [
      "More flexible credit requirements",
      "Mission-driven lenders",
      "Often provide business coaching",
      "May accept alternative credit history"
    ],
    cons: [
      "Higher rates than SBA (10-18%)",
      "Smaller loan amounts typically",
      "Geographic restrictions",
      "Limited availability"
    ],
    typicalAmount: "$2,500 - $100,000",
    timeline: "2-8 weeks",
    requirements: ["Business plan", "Personal credit 580+", "Community impact focus"],
    bestFor: "First-time entrepreneurs or those with limited credit history"
  },
  {
    name: "Friends & Family",
    icon: Users,
    description: "Private loans from personal network with flexible terms",
    pros: [
      "Flexible repayment terms",
      "Potentially lower/no interest",
      "Faster access to funds",
      "No credit check required"
    ],
    cons: [
      "Risk to personal relationships",
      "May create family tension",
      "Informal agreements cause disputes",
      "Limited amounts typically"
    ],
    typicalAmount: "$1,000 - $50,000",
    timeline: "Immediate - 2 weeks",
    requirements: ["Written agreement essential", "Clear repayment schedule", "Interest rate (even if 0%)"],
    bestFor: "Those with supportive network and willingness to formalize agreements"
  },
  {
    name: "Business Credit Cards",
    icon: HandCoins,
    description: "Revolving credit for short-term expenses and building business credit",
    pros: [
      "Quick approval process",
      "Builds business credit",
      "Rewards and cashback",
      "Flexible usage"
    ],
    cons: [
      "High interest rates (15-25%)",
      "Can lead to debt spiral",
      "Personal guarantee required",
      "Lower limits initially"
    ],
    typicalAmount: "$5,000 - $25,000",
    timeline: "1-2 weeks",
    requirements: ["Personal credit 670+", "Personal guarantee", "Business registration"],
    bestFor: "Short-term expenses with quick payoff plan"
  },
];

interface Scenario {
  title: string;
  situation: string;
  approach: string;
  outcome: string;
  lessons: string[];
  fundingMix: { source: string; amount: number; percentage: number }[];
}

const scenarios: Scenario[] = [
  {
    title: "The Careful Planner",
    situation: "Maria worked as a DSP for 8 years before deciding to open her own agency. She had $15,000 saved and good credit (720).",
    approach: "She continued working part-time while saving for 12 months, applied for an SBA Microloan, and secured a small CDFI loan for equipment.",
    outcome: "Launched with $82,000 in total capital: $35,000 savings, $35,000 SBA loan, $12,000 CDFI loan. Reached profitability in month 8.",
    lessons: [
      "Maintained income during planning phase",
      "Diversified funding sources",
      "Built relationships with lenders before needing money",
      "Had 6 months operating reserve"
    ],
    fundingMix: [
      { source: "Personal Savings", amount: 35000, percentage: 43 },
      { source: "SBA Microloan", amount: 35000, percentage: 43 },
      { source: "CDFI Loan", amount: 12000, percentage: 14 },
    ]
  },
  {
    title: "The Community Builder",
    situation: "James wanted to start an agency serving his rural county. Limited savings ($8,000) but strong community connections.",
    approach: "Combined personal savings with family investment ($20,000 from siblings), a Kiva loan ($15,000), and a county economic development grant ($10,000).",
    outcome: "Launched with $53,000. Started with 3 clients and 2 staff. Broke even in month 10.",
    lessons: [
      "Family loan had clear written terms",
      "County grants require applications 6+ months ahead",
      "Started small and scaled intentionally",
      "Community support opened doors to referrals"
    ],
    fundingMix: [
      { source: "Personal Savings", amount: 8000, percentage: 15 },
      { source: "Family Investment", amount: 20000, percentage: 38 },
      { source: "Kiva Loan", amount: 15000, percentage: 28 },
      { source: "County Grant", amount: 10000, percentage: 19 },
    ]
  },
  {
    title: "The Phased Launch",
    situation: "Denise had good credit but limited savings ($5,000). She couldn't wait to save more due to family circumstances.",
    approach: "Obtained a business credit card ($15,000 limit), small CDFI loan ($20,000), and launched with minimal staff. She also worked as a caregiver herself initially.",
    outcome: "Launched with $40,000. Higher risk but reached break-even in month 6 by keeping overhead extremely low.",
    lessons: [
      "Owner worked in caregiving role initially",
      "Paid off credit card aggressively",
      "Took on clients slowly to match cash flow",
      "Refinanced CDFI loan after 12 months at better rate"
    ],
    fundingMix: [
      { source: "Personal Savings", amount: 5000, percentage: 12 },
      { source: "Business Credit Card", amount: 15000, percentage: 38 },
      { source: "CDFI Loan", amount: 20000, percentage: 50 },
    ]
  },
];

const pitfalls = [
  {
    title: "Taking on Too Much Debt",
    description: "High debt payments can cripple cash flow during the 60-90 day payment gap",
    severity: "critical",
    avoidance: "Keep total debt service under 20% of projected monthly revenue"
  },
  {
    title: "Informal Family Agreements",
    description: "Verbal agreements lead to misunderstandings and damaged relationships",
    severity: "high",
    avoidance: "Always use written promissory notes, even with family"
  },
  {
    title: "Credit Card Dependency",
    description: "High-interest revolving debt that compounds quickly",
    severity: "high",
    avoidance: "Use cards only for short-term needs with clear payoff plan"
  },
  {
    title: "Underestimating Startup Costs",
    description: "Running out of capital before revenue stabilizes",
    severity: "critical",
    avoidance: "Add 20-30% buffer to all cost estimates"
  },
  {
    title: "Ignoring Personal Credit Impact",
    description: "Business struggles affecting personal credit score and finances",
    severity: "medium",
    avoidance: "Separate business and personal finances from day one"
  },
  {
    title: "Not Having Emergency Reserve",
    description: "One unexpected expense derails the entire operation",
    severity: "high",
    avoidance: "Maintain 2+ months of expenses as untouchable reserve"
  },
];

export function AlternativeFundingStrategies() {
  const { getProviderInfo, selectedProvider } = useProviderSelection();
  const providerInfo = selectedProvider ? getProviderInfo(selectedProvider) : null;
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(TTS_SCRIPT);
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 60000);
    }
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-amber-500/20">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <Lightbulb className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <CardTitle className="text-base">Alternative Funding Strategies</CardTitle>
                    {providerInfo && (
                      <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
                        {providerInfo.shortLabel}
                      </Badge>
                    )}
                  </div>
                  <CardDescription>Explore options beyond traditional savings</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={(e) => { e.stopPropagation(); handleSpeak(); }}
                    >
                      {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Audio overview</TooltipContent>
                </Tooltip>
                <ChevronDown className={cn("w-5 h-5 transition-transform", isOpen && "rotate-180")} />
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-6">
            <Tabs defaultValue="options" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="options">Funding Options</TabsTrigger>
                <TabsTrigger value="scenarios">Real Scenarios</TabsTrigger>
                <TabsTrigger value="pitfalls">Pitfalls</TabsTrigger>
              </TabsList>

              <TabsContent value="options" className="mt-4">
                <Accordion type="single" collapsible className="space-y-2">
                  {fundingOptions.map((option, index) => {
                    const Icon = option.icon;
                    return (
                      <AccordionItem key={index} value={`option-${index}`} className="border rounded-lg px-4">
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center gap-3">
                            <Icon className="w-5 h-5 text-primary" />
                            <div className="text-left">
                              <span className="font-medium">{option.name}</span>
                              <p className="text-xs text-muted-foreground font-normal">
                                {option.typicalAmount} • {option.timeline}
                              </p>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4 pt-2">
                          <p className="text-sm text-muted-foreground">{option.description}</p>
                          
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <h5 className="text-sm font-medium flex items-center gap-2 text-emerald-600">
                                <CheckCircle2 className="w-4 h-4" />
                                Advantages
                              </h5>
                              <ul className="space-y-1">
                                {option.pros.map((pro, i) => (
                                  <li key={i} className="text-xs flex items-start gap-2">
                                    <span className="text-emerald-500 mt-0.5">+</span>
                                    {pro}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="space-y-2">
                              <h5 className="text-sm font-medium flex items-center gap-2 text-red-600">
                                <XCircle className="w-4 h-4" />
                                Disadvantages
                              </h5>
                              <ul className="space-y-1">
                                {option.cons.map((con, i) => (
                                  <li key={i} className="text-xs flex items-start gap-2">
                                    <span className="text-red-500 mt-0.5">-</span>
                                    {con}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="p-3 bg-muted/50 rounded-lg">
                            <p className="text-xs font-medium mb-1">Requirements:</p>
                            <div className="flex flex-wrap gap-2">
                              {option.requirements.map((req, i) => (
                                <Badge key={i} variant="secondary" className="text-xs">{req}</Badge>
                              ))}
                            </div>
                          </div>

                          <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                            <p className="text-xs">
                              <strong>Best for:</strong> {option.bestFor}
                            </p>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              </TabsContent>

              <TabsContent value="scenarios" className="mt-4 space-y-4">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  Real-world examples of how Ohio providers funded their startups
                </p>

                {scenarios.map((scenario, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="bg-muted/30">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-primary" />
                          {scenario.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <p className="text-sm"><strong>Situation:</strong> {scenario.situation}</p>
                          <p className="text-sm"><strong>Approach:</strong> {scenario.approach}</p>
                          <p className="text-sm text-emerald-600"><strong>Outcome:</strong> {scenario.outcome}</p>
                        </div>

                        <div className="p-3 bg-background rounded-lg">
                          <p className="text-xs font-medium mb-2">Funding Mix:</p>
                          <div className="space-y-2">
                            {scenario.fundingMix.map((fund, i) => (
                              <div key={i} className="flex items-center gap-2">
                                <div className="flex-1">
                                  <div className="flex justify-between text-xs mb-1">
                                    <span>{fund.source}</span>
                                    <span>${fund.amount.toLocaleString()} ({fund.percentage}%)</span>
                                  </div>
                                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-primary rounded-full"
                                      style={{ width: `${fund.percentage}%` }}
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <p className="text-xs font-medium">Key Lessons:</p>
                          <ul className="grid gap-1">
                            {scenario.lessons.map((lesson, i) => (
                              <li key={i} className="text-xs flex items-start gap-2">
                                <CheckCircle2 className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />
                                {lesson}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </TabsContent>

              <TabsContent value="pitfalls" className="mt-4 space-y-4">
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <h4 className="font-medium flex items-center gap-2 text-red-600">
                    <Shield className="w-4 h-4" />
                    Common Funding Mistakes to Avoid
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Learn from others' mistakes before they become your own
                  </p>
                </div>

                <div className="grid gap-3">
                  {pitfalls.map((pitfall, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={cn(
                        "p-4 rounded-lg border",
                        pitfall.severity === "critical" && "border-red-500/30 bg-red-500/5",
                        pitfall.severity === "high" && "border-amber-500/30 bg-amber-500/5",
                        pitfall.severity === "medium" && "border-yellow-500/30 bg-yellow-500/5"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <AlertTriangle className={cn(
                          "w-5 h-5 mt-0.5 shrink-0",
                          pitfall.severity === "critical" && "text-red-500",
                          pitfall.severity === "high" && "text-amber-500",
                          pitfall.severity === "medium" && "text-yellow-500"
                        )} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">{pitfall.title}</span>
                            <Badge 
                              variant={pitfall.severity === "critical" ? "destructive" : "secondary"}
                              className="text-xs"
                            >
                              {pitfall.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{pitfall.description}</p>
                          <div className="p-2 bg-emerald-500/10 rounded border border-emerald-500/20">
                            <p className="text-xs text-emerald-700 dark:text-emerald-400">
                              <strong>How to avoid:</strong> {pitfall.avoidance}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
