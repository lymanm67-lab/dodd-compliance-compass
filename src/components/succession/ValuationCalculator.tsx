import { useState } from "react";
import { motion } from "framer-motion";
import { Calculator, DollarSign, Building, TrendingUp, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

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

export function ValuationCalculator() {
  const [inputs, setInputs] = useState<ValuationInputs>({
    annualRevenue: 500000,
    ebitdaMargin: 15,
    realEstateValue: 0,
    ownsRealEstate: false,
  });
  const [selectedMultiplier, setSelectedMultiplier] = useState<keyof typeof MULTIPLIER_RANGES>("medium");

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

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" />
          Agency Valuation Calculator
        </CardTitle>
        <CardDescription>
          Estimate your agency's potential sale value based on key financial metrics
        </CardDescription>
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
                  value={inputs.realEstateValue}
                  onChange={(e) => setInputs({ ...inputs, realEstateValue: Number(e.target.value) })}
                  className="max-w-[200px]"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Real estate is typically valued separately and added to business value
              </p>
            </motion.div>
          )}
        </div>

        {/* Multiplier Selection */}
        <div className="space-y-3">
          <Label>Agency Quality Rating</Label>
          <div className="grid grid-cols-2 gap-2">
            {(Object.entries(MULTIPLIER_RANGES) as [keyof typeof MULTIPLIER_RANGES, typeof MULTIPLIER_RANGES.low][]).map(([key, range]) => (
              <button
                key={key}
                onClick={() => setSelectedMultiplier(key)}
                className={cn(
                  "p-3 rounded-lg border text-left transition-all",
                  selectedMultiplier === key
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50"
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
