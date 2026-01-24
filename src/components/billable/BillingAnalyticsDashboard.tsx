import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  Calendar,
  PieChart,
  Target,
  AlertTriangle,
  CheckCircle,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from "recharts";
import { BillingAnalyticsPDFExport } from "./BillingAnalyticsPDFExport";

interface Claim {
  id: string;
  serviceDate: string;
  submittedDate: string;
  clientName: string;
  serviceType: string;
  amount: number;
  units: number;
  status: "pending" | "paid" | "denied" | "suspended";
  denialReason?: string;
  evvMatched: boolean;
}

const COLORS = {
  paid: "#22c55e",
  pending: "#f59e0b",
  denied: "#ef4444",
  suspended: "#f97316",
};

export function BillingAnalyticsDashboard() {
  const [claims] = useLocalStorage<Claim[]>("billing-claims", []);

  // Monthly revenue trend (last 6 months)
  const monthlyData = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = startOfMonth(subMonths(new Date(), i));
      const monthEnd = endOfMonth(subMonths(new Date(), i));
      
      const monthClaims = claims.filter((claim) => {
        const claimDate = new Date(claim.serviceDate);
        return isWithinInterval(claimDate, { start: monthStart, end: monthEnd });
      });

      const paid = monthClaims.filter(c => c.status === "paid").reduce((sum, c) => sum + c.amount, 0);
      const denied = monthClaims.filter(c => c.status === "denied").reduce((sum, c) => sum + c.amount, 0);
      const pending = monthClaims.filter(c => c.status === "pending").reduce((sum, c) => sum + c.amount, 0);

      months.push({
        month: format(monthStart, "MMM"),
        paid,
        denied,
        pending,
        total: paid + denied + pending,
      });
    }
    return months;
  }, [claims]);

  // Status distribution
  const statusDistribution = useMemo(() => {
    const distribution = [
      { name: "Paid", value: claims.filter(c => c.status === "paid").length, color: COLORS.paid },
      { name: "Pending", value: claims.filter(c => c.status === "pending").length, color: COLORS.pending },
      { name: "Denied", value: claims.filter(c => c.status === "denied").length, color: COLORS.denied },
      { name: "Suspended", value: claims.filter(c => c.status === "suspended").length, color: COLORS.suspended },
    ].filter(d => d.value > 0);
    return distribution;
  }, [claims]);

  // Service type breakdown
  const serviceBreakdown = useMemo(() => {
    const breakdown: Record<string, { total: number; paid: number; denied: number }> = {};
    
    claims.forEach(claim => {
      const serviceName = claim.serviceType.split(' - ')[0];
      if (!breakdown[serviceName]) {
        breakdown[serviceName] = { total: 0, paid: 0, denied: 0 };
      }
      breakdown[serviceName].total += claim.amount;
      if (claim.status === "paid") breakdown[serviceName].paid += claim.amount;
      if (claim.status === "denied") breakdown[serviceName].denied += claim.amount;
    });

    return Object.entries(breakdown)
      .map(([name, data]) => ({
        name,
        ...data,
        successRate: data.total > 0 ? Math.round((data.paid / data.total) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [claims]);

  // Key performance indicators
  const kpis = useMemo(() => {
    const totalBilled = claims.reduce((sum, c) => sum + c.amount, 0);
    const totalPaid = claims.filter(c => c.status === "paid").reduce((sum, c) => sum + c.amount, 0);
    const totalDenied = claims.filter(c => c.status === "denied").reduce((sum, c) => sum + c.amount, 0);
    
    // Calculate month-over-month change
    const thisMonth = startOfMonth(new Date());
    const lastMonth = startOfMonth(subMonths(new Date(), 1));
    
    const thisMonthRevenue = claims
      .filter(c => c.status === "paid" && new Date(c.serviceDate) >= thisMonth)
      .reduce((sum, c) => sum + c.amount, 0);
    
    const lastMonthRevenue = claims
      .filter(c => {
        const date = new Date(c.serviceDate);
        return c.status === "paid" && date >= lastMonth && date < thisMonth;
      })
      .reduce((sum, c) => sum + c.amount, 0);
    
    const revenueChange = lastMonthRevenue > 0 
      ? Math.round(((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100)
      : 0;

    const evvMatchRate = claims.length > 0
      ? Math.round((claims.filter(c => c.evvMatched).length / claims.length) * 100)
      : 100;

    const denialRate = claims.length > 0
      ? Math.round((claims.filter(c => c.status === "denied").length / claims.length) * 100)
      : 0;

    return {
      totalBilled,
      totalPaid,
      totalDenied,
      thisMonthRevenue,
      revenueChange,
      evvMatchRate,
      denialRate,
      collectionRate: totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 0,
    };
  }, [claims]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Billing Analytics Dashboard</h2>
                <p className="text-sm text-muted-foreground">
                  Comprehensive view of your billing performance
                </p>
              </div>
            </div>
            <BillingAnalyticsPDFExport 
              kpis={kpis}
              monthlyData={monthlyData}
              serviceBreakdown={serviceBreakdown}
              statusDistribution={statusDistribution}
            />
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              {kpis.revenueChange !== 0 && (
                <Badge variant={kpis.revenueChange > 0 ? "default" : "destructive"} className="text-xs">
                  {kpis.revenueChange > 0 ? (
                    <ArrowUpRight className="w-3 h-3 mr-1" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 mr-1" />
                  )}
                  {Math.abs(kpis.revenueChange)}%
                </Badge>
              )}
            </div>
            <p className="text-2xl font-bold">{formatCurrency(kpis.totalPaid)}</p>
            <p className="text-xs text-muted-foreground">Total Revenue Collected</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-2">
              <Target className="w-5 h-5 text-blue-600" />
              <Badge variant={kpis.collectionRate >= 90 ? "default" : "secondary"} className="text-xs">
                {kpis.collectionRate >= 90 ? "On Target" : "Below Target"}
              </Badge>
            </div>
            <p className="text-2xl font-bold">{kpis.collectionRate}%</p>
            <p className="text-xs text-muted-foreground">Collection Rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              <Badge variant={kpis.denialRate <= 5 ? "default" : "destructive"} className="text-xs">
                {kpis.denialRate <= 5 ? "Healthy" : "High"}
              </Badge>
            </div>
            <p className="text-2xl font-bold">{kpis.denialRate}%</p>
            <p className="text-xs text-muted-foreground">Denial Rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="w-5 h-5 text-primary" />
              <Badge variant={kpis.evvMatchRate >= 95 ? "default" : "secondary"} className="text-xs">
                {kpis.evvMatchRate >= 95 ? "Compliant" : "Review Needed"}
              </Badge>
            </div>
            <p className="text-2xl font-bold">{kpis.evvMatchRate}%</p>
            <p className="text-xs text-muted-foreground">EVV Match Rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Revenue Trend (6 Months)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {claims.length === 0 ? (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No data available</p>
                  <p className="text-sm">Add claims to see trends</p>
                </div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} className="text-xs" />
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="paid" name="Paid" fill={COLORS.paid} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" name="Pending" fill={COLORS.pending} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="denied" name="Denied" fill={COLORS.denied} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PieChart className="w-4 h-4 text-primary" />
              Claim Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statusDistribution.length === 0 ? (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <PieChart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No claims to display</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="60%" height={200}>
                  <RechartsPieChart>
                    <Pie
                      data={statusDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {statusDistribution.map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm">{item.name}</span>
                      </div>
                      <span className="font-medium">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Service Type Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Service Type Performance</CardTitle>
          <CardDescription>
            Revenue and success rate by service type
          </CardDescription>
        </CardHeader>
        <CardContent>
          {serviceBreakdown.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No service data available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {serviceBreakdown.map((service) => (
                <div key={service.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium">{service.name}</span>
                      <span className="text-sm text-muted-foreground ml-2">
                        {formatCurrency(service.total)} billed
                      </span>
                    </div>
                    <Badge variant={service.successRate >= 80 ? "default" : "secondary"}>
                      {service.successRate}% success
                    </Badge>
                  </div>
                  <div className="flex gap-1 h-2">
                    <div 
                      className="bg-green-500 rounded-l"
                      style={{ width: `${(service.paid / service.total) * 100}%` }}
                    />
                    <div 
                      className="bg-destructive rounded-r"
                      style={{ width: `${(service.denied / service.total) * 100}%` }}
                    />
                    <div 
                      className="bg-muted flex-1 rounded-r"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
