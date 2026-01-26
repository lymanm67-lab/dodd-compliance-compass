import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  ArrowLeft, 
  ArrowDown,
  TrendingUp, 
  TrendingDown,
  Users,
  Mail,
  ClipboardCheck,
  UserPlus,
  RefreshCw,
  AlertCircle,
  Percent
} from "lucide-react";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  Funnel,
  FunnelChart,
  LabelList,
  Cell
} from "recharts";
import { format, subDays, startOfDay, endOfDay } from "date-fns";

interface FunnelMetrics {
  adLandingVisits: number;
  emailCaptures: number;
  snapshotStarts: number;
  snapshotCompletions: number;
  signups: number;
}

interface DailyFunnelData {
  date: string;
  adLanding: number;
  emailCapture: number;
  snapshotStart: number;
  signup: number;
}

const FUNNEL_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(217, 91%, 60%)",
  "hsl(142, 76%, 36%)",
];

export default function AdminFunnelDashboard() {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<FunnelMetrics>({
    adLandingVisits: 0,
    emailCaptures: 0,
    snapshotStarts: 0,
    snapshotCompletions: 0,
    signups: 0,
  });
  const [dailyData, setDailyData] = useState<DailyFunnelData[]>([]);
  const [dateRange, setDateRange] = useState(30); // days

  useEffect(() => {
    fetchFunnelData();
  }, [dateRange]);

  const fetchFunnelData = async () => {
    try {
      setLoading(true);
      const endDate = endOfDay(new Date());
      const startDate = startOfDay(subDays(new Date(), dateRange));

      // Fetch AB experiment data for funnel tracking
      const { data: abData, error: abError } = await supabase
        .from("ab_experiments")
        .select("*")
        .gte("created_at", startDate.toISOString())
        .lte("created_at", endDate.toISOString());

      if (abError) throw abError;

      // Fetch email captures from consultation_followups
      const { data: emailData, error: emailError } = await supabase
        .from("consultation_followups")
        .select("*")
        .gte("created_at", startDate.toISOString())
        .lte("created_at", endDate.toISOString());

      if (emailError) throw emailError;

      // Fetch snapshot results
      const { data: snapshotData, error: snapshotError } = await supabase
        .from("snapshot_results")
        .select("*")
        .gte("created_at", startDate.toISOString())
        .lte("created_at", endDate.toISOString());

      if (snapshotError) throw snapshotError;

      // Calculate metrics
      const experiments = abData || [];
      const adLandingVisits = experiments.filter(e => 
        e.experiment_name === "hero_copy_v1" && 
        (e.utm_source || e.utm_medium === "cpc")
      ).length;
      
      const snapshotStarts = experiments.filter(e => 
        e.conversion_type === "snapshot_start"
      ).length;
      
      const signups = experiments.filter(e => 
        e.conversion_type === "signup" || e.conversion_type === "login"
      ).length;

      const emailCaptures = (emailData || []).filter(e => 
        e.primary_need?.includes("ad_lander") || e.primary_need?.includes("lead")
      ).length;

      const snapshotCompletions = (snapshotData || []).length;

      setMetrics({
        adLandingVisits: Math.max(adLandingVisits, emailCaptures + snapshotStarts + signups), // Estimate if no direct tracking
        emailCaptures,
        snapshotStarts: Math.max(snapshotStarts, snapshotCompletions),
        snapshotCompletions,
        signups,
      });

      // Generate daily data
      const daily: DailyFunnelData[] = [];
      for (let i = dateRange - 1; i >= 0; i--) {
        const date = subDays(new Date(), i);
        const dateStr = format(date, "yyyy-MM-dd");
        
        const dayExperiments = experiments.filter(e => 
          format(new Date(e.created_at), "yyyy-MM-dd") === dateStr
        );
        
        const dayEmails = (emailData || []).filter(e => 
          format(new Date(e.created_at), "yyyy-MM-dd") === dateStr
        );

        daily.push({
          date: format(date, "MMM d"),
          adLanding: dayExperiments.filter(e => e.experiment_name === "hero_copy_v1").length,
          emailCapture: dayEmails.length,
          snapshotStart: dayExperiments.filter(e => e.conversion_type === "snapshot_start").length,
          signup: dayExperiments.filter(e => e.conversion_type === "signup").length,
        });
      }
      setDailyData(daily);

    } catch (error: any) {
      console.error("Error fetching funnel data:", error);
      toast.error("Failed to load funnel data");
    } finally {
      setLoading(false);
    }
  };

  const conversionRates = useMemo(() => {
    const { adLandingVisits, emailCaptures, snapshotStarts, signups } = metrics;
    
    return {
      landingToEmail: adLandingVisits > 0 ? (emailCaptures / adLandingVisits * 100) : 0,
      emailToSnapshot: emailCaptures > 0 ? (snapshotStarts / emailCaptures * 100) : 0,
      landingToSnapshot: adLandingVisits > 0 ? (snapshotStarts / adLandingVisits * 100) : 0,
      snapshotToSignup: snapshotStarts > 0 ? (signups / snapshotStarts * 100) : 0,
      overallConversion: adLandingVisits > 0 ? (signups / adLandingVisits * 100) : 0,
    };
  }, [metrics]);

  const funnelData = useMemo(() => [
    { name: "Ad Landing Visits", value: metrics.adLandingVisits, fill: FUNNEL_COLORS[0] },
    { name: "Email Captures", value: metrics.emailCaptures, fill: FUNNEL_COLORS[1] },
    { name: "Snapshot Starts", value: metrics.snapshotStarts, fill: FUNNEL_COLORS[2] },
    { name: "Signups", value: metrics.signups, fill: FUNNEL_COLORS[3] },
  ], [metrics]);

  const FunnelStep = ({ 
    title, 
    count, 
    icon: Icon, 
    conversionRate, 
    dropOff,
    color,
    isLast = false 
  }: { 
    title: string; 
    count: number; 
    icon: any; 
    conversionRate?: number;
    dropOff?: number;
    color: string;
    isLast?: boolean;
  }) => (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`p-6 rounded-xl border-2 ${color} bg-card`}
      >
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color.replace('border', 'bg').replace('-500', '-500/20')}`}>
            <Icon className={`h-6 w-6 ${color.replace('border', 'text')}`} />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <p className="text-3xl font-bold text-foreground">{count.toLocaleString()}</p>
          </div>
          {conversionRate !== undefined && (
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Conversion</p>
              <p className={`text-xl font-bold ${conversionRate >= 10 ? 'text-green-500' : conversionRate >= 5 ? 'text-yellow-500' : 'text-red-500'}`}>
                {conversionRate.toFixed(1)}%
              </p>
            </div>
          )}
        </div>
      </motion.div>
      
      {!isLast && (
        <div className="flex flex-col items-center py-4">
          <ArrowDown className="h-6 w-6 text-muted-foreground" />
          {dropOff !== undefined && dropOff > 0 && (
            <Badge variant="outline" className="mt-1 text-red-500 border-red-500/50">
              -{dropOff.toFixed(0)}% drop-off
            </Badge>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <Link to="/admin" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
                <ArrowLeft className="h-4 w-4" />
                Back to Admin
              </Link>
              <h1 className="font-display text-3xl font-bold text-foreground">
                Conversion Funnel
              </h1>
              <p className="text-muted-foreground mt-1">
                Track visitor journey from ad landing to signup
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant={dateRange === 7 ? "default" : "outline"}
                onClick={() => setDateRange(7)}
              >
                7 Days
              </Button>
              <Button
                variant={dateRange === 30 ? "default" : "outline"}
                onClick={() => setDateRange(30)}
              >
                30 Days
              </Button>
              <Button
                variant={dateRange === 90 ? "default" : "outline"}
                onClick={() => setDateRange(90)}
              >
                90 Days
              </Button>
              <Button variant="outline" onClick={fetchFunnelData} disabled={loading}>
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
              <p className="text-muted-foreground mt-4">Loading funnel data...</p>
            </div>
          ) : (
            <>
              {/* Overall Conversion Rate */}
              <Card className="mb-8 border-primary/50 bg-gradient-to-r from-primary/5 to-transparent">
                <CardContent className="py-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                        <TrendingUp className="h-7 w-7 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Overall Conversion Rate</p>
                        <p className="text-4xl font-bold text-foreground">
                          {conversionRates.overallConversion.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-2xl font-bold">{metrics.adLandingVisits}</p>
                        <p className="text-xs text-muted-foreground">Visitors</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-2xl font-bold">{metrics.emailCaptures}</p>
                        <p className="text-xs text-muted-foreground">Emails</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-2xl font-bold">{metrics.snapshotStarts}</p>
                        <p className="text-xs text-muted-foreground">Snapshots</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-2xl font-bold">{metrics.signups}</p>
                        <p className="text-xs text-muted-foreground">Signups</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid lg:grid-cols-2 gap-8 mb-8">
                {/* Visual Funnel */}
                <Card>
                  <CardHeader>
                    <CardTitle>Funnel Visualization</CardTitle>
                    <CardDescription>Step-by-step conversion flow</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-0">
                    <FunnelStep
                      title="Ad Landing Visits"
                      count={metrics.adLandingVisits}
                      icon={Users}
                      color="border-primary"
                    />
                    <FunnelStep
                      title="Email Captures"
                      count={metrics.emailCaptures}
                      icon={Mail}
                      conversionRate={conversionRates.landingToEmail}
                      dropOff={100 - conversionRates.landingToEmail}
                      color="border-accent"
                    />
                    <FunnelStep
                      title="Snapshot Starts"
                      count={metrics.snapshotStarts}
                      icon={ClipboardCheck}
                      conversionRate={conversionRates.landingToSnapshot}
                      dropOff={conversionRates.landingToEmail - conversionRates.landingToSnapshot}
                      color="border-blue-500"
                    />
                    <FunnelStep
                      title="Signups"
                      count={metrics.signups}
                      icon={UserPlus}
                      conversionRate={conversionRates.overallConversion}
                      dropOff={conversionRates.landingToSnapshot - conversionRates.overallConversion}
                      color="border-green-500"
                      isLast
                    />
                  </CardContent>
                </Card>

                {/* Conversion Rate Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle>Conversion Rate Analysis</CardTitle>
                    <CardDescription>Step-by-step conversion metrics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="p-4 rounded-lg bg-muted/50 border">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">Landing → Email</span>
                          <span className={`font-bold ${conversionRates.landingToEmail >= 10 ? 'text-green-500' : 'text-yellow-500'}`}>
                            {conversionRates.landingToEmail.toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-accent h-2 rounded-full transition-all"
                            style={{ width: `${Math.min(conversionRates.landingToEmail, 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          {conversionRates.landingToEmail < 5 && "⚠️ Consider improving lead magnet visibility"}
                          {conversionRates.landingToEmail >= 5 && conversionRates.landingToEmail < 15 && "✓ Good - room for optimization"}
                          {conversionRates.landingToEmail >= 15 && "🎉 Excellent email capture rate!"}
                        </p>
                      </div>

                      <div className="p-4 rounded-lg bg-muted/50 border">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">Landing → Snapshot</span>
                          <span className={`font-bold ${conversionRates.landingToSnapshot >= 20 ? 'text-green-500' : 'text-yellow-500'}`}>
                            {conversionRates.landingToSnapshot.toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full transition-all"
                            style={{ width: `${Math.min(conversionRates.landingToSnapshot, 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          {conversionRates.landingToSnapshot < 10 && "⚠️ CTA may need more prominence"}
                          {conversionRates.landingToSnapshot >= 10 && conversionRates.landingToSnapshot < 25 && "✓ Healthy snapshot engagement"}
                          {conversionRates.landingToSnapshot >= 25 && "🎉 Strong snapshot conversion!"}
                        </p>
                      </div>

                      <div className="p-4 rounded-lg bg-muted/50 border">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">Snapshot → Signup</span>
                          <span className={`font-bold ${conversionRates.snapshotToSignup >= 30 ? 'text-green-500' : 'text-yellow-500'}`}>
                            {conversionRates.snapshotToSignup.toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full transition-all"
                            style={{ width: `${Math.min(conversionRates.snapshotToSignup, 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          {conversionRates.snapshotToSignup < 15 && "⚠️ Post-snapshot signup flow needs work"}
                          {conversionRates.snapshotToSignup >= 15 && conversionRates.snapshotToSignup < 35 && "✓ Reasonable conversion from engaged users"}
                          {conversionRates.snapshotToSignup >= 35 && "🎉 Excellent post-snapshot conversion!"}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Daily Trend Chart */}
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>Daily Funnel Trends</CardTitle>
                  <CardDescription>Track daily performance across funnel stages</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={dailyData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis 
                          dataKey="date" 
                          className="text-xs"
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        />
                        <YAxis 
                          className="text-xs"
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Legend />
                        <Area 
                          type="monotone" 
                          dataKey="adLanding" 
                          name="Ad Landing"
                          stackId="1"
                          stroke="hsl(var(--primary))" 
                          fill="hsl(var(--primary))" 
                          fillOpacity={0.3}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="emailCapture" 
                          name="Email Capture"
                          stackId="2"
                          stroke="hsl(var(--accent))" 
                          fill="hsl(var(--accent))" 
                          fillOpacity={0.3}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="snapshotStart" 
                          name="Snapshot Start"
                          stackId="3"
                          stroke="hsl(217, 91%, 60%)" 
                          fill="hsl(217, 91%, 60%)" 
                          fillOpacity={0.3}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="signup" 
                          name="Signup"
                          stackId="4"
                          stroke="hsl(142, 76%, 36%)" 
                          fill="hsl(142, 76%, 36%)" 
                          fillOpacity={0.3}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-primary" />
                    Optimization Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {conversionRates.landingToEmail < 10 && (
                      <div className="p-4 rounded-lg border border-yellow-500/50 bg-yellow-500/5">
                        <h4 className="font-semibold text-foreground mb-2">Improve Email Capture</h4>
                        <p className="text-sm text-muted-foreground">
                          Move lead magnet higher on page, test different value propositions, or add exit-intent popup.
                        </p>
                      </div>
                    )}
                    {conversionRates.landingToSnapshot < 15 && (
                      <div className="p-4 rounded-lg border border-blue-500/50 bg-blue-500/5">
                        <h4 className="font-semibold text-foreground mb-2">Boost Snapshot CTA</h4>
                        <p className="text-sm text-muted-foreground">
                          Make primary CTA more prominent, add urgency messaging, or test button copy variations.
                        </p>
                      </div>
                    )}
                    {conversionRates.snapshotToSignup < 20 && (
                      <div className="p-4 rounded-lg border border-green-500/50 bg-green-500/5">
                        <h4 className="font-semibold text-foreground mb-2">Optimize Post-Snapshot</h4>
                        <p className="text-sm text-muted-foreground">
                          Improve results page, add clear next steps, or implement email follow-up sequence.
                        </p>
                      </div>
                    )}
                    {conversionRates.overallConversion >= 5 && (
                      <div className="p-4 rounded-lg border border-primary/50 bg-primary/5">
                        <h4 className="font-semibold text-foreground mb-2">🎉 Strong Performance</h4>
                        <p className="text-sm text-muted-foreground">
                          Your funnel is performing well! Consider scaling ad spend or testing new traffic sources.
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
