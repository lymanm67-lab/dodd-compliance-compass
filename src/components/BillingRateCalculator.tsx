import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Calculator, 
  DollarSign, 
  Users, 
  Clock, 
  TrendingUp,
  Info,
  ExternalLink
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Current DODD billing rates (2024-2025)
const serviceRates = {
  hpc_basic: { name: "Homemaker Personal Care (Basic)", rate: 5.50, unit: "15 min" },
  hpc_enhanced: { name: "Homemaker Personal Care (Enhanced)", rate: 7.25, unit: "15 min" },
  respite_home: { name: "In-Home Respite", rate: 6.75, unit: "15 min" },
  respite_out: { name: "Out-of-Home Respite", rate: 285.00, unit: "day" },
  respite_camp: { name: "Camp Respite", rate: 350.00, unit: "day" },
  day_support: { name: "Adult Day Support", rate: 12.50, unit: "15 min" },
  vocational: { name: "Vocational Habilitation", rate: 11.75, unit: "15 min" },
  community_integration: { name: "Community Integration", rate: 7.00, unit: "15 min" },
  transportation_trip: { name: "Non-Medical Transportation (Trip)", rate: 18.50, unit: "trip" },
  transportation_mile: { name: "Non-Medical Transportation (Mile)", rate: 0.67, unit: "mile" },
  remote_support: { name: "Remote Support", rate: 4.25, unit: "15 min" },
  nursing_rn: { name: "Nursing (RN)", rate: 55.00, unit: "15 min" },
  nursing_lpn: { name: "Nursing (LPN)", rate: 40.00, unit: "15 min" },
  behavior_support: { name: "Behavior Support", rate: 75.00, unit: "15 min" },
  interpreter: { name: "Interpreter Services", rate: 45.00, unit: "15 min" },
};

type ServiceKey = keyof typeof serviceRates;

export function BillingRateCalculator() {
  const [selectedService, setSelectedService] = useState<ServiceKey>("hpc_basic");
  const [clients, setClients] = useState([5]);
  const [unitsPerWeek, setUnitsPerWeek] = useState([20]);
  const [customRate, setCustomRate] = useState("");

  const service = serviceRates[selectedService];
  const effectiveRate = customRate ? parseFloat(customRate) || service.rate : service.rate;

  const calculations = useMemo(() => {
    const clientCount = clients[0];
    const weeklyUnits = unitsPerWeek[0];
    
    // Calculate based on unit type
    let weeklyRevenue = 0;
    let description = "";

    if (service.unit === "15 min") {
      weeklyRevenue = effectiveRate * weeklyUnits * clientCount;
      const totalHours = (weeklyUnits * 15 * clientCount) / 60;
      description = `${weeklyUnits} units × ${clientCount} clients = ${totalHours.toFixed(1)} billable hours/week`;
    } else if (service.unit === "day") {
      weeklyRevenue = effectiveRate * weeklyUnits * clientCount;
      description = `${weeklyUnits} days × ${clientCount} clients = ${weeklyUnits * clientCount} billable days/week`;
    } else if (service.unit === "trip") {
      weeklyRevenue = effectiveRate * weeklyUnits * clientCount;
      description = `${weeklyUnits} trips × ${clientCount} clients = ${weeklyUnits * clientCount} billable trips/week`;
    } else if (service.unit === "mile") {
      weeklyRevenue = effectiveRate * weeklyUnits * clientCount;
      description = `${weeklyUnits} miles × ${clientCount} clients = ${weeklyUnits * clientCount} billable miles/week`;
    }

    const monthlyRevenue = weeklyRevenue * 4.33;
    const annualRevenue = weeklyRevenue * 52;

    return {
      weeklyRevenue,
      monthlyRevenue,
      annualRevenue,
      description,
    };
  }, [selectedService, clients, unitsPerWeek, effectiveRate, service]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { 
      style: 'currency', 
      currency: 'USD',
      maximumFractionDigits: 0 
    }).format(amount);
  };

  return (
    <Card className="border-green-500/20">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-green-600" />
          Billing Rate Calculator
        </CardTitle>
        <CardDescription>
          Estimate revenue based on current Ohio DODD Medicaid waiver rates
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Service Selection */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            Service Type
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-4 h-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="max-w-xs">
                    Rates shown are approximate based on 2024-2025 DODD fee schedules. 
                    Actual rates may vary by waiver type and region.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </Label>
          <Select value={selectedService} onValueChange={(v) => setSelectedService(v as ServiceKey)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(serviceRates).map(([key, svc]) => (
                <SelectItem key={key} value={key}>
                  {svc.name} - ${svc.rate}/{svc.unit}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Rate Display with Override */}
        <div className="p-4 rounded-lg bg-muted/50 border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Current Rate</span>
            <Badge variant="outline" className="gap-1">
              <DollarSign className="w-3 h-3" />
              {service.rate} / {service.unit}
            </Badge>
          </div>
          <div className="flex gap-2 items-center">
            <Label htmlFor="customRate" className="text-sm text-muted-foreground whitespace-nowrap">
              Override rate:
            </Label>
            <Input
              id="customRate"
              type="number"
              step="0.01"
              placeholder={service.rate.toString()}
              value={customRate}
              onChange={(e) => setCustomRate(e.target.value)}
              className="w-24"
            />
            {customRate && (
              <Button variant="ghost" size="sm" onClick={() => setCustomRate("")}>
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Client Count Slider */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              Number of Clients
            </Label>
            <span className="font-mono text-lg font-semibold">{clients[0]}</span>
          </div>
          <Slider
            value={clients}
            onValueChange={setClients}
            min={1}
            max={50}
            step={1}
            className="py-2"
          />
        </div>

        {/* Units Per Week Slider */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              {service.unit === "15 min" ? "Units per Client/Week" : 
               service.unit === "day" ? "Days per Client/Week" :
               service.unit === "trip" ? "Trips per Client/Week" :
               "Miles per Client/Week"}
            </Label>
            <span className="font-mono text-lg font-semibold">{unitsPerWeek[0]}</span>
          </div>
          <Slider
            value={unitsPerWeek}
            onValueChange={setUnitsPerWeek}
            min={1}
            max={service.unit === "mile" ? 200 : service.unit === "day" ? 7 : 80}
            step={1}
            className="py-2"
          />
          <p className="text-xs text-muted-foreground">{calculations.description}</p>
        </div>

        {/* Results */}
        <div className="grid grid-cols-3 gap-4 pt-4 border-t">
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <p className="text-xs text-muted-foreground mb-1">Weekly</p>
            <p className="text-lg font-bold text-foreground">
              {formatCurrency(calculations.weeklyRevenue)}
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <p className="text-xs text-muted-foreground mb-1">Monthly</p>
            <p className="text-lg font-bold text-foreground">
              {formatCurrency(calculations.monthlyRevenue)}
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <p className="text-xs text-green-600 dark:text-green-400 mb-1 flex items-center justify-center gap-1">
              <TrendingUp className="w-3 h-3" />
              Annual
            </p>
            <p className="text-xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(calculations.annualRevenue)}
            </p>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="text-xs text-muted-foreground p-3 rounded-lg bg-muted/30 border">
          <p className="mb-2">
            <strong>Note:</strong> These estimates are based on published DODD Medicaid waiver rates 
            and assume 100% claims approval. Actual revenue depends on authorization, documentation compliance, 
            and EVV accuracy.
          </p>
          <Button variant="link" className="h-auto p-0 text-xs" asChild>
            <a 
              href="https://dodd.ohio.gov/providers/waiver-reimbursement" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              View Official DODD Rate Tables
              <ExternalLink className="w-3 h-3 ml-1" />
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
