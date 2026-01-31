import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { 
  Mail, 
  MousePointer, 
  Eye, 
  TrendingUp, 
  ArrowLeft,
  RefreshCw,
  Calendar,
  Target,
  LayoutTemplate,
  Star,
  Trophy,
  Clock,
  MapPin,
  Users,
  Megaphone,
  Percent,
  Shield,
  DollarSign,
  Zap,
  RotateCcw,
  PenSquare,
  Calculator,
  BellRing,
  Brain,
  Activity,
  Flame,
  Video
} from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import EmailTemplatePreview from "@/components/admin/EmailTemplatePreview";
import EmailTemplateEditor from "@/components/admin/EmailTemplateEditor";
import BehavioralSegmentsDashboard from "@/components/admin/BehavioralSegmentsDashboard";
import ConversionRatesDashboard from "@/components/admin/ConversionRatesDashboard";
import ROICalculator from "@/components/admin/ROICalculator";
import ConversionNotifications from "@/components/admin/ConversionNotifications";
import AdCopyGenerator from "@/components/admin/AdCopyGenerator";
import { LeadScoringSystem } from "@/components/admin/LeadScoringSystem";
import { ABTestAutoSelector } from "@/components/admin/ABTestAutoSelector";
import { CampaignScheduler } from "@/components/admin/CampaignScheduler";
import { MarketingPlanOverview } from "@/components/admin/MarketingPlanOverview";
import { EmailDeliverabilityMonitor } from "@/components/admin/EmailDeliverabilityMonitor";
import { RevenueForecastWidget } from "@/components/admin/RevenueForecastWidget";
import { LeadScoreEmailTriggers } from "@/components/admin/LeadScoreEmailTriggers";
import { AutoReminderSystem } from "@/components/admin/AutoReminderSystem";
import { PredictiveLeadScoring } from "@/components/admin/PredictiveLeadScoring";
import { LeadActivityTimeline } from "@/components/admin/LeadActivityTimeline";
import { DomainWarmupTracker } from "@/components/admin/DomainWarmupTracker";
import { WebinarCampaignManager } from "@/components/admin/WebinarCampaignManager";
import { WebinarRegistrationTracker } from "@/components/admin/WebinarRegistrationTracker";
import { WebinarFollowUpAutomation } from "@/components/admin/WebinarFollowUpAutomation";

interface EmailMetrics {
  totalSent: number;
  totalOpens: number;
  uniqueOpens: number;
  totalClicks: number;
  uniqueClicks: number;
  openRate: number;
  clickRate: number;
  clickToOpenRate: number;
}

interface CampaignData {
  campaign: string;
  opens: number;
  clicks: number;
  uniqueEmails: number;
}

interface SubjectVariantData {
  variant: string;
  opens: number;
  clicks: number;
  openRate: number;
  clickRate: number;
}

interface DailyData {
  date: string;
  opens: number;
  clicks: number;
}

const COLORS = ['#E07A5F', '#3D405B', '#81B29A', '#F2CC8F', '#5E81AC', '#BF616A'];

export default function AdminEmailAnalyticsPage() {
  const [timeRange, setTimeRange] = useState("7");
  const [metrics, setMetrics] = useState<EmailMetrics>({
    totalSent: 0,
    totalOpens: 0,
    uniqueOpens: 0,
    totalClicks: 0,
    uniqueClicks: 0,
    openRate: 0,
    clickRate: 0,
    clickToOpenRate: 0,
  });
  const [campaignData, setCampaignData] = useState<CampaignData[]>([]);
  const [subjectVariants, setSubjectVariants] = useState<SubjectVariantData[]>([]);
  const [dailyData, setDailyData] = useState<DailyData[]>([]);
  const [topLinks, setTopLinks] = useState<{ link_id: string; clicks: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    const days = parseInt(timeRange);
    const startDate = startOfDay(subDays(new Date(), days)).toISOString();
    const endDate = endOfDay(new Date()).toISOString();

    try {
      // Fetch opens
      const { data: opens } = await supabase
        .from("email_opens")
        .select("*")
        .gte("opened_at", startDate)
        .lte("opened_at", endDate);

      // Fetch clicks
      const { data: clicks } = await supabase
        .from("email_link_clicks")
        .select("*")
        .gte("clicked_at", startDate)
        .lte("clicked_at", endDate);

      // Fetch total sent (from consultation_followups)
      const { data: sent } = await supabase
        .from("consultation_followups")
        .select("*")
        .gte("created_at", startDate)
        .lte("created_at", endDate);

      const totalSent = sent?.length || 0;
      const totalOpens = opens?.length || 0;
      const uniqueOpenEmails = new Set(opens?.map(o => o.email) || []);
      const uniqueOpens = uniqueOpenEmails.size;
      const totalClicks = clicks?.length || 0;
      const uniqueClickEmails = new Set(clicks?.map(c => c.email) || []);
      const uniqueClicks = uniqueClickEmails.size;

      setMetrics({
        totalSent,
        totalOpens,
        uniqueOpens,
        totalClicks,
        uniqueClicks,
        openRate: totalSent > 0 ? (uniqueOpens / totalSent) * 100 : 0,
        clickRate: totalSent > 0 ? (uniqueClicks / totalSent) * 100 : 0,
        clickToOpenRate: uniqueOpens > 0 ? (uniqueClicks / uniqueOpens) * 100 : 0,
      });

      // Campaign breakdown
      const campaignMap = new Map<string, { opens: number; clicks: number; emails: Set<string> }>();
      opens?.forEach(o => {
        const existing = campaignMap.get(o.campaign) || { opens: 0, clicks: 0, emails: new Set() };
        existing.opens++;
        existing.emails.add(o.email);
        campaignMap.set(o.campaign, existing);
      });
      clicks?.forEach(c => {
        const existing = campaignMap.get(c.campaign || "unknown") || { opens: 0, clicks: 0, emails: new Set() };
        existing.clicks++;
        existing.emails.add(c.email);
        campaignMap.set(c.campaign || "unknown", existing);
      });
      setCampaignData(
        Array.from(campaignMap.entries())
          .map(([campaign, data]) => ({
            campaign: campaign.replace("followup_", "").replace(/_/g, " "),
            opens: data.opens,
            clicks: data.clicks,
            uniqueEmails: data.emails.size,
          }))
          .sort((a, b) => b.opens - a.opens)
          .slice(0, 10)
      );

      // Subject variant A/B testing data
      const variantMap = new Map<string, { opens: number; clicks: number; emails: Set<string> }>();
      opens?.filter(o => o.subject_variant).forEach(o => {
        const existing = variantMap.get(o.subject_variant!) || { opens: 0, clicks: 0, emails: new Set() };
        existing.opens++;
        existing.emails.add(o.email);
        variantMap.set(o.subject_variant!, existing);
      });
      clicks?.filter(c => c.subject_variant).forEach(c => {
        const existing = variantMap.get(c.subject_variant!) || { opens: 0, clicks: 0, emails: new Set() };
        existing.clicks++;
        variantMap.set(c.subject_variant!, existing);
      });
      setSubjectVariants(
        Array.from(variantMap.entries()).map(([variant, data]) => ({
          variant,
          opens: data.opens,
          clicks: data.clicks,
          openRate: data.emails.size > 0 ? (data.opens / data.emails.size) * 100 : 0,
          clickRate: data.opens > 0 ? (data.clicks / data.opens) * 100 : 0,
        }))
      );

      // Daily trend data
      const dailyMap = new Map<string, { opens: number; clicks: number }>();
      for (let i = days; i >= 0; i--) {
        const date = format(subDays(new Date(), i), "yyyy-MM-dd");
        dailyMap.set(date, { opens: 0, clicks: 0 });
      }
      opens?.forEach(o => {
        const date = format(new Date(o.opened_at), "yyyy-MM-dd");
        const existing = dailyMap.get(date);
        if (existing) existing.opens++;
      });
      clicks?.forEach(c => {
        const date = format(new Date(c.clicked_at), "yyyy-MM-dd");
        const existing = dailyMap.get(date);
        if (existing) existing.clicks++;
      });
      setDailyData(
        Array.from(dailyMap.entries()).map(([date, data]) => ({
          date: format(new Date(date), "MMM d"),
          ...data,
        }))
      );

      // Top clicked links
      const linkMap = new Map<string, number>();
      clicks?.forEach(c => {
        linkMap.set(c.link_id, (linkMap.get(c.link_id) || 0) + 1);
      });
      setTopLinks(
        Array.from(linkMap.entries())
          .map(([link_id, clicks]) => ({ link_id, clicks }))
          .sort((a, b) => b.clicks - a.clicks)
          .slice(0, 5)
      );

    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const metricCards = [
    { 
      label: "Emails Sent", 
      value: metrics.totalSent.toLocaleString(),
      icon: Mail,
      color: "from-blue-500/20 to-indigo-500/20",
      iconColor: "text-blue-400"
    },
    { 
      label: "Opens", 
      value: metrics.totalOpens.toLocaleString(),
      subValue: `${metrics.uniqueOpens} unique`,
      icon: Eye,
      color: "from-emerald-500/20 to-teal-500/20",
      iconColor: "text-emerald-400"
    },
    { 
      label: "Clicks", 
      value: metrics.totalClicks.toLocaleString(),
      subValue: `${metrics.uniqueClicks} unique`,
      icon: MousePointer,
      color: "from-violet-500/20 to-purple-500/20",
      iconColor: "text-violet-400"
    },
    { 
      label: "Open Rate", 
      value: `${metrics.openRate.toFixed(1)}%`,
      icon: TrendingUp,
      color: "from-amber-500/20 to-orange-500/20",
      iconColor: "text-amber-400"
    },
    { 
      label: "Click Rate", 
      value: `${metrics.clickRate.toFixed(1)}%`,
      icon: Target,
      color: "from-rose-500/20 to-pink-500/20",
      iconColor: "text-rose-400"
    },
    { 
      label: "Click-to-Open", 
      value: `${metrics.clickToOpenRate.toFixed(1)}%`,
      icon: MousePointer,
      color: "from-cyan-500/20 to-sky-500/20",
      iconColor: "text-cyan-400"
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to="/admin">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground whitespace-nowrap">Email Analytics</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">Track opens, clicks, and A/B tests</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[140px]">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="14">Last 14 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={fetchAnalytics} variant="outline" size="icon">
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {metricCards.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className={`bg-gradient-to-br ${metric.color} border-border/50`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <metric.icon className={`w-4 h-4 ${metric.iconColor}`} />
                    <span className="text-xs text-muted-foreground">{metric.label}</span>
                  </div>
                  <p className="text-2xl font-bold text-foreground">{metric.value}</p>
                  {metric.subValue && (
                    <p className="text-xs text-muted-foreground">{metric.subValue}</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Tabs defaultValue="plan" className="space-y-6">
          <TabsList className="flex-wrap h-auto gap-1">
            <TabsTrigger value="plan" className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              Marketing Plan
            </TabsTrigger>
            <TabsTrigger value="scoring" className="flex items-center gap-1">
              <Star className="w-3 h-3" />
              Lead Scoring
            </TabsTrigger>
            <TabsTrigger value="autoab" className="flex items-center gap-1">
              <Trophy className="w-3 h-3" />
              A/B Auto-Select
            </TabsTrigger>
            <TabsTrigger value="scheduler" className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Scheduler
            </TabsTrigger>
            <TabsTrigger value="trends">Daily Trends</TabsTrigger>
            <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
            <TabsTrigger value="abtest">A/B Testing</TabsTrigger>
            <TabsTrigger value="links">Top Links</TabsTrigger>
            <TabsTrigger value="segments" className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              Segments
            </TabsTrigger>
            <TabsTrigger value="conversions" className="flex items-center gap-1">
              <Percent className="w-3 h-3" />
              Conversions
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-1">
              <BellRing className="w-3 h-3" />
              Alerts
            </TabsTrigger>
            <TabsTrigger value="roi" className="flex items-center gap-1">
              <Calculator className="w-3 h-3" />
              ROI
            </TabsTrigger>
            <TabsTrigger value="templates" className="flex items-center gap-1">
              <LayoutTemplate className="w-3 h-3" />
              Templates
            </TabsTrigger>
            <TabsTrigger value="editor" className="flex items-center gap-1">
              <PenSquare className="w-3 h-3" />
              Editor
            </TabsTrigger>
            <TabsTrigger value="adcopy" className="flex items-center gap-1">
              <Megaphone className="w-3 h-3" />
              Ad Copy
            </TabsTrigger>
            <TabsTrigger value="deliverability" className="flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Deliverability
            </TabsTrigger>
            <TabsTrigger value="forecast" className="flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              Forecast
            </TabsTrigger>
            <TabsTrigger value="triggers" className="flex items-center gap-1">
              <Zap className="w-3 h-3" />
              Score Triggers
            </TabsTrigger>
            <TabsTrigger value="reminders" className="flex items-center gap-1">
              <RotateCcw className="w-3 h-3" />
              Auto-Remind
            </TabsTrigger>
            <TabsTrigger value="predictive" className="flex items-center gap-1">
              <Brain className="w-3 h-3" />
              Predictive
            </TabsTrigger>
            <TabsTrigger value="timeline" className="flex items-center gap-1">
              <Activity className="w-3 h-3" />
              Timeline
            </TabsTrigger>
            <TabsTrigger value="warmup" className="flex items-center gap-1">
              <Flame className="w-3 h-3" />
              Warmup
            </TabsTrigger>
            <TabsTrigger value="webinar-manage" className="flex items-center gap-1">
              <Video className="w-3 h-3" />
              Webinars
            </TabsTrigger>
            <TabsTrigger value="webinar-regs" className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              Registrations
            </TabsTrigger>
            <TabsTrigger value="webinar-followup" className="flex items-center gap-1">
              <Zap className="w-3 h-3" />
              Webinar Automation
            </TabsTrigger>
          </TabsList>

          {/* Marketing Plan Overview */}
          <TabsContent value="plan">
            <MarketingPlanOverview />
          </TabsContent>

          {/* Lead Scoring System */}
          <TabsContent value="scoring">
            <LeadScoringSystem />
          </TabsContent>

          {/* A/B Test Auto-Selector */}
          <TabsContent value="autoab">
            <ABTestAutoSelector />
          </TabsContent>

          {/* Campaign Scheduler */}
          <TabsContent value="scheduler">
            <CampaignScheduler />
          </TabsContent>

          {/* Daily Trends */}
          <TabsContent value="trends">
            <Card>
              <CardHeader>
                <CardTitle>Opens & Clicks Over Time</CardTitle>
                <CardDescription>Daily email engagement metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis dataKey="date" stroke="#888" fontSize={12} />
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
                        dataKey="opens" 
                        stroke="#10b981" 
                        strokeWidth={2}
                        dot={{ fill: '#10b981' }}
                        name="Opens"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="clicks" 
                        stroke="#8b5cf6" 
                        strokeWidth={2}
                        dot={{ fill: '#8b5cf6' }}
                        name="Clicks"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Campaigns */}
          <TabsContent value="campaigns">
            <Card>
              <CardHeader>
                <CardTitle>Campaign Performance</CardTitle>
                <CardDescription>Opens and clicks by email campaign</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={campaignData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis type="number" stroke="#888" fontSize={12} />
                      <YAxis 
                        dataKey="campaign" 
                        type="category" 
                        stroke="#888" 
                        fontSize={11}
                        width={120}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1a1a2e', 
                          border: '1px solid #333',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                      <Bar dataKey="opens" fill="#10b981" name="Opens" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="clicks" fill="#8b5cf6" name="Clicks" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* A/B Testing */}
          <TabsContent value="abtest">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Subject Line Variants</CardTitle>
                  <CardDescription>Compare A/B test performance</CardDescription>
                </CardHeader>
                <CardContent>
                  {subjectVariants.length > 0 ? (
                    <div className="space-y-4">
                      {subjectVariants.map((variant, idx) => (
                        <div 
                          key={variant.variant}
                          className="p-4 rounded-lg bg-muted/50 border border-border/50"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium capitalize">{variant.variant}</span>
                            {idx === 0 && subjectVariants.length > 1 && (
                              <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                                Winner
                              </Badge>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Opens:</span>
                              <span className="ml-2 font-medium">{variant.opens}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Clicks:</span>
                              <span className="ml-2 font-medium">{variant.clicks}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Open Rate:</span>
                              <span className="ml-2 font-medium">{variant.openRate.toFixed(1)}%</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Click Rate:</span>
                              <span className="ml-2 font-medium">{variant.clickRate.toFixed(1)}%</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No A/B test data yet</p>
                      <p className="text-sm">Subject line variants will appear here</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Opens by Variant</CardTitle>
                  <CardDescription>Distribution of email opens</CardDescription>
                </CardHeader>
                <CardContent>
                  {subjectVariants.length > 0 ? (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={subjectVariants}
                            dataKey="opens"
                            nameKey="variant"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            label={({ variant, opens }) => `${variant}: ${opens}`}
                          >
                            {subjectVariants.map((_, idx) => (
                              <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-64 flex items-center justify-center text-muted-foreground">
                      No data to display
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Top Links */}
          <TabsContent value="links">
            <Card>
              <CardHeader>
                <CardTitle>Most Clicked Links</CardTitle>
                <CardDescription>Track which CTAs perform best</CardDescription>
              </CardHeader>
              <CardContent>
                {topLinks.length > 0 ? (
                  <div className="space-y-3">
                    {topLinks.map((link, idx) => (
                      <div 
                        key={link.link_id}
                        className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border/50"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br ${
                            idx === 0 ? 'from-amber-500/20 to-orange-500/20 text-amber-400' :
                            idx === 1 ? 'from-slate-500/20 to-gray-500/20 text-slate-400' :
                            'from-amber-700/20 to-orange-700/20 text-amber-600'
                          }`}>
                            {idx + 1}
                          </div>
                          <span className="font-medium capitalize">
                            {link.link_id.replace(/_/g, " ")}
                          </span>
                        </div>
                        <Badge variant="outline" className="font-mono">
                          {link.clicks} clicks
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <MousePointer className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No click data yet</p>
                    <p className="text-sm">Link clicks will be tracked here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Behavioral Segments */}
          <TabsContent value="segments">
            <BehavioralSegmentsDashboard />
          </TabsContent>

          {/* Conversion Rates */}
          <TabsContent value="conversions">
            <ConversionRatesDashboard />
          </TabsContent>

          {/* Email Templates Preview */}
          <TabsContent value="templates">
            <EmailTemplatePreview />
          </TabsContent>

          {/* Email Template Editor */}
          <TabsContent value="editor">
            <EmailTemplateEditor />
          </TabsContent>

          {/* Conversion Notifications */}
          <TabsContent value="notifications">
            <ConversionNotifications />
          </TabsContent>

          {/* ROI Calculator */}
          <TabsContent value="roi">
            <ROICalculator />
          </TabsContent>

          {/* Ad Copy Generator */}
          <TabsContent value="adcopy">
            <AdCopyGenerator />
          </TabsContent>

          {/* Email Deliverability Monitor */}
          <TabsContent value="deliverability">
            <EmailDeliverabilityMonitor />
          </TabsContent>

          {/* Revenue Forecast Widget */}
          <TabsContent value="forecast">
            <RevenueForecastWidget />
          </TabsContent>

          {/* Lead Score Email Triggers */}
          <TabsContent value="triggers">
            <LeadScoreEmailTriggers />
          </TabsContent>

          {/* Auto-Reminder System */}
          <TabsContent value="reminders">
            <AutoReminderSystem />
          </TabsContent>

          {/* Predictive Lead Scoring */}
          <TabsContent value="predictive">
            <PredictiveLeadScoring />
          </TabsContent>

          {/* Lead Activity Timeline */}
          <TabsContent value="timeline">
            <LeadActivityTimeline />
          </TabsContent>

          {/* Domain Warmup Tracker */}
          <TabsContent value="warmup">
            <DomainWarmupTracker />
          </TabsContent>

          {/* Webinar Campaign Manager */}
          <TabsContent value="webinar-manage">
            <WebinarCampaignManager />
          </TabsContent>

          {/* Webinar Registrations */}
          <TabsContent value="webinar-regs">
            <WebinarRegistrationTracker />
          </TabsContent>

          {/* Webinar Follow-Up Automation */}
          <TabsContent value="webinar-followup">
            <WebinarFollowUpAutomation />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
