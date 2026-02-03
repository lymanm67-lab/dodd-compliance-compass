import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Building2, Calculator, ExternalLink, Landmark, TrendingUp } from "lucide-react";
import { useProviderSelection } from "@/contexts/ProviderSelectionContext";
import { cn } from "@/lib/utils";

interface LoanProvider {
  name: string;
  type: "SBA" | "CDFI" | "Bank" | "Credit Union";
  minAmount: number;
  maxAmount: number;
  interestRange: string;
  termYears: string;
  requirements: string[];
  url: string;
  color: string;
}

const LOAN_PROVIDERS: LoanProvider[] = [
  {
    name: "SBA 7(a) Loan",
    type: "SBA",
    minAmount: 25000,
    maxAmount: 5000000,
    interestRange: "7.5% - 10%",
    termYears: "10-25 years",
    requirements: ["Good credit (680+)", "Business plan", "Collateral for larger loans"],
    url: "https://www.sba.gov/funding-programs/loans",
    color: "bg-blue-500",
  },
  {
    name: "SBA Microloan",
    type: "SBA",
    minAmount: 500,
    maxAmount: 50000,
    interestRange: "8% - 13%",
    termYears: "Up to 6 years",
    requirements: ["Less strict credit requirements", "Technical assistance may be required"],
    url: "https://www.sba.gov/funding-programs/loans/microloans",
    color: "bg-indigo-500",
  },
  {
    name: "Ohio CDFI Network",
    type: "CDFI",
    minAmount: 5000,
    maxAmount: 250000,
    interestRange: "6% - 12%",
    termYears: "5-10 years",
    requirements: ["Located in underserved area", "Community impact focus", "Flexible credit requirements"],
    url: "https://ofn.org/cdfi-locator",
    color: "bg-green-500",
  },
  {
    name: "Community Banks",
    type: "Bank",
    minAmount: 10000,
    maxAmount: 500000,
    interestRange: "6% - 9%",
    termYears: "5-15 years",
    requirements: ["Strong credit (700+)", "2+ years in business preferred", "Collateral"],
    url: "#",
    color: "bg-amber-500",
  },
];

export function LoanProviderIntegration() {
  const { getProviderInfo, selectedProvider } = useProviderSelection();
  const providerInfo = selectedProvider ? getProviderInfo(selectedProvider) : null;
  const [startupCost, setStartupCost] = useState<number>(75000);
  const [selectedTerm, setSelectedTerm] = useState<number>(10);

  const calculateMonthlyPayment = (principal: number, annualRate: number, years: number) => {
    const monthlyRate = annualRate / 100 / 12;
    const numPayments = years * 12;
    if (monthlyRate === 0) return principal / numPayments;
    return (principal * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
           (Math.pow(1 + monthlyRate, numPayments) - 1);
  };

  const matchingProviders = LOAN_PROVIDERS.filter(
    p => startupCost >= p.minAmount && startupCost <= p.maxAmount
  );

  return (
    <Card className="border-green-500/20 bg-gradient-to-br from-green-500/5 to-emerald-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg flex-wrap">
          <Landmark className="h-5 w-5 text-green-600" />
          Funding & Loan Provider Matching
          {providerInfo && (
            <Badge variant="outline" className={cn("text-xs", providerInfo.color, providerInfo.bgColor)}>
              {providerInfo.shortLabel}
            </Badge>
          )}
          <Badge variant="secondary" className="ml-2 bg-green-100 text-green-700">Free Tool</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Find the right funding source for your HCBS provider startup costs
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Startup Cost Slider */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Estimated Startup Cost</span>
            <span className="text-xl font-bold text-green-600">
              ${startupCost.toLocaleString()}
            </span>
          </div>
          <Slider
            value={[startupCost]}
            onValueChange={(v) => setStartupCost(v[0])}
            min={5000}
            max={500000}
            step={5000}
            className="py-4"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>$5,000</span>
            <span>$500,000</span>
          </div>
        </div>

        {/* Loan Term Selection */}
        <div className="space-y-2">
          <span className="text-sm font-medium">Preferred Loan Term</span>
          <div className="flex gap-2 flex-wrap">
            {[5, 7, 10, 15, 20].map((years) => (
              <Button
                key={years}
                size="sm"
                variant={selectedTerm === years ? "default" : "outline"}
                onClick={() => setSelectedTerm(years)}
              >
                {years} years
              </Button>
            ))}
          </div>
        </div>

        {/* Matching Providers */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-green-600" />
            Matching Loan Options ({matchingProviders.length})
          </h4>
          
          <div className="grid gap-3">
            {matchingProviders.map((provider, idx) => {
              const avgRate = parseFloat(provider.interestRange.split(" - ")[0].replace("%", ""));
              const monthlyPayment = calculateMonthlyPayment(startupCost, avgRate, selectedTerm);
              
              return (
                <div 
                  key={idx}
                  className="border rounded-lg p-4 bg-card hover:border-green-500/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge className={`${provider.color} text-white`}>{provider.type}</Badge>
                        <span className="font-medium">{provider.name}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        ${provider.minAmount.toLocaleString()} - ${provider.maxAmount.toLocaleString()}
                      </p>
                    </div>
                    <a 
                      href={provider.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-green-600 hover:text-green-700"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Interest Rate</span>
                      <p className="font-medium">{provider.interestRange}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Est. Monthly Payment</span>
                      <p className="font-medium text-green-600">
                        ${monthlyPayment.toFixed(0)}/mo
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-3 pt-3 border-t">
                    <span className="text-xs text-muted-foreground">Requirements:</span>
                    <ul className="text-xs mt-1 space-y-0.5">
                      {provider.requirements.map((req, i) => (
                        <li key={i} className="flex items-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-green-500" />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-muted-foreground italic border-t pt-3">
          Note: Rates and terms are estimates and vary by lender. Always consult directly with 
          financial institutions for current rates and requirements.
        </p>
      </CardContent>
    </Card>
  );
}
