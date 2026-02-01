import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calculator, DollarSign, Building, TrendingUp, Info, Volume2, VolumeX, ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { createNaturalUtterance, waitForVoices, addNaturalPauses } from "@/lib/speechUtils";

interface ValuationInputs {
  annualRevenue: number;
  ebitdaMargin: number;
  realEstateValue: number;
  ownsRealEstate: boolean;
}

const MULTIPLIER_RANGES = {
  low: { min: 1.5, max: 2.0, label: "Below Average", description: "Compliance issues, high turnover, or unstable revenue" },
  medium: { min: 2.0, max: 3.0, label: "Average", description: "Solid operations with typical performance" },
  high: { min: 3.0, max: 4.0, label: "Above Average", description: "Clean compliance, stable staff, growing revenue" },
  premium: { min: 4.0, max: 5.0, label: "Premium", description: "Exceptional metrics, established relationships, diverse contracts" },
};

const CALCULATOR_AUDIO_SCRIPT = `This Agency Valuation Calculator helps you estimate your agency's potential sale value. Start by entering your annual revenue, which is your total billing from all services including Medicaid waiver, ICF, and private pay. Next, adjust your EBITDA margin, which typically ranges from 10 to 25% for DD agencies. This represents your profit before interest, taxes, depreciation, and amortization. Then select your Agency Quality Rating based on factors like compliance history, staff retention, revenue stability, and contract diversity. Better ratings command higher multipliers, ranging from 1.5x for below average agencies to 5x for premium performers. If your agency owns real estate like group homes or day program facilities, toggle that option and enter the estimated property value. Real estate is valued separately and added to your business value. The calculator will show your estimated valuation range based on these inputs. Remember, this is an estimate only. Actual valuations require professional appraisal and thorough due diligence.`;

export function ValuationCalculator() {
  const [inputs, setInputs] = useState<ValuationInputs>({
    annualRevenue: 500000,
    ebitdaMargin: 15,
    realEstateValue: 0,
    ownsRealEstate: false,
  });
  const [selectedMultiplier, setSelectedMultiplier] = useState<keyof typeof MULTIPLIER_RANGES>("medium");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [multiplierExplanationOpen, setMultiplierExplanationOpen] = useState(false);
  const [ebitdaExplanationOpen, setEbitdaExplanationOpen] = useState(false);
  const [maExplanationOpen, setMaExplanationOpen] = useState(false);
  const [benchmarksOpen, setBenchmarksOpen] = useState(false);

  const ebitda = inputs.annualRevenue * (inputs.ebitdaMargin / 100);
  const multiplierRange = MULTIPLIER_RANGES[selectedMultiplier];
  const lowValuation = ebitda * multiplierRange.min;
  const highValuation = ebitda * multiplierRange.max;
  const realEstateAdjustment = inputs.ownsRealEstate ? inputs.realEstateValue : 0;
  const totalLowValuation = lowValuation + realEstateAdjustment;
  const totalHighValuation = highValuation + realEstateAdjustment;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  };

  const speakInstructions = async () => {
    if (!window.speechSynthesis) {
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    await waitForVoices();

    const text = addNaturalPauses(CALCULATOR_AUDIO_SCRIPT);
    const utterance = createNaturalUtterance(text);

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-primary" />
              Agency Valuation Calculator
            </CardTitle>
            <CardDescription className="mt-1">
              Estimate your agency's potential sale value based on key financial metrics
            </CardDescription>
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={speakInstructions}
                className="gap-2 shrink-0"
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-4 h-4" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    Instructions
                  </>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Listen to calculator instructions</TooltipContent>
          </Tooltip>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Annual Revenue Input */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="revenue">Annual Revenue</Label>
            <Tooltip>
              <TooltipTrigger>
                <Info className="w-4 h-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-xs">Total annual billing from all services including Medicaid waiver, ICF, and private pay.</p>
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="flex items-center gap-3">
            <DollarSign className="w-4 h-4 text-muted-foreground" />
            <Input
              id="revenue"
              type="number"
              value={inputs.annualRevenue}
              onChange={(e) => setInputs({ ...inputs, annualRevenue: Number(e.target.value) })}
              className="max-w-[200px]"
            />
          </div>
          <Slider
            value={[inputs.annualRevenue]}
            onValueChange={(v) => setInputs({ ...inputs, annualRevenue: v[0] })}
            min={100000}
            max={5000000}
            step={50000}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground">Range: $100K - $5M</p>
        </div>

        {/* EBITDA Margin Input */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="margin">EBITDA Margin (%)</Label>
            <Tooltip>
              <TooltipTrigger>
                <Info className="w-4 h-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-xs">Earnings before interest, taxes, depreciation, and amortization as a percentage of revenue. DD agencies typically range 10-25%.</p>
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="flex items-center gap-3">
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
            <Input
              id="margin"
              type="number"
              value={inputs.ebitdaMargin}
              onChange={(e) => setInputs({ ...inputs, ebitdaMargin: Number(e.target.value) })}
              className="max-w-[100px]"
            />
            <span className="text-sm text-muted-foreground">%</span>
          </div>
          <Slider
            value={[inputs.ebitdaMargin]}
            onValueChange={(v) => setInputs({ ...inputs, ebitdaMargin: v[0] })}
            min={5}
            max={35}
            step={1}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground">Calculated EBITDA: {formatCurrency(ebitda)}</p>
        </div>

        {/* What is EBITDA? - Educational Collapsible */}
        <Collapsible open={ebitdaExplanationOpen} onOpenChange={setEbitdaExplanationOpen}>
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-blue-500/20 transition-colors">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h4 className="font-semibold text-foreground">What is EBITDA? (Plain English)</h4>
              </div>
              <ChevronDown className={cn(
                "w-5 h-5 text-muted-foreground transition-transform duration-200",
                ebitdaExplanationOpen && "rotate-180"
              )} />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <AnimatePresence>
                {ebitdaExplanationOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-4 pb-4 space-y-4"
                  >
                    <div className="bg-background/50 rounded-md p-4">
                      <p className="text-sm text-muted-foreground mb-3">
                        <strong className="text-foreground">EBITDA</strong> stands for <em>Earnings Before Interest, Taxes, Depreciation, and Amortization</em>. 
                        But here's the simple version:
                      </p>
                      
                      <div className="bg-muted/50 p-3 rounded-md mb-3">
                        <p className="text-sm font-medium text-primary">
                          💡 EBITDA = "How much cash does this business actually generate?"
                        </p>
                      </div>

                      <p className="text-sm text-muted-foreground mb-3">
                        Think of it as your agency's <strong>true operating profit</strong>—the money left over after paying 
                        staff, rent, supplies, and day-to-day expenses, but <em>before</em> accounting tricks like 
                        depreciation or one-time tax situations.
                      </p>

                      <h5 className="font-medium text-sm mb-2">Why Buyers Care About EBITDA:</h5>
                      <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                        <li>It shows what <strong>they</strong> would pocket if they bought your agency</li>
                        <li>It removes your personal financing decisions (loans, tax strategies)</li>
                        <li>It's the universal language for comparing businesses</li>
                      </ul>
                    </div>

                    <div className="bg-background/50 rounded-md p-4">
                      <h5 className="font-medium text-sm mb-2">Quick Example:</h5>
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between text-muted-foreground">
                          <span>Your agency bills:</span>
                          <span className="text-foreground font-medium">$600,000/year</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>You pay staff, rent, supplies:</span>
                          <span className="text-foreground">-$510,000</span>
                        </div>
                        <div className="flex justify-between border-t pt-1 mt-1">
                          <span className="font-medium">EBITDA (what's left):</span>
                          <span className="text-primary font-bold">$90,000</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground text-xs">
                          <span>EBITDA Margin:</span>
                          <span>15% ($90K ÷ $600K)</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-green-500/10 border border-green-500/30 rounded-md p-3">
                      <p className="text-sm text-muted-foreground">
                        <strong className="text-green-700 dark:text-green-400">DD Agency Typical Range:</strong> Most Ohio DD agencies 
                        operate at <strong>10-25% EBITDA margins</strong>. Medicaid reimbursement rates and staffing costs are 
                        the biggest factors affecting your margin.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* What is M&A? - Educational Collapsible */}
        <Collapsible open={maExplanationOpen} onOpenChange={setMaExplanationOpen}>
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-amber-500/20 transition-colors">
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h4 className="font-semibold text-foreground">What is M&A? (Mergers & Acquisitions)</h4>
              </div>
              <ChevronDown className={cn(
                "w-5 h-5 text-muted-foreground transition-transform duration-200",
                maExplanationOpen && "rotate-180"
              )} />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <AnimatePresence>
                {maExplanationOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-4 pb-4 space-y-4"
                  >
                    <div className="bg-background/50 rounded-md p-4">
                      <p className="text-sm text-muted-foreground mb-3">
                        <strong className="text-foreground">M&A</strong> stands for <em>Mergers & Acquisitions</em>—the 
                        process of buying, selling, or combining businesses.
                      </p>
                      
                      <div className="bg-muted/50 p-3 rounded-md mb-3">
                        <p className="text-sm font-medium text-primary">
                          💡 In plain terms: M&A = "How businesses change hands"
                        </p>
                      </div>

                      <h5 className="font-medium text-sm mb-2">Two Parts to M&A:</h5>
                      <div className="space-y-2 mb-3">
                        <div className="bg-muted/30 p-2 rounded-md">
                          <p className="text-sm">
                            <strong className="text-foreground">Merger:</strong> Two companies combine to form one 
                            (like two agencies joining forces)
                          </p>
                        </div>
                        <div className="bg-muted/30 p-2 rounded-md">
                          <p className="text-sm">
                            <strong className="text-foreground">Acquisition:</strong> One company buys another 
                            (like a larger provider purchasing your agency)
                          </p>
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground">
                        When you hear "M&A data" or "M&A market," it refers to information about business sales—what 
                        similar agencies sold for, how deals were structured, and what buyers paid.
                      </p>
                    </div>

                    <div className="bg-background/50 rounded-md p-4">
                      <h5 className="font-medium text-sm mb-2">Why M&A Matters for Your Exit:</h5>
                      <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                        <li><strong>Comparable Sales:</strong> M&A data shows what similar DD agencies sold for</li>
                        <li><strong>Valuation Benchmarks:</strong> Industry multipliers come from M&A transactions</li>
                        <li><strong>Buyer Types:</strong> M&A can involve private buyers, larger providers, or investment groups</li>
                        <li><strong>Deal Structure:</strong> M&A professionals help negotiate payment terms, transitions, and protections</li>
                      </ul>
                    </div>

                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-md p-3">
                      <p className="text-sm text-muted-foreground">
                        <strong className="text-amber-700 dark:text-amber-400">DD Agency Context:</strong> Most DD agency 
                        "exits" are <strong>acquisitions</strong>—a larger provider or investor buys your agency. Mergers 
                        (combining with another agency as equals) are less common but can be a good option for similar-sized providers.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Real Estate Toggle */}
        <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="ownsRealEstate"
              checked={inputs.ownsRealEstate}
              onChange={(e) => setInputs({ ...inputs, ownsRealEstate: e.target.checked })}
              className="w-4 h-4 rounded border-border"
            />
            <Label htmlFor="ownsRealEstate" className="flex items-center gap-2 cursor-pointer">
              <Building className="w-4 h-4" />
              Agency owns real estate (buildings, property)
            </Label>
          </div>
          
          {inputs.ownsRealEstate && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2 pl-7"
            >
              <Label htmlFor="realEstateValue">Estimated Real Estate Value</Label>
              <div className="flex items-center gap-3">
                <DollarSign className="w-4 h-4 text-muted-foreground" />
                <Input
                  id="realEstateValue"
                  type="number"
                  value={inputs.realEstateValue || ""}
                  onChange={(e) => setInputs({ ...inputs, realEstateValue: e.target.value === "" ? 0 : Number(e.target.value) })}
                  className="max-w-[200px]"
                  placeholder="0"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Real estate is typically valued separately and added to business value
              </p>
            </motion.div>
          )}
        </div>

        {/* Multiplier Explanation - Collapsible */}
        <Collapsible open={multiplierExplanationOpen} onOpenChange={setMultiplierExplanationOpen}>
          <div className="bg-accent/30 border border-accent/50 rounded-lg overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-accent/40 transition-colors">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-accent-foreground" />
                <h4 className="font-semibold text-foreground">Understanding the Multiplier Effect</h4>
              </div>
              <ChevronDown className={cn(
                "w-5 h-5 text-muted-foreground transition-transform duration-200",
                multiplierExplanationOpen && "rotate-180"
              )} />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <AnimatePresence>
                {multiplierExplanationOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-4 pb-4 space-y-3"
                  >
                    <p className="text-sm text-muted-foreground">
                      The <strong>multiplier</strong> is a factor applied to your agency's EBITDA to estimate market value. 
                      Higher multipliers are awarded to agencies with strong compliance, stable revenue, and diversified contracts.
                    </p>
                    
                    <div className="bg-background/50 rounded-md p-3 space-y-2">
                      <p className="text-sm font-medium text-foreground">Formula:</p>
                      <code className="block text-sm bg-muted px-3 py-2 rounded text-primary">
                        Agency Value = EBITDA × Multiplier + Real Estate Value
                      </code>
                    </div>

                    <div className="bg-background/50 rounded-md p-3 space-y-2">
                      <p className="text-sm font-medium text-foreground">Example Calculation:</p>
                      <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                        <li>Annual Revenue: <strong className="text-foreground">$800,000</strong></li>
                        <li>EBITDA Margin: <strong className="text-foreground">20%</strong></li>
                        <li>EBITDA: $800,000 × 0.20 = <strong className="text-foreground">$160,000</strong></li>
                        <li>Multiplier (Above Average): <strong className="text-foreground">3.5x</strong></li>
                        <li>Business Value: $160,000 × 3.5 = <strong className="text-foreground">$560,000</strong></li>
                        <li>Real Estate Owned: <strong className="text-foreground">$250,000</strong></li>
                        <li className="pt-1 border-t border-border/50">
                          <strong className="text-primary">Total Estimated Value: $810,000</strong>
                        </li>
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Multiplier Selection */}
        <div className="space-y-3 relative z-10">
          <div className="flex items-center gap-2">
            <Label>Agency Quality Rating</Label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" className="cursor-help">
                  <Info className="w-4 h-4 text-muted-foreground" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-xs">Select the rating that best describes your agency. This determines the multiplier applied to your EBITDA.</p>
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(Object.entries(MULTIPLIER_RANGES) as [keyof typeof MULTIPLIER_RANGES, typeof MULTIPLIER_RANGES.low][]).map(([key, range]) => (
              <button
                type="button"
                key={key}
                onClick={() => setSelectedMultiplier(key)}
                className={cn(
                  "p-3 rounded-lg border text-left transition-all cursor-pointer relative z-10",
                  selectedMultiplier === key
                    ? "border-primary bg-primary/10 ring-2 ring-primary/20"
                    : "border-border hover:border-primary/50 hover:bg-muted/30"
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm">{range.label}</span>
                  <Badge variant="secondary" className="text-xs">
                    {range.min}x - {range.max}x
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{range.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Learn More: Industry Benchmarks - Collapsible */}
        <Collapsible open={benchmarksOpen} onOpenChange={setBenchmarksOpen}>
          <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-purple-500/20 transition-colors">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h4 className="font-semibold text-foreground">Learn More: Industry Benchmarks & Multiplier Ranges</h4>
              </div>
              <ChevronDown className={cn(
                "w-5 h-5 text-muted-foreground transition-transform duration-200",
                benchmarksOpen && "rotate-180"
              )} />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <AnimatePresence>
                {benchmarksOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-4 pb-4 space-y-4"
                  >
                    {/* What Multipliers Mean */}
                    <div className="bg-background/50 rounded-md p-4">
                      <h5 className="font-medium text-sm mb-2 text-foreground">What Does a Multiplier Actually Mean?</h5>
                      <p className="text-sm text-muted-foreground mb-3">
                        The multiplier tells you <strong>how many years of earnings</strong> a buyer is willing to pay upfront for your agency.
                      </p>
                      <div className="bg-muted/50 p-3 rounded-md">
                        <p className="text-sm">
                          <strong className="text-primary">Example:</strong> A <strong>3x multiplier</strong> means 
                          "I'll pay you 3 years worth of your current earnings to buy your business today."
                        </p>
                      </div>
                    </div>

                    {/* Where Ranges Come From */}
                    <div className="bg-background/50 rounded-md p-4">
                      <h5 className="font-medium text-sm mb-2 text-foreground">Where Do These Ranges Come From?</h5>
                      <p className="text-sm text-muted-foreground mb-3">
                        These ranges are based on <strong>M&A (Mergers & Acquisitions) data</strong> from small 
                        healthcare and social service business sales:
                      </p>
                      <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside mb-3">
                        <li>Generic small businesses typically trade at <strong>1.5x-3x</strong> EBITDA</li>
                        <li>Healthcare services with Medicaid revenue: <strong>2.5x-4x</strong></li>
                        <li>Premium DD agencies (waitlists, diverse services): <strong>4x-5x+</strong></li>
                      </ul>
                      <p className="text-xs text-muted-foreground italic">
                        DD agencies benefit from stable Medicaid reimbursement, which provides predictable revenue that buyers value.
                      </p>
                    </div>

                    {/* Buyer Psychology Table */}
                    <div className="bg-background/50 rounded-md p-4">
                      <h5 className="font-medium text-sm mb-3 text-foreground">🧠 What Buyers Are Thinking at Each Level</h5>
                      <div className="space-y-3">
                        <div className="border border-red-500/30 bg-red-500/5 rounded-md p-3">
                          <div className="flex items-center justify-between mb-1">
                            <Badge variant="outline" className="text-red-600 border-red-500/50">1.5x - 2.0x</Badge>
                            <span className="text-xs text-muted-foreground">Below Average</span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            <strong className="text-foreground">"High risk.</strong> I need to recoup my investment in ~2 years 
                            because this agency might not survive much longer without major changes."
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 italic">
                            Red flags: Compliance citations, key-person dependency, declining referrals, staff turnover &gt;40%
                          </p>
                        </div>

                        <div className="border border-yellow-500/30 bg-yellow-500/5 rounded-md p-3">
                          <div className="flex items-center justify-between mb-1">
                            <Badge variant="outline" className="text-yellow-600 border-yellow-500/50">2.0x - 3.0x</Badge>
                            <span className="text-xs text-muted-foreground">Average</span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            <strong className="text-foreground">"Standard acquisition risk.</strong> This is a typical small 
                            business—nothing special, but nothing alarming either."
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 italic">
                            Characteristics: Meets basic compliance, moderate retention (60-75%), short track record (2-5 years)
                          </p>
                        </div>

                        <div className="border border-blue-500/30 bg-blue-500/5 rounded-md p-3">
                          <div className="flex items-center justify-between mb-1">
                            <Badge variant="outline" className="text-blue-600 border-blue-500/50">3.0x - 4.0x</Badge>
                            <span className="text-xs text-muted-foreground">Above Average</span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            <strong className="text-foreground">"Lower risk.</strong> I'm confident this business will continue 
                            generating revenue after I take over. Systems are in place."
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 italic">
                            Strengths: Clean compliance (90%+), good retention (75-85%), 5+ year history, multiple MCO contracts
                          </p>
                        </div>

                        <div className="border border-green-500/30 bg-green-500/5 rounded-md p-3">
                          <div className="flex items-center justify-between mb-1">
                            <Badge variant="outline" className="text-green-600 border-green-500/50">4.0x - 5.0x</Badge>
                            <span className="text-xs text-muted-foreground">Premium</span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            <strong className="text-foreground">"Premium asset.</strong> This business will likely 
                            <em> grow</em> after I buy it. I'm paying extra for that potential."
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 italic">
                            Elite indicators: Waitlists, 95%+ compliance, 85%+ retention, brand recognition, diversified revenue
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Key Insight */}
                    <div className="bg-primary/10 border border-primary/30 rounded-md p-3">
                      <p className="text-sm text-muted-foreground">
                        <strong className="text-primary">💡 The Bottom Line:</strong> The multiplier floor (1.5x) represents 
                        "liquidation value plus some goodwill." The ceiling (5x) reflects the <strong>stable, predictable 
                        Medicaid revenue</strong> that DD agencies enjoy compared to private-pay businesses.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Complete Scenario Example - Collapsible */}
        <Collapsible>
          <div className="bg-primary/5 border border-primary/20 rounded-lg overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-primary/10 transition-colors">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary" />
                <h4 className="font-semibold text-foreground">📊 Complete Valuation Scenario</h4>
              </div>
              <ChevronDown className="w-5 h-5 text-muted-foreground transition-transform duration-200 [[data-state=open]_&]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="px-4 pb-4 space-y-4">
                <div className="bg-background rounded-lg p-4 border">
                  <h5 className="font-semibold text-primary mb-2">🏢 Meet "Sunrise Supported Living"</h5>
                  <p className="text-sm text-muted-foreground">
                    A 12-year-old Ohio agency serving 45 individuals across residential and day services. 
                    Owner Sarah is planning retirement in 3 years. Let's walk through her valuation step-by-step.
                  </p>
                </div>

                {/* Step 1: EBITDA Calculation - Enhanced */}
                <div className="space-y-3">
                  <h5 className="font-medium flex items-center gap-2">
                    <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
                    Calculate EBITDA (Her "True Profit")
                  </h5>
                  <div className="ml-8 space-y-3">
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-md p-3 text-sm">
                      <p className="text-muted-foreground mb-2">
                        <strong className="text-foreground">Remember:</strong> EBITDA answers "How much cash does this business actually generate?" 
                        It's what a buyer would pocket after paying all operating costs.
                      </p>
                    </div>
                    
                    <div className="bg-muted/30 rounded-md p-3 space-y-2 text-sm">
                      <p className="font-medium text-foreground mb-2">Sarah's Annual Financials:</p>
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Medicaid/MCO Revenue:</span>
                          <strong>$1,200,000</strong>
                        </div>
                        <div className="pl-4 text-xs text-muted-foreground border-l-2 border-muted space-y-1">
                          <div className="flex justify-between"><span>− Staff wages & benefits:</span><span>$780,000</span></div>
                          <div className="flex justify-between"><span>− Rent/utilities:</span><span>$96,000</span></div>
                          <div className="flex justify-between"><span>− Insurance:</span><span>$48,000</span></div>
                          <div className="flex justify-between"><span>− Supplies, training, admin:</span><span>$96,000</span></div>
                        </div>
                        <div className="flex justify-between border-t pt-2 mt-2">
                          <span className="text-muted-foreground">Total Operating Expenses:</span>
                          <span>$1,020,000</span>
                        </div>
                      </div>
                      
                      <div className="bg-background p-3 rounded-md mt-3 border border-primary/20">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">EBITDA (Revenue − Expenses):</span>
                          <strong className="text-primary text-lg">$180,000</strong>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                          <span>EBITDA Margin:</span>
                          <span>$180K ÷ $1.2M = <strong>15%</strong></span>
                        </div>
                      </div>
                      
                      <p className="text-xs text-muted-foreground italic mt-2">
                        💡 Sarah's 15% margin is typical for Ohio DD agencies. Higher margins (20-25%) indicate 
                        better efficiency; lower margins (&lt;10%) may concern buyers.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Step 2: Agency Quality Scorecard - Enhanced */}
                <div className="space-y-3">
                  <h5 className="font-medium flex items-center gap-2">
                    <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
                    Score Agency Quality (Benchmark Scorecard)
                  </h5>
                  <div className="ml-8 space-y-3">
                    <div className="bg-purple-500/10 border border-purple-500/30 rounded-md p-3 text-sm">
                      <p className="text-muted-foreground">
                        <strong className="text-foreground">How ratings work:</strong> Buyers evaluate 4 key factors against 
                        industry benchmarks. Meeting 3-4 benchmarks = "Above Average." Exceeding all = "Premium."
                      </p>
                    </div>
                    
                    <div className="bg-muted/30 rounded-md p-3 text-sm">
                      <p className="font-medium text-foreground mb-3">Sarah's Agency Scorecard:</p>
                      
                      {/* Scorecard Table */}
                      <div className="space-y-2">
                        <div className="grid grid-cols-[1fr,auto,auto,auto] gap-2 text-xs font-medium text-muted-foreground border-b pb-2">
                          <span>Factor</span>
                          <span className="text-center">Benchmark</span>
                          <span className="text-center">Sarah's</span>
                          <span className="text-center">Result</span>
                        </div>
                        
                        <div className="grid grid-cols-[1fr,auto,auto,auto] gap-2 items-center text-sm">
                          <span>Compliance History</span>
                          <span className="text-center text-xs text-muted-foreground">≥90%</span>
                          <span className="text-center font-medium">100%</span>
                          <span className="text-center">✅</span>
                        </div>
                        <p className="text-xs text-muted-foreground pl-2 -mt-1">Zero citations in 3 years</p>
                        
                        <div className="grid grid-cols-[1fr,auto,auto,auto] gap-2 items-center text-sm">
                          <span>Staff Retention</span>
                          <span className="text-center text-xs text-muted-foreground">≥75%</span>
                          <span className="text-center font-medium">85%</span>
                          <span className="text-center">✅</span>
                        </div>
                        <p className="text-xs text-muted-foreground pl-2 -mt-1">Above industry average</p>
                        
                        <div className="grid grid-cols-[1fr,auto,auto,auto] gap-2 items-center text-sm">
                          <span>Operating History</span>
                          <span className="text-center text-xs text-muted-foreground">≥5 yrs</span>
                          <span className="text-center font-medium">12 yrs</span>
                          <span className="text-center">✅</span>
                        </div>
                        <p className="text-xs text-muted-foreground pl-2 -mt-1">Well-established agency</p>
                        
                        <div className="grid grid-cols-[1fr,auto,auto,auto] gap-2 items-center text-sm">
                          <span>Revenue Diversification</span>
                          <span className="text-center text-xs text-muted-foreground">No single MCO &gt;50%</span>
                          <span className="text-center font-medium text-amber-600">60%</span>
                          <span className="text-center">⚠️</span>
                        </div>
                        <p className="text-xs text-muted-foreground pl-2 -mt-1">One MCO = 60% of revenue (concentration risk)</p>
                      </div>
                      
                      {/* Scorecard Result */}
                      <div className="bg-blue-500/10 border border-blue-500/30 p-3 rounded-md mt-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">Benchmarks Met: <strong className="text-foreground">3 of 4</strong></p>
                            <p className="font-medium text-foreground mt-1">Rating: Above Average</p>
                          </div>
                          <Badge className="bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-500/50">
                            3.0x - 4.0x Multiplier
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          Sarah meets 3 benchmarks solidly but MCO concentration prevents "Premium" status. 
                          A buyer sees this as "good but not exceptional."
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 3: Real Estate */}
                <div className="space-y-3">
                  <h5 className="font-medium flex items-center gap-2">
                    <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
                    Add Real Estate Value
                  </h5>
                  <div className="ml-8 bg-muted/30 rounded-md p-3 text-sm space-y-1">
                    <p className="text-muted-foreground mb-2">Agency owns 2 group homes (valued separately from business):</p>
                    <div className="flex justify-between"><span>Home 1 (4-bed, purchased 2015):</span><strong>$185,000</strong></div>
                    <div className="flex justify-between"><span>Home 2 (4-bed, purchased 2018):</span><strong>$215,000</strong></div>
                    <div className="flex justify-between border-t pt-1 mt-1"><span>Total Real Estate:</span><strong>$400,000</strong></div>
                  </div>
                </div>

                {/* Step 4: Final Calculation */}
                <div className="space-y-3">
                  <h5 className="font-medium flex items-center gap-2">
                    <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs">4</span>
                    Calculate Total Valuation
                  </h5>
                  <div className="ml-8 bg-gradient-to-br from-primary/10 to-accent/10 rounded-md p-4 text-sm space-y-2 border border-primary/20">
                    <div className="space-y-2 text-muted-foreground">
                      <div className="flex justify-between">
                        <span>EBITDA:</span>
                        <strong className="text-foreground">$180,000</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Multiplier Range (Above Average):</span>
                        <strong className="text-foreground">3.0x - 4.0x</strong>
                      </div>
                      <div className="border-t pt-2 space-y-1">
                        <div className="flex justify-between">
                          <span>Low: $180K × 3.0 =</span>
                          <strong className="text-foreground">$540,000</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>High: $180K × 4.0 =</span>
                          <strong className="text-foreground">$720,000</strong>
                        </div>
                      </div>
                      <div className="border-t pt-2">
                        <div className="flex justify-between">
                          <span>+ Real Estate:</span>
                          <strong className="text-foreground">$400,000</strong>
                        </div>
                      </div>
                    </div>
                    <div className="bg-primary/20 p-3 rounded-md mt-3">
                      <p className="text-xs text-muted-foreground mb-1">Total Agency Value Range:</p>
                      <p className="text-xl font-bold text-primary">$940,000 — $1,120,000</p>
                    </div>
                  </div>
                </div>

                {/* Key Takeaway */}
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-md p-3 text-sm">
                  <p className="font-medium text-amber-700 dark:text-amber-400 mb-1">💡 Key Takeaway</p>
                  <p className="text-muted-foreground">
                    Sarah's agency value is heavily influenced by her <strong>quality rating</strong>. 
                    If she diversifies revenue (reducing MCO concentration below 50%), she could achieve "Premium" status 
                    with a 4.0x-5.0x multiplier—potentially adding <strong>$180,000+</strong> to her business value.
                  </p>
                </div>

                {/* What-If Comparison */}
                <div className="bg-green-500/10 border border-green-500/30 rounded-md p-3 text-sm">
                  <p className="font-medium text-green-700 dark:text-green-400 mb-2">📈 What If Sarah Reaches "Premium"?</p>
                  <div className="grid grid-cols-2 gap-4 text-muted-foreground">
                    <div>
                      <p className="text-xs mb-1">Current (Above Average):</p>
                      <p className="font-medium text-foreground">$540K - $720K business value</p>
                    </div>
                    <div>
                      <p className="text-xs mb-1">Premium (4.0x-5.0x):</p>
                      <p className="font-medium text-green-700 dark:text-green-400">$720K - $900K business value</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 italic">
                    Same EBITDA, different rating = $180K+ difference. Quality improvements pay off at sale time.
                  </p>
                </div>
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Valuation Result */}
        <motion.div
          key={`${inputs.annualRevenue}-${inputs.ebitdaMargin}-${selectedMultiplier}-${inputs.realEstateValue}`}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="p-6 bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl border border-primary/20"
        >
          <p className="text-sm text-muted-foreground mb-2">Estimated Valuation Range</p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-2xl font-bold text-primary">{formatCurrency(totalLowValuation)}</span>
            <span className="text-muted-foreground">to</span>
            <span className="text-2xl font-bold text-primary">{formatCurrency(totalHighValuation)}</span>
          </div>
          
          {inputs.ownsRealEstate && inputs.realEstateValue > 0 && (
            <div className="mt-3 pt-3 border-t border-border/50 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Business Value:</span>
                <span>{formatCurrency(lowValuation)} - {formatCurrency(highValuation)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Real Estate:</span>
                <span>{formatCurrency(realEstateAdjustment)}</span>
              </div>
            </div>
          )}
          
          <p className="text-xs text-muted-foreground mt-3">
            * This is an estimate only. Actual valuations require professional appraisal and due diligence.
          </p>
        </motion.div>
      </CardContent>
    </Card>
  );
}
