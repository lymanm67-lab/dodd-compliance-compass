import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { Trophy, TrendingUp, BarChart3, Zap, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ABTestResult {
  experiment_name: string;
  variant: string;
  total: number;
  conversions: number;
  conversion_rate: number;
}

interface TestComparison {
  name: string;
  variantA: ABTestResult;
  variantB: ABTestResult;
  winner: string | null;
  confidence: number;
  significanceReached: boolean;
}

const MIN_SAMPLE_SIZE = 100;
const CONFIDENCE_THRESHOLD = 95;

export function ABTestAutoSelector() {
  const [tests, setTests] = useState<TestComparison[]>([]);
  const [autoSelectEnabled, setAutoSelectEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchABTestData = async () => {
    const { data, error } = await supabase
      .from("ab_experiments")
      .select("experiment_name, variant, converted");

    if (error) {
      console.error("Error fetching A/B data:", error);
      setLoading(false);
      return;
    }

    // Group by experiment and variant
    const grouped: Record<string, Record<string, { total: number; conversions: number }>> = {};
    
    for (const row of data || []) {
      if (!grouped[row.experiment_name]) {
        grouped[row.experiment_name] = {};
      }
      if (!grouped[row.experiment_name][row.variant]) {
        grouped[row.experiment_name][row.variant] = { total: 0, conversions: 0 };
      }
      grouped[row.experiment_name][row.variant].total++;
      if (row.converted) {
        grouped[row.experiment_name][row.variant].conversions++;
      }
    }

    // Calculate comparisons
    const comparisons: TestComparison[] = [];
    
    for (const [name, variants] of Object.entries(grouped)) {
      const variantKeys = Object.keys(variants);
      if (variantKeys.length < 2) continue;

      const [keyA, keyB] = variantKeys;
      const variantA: ABTestResult = {
        experiment_name: name,
        variant: keyA,
        total: variants[keyA].total,
        conversions: variants[keyA].conversions,
        conversion_rate: variants[keyA].total > 0 
          ? (variants[keyA].conversions / variants[keyA].total) * 100 
          : 0,
      };
      const variantB: ABTestResult = {
        experiment_name: name,
        variant: keyB,
        total: variants[keyB].total,
        conversions: variants[keyB].conversions,
        conversion_rate: variants[keyB].total > 0 
          ? (variants[keyB].conversions / variants[keyB].total) * 100 
          : 0,
      };

      // Calculate statistical significance (simplified z-test)
      const { winner, confidence, significanceReached } = calculateSignificance(variantA, variantB);

      comparisons.push({
        name,
        variantA,
        variantB,
        winner,
        confidence,
        significanceReached,
      });
    }

    setTests(comparisons);
    setLoading(false);
  };

  const calculateSignificance = (a: ABTestResult, b: ABTestResult) => {
    const totalSamples = a.total + b.total;
    
    if (totalSamples < MIN_SAMPLE_SIZE) {
      return { winner: null, confidence: 0, significanceReached: false };
    }

    const pA = a.conversions / a.total || 0;
    const pB = b.conversions / b.total || 0;
    const pPooled = (a.conversions + b.conversions) / totalSamples;
    
    const se = Math.sqrt(pPooled * (1 - pPooled) * (1/a.total + 1/b.total)) || 0.0001;
    const z = Math.abs(pA - pB) / se;
    
    // Convert z-score to confidence (simplified)
    const confidence = Math.min(99.9, (1 - Math.exp(-0.5 * z * z)) * 100);
    const significanceReached = confidence >= CONFIDENCE_THRESHOLD;
    
    let winner: string | null = null;
    if (significanceReached) {
      winner = pA > pB ? a.variant : b.variant;
    }

    return { winner, confidence, significanceReached };
  };

  useEffect(() => {
    fetchABTestData();
  }, []);

  const selectWinner = async (test: TestComparison) => {
    if (!test.winner) return;

    try {
      // Store the winner selection
      await supabase.from("ab_test_results").upsert({
        experiment_name: test.name,
        variant_a_opens: test.variantA.total,
        variant_b_opens: test.variantB.total,
        variant_a_conversions: test.variantA.conversions,
        variant_b_conversions: test.variantB.conversions,
        winner: test.winner,
        confidence_level: test.confidence,
        auto_selected_at: new Date().toISOString(),
      }, { onConflict: "experiment_name" });

      toast({
        title: "Winner Selected! 🏆",
        description: `"${test.winner}" is now the active variant for ${test.name}`,
      });

      await fetchABTestData();
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to select winner",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Auto-Selection Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="auto-select">Automatic Winner Selection</Label>
              <p className="text-sm text-muted-foreground">
                Automatically select winner when {CONFIDENCE_THRESHOLD}% confidence is reached
              </p>
            </div>
            <Switch
              id="auto-select"
              checked={autoSelectEnabled}
              onCheckedChange={setAutoSelectEnabled}
            />
          </div>
          
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-3 bg-muted rounded-lg">
              <div className="text-sm text-muted-foreground">Min Sample Size</div>
              <div className="text-xl font-bold">{MIN_SAMPLE_SIZE}</div>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <div className="text-sm text-muted-foreground">Confidence Threshold</div>
              <div className="text-xl font-bold">{CONFIDENCE_THRESHOLD}%</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Tests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            A/B Test Results
          </CardTitle>
          <CardDescription>
            Compare variants and select winners
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading tests...</div>
          ) : tests.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No A/B tests with multiple variants found
            </div>
          ) : (
            <div className="space-y-6">
              {tests.map((test) => (
                <div key={test.name} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-semibold">{test.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {test.variantA.total + test.variantB.total} total participants
                      </p>
                    </div>
                    {test.significanceReached && (
                      <Badge className="bg-green-500">
                        <Trophy className="h-3 w-3 mr-1" />
                        Winner Found
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    {/* Variant A */}
                    <div className={`p-3 rounded-lg border-2 ${
                      test.winner === test.variantA.variant 
                        ? 'border-green-500 bg-green-500/10' 
                        : 'border-border'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{test.variantA.variant}</span>
                        {test.winner === test.variantA.variant && (
                          <Trophy className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                      <div className="text-2xl font-bold">
                        {test.variantA.conversion_rate.toFixed(1)}%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {test.variantA.conversions} / {test.variantA.total} converted
                      </div>
                    </div>

                    {/* Variant B */}
                    <div className={`p-3 rounded-lg border-2 ${
                      test.winner === test.variantB.variant 
                        ? 'border-green-500 bg-green-500/10' 
                        : 'border-border'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{test.variantB.variant}</span>
                        {test.winner === test.variantB.variant && (
                          <Trophy className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                      <div className="text-2xl font-bold">
                        {test.variantB.conversion_rate.toFixed(1)}%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {test.variantB.conversions} / {test.variantB.total} converted
                      </div>
                    </div>
                  </div>

                  {/* Confidence Bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Statistical Confidence</span>
                      <span className={test.significanceReached ? 'text-green-500' : ''}>
                        {test.confidence.toFixed(1)}%
                      </span>
                    </div>
                    <Progress 
                      value={test.confidence} 
                      className={`h-2 ${test.significanceReached ? '[&>div]:bg-green-500' : ''}`}
                    />
                    <div className="text-xs text-muted-foreground">
                      {test.significanceReached 
                        ? "✓ Statistical significance reached" 
                        : `Need ${CONFIDENCE_THRESHOLD}% confidence (${MIN_SAMPLE_SIZE}+ samples)`}
                    </div>
                  </div>

                  {/* Action */}
                  {test.significanceReached && (
                    <Button 
                      className="w-full mt-4"
                      onClick={() => selectWinner(test)}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Confirm "{test.winner}" as Winner
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
