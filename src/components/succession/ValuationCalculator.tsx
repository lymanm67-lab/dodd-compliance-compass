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
  const [termsOpen, setTermsOpen] = useState(false);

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

        {/* Consolidated Valuation Terms & Concepts Section */}
        <Collapsible open={termsOpen} onOpenChange={setTermsOpen}>
          <div className="bg-accent/30 border border-accent/50 rounded-lg overflow-hidden">
            <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-accent/40 transition-colors">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-accent-foreground" />
                <h4 className="font-semibold text-foreground">📚 Valuation Terms & Walkthrough</h4>
              </div>
              <ChevronDown className={cn(
                "w-5 h-5 text-muted-foreground transition-transform duration-200",
                termsOpen && "rotate-180"
              )} />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <AnimatePresence>
                {termsOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="px-4 pb-4 space-y-4"
                  >
                    {/* Key Terms Section */}
                    <div className="space-y-3">
                      <h5 className="font-semibold text-sm text-foreground border-b pb-2">Key Terms</h5>
                      
                      {/* EBITDA */}
                      <div className="bg-background/50 rounded-md p-3 border-l-4 border-primary/50">
                        <p className="font-medium text-sm flex items-center gap-2 mb-1">
                          <DollarSign className="w-4 h-4 text-primary" />
                          EBITDA
                        </p>
                        <p className="text-xs text-muted-foreground">
                          <strong>Earnings Before Interest, Taxes, Depreciation & Amortization</strong> — "How much cash does this business generate?"
                          Typical DD agency range: 10-25% margins.
                        </p>
                      </div>

                      {/* M&A */}
                      <div className="bg-background/50 rounded-md p-3 border-l-4 border-amber-500/50">
                        <p className="font-medium text-sm flex items-center gap-2 mb-1">
                          <Building className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                          M&A (Mergers & Acquisitions)
                        </p>
                        <p className="text-xs text-muted-foreground">
                          How businesses change hands. <strong>Merger</strong> = two combine; <strong>Acquisition</strong> = one buys another.
                          Most DD exits are acquisitions.
                        </p>
                      </div>

                      {/* Multiplier */}
                      <div className="bg-background/50 rounded-md p-3 border-l-4 border-blue-500/50">
                        <p className="font-medium text-sm flex items-center gap-2 mb-1">
                          <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          Multiplier
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Years of earnings a buyer pays upfront. Formula: <code className="bg-muted px-1 rounded">Value = EBITDA × Multiplier + Real Estate</code>
                        </p>
                      </div>

                      {/* Benchmarks */}
                      <div className="bg-background/50 rounded-md p-3 border-l-4 border-purple-500/50">
                        <p className="font-medium text-sm flex items-center gap-2 mb-1">
                          <Calculator className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                          Multiplier Ranges
                        </p>
                        <div className="grid grid-cols-2 gap-1 mt-2 text-xs">
                          <span className="text-red-600">1.5x-2.0x Below Avg</span>
                          <span className="text-yellow-600">2.0x-3.0x Average</span>
                          <span className="text-blue-600">3.0x-4.0x Above Avg</span>
                          <span className="text-green-600">4.0x-5.0x Premium</span>
                        </div>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-border/50 pt-4">
                      <h5 className="font-semibold text-sm text-foreground border-b pb-2 mb-3">📊 Complete Scenario: "Sunrise Supported Living"</h5>
                      
                      <div className="bg-background rounded-lg p-3 border mb-4">
                        <p className="text-sm text-muted-foreground">
                          A 12-year-old Ohio agency serving 45 individuals. Owner Sarah is planning retirement in 3 years.
                        </p>
                      </div>

                      {/* Step 1 */}
                      <div className="space-y-2 mb-4">
                        <p className="font-medium text-sm flex items-center gap-2">
                          <span className="bg-primary text-primary-foreground w-5 h-5 rounded-full flex items-center justify-center text-xs">1</span>
                          Calculate EBITDA
                        </p>
                        <div className="ml-7 bg-muted/30 rounded-md p-3 text-xs space-y-1">
                          <div className="flex justify-between"><span>Revenue:</span><strong>$1,200,000</strong></div>
                          <div className="flex justify-between text-muted-foreground"><span>− Operating Expenses:</span><span>$1,020,000</span></div>
                          <div className="flex justify-between border-t pt-1 mt-1"><span>EBITDA:</span><strong className="text-primary">$180,000 (15%)</strong></div>
                        </div>
                      </div>

                      {/* Step 2 */}
                      <div className="space-y-2 mb-4">
                        <p className="font-medium text-sm flex items-center gap-2">
                          <span className="bg-primary text-primary-foreground w-5 h-5 rounded-full flex items-center justify-center text-xs">2</span>
                          Score Quality (3 of 4 benchmarks ✅)
                        </p>
                        <div className="ml-7 bg-blue-500/10 border border-blue-500/30 rounded-md p-3 text-xs">
                          <p className="text-muted-foreground">100% compliance ✅ | 85% retention ✅ | 12yr history ✅ | 60% MCO concentration ⚠️</p>
                          <p className="font-medium mt-1">Rating: <strong className="text-blue-600">Above Average (3.0x-4.0x)</strong></p>
                        </div>
                      </div>

                      {/* Step 3 */}
                      <div className="space-y-2 mb-4">
                        <p className="font-medium text-sm flex items-center gap-2">
                          <span className="bg-primary text-primary-foreground w-5 h-5 rounded-full flex items-center justify-center text-xs">3</span>
                          Add Real Estate
                        </p>
                        <div className="ml-7 bg-muted/30 rounded-md p-3 text-xs">
                          <p className="text-muted-foreground">2 group homes: <strong>$400,000</strong></p>
                        </div>
                      </div>

                      {/* Step 4: Final */}
                      <div className="space-y-2 mb-4">
                        <p className="font-medium text-sm flex items-center gap-2">
                          <span className="bg-primary text-primary-foreground w-5 h-5 rounded-full flex items-center justify-center text-xs">4</span>
                          Final Valuation
                        </p>
                        <div className="ml-7 bg-gradient-to-br from-primary/10 to-accent/10 rounded-md p-3 border border-primary/20">
                          <div className="text-xs space-y-1 text-muted-foreground">
                            <div className="flex justify-between"><span>$180K × 3.0x + $400K =</span><strong className="text-foreground">$940,000</strong></div>
                            <div className="flex justify-between"><span>$180K × 4.0x + $400K =</span><strong className="text-foreground">$1,120,000</strong></div>
                          </div>
                          <p className="text-sm font-bold text-primary mt-2">Range: $940K — $1.12M</p>
                        </div>
                      </div>

                      {/* Takeaway */}
                      <div className="bg-amber-500/10 border border-amber-500/30 rounded-md p-3 text-xs">
                        <p className="font-medium text-amber-700 dark:text-amber-400">💡 Key Insight</p>
                        <p className="text-muted-foreground mt-1">
                          If Sarah diversifies revenue to reach "Premium" (4.0x-5.0x), she adds <strong>$180K+</strong> to her value.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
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
