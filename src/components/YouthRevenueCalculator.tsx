import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Calculator, DollarSign, Users, TrendingUp, Home, Heart, Building, AlertCircle } from "lucide-react";

interface CalculatorInputs {
  programType: string;
  providerModel: string;
  youthCount: number;
  avgStipendPerYouth: number;
  occupancyRate: number;
  additionalServicesPercent: number;
}

const PROGRAM_RATES = {
  bridges: { min: 1500, max: 2500, label: "Bridges Program" },
  iloh: { min: 1000, max: 1500, label: "ILOH" },
  housingTrust: { min: 800, max: 1500, label: "Housing Trust Fund" },
  passport: { min: 2000, max: 4000, label: "PASSPORT/DD" },
};

const PROVIDER_MODELS = {
  serviceProvider: { label: "Full-Service Provider", overheadPercent: 35, icon: Building },
  landlord: { label: "Landlord Partner", overheadPercent: 15, icon: Home },
  ddSpecialist: { label: "DD + Youth Specialist", overheadPercent: 40, icon: Heart },
};

const ADDITIONAL_SERVICES = [
  { name: "Tech Monitoring Support", rate: 200, description: "GPS, medication reminders, check-in apps" },
  { name: "Financial Literacy Services", rate: 150, description: "Budget coaching, credit building" },
  { name: "Complex Needs Support", rate: 400, description: "Behavioral, medical, or trauma support" },
  { name: "Employment Coaching", rate: 175, description: "Job training, resume, interview prep" },
  { name: "Educational Support", rate: 125, description: "GED prep, college navigation" },
];

export function YouthRevenueCalculator() {
  const [inputs, setInputs] = useState<CalculatorInputs>({
    programType: "bridges",
    providerModel: "serviceProvider",
    youthCount: 4,
    avgStipendPerYouth: 2000,
    occupancyRate: 85,
    additionalServicesPercent: 20,
  });

  const [showAdditionalServices, setShowAdditionalServices] = useState(false);
  const [selectedAdditionalServices, setSelectedAdditionalServices] = useState<string[]>([]);

  const updateInput = <K extends keyof CalculatorInputs>(key: K, value: CalculatorInputs[K]) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  // Calculate revenues
  const programRate = PROGRAM_RATES[inputs.programType as keyof typeof PROGRAM_RATES];
  const providerModel = PROVIDER_MODELS[inputs.providerModel as keyof typeof PROVIDER_MODELS];
  
  const effectiveYouth = Math.round(inputs.youthCount * (inputs.occupancyRate / 100));
  const baseMonthlyRevenue = effectiveYouth * inputs.avgStipendPerYouth;
  
  const additionalServicesRevenue = selectedAdditionalServices.reduce((sum, serviceName) => {
    const service = ADDITIONAL_SERVICES.find((s) => s.name === serviceName);
    return sum + (service ? service.rate * effectiveYouth : 0);
  }, 0);
  
  const totalMonthlyRevenue = baseMonthlyRevenue + additionalServicesRevenue;
  const monthlyOverhead = totalMonthlyRevenue * (providerModel.overheadPercent / 100);
  const monthlyNetIncome = totalMonthlyRevenue - monthlyOverhead;
  const annualRevenue = totalMonthlyRevenue * 12;
  const annualNetIncome = monthlyNetIncome * 12;

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-primary" />
          Youth Housing Revenue Calculator
        </CardTitle>
        <CardDescription>
          Estimate your potential income as a youth housing provider based on program type, capacity, and services
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Inputs Section */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Program Type</Label>
              <Select
                value={inputs.programType}
                onValueChange={(v) => {
                  updateInput("programType", v);
                  const rate = PROGRAM_RATES[v as keyof typeof PROGRAM_RATES];
                  updateInput("avgStipendPerYouth", Math.round((rate.min + rate.max) / 2));
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PROGRAM_RATES).map(([key, rate]) => (
                    <SelectItem key={key} value={key}>
                      {rate.label} (${rate.min.toLocaleString()}-${rate.max.toLocaleString()}/mo)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Provider Model</Label>
              <Select
                value={inputs.providerModel}
                onValueChange={(v) => updateInput("providerModel", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PROVIDER_MODELS).map(([key, model]) => (
                    <SelectItem key={key} value={key}>
                      {model.label} (~{model.overheadPercent}% overhead)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Number of Youth Slots</Label>
              <div className="flex items-center gap-4">
                <Slider
                  value={[inputs.youthCount]}
                  onValueChange={([v]) => updateInput("youthCount", v)}
                  min={1}
                  max={20}
                  step={1}
                  className="flex-1"
                />
                <span className="w-12 text-center font-bold text-lg">{inputs.youthCount}</span>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Average Funding Per Youth ($/month)</Label>
              <Input
                type="number"
                value={inputs.avgStipendPerYouth}
                onChange={(e) => updateInput("avgStipendPerYouth", Number(e.target.value))}
                min={500}
                max={5000}
              />
              <p className="text-xs text-muted-foreground">
                Range for {programRate.label}: ${programRate.min.toLocaleString()}-${programRate.max.toLocaleString()}
              </p>
            </div>

            <div className="space-y-2">
              <Label>Expected Occupancy Rate: {inputs.occupancyRate}%</Label>
              <Slider
                value={[inputs.occupancyRate]}
                onValueChange={([v]) => updateInput("occupancyRate", v)}
                min={50}
                max={100}
                step={5}
              />
              <p className="text-xs text-muted-foreground">
                Effective youth served: {effectiveYouth} of {inputs.youthCount}
              </p>
            </div>
          </div>
        </div>

        {/* Additional Services Toggle */}
        <div className="border-t pt-4">
          <Button
            variant="outline"
            onClick={() => setShowAdditionalServices(!showAdditionalServices)}
            className="w-full justify-between"
          >
            <span className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Add Revenue from Additional Services
            </span>
            <Badge variant="secondary">
              {selectedAdditionalServices.length > 0 
                ? `+$${additionalServicesRevenue.toLocaleString()}/mo` 
                : "Optional"}
            </Badge>
          </Button>

          {showAdditionalServices && (
            <div className="mt-4 grid md:grid-cols-2 gap-3">
              {ADDITIONAL_SERVICES.map((service) => (
                <div
                  key={service.name}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedAdditionalServices.includes(service.name)
                      ? "bg-[hsl(var(--traffic-green))]/10 border-[hsl(var(--traffic-green))]/30"
                      : "bg-muted/50 hover:border-primary/30"
                  }`}
                  onClick={() => {
                    setSelectedAdditionalServices((prev) =>
                      prev.includes(service.name)
                        ? prev.filter((s) => s !== service.name)
                        : [...prev, service.name]
                    );
                  }}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-sm">{service.name}</p>
                      <p className="text-xs text-muted-foreground">{service.description}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      +${service.rate}/youth
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="bg-muted/50 rounded-lg p-6 space-y-4">
          <h4 className="font-semibold flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-[hsl(var(--traffic-green))]" />
            Projected Revenue
          </h4>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-background rounded-lg border">
              <Users className="h-5 w-5 mx-auto mb-1 text-primary" />
              <div className="text-2xl font-bold">{effectiveYouth}</div>
              <div className="text-xs text-muted-foreground">Effective Youth</div>
            </div>
            <div className="text-center p-3 bg-background rounded-lg border">
              <DollarSign className="h-5 w-5 mx-auto mb-1 text-[hsl(var(--traffic-green))]" />
              <div className="text-2xl font-bold text-[hsl(var(--traffic-green))]">
                ${totalMonthlyRevenue.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">Monthly Revenue</div>
            </div>
            <div className="text-center p-3 bg-background rounded-lg border">
              <TrendingUp className="h-5 w-5 mx-auto mb-1 text-primary" />
              <div className="text-2xl font-bold text-primary">
                ${monthlyNetIncome.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">Monthly Net Income</div>
            </div>
            <div className="text-center p-3 bg-background rounded-lg border">
              <Calculator className="h-5 w-5 mx-auto mb-1 text-accent" />
              <div className="text-2xl font-bold text-accent">
                ${annualNetIncome.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">Annual Net Income</div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="p-3 rounded-lg bg-background border">
              <span className="text-muted-foreground">Base Program Revenue:</span>
              <span className="float-right font-medium">${baseMonthlyRevenue.toLocaleString()}/mo</span>
            </div>
            <div className="p-3 rounded-lg bg-background border">
              <span className="text-muted-foreground">Additional Services:</span>
              <span className="float-right font-medium text-[hsl(var(--traffic-green))]">
                +${additionalServicesRevenue.toLocaleString()}/mo
              </span>
            </div>
            <div className="p-3 rounded-lg bg-background border">
              <span className="text-muted-foreground">Est. Overhead ({providerModel.overheadPercent}%):</span>
              <span className="float-right font-medium text-destructive">
                -${monthlyOverhead.toLocaleString()}/mo
              </span>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm text-muted-foreground">
            <strong className="text-amber-700">Estimates Only:</strong> Actual revenue varies by county, 
            individual assessments, and contract terms. Contact your local PCSA or County Board of DD 
            for specific rate information. Additional services may require separate certifications.
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
