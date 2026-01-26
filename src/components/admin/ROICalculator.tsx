import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Target,
  Calculator,
  Sparkles,
  ArrowRight,
  Info
} from "lucide-react";
import { motion } from "framer-motion";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from "recharts";
import { supabase } from "@/integrations/supabase/client";

interface SegmentMetrics {
  segment: string;
  leads: number;
  conversions: number;
  conversionRate: number;
}

const SEGMENT_LABELS: Record<string, string> = {
  opened_not_clicked: "Opened, Didn't Click",
  clicked_not_converted: "Clicked, Didn't Convert",
  engaged_not_active: "Engaged, Not Active",
  cold_lead: "Cold Leads",
  direct: "Direct Signups",
};

const SEGMENT_COLORS: Record<string, string> = {
  opened_not_clicked: "#f59e0b",
  clicked_not_converted: "#8b5cf6",
  engaged_not_active: "#3b82f6",
  cold_lead: "#6b7280",
  direct: "#10b981",
};

export default function ROICalculator() {
  const [segmentData, setSegmentData] = useState<SegmentMetrics[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Calculator inputs
  const [averageCustomerValue, setAverageCustomerValue] = useState(2500);
  const [monthlyLeadVolume, setMonthlyLeadVolume] = useState(100);
  const [improvedConversionBoost, setImprovedConversionBoost] = useState(25);

  useEffect(() => {
    fetchSegmentData();
  }, []);

  const fetchSegmentData = async () => {
    setIsLoading(true);
    try {
      const { data: segments } = await supabase
        .from("lead_behavior_segments")
        .select("segment, converted_at");

      if (segments) {
        const segmentMap = new Map<string, { total: number; converted: number }>();
        
        segments.forEach(s => {
          const existing = segmentMap.get(s.segment) || { total: 0, converted: 0 };
          existing.total++;
          if (s.converted_at) existing.converted++;
          segmentMap.set(s.segment, existing);
        });

        const metrics: SegmentMetrics[] = Array.from(segmentMap.entries()).map(([segment, data]) => ({
          segment,
          leads: data.total,
          conversions: data.converted,
          conversionRate: data.total > 0 ? (data.converted / data.total) * 100 : 0,
        }));

        setSegmentData(metrics);
      }
    } catch (error) {
      console.error("Error fetching segment data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate ROI metrics
  const totalLeads = segmentData.reduce((sum, s) => sum + s.leads, 0);
  const totalConversions = segmentData.reduce((sum, s) => sum + s.conversions, 0);
  const currentConversionRate = totalLeads > 0 ? (totalConversions / totalLeads) * 100 : 0;
  
  // Current revenue
  const currentMonthlyConversions = (monthlyLeadVolume * currentConversionRate) / 100;
  const currentMonthlyRevenue = currentMonthlyConversions * averageCustomerValue;
  
  // Projected with improvements
  const improvedConversionRate = Math.min(currentConversionRate * (1 + improvedConversionBoost / 100), 100);
  const projectedMonthlyConversions = (monthlyLeadVolume * improvedConversionRate) / 100;
  const projectedMonthlyRevenue = projectedMonthlyConversions * averageCustomerValue;
  
  // ROI calculations
  const additionalRevenue = projectedMonthlyRevenue - currentMonthlyRevenue;
  const annualImpact = additionalRevenue * 12;

  // Chart data for segment comparison
  const chartData = segmentData.map(s => ({
    name: SEGMENT_LABELS[s.segment] || s.segment,
    value: s.conversionRate,
    revenue: (s.leads * s.conversionRate / 100) * averageCustomerValue,
    color: SEGMENT_COLORS[s.segment] || "#888",
  }));

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);

  return (
    <div className="space-y-6">
      {/* Calculator Inputs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-primary" />
            ROI Calculator Settings
          </CardTitle>
          <CardDescription>Adjust values to see revenue impact</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Average Customer Value
              </Label>
              <Input
                type="number"
                value={averageCustomerValue}
                onChange={(e) => setAverageCustomerValue(Number(e.target.value))}
                className="text-lg font-semibold"
              />
              <p className="text-xs text-muted-foreground">Lifetime value per customer</p>
            </div>

            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Monthly Lead Volume
              </Label>
              <Input
                type="number"
                value={monthlyLeadVolume}
                onChange={(e) => setMonthlyLeadVolume(Number(e.target.value))}
                className="text-lg font-semibold"
              />
              <p className="text-xs text-muted-foreground">Expected leads per month</p>
            </div>

            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Conversion Improvement: {improvedConversionBoost}%
              </Label>
              <Slider
                value={[improvedConversionBoost]}
                onValueChange={([value]) => setImprovedConversionBoost(value)}
                min={0}
                max={100}
                step={5}
                className="mt-2"
              />
              <p className="text-xs text-muted-foreground">Expected improvement from automation</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ROI Summary Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border-blue-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-muted-foreground">Current Rate</span>
              </div>
              <p className="text-3xl font-bold text-foreground">{currentConversionRate.toFixed(1)}%</p>
              <p className="text-xs text-muted-foreground mt-1">
                {totalConversions} of {totalLeads} leads
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-amber-400" />
                <span className="text-sm text-muted-foreground">Current Monthly</span>
              </div>
              <p className="text-3xl font-bold text-foreground">{formatCurrency(currentMonthlyRevenue)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {currentMonthlyConversions.toFixed(1)} conversions
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span className="text-sm text-muted-foreground">Projected Monthly</span>
              </div>
              <p className="text-3xl font-bold text-foreground">{formatCurrency(projectedMonthlyRevenue)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {improvedConversionRate.toFixed(1)}% rate
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-gradient-to-br from-violet-500/10 to-purple-500/10 border-violet-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-violet-400" />
                <span className="text-sm text-muted-foreground">Annual Impact</span>
              </div>
              <p className="text-3xl font-bold text-emerald-400">+{formatCurrency(annualImpact)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                +{formatCurrency(additionalRevenue)}/month
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Visual Comparison */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Before/After Comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Comparison</CardTitle>
            <CardDescription>Current vs projected with behavioral automation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Current */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Current</span>
                  <span className="text-lg font-bold">{formatCurrency(currentMonthlyRevenue)}</span>
                </div>
                <div className="h-8 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: projectedMonthlyRevenue > 0 ? `${(currentMonthlyRevenue / projectedMonthlyRevenue) * 100}%` : "0%" }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
              </div>

              {/* Arrow */}
              <div className="flex items-center justify-center">
                <ArrowRight className="w-6 h-6 text-muted-foreground animate-pulse" />
              </div>

              {/* Projected */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium flex items-center gap-2">
                    Projected
                    <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                      +{improvedConversionBoost}%
                    </Badge>
                  </span>
                  <span className="text-lg font-bold text-emerald-400">{formatCurrency(projectedMonthlyRevenue)}</span>
                </div>
                <div className="h-8 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                  />
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="mt-6 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-emerald-400">
                    Potential revenue increase: {formatCurrency(additionalRevenue)}/month
                  </p>
                  <p className="text-muted-foreground mt-1">
                    By improving conversion rates with behavioral email automation, you could generate 
                    an additional <strong className="text-foreground">{formatCurrency(annualImpact)}</strong> annually.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Segment Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue by Segment</CardTitle>
            <CardDescription>Conversion rates and estimated revenue per segment</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : chartData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis type="number" stroke="#888" fontSize={12} tickFormatter={(v) => `${v.toFixed(0)}%`} />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      stroke="#888" 
                      fontSize={11}
                      width={140}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1a1a2e', 
                        border: '1px solid #333',
                        borderRadius: '8px'
                      }}
                      formatter={(value: number, name: string) => [
                        name === "value" ? `${value.toFixed(1)}%` : formatCurrency(value),
                        name === "value" ? "Conversion Rate" : "Est. Revenue"
                      ]}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <p>No segment data available yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
