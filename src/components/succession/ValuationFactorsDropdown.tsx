import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, TrendingUp, Users, Building, DollarSign, Shield, FileCheck, Handshake, Volume2, VolumeX, MapPin, Clock, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";

interface ValuationFactor {
  id: string;
  factor: string;
  icon: React.ReactNode;
  impact: string;
  multiplierEffect: string;
  examples: {
    strong: string[];
    weak: string[];
  };
  tips: string[];
  audioScript: string;
}

const VALUATION_FACTORS_DETAILED: ValuationFactor[] = [
  {
    id: "revenue",
    factor: "Annual Revenue",
    icon: <DollarSign className="w-5 h-5" />,
    impact: "Primary driver of valuation - larger agencies command higher multiples",
    multiplierEffect: "High revenue (>$2M) can increase multiplier by 0.5-1.0x",
    examples: {
      strong: [
        "Consistent year-over-year revenue growth of 5-10%",
        "Diversified revenue across multiple service lines (Waiver, ICF, Private Pay)",
        "Strong census with waitlist of referrals",
        "Long-term contracts with County Boards",
      ],
      weak: [
        "Declining revenue over past 2-3 years",
        "Heavy dependence on single funding source",
        "High individual turnover affecting census",
        "Month-to-month or expiring contracts",
      ],
    },
    tips: [
      "Document revenue trends for past 3-5 years",
      "Show pipeline of pending referrals",
      "Highlight any rate increases or new contracts",
    ],
    audioScript: "Annual revenue is the primary driver of agency valuation. Buyers look for consistent growth, diversified revenue streams across waiver, ICF, and private pay services, and strong census with potential for growth. Agencies above 2 million in annual revenue typically command higher multiples due to economies of scale and reduced risk.",
  },
  {
    id: "staff",
    factor: "Staff Retention",
    icon: <Users className="w-5 h-5" />,
    impact: "Stable teams reduce transition risk and maintain service quality",
    multiplierEffect: "Low turnover (<20%) can add 0.25-0.5x to multiplier",
    examples: {
      strong: [
        "Average staff tenure of 3+ years",
        "Annual turnover rate below 20%",
        "Key managers committed to staying post-sale",
        "Clear career paths and competitive wages",
      ],
      weak: [
        "High turnover (>40%) requiring constant recruiting",
        "Key staff planning to leave with current owner",
        "Below-market wages creating retention challenges",
        "Frequent overtime due to understaffing",
      ],
    },
    tips: [
      "Prepare staff roster with tenure dates",
      "Document retention initiatives and results",
      "Secure commitments from key managers for transition period",
    ],
    audioScript: "Staff retention is critical for valuation because stable teams ensure continuity of care and reduce transition risk. Agencies with average tenure above 3 years and turnover below 20% demonstrate strong culture and operations. Buyers will want assurance that key managers will stay through the transition.",
  },
  {
    id: "realestate",
    factor: "Real Estate Ownership",
    icon: <Building className="w-5 h-5" />,
    impact: "Owned property adds tangible asset value separate from business operations",
    multiplierEffect: "Real estate typically valued separately at market value",
    examples: {
      strong: [
        "Group homes owned free and clear or with minimal mortgage",
        "Properties meeting all licensing and accessibility requirements",
        "Well-maintained facilities with recent updates",
        "Properties in desirable locations with growth potential",
      ],
      weak: [
        "Deferred maintenance creating liability",
        "Properties not meeting current licensing standards",
        "Significant mortgages reducing net value",
        "Environmental issues or code violations",
      ],
    },
    tips: [
      "Get professional appraisals for all owned properties",
      "Complete any needed repairs before listing",
      "Prepare maintenance history and capital improvement records",
    ],
    audioScript: "Real estate ownership adds significant value because owned properties are valued separately from business operations. Group homes, day programs, and administrative buildings in good condition with clear titles provide tangible assets that reduce buyer risk. Ensure all properties meet licensing requirements and have current appraisals.",
  },
  {
    id: "ebitda",
    factor: "Profitability (EBITDA)",
    icon: <TrendingUp className="w-5 h-5" />,
    impact: "Earnings before interest, taxes, depreciation, and amortization - the multiplier base",
    multiplierEffect: "EBITDA margins of 15-25% indicate healthy operations",
    examples: {
      strong: [
        "Consistent EBITDA margins above 15%",
        "Clean financial statements prepared by CPA",
        "Owner compensation at market rate (not artificially inflated)",
        "Clear separation of personal and business expenses",
      ],
      weak: [
        "EBITDA margins below 10% indicating operational issues",
        "Significant owner add-backs or adjustments needed",
        "Commingled personal and business expenses",
        "Inconsistent financial reporting",
      ],
    },
    tips: [
      "Have CPA prepare normalized EBITDA with legitimate add-backs",
      "Document any one-time expenses that won't recur",
      "Show trend of improving margins if applicable",
    ],
    audioScript: "EBITDA, or earnings before interest, taxes, depreciation, and amortization, is the base that valuation multiples are applied to. DD agencies typically achieve 10 to 25% EBITDA margins. Clean financial statements with minimal add-backs and clear separation of owner compensation demonstrate credibility and maximize value.",
  },
  {
    id: "compliance",
    factor: "Compliance History",
    icon: <Shield className="w-5 h-5" />,
    impact: "Clean survey history demonstrates operational excellence and reduces buyer risk",
    multiplierEffect: "Clean compliance can add 0.25-0.5x; issues can reduce by 0.5-1.0x",
    examples: {
      strong: [
        "No citations on last 2-3 DODD surveys",
        "Clean MUI and incident history",
        "Strong quality metrics and outcome data",
        "Proactive compliance monitoring systems",
      ],
      weak: [
        "Recent citations or open Plans of Correction",
        "Pattern of repeat compliance issues",
        "Pending investigations or sanctions",
        "High MUI incident rates",
      ],
    },
    tips: [
      "Resolve any open citations before listing",
      "Prepare summary of survey history",
      "Document compliance monitoring procedures",
    ],
    audioScript: "Compliance history significantly impacts valuation because it indicates operational quality and risk. Clean survey history with no citations, low MUI rates, and proactive monitoring systems command premium multiples. Any open plans of correction or pending investigations must be resolved before sale as they can reduce value significantly or derail deals entirely.",
  },
  {
    id: "contracts",
    factor: "Contract Diversity",
    icon: <Handshake className="w-5 h-5" />,
    impact: "Multiple payer sources reduce risk and demonstrate market strength",
    multiplierEffect: "Well-diversified contracts can add 0.25x to multiplier",
    examples: {
      strong: [
        "Contracts with multiple County Boards",
        "Mix of waiver, ICF, and private pay revenue",
        "Multiple MCO contracts in managed care regions",
        "Long-term contracts with renewal options",
      ],
      weak: [
        "Single County Board representing >50% of revenue",
        "Dependence on one MCO for most waiver services",
        "Contracts expiring within 12 months of sale",
        "History of lost contracts",
      ],
    },
    tips: [
      "Prepare contract summary with terms and renewal dates",
      "Document relationship history with each payer",
      "Highlight any pending contract expansions",
    ],
    audioScript: "Contract diversity reduces risk by ensuring no single payer represents too large a portion of revenue. Agencies with multiple County Board contracts, a mix of waiver and ICF services, and relationships with multiple MCOs demonstrate market strength. Buyers prefer long-term contracts with clear renewal provisions.",
  },
  {
    id: "documentation",
    factor: "Documentation Quality",
    icon: <FileCheck className="w-5 h-5" />,
    impact: "Well-documented operations transfer smoothly and demonstrate professionalism",
    multiplierEffect: "Comprehensive documentation can add 0.1-0.25x to multiplier",
    examples: {
      strong: [
        "Complete policy and procedure manual updated within 12 months",
        "Digital records organized by category and easily searchable",
        "All ISPs and assessments current and properly filed",
        "Training records complete with competency documentation",
      ],
      weak: [
        "Outdated or incomplete policy manuals",
        "Mix of paper and digital records without organization",
        "Missing or incomplete individual files",
        "Training records scattered or incomplete",
      ],
    },
    tips: [
      "Update all policies and procedures before listing",
      "Digitize and organize all records systematically",
      "Prepare operations manual for new owner",
    ],
    audioScript: "Documentation quality demonstrates professionalism and enables smooth transition. Complete policy manuals, organized digital records, current ISPs, and thorough training documentation show that operations can transfer to new ownership without disruption. Poor documentation creates risk and reduces value.",
  },
  {
    id: "geography",
    factor: "Geographic Market Position",
    icon: <MapPin className="w-5 h-5" />,
    impact: "Service area characteristics affect growth potential and competitive dynamics",
    multiplierEffect: "Strong market position can add 0.15-0.35x to multiplier",
    examples: {
      strong: [
        "Established presence in growing counties with strong referral pipelines",
        "Limited competition in service area",
        "Good relationships with multiple County Boards in region",
        "Service area with favorable reimbursement rates",
      ],
      weak: [
        "Highly saturated market with aggressive competitors",
        "Service area with declining population or waiver slots",
        "Poor relationships or history of conflict with County Boards",
        "Remote location making staff recruitment difficult",
      ],
    },
    tips: [
      "Document market share and competitive landscape",
      "Highlight barriers to entry for competitors",
      "Show growth trends in your service counties",
    ],
    audioScript: "Geographic market position matters because location affects growth potential, competition, and staffing. Agencies in growing markets with limited competition and strong County Board relationships are more attractive. Document your market position, competitive advantages, and the growth trends in your service area.",
  },
  {
    id: "leadership",
    factor: "Management Team Depth",
    icon: <Clock className="w-5 h-5" />,
    impact: "Strong leadership team reduces owner dependency and transition risk",
    multiplierEffect: "Deep management bench can add 0.2-0.4x to multiplier",
    examples: {
      strong: [
        "Experienced operations manager capable of running day-to-day",
        "Clear organizational structure with defined roles",
        "Leadership team committed to staying through transition",
        "Documented succession plan for key positions",
      ],
      weak: [
        "Owner handles most critical decisions personally",
        "No clear second-in-command or backup leadership",
        "Key managers planning to leave with current owner",
        "Flat structure with no management development",
      ],
    },
    tips: [
      "Identify and develop internal leadership talent",
      "Document all processes so they're not dependent on any one person",
      "Secure written commitments from key managers for transition period",
    ],
    audioScript: "Management team depth directly impacts valuation because buyers want assurance the agency can operate without the current owner. Strong operations managers, clear organizational structure, and leadership committed to staying through transition significantly reduce risk. Owner-dependent agencies command lower multiples.",
  },
];

interface Props {
  onFactorChange?: (factorId: string | null) => void;
}

export function ValuationFactorsDropdown({ onFactorChange }: Props) {
  const [expandedFactor, setExpandedFactor] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);

  const toggleFactor = (factorId: string) => {
    const newValue = expandedFactor === factorId ? null : factorId;
    setExpandedFactor(newValue);
    onFactorChange?.(newValue);
  };

  const speakFactorGuidance = async (factor: ValuationFactor, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!window.speechSynthesis) {
      return;
    }

    if (isSpeaking && currentAudio === factor.id) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setCurrentAudio(null);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const text = addNaturalPauses(factor.audioScript);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentAudio(factor.id);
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

  const [allExpanded, setAllExpanded] = useState(false);

  const toggleAllFactors = () => {
    if (allExpanded) {
      setExpandedFactor(null);
      setAllExpanded(false);
    } else {
      // Expand first factor when expanding all
      setExpandedFactor(VALUATION_FACTORS_DETAILED[0].id);
      setAllExpanded(true);
    }
  };

  const expandAll = () => {
    setAllExpanded(true);
  };

  const collapseAll = () => {
    setExpandedFactor(null);
    setAllExpanded(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Valuation Factors
            </CardTitle>
            <CardDescription>
              Click each factor to see detailed examples, explanations, and tips. Listen to audio guidance for each factor.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={collapseAll}
              className="gap-1"
              disabled={!expandedFactor}
            >
              <ChevronUp className="w-4 h-4" />
              Collapse
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={expandAll}
              className="gap-1"
            >
              <ChevronDown className="w-4 h-4" />
              Expand
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {VALUATION_FACTORS_DETAILED.map((factor) => (
          <Collapsible
            key={factor.id}
            open={expandedFactor === factor.id}
            onOpenChange={() => toggleFactor(factor.id)}
          >
            <CollapsibleTrigger asChild>
              <div
                className={cn(
                  "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all hover:bg-muted/50",
                  expandedFactor === factor.id && "bg-primary/5 border-primary/30"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center",
                    expandedFactor === factor.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}>
                    {factor.icon}
                  </div>
                  <div>
                    <p className="font-medium">{factor.factor}</p>
                    <p className="text-sm text-muted-foreground line-clamp-1">{factor.impact}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs hidden sm:inline-flex">
                    {factor.multiplierEffect.split(" ")[0]} {factor.multiplierEffect.split(" ")[1]}
                  </Badge>
                  <ChevronDown className={cn(
                    "w-5 h-5 transition-transform",
                    expandedFactor === factor.id && "rotate-180"
                  )} />
                </div>
              </div>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <AnimatePresence>
                {expandedFactor === factor.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-3 pb-3"
                  >
                    <div className="mt-3 p-4 rounded-lg bg-muted/30 space-y-4">
                      {/* Audio Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => speakFactorGuidance(factor, e)}
                        className="gap-2"
                      >
                        {isSpeaking && currentAudio === factor.id ? (
                          <>
                            <VolumeX className="w-4 h-4" />
                            Stop Audio
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-4 h-4" />
                            Listen to Explanation
                          </>
                        )}
                      </Button>

                      {/* Impact & Multiplier */}
                      <div className="grid gap-2 sm:grid-cols-2">
                        <div className="p-3 bg-background rounded-lg">
                          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Impact</p>
                          <p className="text-sm font-medium">{factor.impact}</p>
                        </div>
                        <div className="p-3 bg-background rounded-lg">
                          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Multiplier Effect</p>
                          <p className="text-sm font-medium">{factor.multiplierEffect}</p>
                        </div>
                      </div>

                      {/* Examples */}
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                          <p className="text-sm font-medium text-emerald-600 mb-2">Strong Examples</p>
                          <ul className="space-y-1">
                            {factor.examples.strong.map((ex, idx) => (
                              <li key={idx} className="text-xs flex items-start gap-2">
                                <span className="text-emerald-500 mt-0.5">✓</span>
                                <span>{ex}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30">
                          <p className="text-sm font-medium text-destructive mb-2">Weak Examples</p>
                          <ul className="space-y-1">
                            {factor.examples.weak.map((ex, idx) => (
                              <li key={idx} className="text-xs flex items-start gap-2">
                                <span className="text-destructive mt-0.5">✗</span>
                                <span>{ex}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Tips */}
                      <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                        <p className="text-sm font-medium text-amber-600 mb-2">Preparation Tips</p>
                        <ul className="space-y-1">
                          {factor.tips.map((tip, idx) => (
                            <li key={idx} className="text-xs flex items-start gap-2">
                              <span className="text-amber-500 mt-0.5">→</span>
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Consultation CTA */}
                      <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <p className="text-sm text-muted-foreground">
                            Need help optimizing your <span className="font-medium text-foreground">{factor.factor.toLowerCase()}</span> for maximum valuation?
                          </p>
                          <Link to="/consultation">
                            <Button size="sm" variant="default" className="gap-2">
                              <Calendar className="w-4 h-4" />
                              Schedule Consultation
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </CardContent>
    </Card>
  );
}
