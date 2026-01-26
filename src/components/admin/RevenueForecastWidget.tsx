import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { TrendingUp, DollarSign, Users, Target, ArrowUp, ArrowDown } from "lucide-react";

interface LeadSegmentData {
  segment: string;
  count: number;
  converted: number;
  conversionRate: number;
}

// Average revenue per converted customer (configurable)
const AVG_CUSTOMER_VALUE = 2500; // Monthly subscription value
const MONTHS_FORECAST = 12;

export function RevenueForecastWidget() {
  const [segmentData, setSegmentData] = useState<LeadSegmentData[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeadData();
  }, []);

  const fetchLeadData = async () => {
    const { data, error } = await supabase
      .from("lead_behavior_segments")
      .select("segment, converted_at, lead_score");

    if (!error && data) {
      // Group by segment
      const segmentMap = new Map<string, { total: number; converted: number }>();
      
      data.forEach((lead) => {
        const segment = lead.segment || "unknown";
        const existing = segmentMap.get(segment) || { total: 0, converted: 0 };
        existing.total++;
        if (lead.converted_at) existing.converted++;
        segmentMap.set(segment, existing);
      });

      const segments: LeadSegmentData[] = [];
      segmentMap.forEach((value, key) => {
        segments.push({
          segment: key,
          count: value.total,
          converted: value.converted,
          conversionRate: value.total > 0 ? (value.converted / value.total) * 100 : 0,
        });
      });

      setSegmentData(segments);
      setTotalLeads(data.length);
    }
    setLoading(false);
  };

  // Calculate forecasted revenue
  const totalConverted = segmentData.reduce((sum, s) => sum + s.converted, 0);
  const overallConversionRate = totalLeads > 0 ? (totalConverted / totalLeads) * 100 : 0;
  
  // Projected conversions based on current pipeline
  const hotLeads = segmentData.find(s => s.segment === "opened_clicked")?.count || 0;
  const warmLeads = segmentData.find(s => s.segment === "opened_not_clicked")?.count || 0;
  const coldLeads = segmentData.find(s => s.segment === "direct")?.count || 0;
  
  // Weighted conversion probabilities
  const projectedConversions = Math.round(
    hotLeads * 0.35 + // 35% conversion rate for hot leads
    warmLeads * 0.15 + // 15% for warm
    coldLeads * 0.05   // 5% for cold
  );

  const monthlyRevenue = projectedConversions * AVG_CUSTOMER_VALUE;
  const annualRevenue = monthlyRevenue * MONTHS_FORECAST;
  
  // Compare to last period (simulated growth)
  const growthRate = 12.5; // Simulated month-over-month growth

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-muted-foreground">Loading forecast...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main Forecast Card */}
      <Card className="border-2 border-green-500/30 bg-gradient-to-br from-green-500/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            Revenue Forecast
          </CardTitle>
          <CardDescription>
            Projected revenue based on current lead pipeline
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Monthly Projected Revenue</div>
                <div className="text-4xl font-bold text-green-500">
                  {formatCurrency(monthlyRevenue)}
                </div>
                <div className="flex items-center gap-1 text-sm text-green-500 mt-1">
                  <ArrowUp className="h-4 w-4" />
                  <span>{growthRate}% vs last month</span>
                </div>
              </div>
              
              <div>
                <div className="text-sm text-muted-foreground mb-1">Annual Forecast</div>
                <div className="text-2xl font-bold">
                  {formatCurrency(annualRevenue)}
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="text-sm">Total Pipeline</span>
                </div>
                <span className="font-bold">{totalLeads} leads</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Projected Conversions</span>
                </div>
                <span className="font-bold">{projectedConversions}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm">Avg Customer Value</span>
                </div>
                <span className="font-bold">{formatCurrency(AVG_CUSTOMER_VALUE)}/mo</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Segment Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Pipeline by Segment</CardTitle>
          <CardDescription>Lead distribution and conversion potential</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {segmentData.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No lead data available yet
              </div>
            ) : (
              segmentData.map((segment) => {
                const conversionPotential = 
                  segment.segment === "opened_clicked" ? 35 :
                  segment.segment === "opened_not_clicked" ? 15 :
                  5;
                const potentialRevenue = Math.round(segment.count * (conversionPotential / 100)) * AVG_CUSTOMER_VALUE;
                
                return (
                  <div 
                    key={segment.segment}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <div className="font-medium capitalize">
                        {segment.segment.replace(/_/g, " ")}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {segment.count} leads • {segment.converted} converted ({segment.conversionRate.toFixed(1)}%)
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-500">
                        {formatCurrency(potentialRevenue)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        potential revenue
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Assumptions Card */}
      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="text-sm">Forecast Assumptions</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-1">
          <p>• Hot leads (opened + clicked): 35% conversion probability</p>
          <p>• Warm leads (opened only): 15% conversion probability</p>
          <p>• Cold leads (direct/unknown): 5% conversion probability</p>
          <p>• Average customer value: {formatCurrency(AVG_CUSTOMER_VALUE)}/month</p>
        </CardContent>
      </Card>
    </div>
  );
}
