import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { 
  Calculator, 
  Building2, 
  Heart,
  DollarSign,
  Calendar,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Info,
  Volume2,
  VolumeX,
  Landmark,
  PiggyBank
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { speakText, stopSpeaking } from "@/lib/speechUtils";
import { toast } from "sonner";

interface TaxSettings {
  is_501c: boolean;
  organization_type: string;
  estimated_tax_rate: number;
}

interface TaxEstimationProps {
  revenue: number;
  expenses: number;
  netIncome: number;
  expensesByCategory: Record<string, number>;
  period: string;
}

interface DeductibleSummary {
  deductible: number;
  nonDeductible: number;
  categories: { name: string; amount: number; deductible: boolean }[];
}

export function TaxEstimationPanel({ 
  revenue, 
  expenses, 
  netIncome, 
  expensesByCategory,
  period 
}: TaxEstimationProps) {
  const { user } = useAuth();
  const [taxSettings, setTaxSettings] = useState<TaxSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSetup, setShowSetup] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [tempSettings, setTempSettings] = useState<TaxSettings>({
    is_501c: false,
    organization_type: "for_profit",
    estimated_tax_rate: 25,
  });

  useEffect(() => {
    if (user) {
      fetchTaxSettings();
    }
  }, [user]);

  const fetchTaxSettings = async () => {
    try {
      const { data, error } = await supabase
        .from("user_tax_settings")
        .select("*")
        .eq("user_id", user?.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setTaxSettings({
          is_501c: data.is_501c,
          organization_type: data.organization_type || "for_profit",
          estimated_tax_rate: Number(data.estimated_tax_rate) || 25,
        });
      } else {
        setShowSetup(true);
      }
    } catch (error) {
      console.error("Error fetching tax settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveTaxSettings = async () => {
    try {
      const { error } = await supabase
        .from("user_tax_settings")
        .upsert({
          user_id: user?.id,
          is_501c: tempSettings.is_501c,
          organization_type: tempSettings.is_501c ? "501c" : "for_profit",
          estimated_tax_rate: tempSettings.estimated_tax_rate,
        });

      if (error) throw error;

      setTaxSettings(tempSettings);
      setShowSetup(false);
      toast.success("Tax settings saved");
    } catch (error) {
      console.error("Error saving tax settings:", error);
      toast.error("Failed to save settings");
    }
  };

  const calculateDeductibleSummary = (): DeductibleSummary => {
    // These categories are typically tax-deductible for HCBS agencies
    const deductibleCategories = [
      "Staff Training", "Professional Development", "Licenses & Certifications",
      "Insurance", "Office Supplies", "Equipment", "Vehicle Expenses",
      "Mileage", "Client Supplies", "Utilities", "Rent", "Marketing",
      "Professional Services", "Software & Technology", "Background Checks"
    ];

    let deductible = 0;
    let nonDeductible = 0;
    const categories: { name: string; amount: number; deductible: boolean }[] = [];

    Object.entries(expensesByCategory).forEach(([name, amount]) => {
      const isDeductible = deductibleCategories.some(d => 
        name.toLowerCase().includes(d.toLowerCase())
      );
      
      if (isDeductible) {
        deductible += amount;
      } else {
        nonDeductible += amount;
      }
      
      categories.push({ name, amount, deductible: isDeductible });
    });

    return { deductible, nonDeductible, categories };
  };

  const calculateQuarterlyEstimate = () => {
    if (!taxSettings || taxSettings.is_501c) return 0;
    
    // For quarterly, annualize the current period income
    let annualizedIncome = netIncome;
    switch (period) {
      case "week":
        annualizedIncome = netIncome * 52;
        break;
      case "month":
        annualizedIncome = netIncome * 12;
        break;
      case "quarter":
        annualizedIncome = netIncome * 4;
        break;
    }

    const annualTax = Math.max(0, annualizedIncome * (taxSettings.estimated_tax_rate / 100));
    return annualTax / 4;
  };

  const calculateAnnualProjection = () => {
    if (!taxSettings || taxSettings.is_501c) return { income: 0, tax: 0, afterTax: 0 };

    let annualizedIncome = netIncome;
    switch (period) {
      case "week":
        annualizedIncome = netIncome * 52;
        break;
      case "month":
        annualizedIncome = netIncome * 12;
        break;
      case "quarter":
        annualizedIncome = netIncome * 4;
        break;
    }

    const tax = Math.max(0, annualizedIncome * (taxSettings.estimated_tax_rate / 100));
    return {
      income: annualizedIncome,
      tax,
      afterTax: annualizedIncome - tax,
    };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const speakTaxGuidance = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const deductibles = calculateDeductibleSummary();
    const quarterly = calculateQuarterlyEstimate();
    const annual = calculateAnnualProjection();

    let guidance = "";
    
    if (taxSettings?.is_501c) {
      guidance = `
        Your organization is registered as a 501c nonprofit.
        As a tax-exempt organization, you are not required to pay federal income tax on your operating income.
        However, you should still track expenses carefully for reporting purposes.
        You have ${formatCurrency(deductibles.deductible)} in documented business expenses this period.
        Remember to file your annual Form 990 to maintain your tax-exempt status.
      `;
    } else {
      guidance = `
        Tax estimation summary for your for-profit organization.
        Based on your current ${period}'s performance, your estimated quarterly tax payment is ${formatCurrency(quarterly)}.
        Your projected annual income is ${formatCurrency(annual.income)}, with estimated annual taxes of ${formatCurrency(annual.tax)}.
        You have ${formatCurrency(deductibles.deductible)} in tax-deductible expenses, which reduces your taxable income.
        ${deductibles.nonDeductible > 0 ? `Note: ${formatCurrency(deductibles.nonDeductible)} in expenses may not be fully deductible. Review these with your accountant.` : ""}
        Remember to set aside funds for quarterly estimated tax payments to avoid penalties.
      `;
    }

    speakText(guidance);
    setIsSpeaking(true);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="h-48 bg-muted animate-pulse rounded-lg" />
        </CardContent>
      </Card>
    );
  }

  // First-time setup
  if (showSetup || !taxSettings) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            Tax Settings Setup
          </CardTitle>
          <CardDescription>
            Configure your organization type to enable accurate tax estimation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex gap-3">
              <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800 dark:text-blue-200">
                <p className="font-medium mb-1">Why this matters</p>
                <p>501(c) nonprofit organizations are generally exempt from federal income tax, 
                while for-profit agencies must pay estimated quarterly taxes. This setting 
                determines which tax features we show you.</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                {tempSettings.is_501c ? (
                  <Heart className="h-8 w-8 text-pink-500" />
                ) : (
                  <Building2 className="h-8 w-8 text-primary" />
                )}
                <div>
                  <Label className="text-base font-medium">
                    {tempSettings.is_501c ? "501(c) Nonprofit" : "For-Profit Business"}
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    {tempSettings.is_501c 
                      ? "Tax-exempt organization"
                      : "Subject to income tax"}
                  </p>
                </div>
              </div>
              <Switch
                checked={tempSettings.is_501c}
                onCheckedChange={(checked) => 
                  setTempSettings({ ...tempSettings, is_501c: checked })
                }
              />
            </div>

            <AnimatePresence>
              {!tempSettings.is_501c && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label>Estimated Tax Rate (%)</Label>
                    <Input
                      type="number"
                      min="0"
                      max="50"
                      value={tempSettings.estimated_tax_rate}
                      onChange={(e) => setTempSettings({
                        ...tempSettings,
                        estimated_tax_rate: parseFloat(e.target.value) || 0
                      })}
                      className="w-32"
                    />
                    <p className="text-xs text-muted-foreground">
                      Combined federal + state rate. Ohio average: ~25% for small businesses.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Disclaimer on setup screen */}
          <div className="bg-muted/50 border border-border rounded-lg p-3">
            <div className="flex gap-2">
              <AlertTriangle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">
                <strong>Disclaimer:</strong> Tax estimates are for educational purposes only. 
                Consult a qualified tax professional for actual tax advice.
              </p>
            </div>
          </div>

          <Button onClick={saveTaxSettings} className="w-full">
            Save Tax Settings
          </Button>
        </CardContent>
      </Card>
    );
  }

  const deductibles = calculateDeductibleSummary();
  const quarterly = calculateQuarterlyEstimate();
  const annual = calculateAnnualProjection();

  return (
    <div className="space-y-4">
      {/* Tax Status Banner */}
      <div className={`rounded-lg p-4 flex items-center justify-between ${
        taxSettings.is_501c 
          ? "bg-pink-50 dark:bg-pink-950/30 border border-pink-200 dark:border-pink-800"
          : "bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800"
      }`}>
        <div className="flex items-center gap-3">
          {taxSettings.is_501c ? (
            <Heart className="h-6 w-6 text-pink-600 dark:text-pink-400" />
          ) : (
            <Landmark className="h-6 w-6 text-amber-600 dark:text-amber-400" />
          )}
          <div>
            <p className="font-medium">
              {taxSettings.is_501c ? "501(c) Nonprofit Organization" : "For-Profit Business"}
            </p>
            <p className="text-sm text-muted-foreground">
              {taxSettings.is_501c 
                ? "Tax-exempt - No income tax obligations"
                : `Estimated tax rate: ${taxSettings.estimated_tax_rate}%`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={speakTaxGuidance}>
            {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowSetup(true)}>
            Edit
          </Button>
        </div>
      </div>

      {/* Quarterly Estimates (For-Profit Only) */}
      {!taxSettings.is_501c && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid md:grid-cols-3 gap-4"
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Calendar className="h-4 w-4" />
                <span className="text-sm">Quarterly Estimate</span>
              </div>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                {formatCurrency(quarterly)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Due next quarter
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <TrendingUp className="h-4 w-4" />
                <span className="text-sm">Annual Tax Projection</span>
              </div>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                {formatCurrency(annual.tax)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Based on current performance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <PiggyBank className="h-4 w-4" />
                <span className="text-sm">After-Tax Income</span>
              </div>
              <p className="text-2xl font-bold text-traffic-green">
                {formatCurrency(annual.afterTax)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Projected annual
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Tax Deductible Summary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-primary" />
            Tax-Deductible Expense Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-traffic-green/10 border border-traffic-green/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                <span className="text-sm font-medium">Deductible</span>
              </div>
              <p className="text-2xl font-bold text-traffic-green">
                {formatCurrency(deductibles.deductible)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Reduces taxable income
              </p>
            </div>
            
            <div className="bg-muted rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Review Required</span>
              </div>
              <p className="text-2xl font-bold">
                {formatCurrency(deductibles.nonDeductible)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Verify with accountant
              </p>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <h4 className="text-sm font-medium">Expense Categories</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {deductibles.categories
                .sort((a, b) => b.amount - a.amount)
                .map((cat) => (
                  <div 
                    key={cat.name}
                    className="flex items-center justify-between py-2 px-3 bg-muted/50 rounded"
                  >
                    <div className="flex items-center gap-2">
                      {cat.deductible ? (
                        <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                      )}
                      <span className="text-sm">{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{formatCurrency(cat.amount)}</span>
                      <Badge variant={cat.deductible ? "default" : "outline"} className="text-xs">
                        {cat.deductible ? "Deductible" : "Review"}
                      </Badge>
                    </div>
                  </div>
                ))}
              {deductibles.categories.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No categorized expenses for this period
                </p>
              )}
            </div>
          </div>

          {/* Tax Tips */}
          <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2 flex items-center gap-2">
              <Info className="h-4 w-4" />
              Tax Planning Tips
            </h4>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              {taxSettings.is_501c ? (
                <>
                  <li>• File Form 990 annually to maintain tax-exempt status</li>
                  <li>• Document all expenses for compliance reporting</li>
                  <li>• Unrelated business income (UBI) may still be taxable</li>
                </>
              ) : (
                <>
                  <li>• Pay quarterly estimated taxes to avoid penalties</li>
                  <li>• Maximize deductions: mileage, home office, equipment</li>
                  <li>• Consider SEP-IRA contributions before year-end</li>
                  <li>• Keep receipts for 7 years for audit protection</li>
                </>
              )}
            </ul>
          </div>

          {/* Disclaimer */}
          <div className="bg-muted/50 border border-border rounded-lg p-4 mt-4">
            <div className="flex gap-3">
              <AlertTriangle className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="text-xs text-muted-foreground">
                <p className="font-medium mb-1">Disclaimer</p>
                <p>
                  The tax estimates provided here are for <strong>educational and planning purposes only</strong>. 
                  These calculations are based on simplified assumptions and may not reflect your actual tax liability. 
                  Tax laws are complex and vary by jurisdiction. <strong>Always consult with a qualified tax professional 
                  or CPA</strong> for personalized tax advice, accurate calculations, and filing requirements specific 
                  to your situation.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}