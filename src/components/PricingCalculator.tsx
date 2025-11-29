import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { 
  Calculator, 
  Users, 
  Sparkles, 
  Shield, 
  Clock,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  DollarSign
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Feature {
  id: string;
  name: string;
  description: string;
  included: "snapshot" | "pro" | "enterprise";
  icon: React.ElementType;
}

const features: Feature[] = [
  { id: "snapshot", name: "Compliance Snapshot", description: "Quick assessment of compliance status", included: "snapshot", icon: Shield },
  { id: "dashboard", name: "Traffic Light Dashboard", description: "Visual compliance overview", included: "snapshot", icon: TrendingUp },
  { id: "iwill", name: "I-Will Tracker", description: "Commitment tracking", included: "snapshot", icon: CheckCircle },
  { id: "ai", name: "AI Idea Evaluator", description: "AI-powered risk assessment", included: "pro", icon: Sparkles },
  { id: "certs", name: "Certification Tracker", description: "Staff certification management", included: "pro", icon: Users },
  { id: "vault", name: "Document Vault", description: "Secure document storage", included: "pro", icon: Shield },
  { id: "calendar", name: "Compliance Calendar", description: "Deadline tracking", included: "pro", icon: Clock },
  { id: "poc", name: "POC Helper", description: "Correction plan templates", included: "pro", icon: Shield },
  { id: "advisor", name: "Dedicated Advisor", description: "Personal compliance advisor", included: "enterprise", icon: Users },
  { id: "training", name: "Custom Training", description: "Tailored training programs", included: "enterprise", icon: Sparkles },
];

export function PricingCalculator() {
  const [teamSize, setTeamSize] = useState([10]);
  const [isAnnual, setIsAnnual] = useState(true);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    "snapshot", "dashboard", "iwill"
  ]);

  const toggleFeature = (featureId: string) => {
    const feature = features.find(f => f.id === featureId);
    if (!feature) return;

    // If it's a base feature, can't toggle off
    if (feature.included === "snapshot") return;

    setSelectedFeatures(prev => {
      if (prev.includes(featureId)) {
        // Removing a feature - also remove any that depend on higher tiers
        if (feature.included === "pro") {
          return prev.filter(id => {
            const f = features.find(ff => ff.id === id);
            return f?.included === "snapshot";
          });
        }
        return prev.filter(id => id !== featureId);
      } else {
        // Adding a feature - also add all features from lower tiers
        const featuresToAdd = [featureId];
        if (feature.included === "enterprise") {
          features.filter(f => f.included === "pro").forEach(f => {
            if (!prev.includes(f.id)) featuresToAdd.push(f.id);
          });
        }
        return [...prev, ...featuresToAdd];
      }
    });
  };

  const { plan, monthlyPrice, annualPrice, savings, roiData } = useMemo(() => {
    const hasEnterprise = selectedFeatures.some(id => {
      const f = features.find(ff => ff.id === id);
      return f?.included === "enterprise";
    });
    const hasPro = selectedFeatures.some(id => {
      const f = features.find(ff => ff.id === id);
      return f?.included === "pro";
    });

    let plan: "Snapshot" | "Pro Tools" | "Enterprise";
    let monthlyPrice: number;
    let annualPrice: number;

    if (hasEnterprise) {
      plan = "Enterprise";
      // Custom pricing based on team size
      const basePrice = 199;
      const perUser = teamSize[0] > 20 ? 5 : 8;
      monthlyPrice = basePrice + (teamSize[0] * perUser);
      annualPrice = Math.round(monthlyPrice * 0.8);
    } else if (hasPro) {
      plan = "Pro Tools";
      monthlyPrice = 49;
      annualPrice = 39;
    } else {
      plan = "Snapshot";
      monthlyPrice = 0;
      annualPrice = 0;
    }

    const savings = (monthlyPrice - annualPrice) * 12;

    // ROI calculation
    const hourlyRate = 25;
    const hoursPerWeek = Math.ceil(teamSize[0] / 5) * 2; // 2 hours per 5 staff
    const weeksPerYear = 52;
    const timeSavingsPercent = hasPro ? 0.6 : hasEnterprise ? 0.75 : 0.3;
    
    const currentAnnualCost = hoursPerWeek * hourlyRate * weeksPerYear;
    const savedHours = Math.round(hoursPerWeek * weeksPerYear * timeSavingsPercent);
    const savedMoney = Math.round(savedHours * hourlyRate);
    const toolCostAnnual = (isAnnual ? annualPrice : monthlyPrice) * 12;
    const netSavings = savedMoney - toolCostAnnual;
    const roi = toolCostAnnual > 0 ? Math.round((netSavings / toolCostAnnual) * 100) : 0;

    return {
      plan,
      monthlyPrice,
      annualPrice,
      savings,
      roiData: { savedHours, savedMoney, netSavings, roi }
    };
  }, [selectedFeatures, teamSize, isAnnual]);

  const currentPrice = isAnnual ? annualPrice : monthlyPrice;

  return (
    <Card className="border-border/50 overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary/5 to-accent/5">
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-primary" />
          Pricing Calculator
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Estimate costs based on your team size and feature needs
        </p>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Side - Configuration */}
          <div className="space-y-6">
            {/* Team Size */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  Team Size
                </label>
                <span className="text-lg font-bold text-primary">{teamSize[0]} staff</span>
              </div>
              <Slider
                value={teamSize}
                onValueChange={setTeamSize}
                min={1}
                max={100}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>1</span>
                <span>50</span>
                <span>100</span>
              </div>
            </div>

            {/* Billing Toggle */}
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <span className={`text-sm ${!isAnnual ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                  Monthly
                </span>
                <Switch
                  checked={isAnnual}
                  onCheckedChange={setIsAnnual}
                  className="data-[state=checked]:bg-primary"
                />
                <span className={`text-sm ${isAnnual ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                  Annual
                </span>
              </div>
              <AnimatePresence>
                {isAnnual && savings > 0 && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="px-2 py-1 bg-accent text-accent-foreground text-xs font-bold rounded-full"
                  >
                    Save ${savings}/yr
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            {/* Features Selection */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Select Features</h4>
              <div className="space-y-2 max-h-[280px] overflow-y-auto pr-2">
                {features.map((feature) => {
                  const isSelected = selectedFeatures.includes(feature.id);
                  const isBase = feature.included === "snapshot";
                  const Icon = feature.icon;
                  
                  return (
                    <motion.div
                      key={feature.id}
                      whileHover={{ scale: isBase ? 1 : 1.01 }}
                      onClick={() => !isBase && toggleFeature(feature.id)}
                      className={`p-3 rounded-lg border transition-all cursor-pointer ${
                        isSelected 
                          ? "border-primary/50 bg-primary/5" 
                          : "border-border hover:border-muted-foreground/30"
                      } ${isBase ? "cursor-default opacity-90" : ""}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            isSelected ? "bg-primary/10" : "bg-muted"
                          }`}>
                            <Icon className={`h-4 w-4 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                          </div>
                          <div>
                            <p className={`text-sm font-medium ${isSelected ? "text-foreground" : "text-muted-foreground"}`}>
                              {feature.name}
                            </p>
                            <p className="text-xs text-muted-foreground">{feature.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px]">
                            {feature.included === "snapshot" ? "Free" : feature.included === "pro" ? "Pro" : "Enterprise"}
                          </Badge>
                          {isSelected && (
                            <CheckCircle className="h-4 w-4 text-primary" />
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Side - Results */}
          <div className="space-y-6">
            {/* Price Display */}
            <motion.div
              key={`${plan}-${currentPrice}`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center p-6 bg-gradient-to-br from-primary/5 to-accent/5 rounded-xl"
            >
              <Badge variant="secondary" className="mb-3">{plan}</Badge>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-4xl md:text-5xl font-display font-bold text-foreground">
                  {currentPrice === 0 ? "Free" : `$${currentPrice}`}
                </span>
                {currentPrice > 0 && (
                  <span className="text-muted-foreground">/month</span>
                )}
              </div>
              {isAnnual && currentPrice > 0 && (
                <p className="text-sm text-muted-foreground mt-2">
                  Billed annually (${currentPrice * 12}/year)
                </p>
              )}
            </motion.div>

            {/* ROI Preview */}
            {currentPrice > 0 && (
              <div className="grid grid-cols-2 gap-3">
                <Card className="bg-muted/30">
                  <CardContent className="p-4 text-center">
                    <Clock className="h-5 w-5 text-accent mx-auto mb-2" />
                    <p className="text-2xl font-bold text-foreground">{roiData.savedHours}</p>
                    <p className="text-xs text-muted-foreground">Hours saved/year</p>
                  </CardContent>
                </Card>
                <Card className="bg-muted/30">
                  <CardContent className="p-4 text-center">
                    <DollarSign className="h-5 w-5 text-primary mx-auto mb-2" />
                    <p className="text-2xl font-bold text-foreground">${roiData.savedMoney.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Labor savings</p>
                  </CardContent>
                </Card>
                <Card className="bg-muted/30">
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="h-5 w-5 text-[hsl(var(--traffic-green))] mx-auto mb-2" />
                    <p className="text-2xl font-bold text-[hsl(var(--traffic-green))]">
                      ${roiData.netSavings.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">Net savings</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-hero">
                  <CardContent className="p-4 text-center">
                    <Sparkles className="h-5 w-5 text-accent mx-auto mb-2" />
                    <p className="text-2xl font-bold text-primary-foreground">{roiData.roi}%</p>
                    <p className="text-xs text-primary-foreground/80">ROI</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* CTA */}
            <div className="space-y-3">
              <Button asChild className="w-full" size="lg">
                <Link to={plan === "Snapshot" ? "/snapshot" : "/auth"}>
                  {plan === "Snapshot" ? "Start Free Snapshot" : `Start ${plan} Trial`}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link to="/pricing">View Full Pricing Details</Link>
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              * ROI calculations based on ${25}/hour admin rate and estimated time savings. 
              Actual results may vary.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
