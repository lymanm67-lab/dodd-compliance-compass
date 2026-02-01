import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, DollarSign, Users, Calendar, 
  ArrowUpRight, ArrowDownRight, BarChart3 
} from "lucide-react";
import { InPageUpgradeCTA } from "@/components/InPageUpgradeCTA";
import { useSubscription } from "@/hooks/useSubscription";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

// Ohio DODD Unit Rates (simplified)
const SERVICE_RATES: Record<string, { name: string; dailyRate: number; monthlyRate: number }> = {
  homemaker: { name: "Homemaker/Personal Care", dailyRate: 145, monthlyRate: 4350 },
  adult_day: { name: "Adult Day Support", dailyRate: 85, monthlyRate: 1870 },
  residential: { name: "Residential Support (Group Home)", dailyRate: 275, monthlyRate: 8250 },
  respite: { name: "Respite Care", dailyRate: 175, monthlyRate: 2625 },
  community_integration: { name: "Community Integration", dailyRate: 95, monthlyRate: 2090 },
};

const GROWTH_SCENARIOS = {
  conservative: { label: "Conservative", rate: 0.05, color: "#94a3b8" },
  moderate: { label: "Moderate", rate: 0.10, color: "#3b82f6" },
  aggressive: { label: "Aggressive", rate: 0.15, color: "#22c55e" },
};

export function RevenueForecastingDashboard() {
  const { hasFeatureAccess } = useSubscription();
  const hasAccess = hasFeatureAccess("revenue_forecasting");

  const [currentClients, setCurrentClients] = useState(10);
  const [serviceType, setServiceType] = useState("homemaker");
  const [avgBillableHours, setAvgBillableHours] = useState(30); // per client per week
  const [scenario, setScenario] = useState<keyof typeof GROWTH_SCENARIOS>("moderate");

  if (!hasAccess) {
    return (
      <InPageUpgradeCTA
        requiredTier="agency"
        featureName="Revenue Forecasting Dashboard"
        featureDescription="Project revenue growth using DODD unit rates, census data, and multiple growth scenarios."
        variant="card"
      />
    );
  }

  const selectedService = SERVICE_RATES[serviceType];
  const monthlyRevenuePerClient = avgBillableHours * 4 * (selectedService.dailyRate / 8); // assuming 8hr day rate
  const currentMonthlyRevenue = currentClients * monthlyRevenuePerClient;
  const currentAnnualRevenue = currentMonthlyRevenue * 12;

  // Generate 24-month projection data
  const generateProjectionData = () => {
    const data = [];
    let clients = currentClients;
    
    for (let month = 0; month <= 24; month++) {
      const conservative = Math.floor(currentClients * Math.pow(1 + GROWTH_SCENARIOS.conservative.rate / 12, month));
      const moderate = Math.floor(currentClients * Math.pow(1 + GROWTH_SCENARIOS.moderate.rate / 12, month));
      const aggressive = Math.floor(currentClients * Math.pow(1 + GROWTH_SCENARIOS.aggressive.rate / 12, month));
      
      data.push({
        month: month === 0 ? "Now" : `M${month}`,
        conservative: conservative * monthlyRevenuePerClient,
        moderate: moderate * monthlyRevenuePerClient,
        aggressive: aggressive * monthlyRevenuePerClient,
        conservativeClients: conservative,
        moderateClients: moderate,
        aggressiveClients: aggressive,
      });
    }
    return data;
  };

  const projectionData = generateProjectionData();
  const year1Data = projectionData[12];
  const year2Data = projectionData[24];

  return (
    <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-orange-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <BarChart3 className="h-5 w-5 text-amber-600" />
          Revenue Forecasting
          <Badge variant="secondary" className="ml-2">Agency</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Project revenue growth using Ohio DODD unit rates and census-based scenarios
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="inputs" className="space-y-4">
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="inputs">Inputs</TabsTrigger>
            <TabsTrigger value="projection">Projection</TabsTrigger>
            <TabsTrigger value="summary">Summary</TabsTrigger>
          </TabsList>

          <TabsContent value="inputs" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Current Client Count</label>
                <Input
                  type="number"
                  value={currentClients}
                  onChange={(e) => setCurrentClients(parseInt(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Avg. Hours/Client/Week</label>
                <Input
                  type="number"
                  value={avgBillableHours}
                  onChange={(e) => setAvgBillableHours(parseInt(e.target.value) || 0)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Primary Service Type</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(SERVICE_RATES).map(([key, service]) => (
                  <Button
                    key={key}
                    size="sm"
                    variant={serviceType === key ? "default" : "outline"}
                    onClick={() => setServiceType(key)}
                    className="justify-start text-xs h-auto py-2"
                  >
                    <div className="text-left">
                      <p className="font-medium">{service.name}</p>
                      <p className="text-muted-foreground">${service.dailyRate}/day</p>
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Growth Scenario</label>
              <div className="flex gap-2">
                {Object.entries(GROWTH_SCENARIOS).map(([key, info]) => (
                  <Button
                    key={key}
                    size="sm"
                    variant={scenario === key ? "default" : "outline"}
                    onClick={() => setScenario(key as keyof typeof GROWTH_SCENARIOS)}
                    className="flex-1"
                  >
                    {info.label} ({(info.rate * 100).toFixed(0)}%/yr)
                  </Button>
                ))}
              </div>
            </div>

            <div className="border rounded-lg p-4 bg-card">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                <span className="font-medium">Current Revenue</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Monthly</p>
                  <p className="text-xl font-bold text-green-600">
                    ${currentMonthlyRevenue.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Annual</p>
                  <p className="text-xl font-bold text-green-600">
                    ${currentAnnualRevenue.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="projection" className="space-y-4">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={projectionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis 
                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                    tick={{ fontSize: 10 }}
                  />
                  <Tooltip 
                    formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                    labelFormatter={(label) => `Month: ${label}`}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="conservative" 
                    stroke={GROWTH_SCENARIOS.conservative.color}
                    name="Conservative (5%)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="moderate" 
                    stroke={GROWTH_SCENARIOS.moderate.color}
                    name="Moderate (10%)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="aggressive" 
                    stroke={GROWTH_SCENARIOS.aggressive.color}
                    name="Aggressive (15%)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="summary" className="space-y-4">
            <div className="grid gap-3">
              {/* Year 1 Summary */}
              <div className="border rounded-lg p-4 bg-card">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <span className="font-medium">Year 1 Projection</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(GROWTH_SCENARIOS).map(([key, info]) => {
                    const revenue = year1Data[key as keyof typeof year1Data] as number;
                    const clients = year1Data[`${key}Clients` as keyof typeof year1Data] as number;
                    const growth = ((revenue - currentMonthlyRevenue) / currentMonthlyRevenue) * 100;
                    
                    return (
                      <div key={key} className="text-center p-2 rounded bg-muted/50">
                        <p className="text-xs text-muted-foreground">{info.label}</p>
                        <p className="text-lg font-bold" style={{ color: info.color }}>
                          ${(revenue / 1000).toFixed(0)}k/mo
                        </p>
                        <p className="text-xs">
                          {clients} clients (+{growth.toFixed(0)}%)
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Year 2 Summary */}
              <div className="border rounded-lg p-4 bg-card">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="h-5 w-5 text-purple-600" />
                  <span className="font-medium">Year 2 Projection</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(GROWTH_SCENARIOS).map(([key, info]) => {
                    const revenue = year2Data[key as keyof typeof year2Data] as number;
                    const clients = year2Data[`${key}Clients` as keyof typeof year2Data] as number;
                    const growth = ((revenue - currentMonthlyRevenue) / currentMonthlyRevenue) * 100;
                    
                    return (
                      <div key={key} className="text-center p-2 rounded bg-muted/50">
                        <p className="text-xs text-muted-foreground">{info.label}</p>
                        <p className="text-lg font-bold" style={{ color: info.color }}>
                          ${(revenue / 1000).toFixed(0)}k/mo
                        </p>
                        <p className="text-xs">
                          {clients} clients (+{growth.toFixed(0)}%)
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
