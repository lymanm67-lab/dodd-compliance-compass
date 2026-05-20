import { useState, useEffect, lazy, Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navigate, useSearchParams } from "react-router-dom";

const AdminFunnelDashboard = lazy(() => import("./AdminFunnelDashboard"));
const AdminABTestingPage = lazy(() => import("./AdminABTestingPage"));
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  MapPin,
  Calendar,
  Target,
  Loader2
} from "lucide-react";
import { format, subDays } from "date-fns";

interface AnalyticsData {
  primary_need: string | null;
  budget_range: string | null;
  timeline: string | null;
  worked_with_consultant: string | null;
  state: string | null;
  created_at: string;
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--accent))', '#22c55e', '#eab308', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'];

export default function AdminAnalyticsPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";

  useEffect(() => {
    if (isAdmin) {
      fetchAnalytics();
    }
  }, [isAdmin]);

  const fetchAnalytics = async () => {
    try {
      const { data, error } = await supabase
        .from('consultation_analytics')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAnalytics(data || []);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Process data for charts
  const primaryNeedsCounts = analytics.reduce((acc, item) => {
    const need = item.primary_need || 'Not specified';
    acc[need] = (acc[need] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const budgetCounts = analytics.reduce((acc, item) => {
    const budget = item.budget_range || 'Not specified';
    acc[budget] = (acc[budget] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const timelineCounts = analytics.reduce((acc, item) => {
    const timeline = item.timeline || 'Not specified';
    acc[timeline] = (acc[timeline] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const consultantExperienceCounts = analytics.reduce((acc, item) => {
    const exp = item.worked_with_consultant === 'yes' ? 'Yes' : item.worked_with_consultant === 'no' ? 'No' : 'Not specified';
    acc[exp] = (acc[exp] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const stateCounts = analytics.reduce((acc, item) => {
    const state = item.state || 'Not specified';
    acc[state] = (acc[state] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Sort and get top items
  const topNeeds = Object.entries(primaryNeedsCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, value]) => ({ name: name.length > 25 ? name.slice(0, 25) + '...' : name, value, fullName: name }));

  const budgetData = Object.entries(budgetCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }));

  const timelineData = Object.entries(timelineCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name: name.length > 20 ? name.slice(0, 20) + '...' : name, value, fullName: name }));

  const consultantData = Object.entries(consultantExperienceCounts)
    .map(([name, value]) => ({ name, value }));

  const topStates = Object.entries(stateCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  // Recent submissions (last 30 days)
  const last30Days = analytics.filter(item => 
    new Date(item.created_at) >= subDays(new Date(), 30)
  ).length;

  const last7Days = analytics.filter(item => 
    new Date(item.created_at) >= subDays(new Date(), 7)
  ).length;

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin-auth" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="mb-6 text-center sm:text-left">
          <h1 className="text-lg sm:text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
            Analytics
          </h1>
          <p className="text-xs sm:text-sm text-foreground">
            Consultation insights, funnel performance, and A/B test results
          </p>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={(v) => setSearchParams(v === "overview" ? {} : { tab: v })}
          className="w-full"
        >
          <TabsList className="mb-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="funnel">Funnel</TabsTrigger>
            <TabsTrigger value="ab-tests">A/B Tests</TabsTrigger>
          </TabsList>

          <TabsContent value="funnel" className="mt-0">
            <Suspense fallback={<div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
              <AdminFunnelDashboard />
            </Suspense>
          </TabsContent>

          <TabsContent value="ab-tests" className="mt-0">
            <Suspense fallback={<div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
              <AdminABTestingPage />
            </Suspense>
          </TabsContent>

          <TabsContent value="overview" className="mt-0">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : analytics.length === 0 ? (
          <Card>
            <CardContent className="py-20 text-center">
              <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Data Yet</h3>
              <p className="text-muted-foreground">
                Analytics will appear here once consultation requests are submitted.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-foreground">Total Requests</p>
                      <p className="text-3xl font-bold text-foreground">{analytics.length}</p>
                    </div>
                    <Users className="h-10 w-10 text-primary/20" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-foreground">Last 7 Days</p>
                      <p className="text-3xl font-bold text-foreground">{last7Days}</p>
                    </div>
                    <TrendingUp className="h-10 w-10 text-green-500/20" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-foreground">Last 30 Days</p>
                      <p className="text-3xl font-bold text-foreground">{last30Days}</p>
                    </div>
                    <Calendar className="h-10 w-10 text-accent/20" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-foreground">First-Time Clients</p>
                      <p className="text-3xl font-bold text-foreground">
                        {consultantExperienceCounts['No'] || 0}
                      </p>
                    </div>
                    <Target className="h-10 w-10 text-purple-500/20" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Primary Needs Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    Top Primary Needs
                  </CardTitle>
                  <CardDescription>
                    What brings agencies to request consultations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={topNeeds} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 12 }} />
                        <Tooltip 
                          formatter={(value, name, props) => [value, props.payload.fullName || name]}
                        />
                        <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Budget Range Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-500" />
                    Budget Distribution
                  </CardTitle>
                  <CardDescription>
                    Investment levels agencies are considering
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={budgetData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''}`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {budgetData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Timeline Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-accent" />
                    Timeline Preferences
                  </CardTitle>
                  <CardDescription>
                    When agencies want to get started
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={timelineData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis />
                        <Tooltip 
                          formatter={(value, name, props) => [value, props.payload.fullName || name]}
                        />
                        <Bar dataKey="value" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* State Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-blue-500" />
                    Geographic Distribution
                  </CardTitle>
                  <CardDescription>
                    Top states for consultation requests
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={topStates}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Consultant Experience */}
            <Card>
              <CardHeader>
                <CardTitle>Consultant Experience Breakdown</CardTitle>
                <CardDescription>
                  Whether agencies have worked with compliance consultants before
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {consultantData.map((item, index) => (
                    <div 
                      key={item.name}
                      className="bg-muted/50 rounded-lg p-6 text-center"
                    >
                      <p className="text-3xl font-bold text-foreground mb-2">{item.value}</p>
                      <p className="text-sm text-foreground">
                        {item.name === 'Yes' ? 'Previous Consultant Experience' : 
                         item.name === 'No' ? 'First-Time Clients' : 'Not Specified'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {((item.value / analytics.length) * 100).toFixed(1)}% of total
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}