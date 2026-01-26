import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  TrendingUp, 
  TrendingDown,
  Users,
  Target,
  CheckCircle,
  RefreshCw,
  ArrowRight,
  Percent
} from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend
} from "recharts";

interface SegmentConversion {
  segment: string;
  total: number;
  converted: number;
  rate: number;
  trend: "up" | "down" | "flat";
}

interface DailyConversion {
  date: string;
  opened_not_clicked: number;
  clicked_not_converted: number;
  cold_lead: number;
  direct: number;
}

const SEGMENT_LABELS: Record<string, string> = {
  opened_not_clicked: "Opened Not Clicked",
  clicked_not_converted: "Clicked Not Converted",
  engaged_not_active: "Engaged Not Active",
  cold_lead: "Cold Leads",
  direct: "Direct Signups",
};

const SEGMENT_COLORS: Record<string, string> = {
  opened_not_clicked: "#3b82f6",
  clicked_not_converted: "#8b5cf6",
  engaged_not_active: "#f59e0b",
  cold_lead: "#64748b",
  direct: "#10b981",
};

export default function ConversionRatesDashboard() {
  const [conversions, setConversions] = useState<SegmentConversion[]>([]);
  const [dailyData, setDailyData] = useState<DailyConversion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalLeads, setTotalLeads] = useState(0);
  const [totalConverted, setTotalConverted] = useState(0);

  const fetchConversionData = async () => {
    setIsLoading(true);
    try {
      // Get all segments with their conversion status
      const { data: segments, error } = await supabase
        .from("lead_behavior_segments")
        .select("segment, status, converted_at, created_at");

      if (error) throw error;

      // Calculate conversions by segment
      const segmentCounts: Record<string, { total: number; converted: number }> = {};
      
      segments?.forEach((seg) => {
        const segmentKey = seg.segment || "direct";
        if (!segmentCounts[segmentKey]) {
          segmentCounts[segmentKey] = { total: 0, converted: 0 };
        }
        segmentCounts[segmentKey].total++;
        if (seg.status === "converted") {
          segmentCounts[segmentKey].converted++;
        }
      });

      const conversionData: SegmentConversion[] = Object.entries(segmentCounts).map(
        ([segment, counts]) => ({
          segment,
          total: counts.total,
          converted: counts.converted,
          rate: counts.total > 0 ? (counts.converted / counts.total) * 100 : 0,
          trend: counts.converted > 0 ? "up" : "flat",
        })
      );

      // Sort by conversion rate
      conversionData.sort((a, b) => b.rate - a.rate);

      setConversions(conversionData);
      setTotalLeads(segments?.length || 0);
      setTotalConverted(segments?.filter((s) => s.status === "converted").length || 0);

      // Calculate daily conversions for last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const dailyConversions: Record<string, Record<string, number>> = {};
      
      segments?.forEach((seg) => {
        if (seg.converted_at) {
          const date = new Date(seg.converted_at).toISOString().split("T")[0];
          if (!dailyConversions[date]) {
            dailyConversions[date] = {};
          }
          const segmentKey = seg.segment || "direct";
          dailyConversions[date][segmentKey] = (dailyConversions[date][segmentKey] || 0) + 1;
        }
      });

      // Build daily data array
      const days: DailyConversion[] = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split("T")[0];
        const dayData = dailyConversions[dateStr] || {};
        
        days.push({
          date: date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
          opened_not_clicked: dayData.opened_not_clicked || 0,
          clicked_not_converted: dayData.clicked_not_converted || 0,
          cold_lead: dayData.cold_lead || 0,
          direct: dayData.direct || 0,
        });
      }
      
      setDailyData(days);

    } catch (error) {
      console.error("Error fetching conversion data:", error);
      toast.error("Failed to load conversion data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConversionData();
  }, []);

  const overallRate = totalLeads > 0 ? (totalConverted / totalLeads) * 100 : 0;

  const chartData = conversions.map((c) => ({
    name: SEGMENT_LABELS[c.segment] || c.segment,
    segment: c.segment,
    total: c.total,
    converted: c.converted,
    rate: Math.round(c.rate * 10) / 10,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Conversion Rates by Segment
          </h3>
          <p className="text-sm text-muted-foreground">
            Track how segmented leads convert to signups
          </p>
        </div>
        <Button 
          onClick={fetchConversionData} 
          variant="outline" 
          size="sm"
          disabled={isLoading}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Users className="w-4 h-4" />
              <span className="text-xs">Total Leads</span>
            </div>
            <p className="text-3xl font-bold">{totalLeads}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <CheckCircle className="w-4 h-4" />
              <span className="text-xs">Converted</span>
            </div>
            <p className="text-3xl font-bold text-emerald-400">{totalConverted}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Percent className="w-4 h-4" />
              <span className="text-xs">Overall Rate</span>
            </div>
            <p className="text-3xl font-bold text-primary">{overallRate.toFixed(1)}%</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <TrendingUp className="w-4 h-4" />
              <span className="text-xs">Best Segment</span>
            </div>
            <p className="text-lg font-bold truncate">
              {conversions[0] ? SEGMENT_LABELS[conversions[0].segment] || conversions[0].segment : "N/A"}
            </p>
            {conversions[0] && (
              <Badge variant="outline" className="text-xs mt-1">
                {conversions[0].rate.toFixed(1)}% rate
              </Badge>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Conversion by Segment Chart */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Conversion by Segment</CardTitle>
            <CardDescription>Total leads vs converted per segment</CardDescription>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis type="number" stroke="#888" fontSize={12} />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      stroke="#888" 
                      fontSize={10}
                      width={100}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1a1a2e', 
                        border: '1px solid #333',
                        borderRadius: '8px'
                      }}
                      formatter={(value: number, name: string) => [
                        value,
                        name === "total" ? "Total Leads" : "Converted"
                      ]}
                    />
                    <Bar dataKey="total" fill="#64748b" name="total" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="converted" fill="#10b981" name="converted" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No conversion data yet
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Daily Conversions (7 Days)</CardTitle>
            <CardDescription>Conversion trend by segment</CardDescription>
          </CardHeader>
          <CardContent>
            {dailyData.some(d => d.opened_not_clicked + d.clicked_not_converted + d.cold_lead + d.direct > 0) ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="date" stroke="#888" fontSize={10} />
                    <YAxis stroke="#888" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1a1a2e', 
                        border: '1px solid #333',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="opened_not_clicked" 
                      stroke={SEGMENT_COLORS.opened_not_clicked} 
                      name="Opened Not Clicked"
                      strokeWidth={2}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="clicked_not_converted" 
                      stroke={SEGMENT_COLORS.clicked_not_converted} 
                      name="Clicked Not Converted"
                      strokeWidth={2}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="direct" 
                      stroke={SEGMENT_COLORS.direct} 
                      name="Direct"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No daily conversion data yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Segment Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle>Segment Performance</CardTitle>
          <CardDescription>Detailed breakdown by behavioral segment</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {conversions.map((conv, idx) => (
              <motion.div
                key={conv.segment}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 border border-border/50"
              >
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: SEGMENT_COLORS[conv.segment] || "#888" }}
                />
                <div className="flex-1">
                  <p className="font-medium">{SEGMENT_LABELS[conv.segment] || conv.segment}</p>
                  <p className="text-xs text-muted-foreground">
                    {conv.converted} of {conv.total} converted
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold">{conv.rate.toFixed(1)}%</span>
                    {conv.trend === "up" && <TrendingUp className="w-4 h-4 text-emerald-400" />}
                    {conv.trend === "down" && <TrendingDown className="w-4 h-4 text-rose-400" />}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
              </motion.div>
            ))}
            {conversions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No segment data available yet. Run behavioral segmentation to generate data.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
