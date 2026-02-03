import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Calculator, 
  DollarSign, 
  Building2, 
  Home, 
  Heart, 
  User, 
  Building,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Lightbulb,
  Download,
  RotateCcw
} from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { FeatureGate } from "@/components/FeatureGate";

type ProviderType = "group-home" | "icf" | "shared-living" | "independent" | "agency" | "youth-housing" | "home-health" | "medical-transport" | "adult-day" | "money-manager";

interface CostBreakdown {
  category: string;
  items: { name: string; min: number; max: number; notes?: string }[];
}

const PROVIDER_COSTS: Record<ProviderType, CostBreakdown[]> = {
  "group-home": [
    {
      category: "Property & Facility",
      items: [
        { name: "Down Payment / Lease Deposit", min: 20000, max: 100000, notes: "20% down or 3-6 months deposit" },
        { name: "Renovations & Accessibility", min: 15000, max: 75000, notes: "ADA compliance, fire safety" },
        { name: "Furniture & Equipment", min: 10000, max: 30000, notes: "Beds, common areas, kitchen" },
        { name: "Security & Safety Systems", min: 3000, max: 10000, notes: "Alarms, cameras, locks" },
      ]
    },
    {
      category: "Licensing & Compliance",
      items: [
        { name: "DODD Certification Fees", min: 500, max: 2000 },
        { name: "Consultant/Attorney Fees", min: 3000, max: 15000, notes: "Recommended for new providers" },
        { name: "Background Checks (Initial Staff)", min: 500, max: 2000, notes: "$50-75 per person" },
        { name: "Fire Inspection & Permits", min: 500, max: 3000 },
      ]
    },
    {
      category: "Insurance",
      items: [
        { name: "General Liability", min: 3000, max: 8000, notes: "Annual premium" },
        { name: "Professional Liability", min: 2000, max: 6000, notes: "Annual premium" },
        { name: "Workers Compensation", min: 5000, max: 20000, notes: "Based on payroll" },
        { name: "Property Insurance", min: 2000, max: 5000 },
      ]
    },
    {
      category: "Operating Capital (3 Months)",
      items: [
        { name: "Staff Payroll Reserve", min: 30000, max: 90000, notes: "24/7 staffing coverage" },
        { name: "Utilities Reserve", min: 3000, max: 6000 },
        { name: "Food & Supplies", min: 3000, max: 9000 },
        { name: "Emergency Fund", min: 10000, max: 25000 },
      ]
    }
  ],
  "icf": [
    {
      category: "Facility Acquisition",
      items: [
        { name: "Property Purchase/Down Payment", min: 100000, max: 500000 },
        { name: "Major Renovations", min: 50000, max: 200000, notes: "Medical-grade requirements" },
        { name: "Specialized Equipment", min: 30000, max: 100000, notes: "Medical beds, lifts, etc." },
      ]
    },
    {
      category: "Federal Certification",
      items: [
        { name: "ICF/IID Certification Process", min: 10000, max: 50000 },
        { name: "QIDP Staff Recruitment", min: 5000, max: 20000, notes: "Signing bonuses, recruitment" },
        { name: "ODH Licensure Fees", min: 2000, max: 10000 },
        { name: "Legal & Consulting", min: 10000, max: 50000 },
      ]
    },
    {
      category: "Medical Infrastructure",
      items: [
        { name: "Nursing Station Setup", min: 15000, max: 40000 },
        { name: "Medication Management Systems", min: 5000, max: 15000 },
        { name: "Active Treatment Program Setup", min: 10000, max: 30000 },
      ]
    },
    {
      category: "Operating Capital (6 Months)",
      items: [
        { name: "Staff Payroll Reserve", min: 100000, max: 400000, notes: "Including nursing staff" },
        { name: "Operating Expenses", min: 30000, max: 100000 },
        { name: "Emergency Reserve", min: 50000, max: 150000 },
      ]
    }
  ],
  "shared-living": [
    {
      category: "Home Preparation",
      items: [
        { name: "Bedroom Setup", min: 1000, max: 5000, notes: "Private room required" },
        { name: "Accessibility Modifications", min: 500, max: 5000, notes: "If needed" },
        { name: "Safety Equipment", min: 300, max: 1000, notes: "Fire extinguisher, smoke detectors" },
      ]
    },
    {
      category: "Training & Certification",
      items: [
        { name: "40-Hour Pre-Service Training", min: 0, max: 500, notes: "Often free through DODD" },
        { name: "First Aid/CPR Certification", min: 50, max: 150 },
        { name: "Background Checks", min: 75, max: 150 },
        { name: "Medication Administration Training", min: 100, max: 300 },
      ]
    },
    {
      category: "Insurance & Legal",
      items: [
        { name: "Liability Insurance", min: 500, max: 2000, notes: "Annual" },
        { name: "Home Study Fees", min: 0, max: 500 },
      ]
    },
    {
      category: "Initial Supplies",
      items: [
        { name: "Linens & Bedding", min: 200, max: 500 },
        { name: "First Month Supplies", min: 300, max: 800 },
        { name: "Emergency Supplies", min: 200, max: 500 },
      ]
    }
  ],
  "independent": [
    {
      category: "Business Setup",
      items: [
        { name: "LLC Registration", min: 99, max: 250, notes: "Ohio Secretary of State" },
        { name: "Business License", min: 0, max: 100, notes: "Varies by city" },
        { name: "Bank Account Setup", min: 0, max: 100 },
      ]
    },
    {
      category: "Certification",
      items: [
        { name: "DODD Independent Provider Cert", min: 0, max: 100 },
        { name: "Background Checks", min: 75, max: 150 },
        { name: "First Aid/CPR", min: 50, max: 150 },
        { name: "Required Training Courses", min: 100, max: 500 },
      ]
    },
    {
      category: "Equipment & Supplies",
      items: [
        { name: "Reliable Vehicle", min: 0, max: 500, notes: "Maintenance/insurance increase" },
        { name: "Smartphone/Technology", min: 0, max: 300, notes: "For EVV, documentation" },
        { name: "Activity Supplies", min: 50, max: 200 },
      ]
    },
    {
      category: "Insurance",
      items: [
        { name: "Professional Liability", min: 200, max: 800, notes: "Recommended, annual" },
        { name: "Auto Insurance Increase", min: 0, max: 300, notes: "Business use rider" },
      ]
    }
  ],
  "agency": [
    {
      category: "Business Formation",
      items: [
        { name: "LLC/Corporation Filing", min: 99, max: 500 },
        { name: "Legal Consultation", min: 1000, max: 5000, notes: "Operating agreements, contracts" },
        { name: "Accounting Setup", min: 500, max: 2000 },
        { name: "EIN & State Registrations", min: 0, max: 200 },
      ]
    },
    {
      category: "Office & Infrastructure",
      items: [
        { name: "Office Space (6 mo deposit)", min: 3000, max: 12000, notes: "Can start home-based" },
        { name: "Computers & Software", min: 2000, max: 8000 },
        { name: "Phone Systems", min: 500, max: 2000 },
        { name: "EVV System Setup", min: 0, max: 2000, notes: "Often free through state" },
      ]
    },
    {
      category: "DODD Certification",
      items: [
        { name: "Agency Certification Fees", min: 500, max: 2000 },
        { name: "Policy & Procedure Development", min: 1000, max: 5000, notes: "Consultant recommended" },
        { name: "Quality Management System", min: 500, max: 3000 },
      ]
    },
    {
      category: "Staffing & Operations",
      items: [
        { name: "Initial Recruitment Costs", min: 1000, max: 5000, notes: "Ads, background checks" },
        { name: "Training Materials", min: 500, max: 2000 },
        { name: "3-Month Payroll Reserve", min: 10000, max: 50000, notes: "For initial DSP staff" },
        { name: "Insurance Package", min: 5000, max: 15000 },
      ]
    }
  ],
  "youth-housing": [
    {
      category: "Bridges/ILOH Certification",
      items: [
        { name: "Provider Application Fees", min: 200, max: 1000 },
        { name: "Training Requirements", min: 500, max: 2000, notes: "Trauma-informed care, etc." },
        { name: "Background Checks", min: 75, max: 300 },
        { name: "Policy Development", min: 500, max: 3000 },
      ]
    },
    {
      category: "Housing Setup",
      items: [
        { name: "Security Deposits (multiple units)", min: 3000, max: 15000 },
        { name: "Furniture & Furnishings", min: 2000, max: 10000, notes: "Per unit" },
        { name: "Safety & Security", min: 500, max: 2000 },
        { name: "Kitchen/Household Items", min: 500, max: 2000, notes: "Per unit" },
      ]
    },
    {
      category: "Staff & Support",
      items: [
        { name: "Case Manager Hiring", min: 2000, max: 8000, notes: "Recruitment costs" },
        { name: "Training & Orientation", min: 1000, max: 3000 },
        { name: "24/7 On-Call System", min: 500, max: 2000 },
      ]
    },
    {
      category: "Operating Reserve",
      items: [
        { name: "3-Month Operating Capital", min: 10000, max: 40000 },
        { name: "Emergency Fund", min: 3000, max: 10000 },
        { name: "Youth Support Funds", min: 1000, max: 5000, notes: "Emergency assistance for youth" },
      ]
    }
  ],
  "home-health": [
    {
      category: "ODH Licensing",
      items: [
        { name: "ODH HHA Application Fees", min: 2000, max: 5000 },
        { name: "Medicare/Medicaid Certification", min: 5000, max: 15000 },
        { name: "Accreditation (CHAP/ACHC)", min: 3000, max: 8000, notes: "Optional but recommended" },
        { name: "Legal & Consulting Fees", min: 5000, max: 20000 },
      ]
    },
    {
      category: "Office & Technology",
      items: [
        { name: "Office Space Setup", min: 3000, max: 10000 },
        { name: "EVV System Implementation", min: 2000, max: 8000 },
        { name: "EMR/Billing Software", min: 3000, max: 12000 },
        { name: "Medical Supplies & Equipment", min: 2000, max: 8000 },
      ]
    },
    {
      category: "MCO Credentialing",
      items: [
        { name: "CAQH Registration", min: 200, max: 500 },
        { name: "MCO Credentialing (per payer)", min: 500, max: 2000, notes: "Buckeye, Molina, CareSource" },
        { name: "NPI Registration", min: 0, max: 200 },
        { name: "Provider Manual Training", min: 500, max: 2000 },
      ]
    },
    {
      category: "Insurance & Operations",
      items: [
        { name: "Professional Liability", min: 8000, max: 25000, notes: "Annual premium" },
        { name: "General Liability", min: 3000, max: 8000 },
        { name: "Workers Compensation", min: 5000, max: 15000 },
        { name: "3-Month Payroll Reserve", min: 30000, max: 80000, notes: "RN, aides, admin" },
        { name: "Working Capital", min: 20000, max: 50000 },
      ]
    }
  ],
  "medical-transport": [
    {
      category: "Business Formation & Licensing",
      items: [
        { name: "LLC Registration", min: 99, max: 500 },
        { name: "PUCO Authority (if applicable)", min: 500, max: 2000, notes: "For-hire carriers" },
        { name: "ODM Provider Enrollment", min: 200, max: 1000 },
        { name: "MCO Broker Credentialing", min: 500, max: 2000, notes: "MTM, Modivcare contracts" },
        { name: "Legal/Consulting Fees", min: 1000, max: 5000 },
      ]
    },
    {
      category: "Vehicle & Equipment",
      items: [
        { name: "Wheelchair Accessible Vehicle", min: 25000, max: 60000, notes: "Used or new" },
        { name: "Standard Vehicle (sedan/SUV)", min: 10000, max: 30000 },
        { name: "Vehicle Modifications", min: 2000, max: 10000, notes: "Lift, ramp, tie-downs" },
        { name: "GPS/Dispatch System", min: 500, max: 3000 },
        { name: "First Aid/Safety Equipment", min: 300, max: 800 },
      ]
    },
    {
      category: "Insurance",
      items: [
        { name: "Commercial Auto Insurance", min: 5000, max: 15000, notes: "Per vehicle annually" },
        { name: "General Liability", min: 2000, max: 5000 },
        { name: "Workers Compensation", min: 2000, max: 8000 },
      ]
    },
    {
      category: "Operating Capital",
      items: [
        { name: "3-Month Driver Payroll", min: 10000, max: 30000 },
        { name: "Fuel Reserve", min: 2000, max: 5000 },
        { name: "Maintenance Reserve", min: 1000, max: 3000 },
        { name: "Working Capital", min: 5000, max: 15000 },
      ]
    }
  ],
  "adult-day": [
    {
      category: "Facility Setup",
      items: [
        { name: "Lease Deposit (6 months)", min: 6000, max: 24000, notes: "Commercial space" },
        { name: "Renovations & ADA Compliance", min: 10000, max: 50000 },
        { name: "Furniture & Equipment", min: 5000, max: 20000 },
        { name: "Kitchen/Food Service Setup", min: 3000, max: 10000 },
        { name: "Activity Supplies & Materials", min: 1000, max: 5000 },
      ]
    },
    {
      category: "Licensing & Certification",
      items: [
        { name: "DODD Certification Fees", min: 500, max: 2000 },
        { name: "Fire Inspection & Permits", min: 500, max: 2000 },
        { name: "Health Department Permits", min: 200, max: 1000, notes: "Food service" },
        { name: "Policy/Procedure Development", min: 1000, max: 5000 },
      ]
    },
    {
      category: "Transportation",
      items: [
        { name: "Accessible Van/Bus", min: 20000, max: 50000, notes: "If providing transport" },
        { name: "Vehicle Modifications", min: 2000, max: 8000 },
        { name: "Commercial Auto Insurance", min: 3000, max: 10000 },
      ]
    },
    {
      category: "Operating Capital",
      items: [
        { name: "3-Month Staff Payroll", min: 20000, max: 60000 },
        { name: "Food & Supplies Reserve", min: 3000, max: 9000 },
        { name: "Insurance Package", min: 5000, max: 15000 },
        { name: "Working Capital", min: 10000, max: 30000 },
      ]
    }
  ],
  "money-manager": [
    {
      category: "Business Setup",
      items: [
        { name: "LLC Registration", min: 99, max: 250 },
        { name: "SSA Organizational Payee Application", min: 0, max: 500 },
        { name: "Legal Consultation", min: 500, max: 2000, notes: "Fiduciary responsibilities" },
        { name: "Accounting Software", min: 200, max: 1000 },
      ]
    },
    {
      category: "Bonding & Insurance",
      items: [
        { name: "Surety Bond", min: 1000, max: 5000, notes: "Required for Rep Payee" },
        { name: "Professional Liability Insurance", min: 1000, max: 3000 },
        { name: "Errors & Omissions Insurance", min: 500, max: 2000 },
      ]
    },
    {
      category: "Office & Technology",
      items: [
        { name: "Office Setup (can be home-based)", min: 500, max: 3000 },
        { name: "Computer & Software", min: 800, max: 2000 },
        { name: "Secure Filing System", min: 200, max: 800 },
        { name: "Accounting/Tracking Systems", min: 300, max: 1500 },
      ]
    },
    {
      category: "Training & Certification",
      items: [
        { name: "Background Checks", min: 75, max: 150 },
        { name: "Financial Management Training", min: 100, max: 500 },
        { name: "DODD Provider Certification", min: 0, max: 500, notes: "If billing DD services" },
      ]
    },
    {
      category: "Operating Reserve",
      items: [
        { name: "3-Month Operating Capital", min: 2000, max: 8000 },
        { name: "Emergency Fund", min: 1000, max: 3000 },
      ]
    }
  ]
};

import { Car, Sun, Wallet } from "lucide-react";

const PROVIDER_INFO: Record<ProviderType, { name: string; icon: any; timeToStart: string; revenueRange: string }> = {
  "group-home": { name: "Group Home", icon: Home, timeToStart: "6-12 months", revenueRange: "$8K-$15K/person/mo" },
  "icf": { name: "ICF/IID Facility", icon: Building2, timeToStart: "12-24 months", revenueRange: "$12K-$25K/person/mo" },
  "shared-living": { name: "Shared Living", icon: Heart, timeToStart: "2-4 months", revenueRange: "$3K-$5K/person/mo" },
  "independent": { name: "Independent Provider", icon: User, timeToStart: "1-2 months", revenueRange: "$15-$30/hour" },
  "agency": { name: "Agency Provider", icon: Building, timeToStart: "3-6 months", revenueRange: "$100K-$5M+/year" },
  "youth-housing": { name: "Youth Housing Provider", icon: Heart, timeToStart: "3-6 months", revenueRange: "$2K-$4K/youth/mo" },
  "home-health": { name: "Home Health & Home Care", icon: Heart, timeToStart: "4-8 months", revenueRange: "$50-$150/visit" },
  "medical-transport": { name: "Medical Transportation (NEMT)", icon: Car, timeToStart: "2-4 months", revenueRange: "$2-$4/mile" },
  "adult-day": { name: "Adult Day Services", icon: Sun, timeToStart: "4-8 months", revenueRange: "$75-$120/day" },
  "money-manager": { name: "Money Manager", icon: Wallet, timeToStart: "1-3 months", revenueRange: "$50-$150/beneficiary/mo" },
};

export function StartupCostCalculator() {
  const { hasFeatureAccess } = useSubscription();
  const [mode, setMode] = useState<"simple" | "advanced">("simple");
  const [providerType, setProviderType] = useState<ProviderType>("group-home");
  const [customizations, setCustomizations] = useState<Record<string, number>>({});
  const [includeContingency, setIncludeContingency] = useState(true);
  const [contingencyPercent, setContingencyPercent] = useState([15]);

  const costs = PROVIDER_COSTS[providerType];
  const info = PROVIDER_INFO[providerType];

  const calculations = useMemo(() => {
    let minTotal = 0;
    let maxTotal = 0;
    const categoryTotals: { category: string; min: number; max: number }[] = [];

    costs.forEach(category => {
      let categoryMin = 0;
      let categoryMax = 0;
      category.items.forEach(item => {
        const customValue = customizations[`${category.category}-${item.name}`];
        if (customValue !== undefined) {
          categoryMin += customValue;
          categoryMax += customValue;
        } else {
          categoryMin += item.min;
          categoryMax += item.max;
        }
      });
      categoryTotals.push({ category: category.category, min: categoryMin, max: categoryMax });
      minTotal += categoryMin;
      maxTotal += categoryMax;
    });

    if (includeContingency) {
      const contingency = contingencyPercent[0] / 100;
      minTotal *= (1 + contingency);
      maxTotal *= (1 + contingency);
    }

    return { minTotal, maxTotal, categoryTotals };
  }, [costs, customizations, includeContingency, contingencyPercent]);

  const resetCustomizations = () => {
    setCustomizations({});
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
  };

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              Startup Cost Calculator
            </CardTitle>
            <CardDescription>
              Estimate your investment to start a DD provider business in Ohio
            </CardDescription>
          </div>
          <Badge variant="secondary" className="bg-primary/10 text-primary">
            {info.name}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Provider Type Selection */}
        <div className="space-y-2">
          <Label>Provider Type</Label>
          <Select value={providerType} onValueChange={(v) => { setProviderType(v as ProviderType); resetCustomizations(); }}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(PROVIDER_INFO).map(([key, value]) => (
                <SelectItem key={key} value={key}>
                  <div className="flex items-center gap-2">
                    <value.icon className="h-4 w-4" />
                    {value.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Mode Toggle */}
        <Tabs value={mode} onValueChange={(v) => setMode(v as "simple" | "advanced")}>
          <TabsList className="flex flex-wrap h-auto gap-1 w-full sm:grid sm:grid-cols-2">
            <TabsTrigger value="simple" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[90px]">Simple</TabsTrigger>
            <TabsTrigger value="advanced" className="text-[10px] sm:text-xs px-2 py-1.5 flex-1 min-w-[90px]">Detailed</TabsTrigger>
          </TabsList>

          <TabsContent value="simple" className="space-y-4 mt-4">
            {/* Summary Card */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-[hsl(var(--traffic-green))]/10 border border-[hsl(var(--traffic-green))]/30">
                <div className="text-sm text-muted-foreground mb-1">Minimum Investment</div>
                <div className="text-2xl font-bold text-[hsl(var(--traffic-green))]">
                  {formatCurrency(calculations.minTotal)}
                </div>
              </div>
              <div className="p-4 rounded-lg bg-primary/10 border border-primary/30">
                <div className="text-sm text-muted-foreground mb-1">Maximum Investment</div>
                <div className="text-2xl font-bold text-primary">
                  {formatCurrency(calculations.maxTotal)}
                </div>
              </div>
            </div>

            {/* Category Summary */}
            <div className="space-y-2">
              {calculations.categoryTotals.map((cat, i) => (
                <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                  <span className="font-medium">{cat.category}</span>
                  <span className="text-muted-foreground">
                    {formatCurrency(cat.min)} - {formatCurrency(cat.max)}
                  </span>
                </div>
              ))}
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-muted/30">
              <div>
                <div className="text-sm text-muted-foreground">Time to Start</div>
                <div className="font-semibold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />
                  {info.timeToStart}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Revenue Potential</div>
                <div className="font-semibold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  {info.revenueRange}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="advanced" className="space-y-4 mt-4">
            <FeatureGate feature="startup_calculator_advanced" requiredTier="professional">
              {/* Contingency Settings */}
              <div className="p-4 rounded-lg border space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Include Contingency Fund</Label>
                    <p className="text-sm text-muted-foreground">Add buffer for unexpected costs</p>
                  </div>
                  <Switch checked={includeContingency} onCheckedChange={setIncludeContingency} />
                </div>
                {includeContingency && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Contingency Percentage</span>
                      <span className="font-medium">{contingencyPercent[0]}%</span>
                    </div>
                    <Slider
                      value={contingencyPercent}
                      onValueChange={setContingencyPercent}
                      min={5}
                      max={30}
                      step={5}
                    />
                  </div>
                )}
              </div>

              {/* Detailed Breakdown */}
              <Accordion type="multiple" className="space-y-2">
                {costs.map((category, catIndex) => (
                  <AccordionItem key={catIndex} value={category.category} className="border rounded-lg px-4">
                    <AccordionTrigger className="py-3">
                      <div className="flex justify-between w-full pr-4">
                        <span className="font-medium">{category.category}</span>
                        <span className="text-muted-foreground">
                          {formatCurrency(calculations.categoryTotals[catIndex]?.min || 0)} - {formatCurrency(calculations.categoryTotals[catIndex]?.max || 0)}
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4">
                      <div className="space-y-4">
                        {category.items.map((item, itemIndex) => {
                          const customKey = `${category.category}-${item.name}`;
                          const customValue = customizations[customKey];
                          const currentValue = customValue !== undefined ? customValue : Math.round((item.min + item.max) / 2);
                          
                          return (
                            <div key={itemIndex} className="space-y-2">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-sm font-medium">{item.name}</span>
                                  {item.notes && (
                                    <p className="text-xs text-muted-foreground">{item.notes}</p>
                                  )}
                                </div>
                                <span className="text-sm font-medium">
                                  {formatCurrency(customValue !== undefined ? customValue : item.min)} - {formatCurrency(customValue !== undefined ? customValue : item.max)}
                                </span>
                              </div>
                              <Slider
                                value={[currentValue]}
                                onValueChange={([v]) => setCustomizations(prev => ({ ...prev, [customKey]: v }))}
                                min={Math.max(0, item.min - Math.round(item.min * 0.5))}
                                max={item.max + Math.round(item.max * 0.5)}
                                step={100}
                                className="py-2"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>

              {/* Actions */}
              <div className="flex gap-2">
                <Button variant="outline" onClick={resetCustomizations} className="gap-2">
                  <RotateCcw className="h-4 w-4" />
                  Reset to Defaults
                </Button>
              </div>

              {/* Grand Total */}
              <div className="p-6 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-2">Estimated Total Investment</div>
                  <div className="text-3xl font-bold text-primary mb-2">
                    {formatCurrency(calculations.minTotal)} - {formatCurrency(calculations.maxTotal)}
                  </div>
                  {includeContingency && (
                    <p className="text-sm text-muted-foreground">
                      Includes {contingencyPercent[0]}% contingency fund
                    </p>
                  )}
                </div>
              </div>
            </FeatureGate>
          </TabsContent>
        </Tabs>

        {/* Tips */}
        <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
          <h4 className="font-semibold flex items-center gap-2 mb-2 text-amber-700">
            <Lightbulb className="h-4 w-4" />
            Pro Tips
          </h4>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• Many training costs can be offset through DODD free resources</li>
            <li>• Consider starting smaller and scaling up over time</li>
            <li>• Some County Boards offer startup grants for new providers</li>
            <li>• Build relationships with banks that understand DD provider financing</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
