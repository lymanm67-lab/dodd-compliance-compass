import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from "recharts";
import { BarChart3, Clock, Calendar, TrendingUp, Activity } from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isWithinInterval, parseISO, subWeeks, subMonths } from "date-fns";
import { cn } from "@/lib/utils";

interface BreathingSession {
  id: string;
  completedAt: string;
  cycles: number;
  duration: number;
}

interface BreathingStatsDashboardProps {
  sessions: BreathingSession[];
  className?: string;
}

export function BreathingStatsDashboard({ sessions, className }: BreathingStatsDashboardProps) {
  const [period, setPeriod] = useState<"week" | "month">("week");

  const stats = useMemo(() => {
    const now = new Date();
    
    // Calculate date ranges
    const thisWeekStart = startOfWeek(now, { weekStartsOn: 0 });
    const thisWeekEnd = endOfWeek(now, { weekStartsOn: 0 });
    const lastWeekStart = startOfWeek(subWeeks(now, 1), { weekStartsOn: 0 });
    const lastWeekEnd = endOfWeek(subWeeks(now, 1), { weekStartsOn: 0 });
    
    const thisMonthStart = startOfMonth(now);
    const thisMonthEnd = endOfMonth(now);
    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const lastMonthEnd = endOfMonth(subMonths(now, 1));

    // Filter sessions by period
    const thisWeekSessions = sessions.filter(s => 
      isWithinInterval(parseISO(s.completedAt), { start: thisWeekStart, end: thisWeekEnd })
    );
    const lastWeekSessions = sessions.filter(s => 
      isWithinInterval(parseISO(s.completedAt), { start: lastWeekStart, end: lastWeekEnd })
    );
    const thisMonthSessions = sessions.filter(s => 
      isWithinInterval(parseISO(s.completedAt), { start: thisMonthStart, end: thisMonthEnd })
    );
    const lastMonthSessions = sessions.filter(s => 
      isWithinInterval(parseISO(s.completedAt), { start: lastMonthStart, end: lastMonthEnd })
    );

    // Calculate totals
    const totalSessions = sessions.length;
    const totalTime = sessions.reduce((acc, s) => acc + s.duration, 0);
    const totalCycles = sessions.reduce((acc, s) => acc + s.cycles, 0);

    // Weekly data for chart
    const weekDays = eachDayOfInterval({ start: thisWeekStart, end: thisWeekEnd });
    const weeklyData = weekDays.map(day => {
      const daySessions = sessions.filter(s => 
        format(parseISO(s.completedAt), "yyyy-MM-dd") === format(day, "yyyy-MM-dd")
      );
      return {
        day: format(day, "EEE"),
        fullDate: format(day, "MMM d"),
        sessions: daySessions.length,
        minutes: Math.round(daySessions.reduce((acc, s) => acc + s.duration, 0) / 60),
      };
    });

    // Monthly data for chart (last 4 weeks)
    const monthlyData = Array.from({ length: 4 }, (_, i) => {
      const weekStart = startOfWeek(subWeeks(now, 3 - i), { weekStartsOn: 0 });
      const weekEnd = endOfWeek(subWeeks(now, 3 - i), { weekStartsOn: 0 });
      const weekSessions = sessions.filter(s => 
        isWithinInterval(parseISO(s.completedAt), { start: weekStart, end: weekEnd })
      );
      return {
        day: `Week ${i + 1}`,
        fullDate: `${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d")}`,
        sessions: weekSessions.length,
        minutes: Math.round(weekSessions.reduce((acc, s) => acc + s.duration, 0) / 60),
      };
    });

    // Calculate trends
    const weeklyChange = lastWeekSessions.length > 0 
      ? Math.round(((thisWeekSessions.length - lastWeekSessions.length) / lastWeekSessions.length) * 100)
      : thisWeekSessions.length > 0 ? 100 : 0;

    const monthlyChange = lastMonthSessions.length > 0 
      ? Math.round(((thisMonthSessions.length - lastMonthSessions.length) / lastMonthSessions.length) * 100)
      : thisMonthSessions.length > 0 ? 100 : 0;

    // Average session duration
    const avgDuration = totalSessions > 0 ? Math.round(totalTime / totalSessions) : 0;

    // Sessions per day average
    const daysWithSessions = new Set(sessions.map(s => format(parseISO(s.completedAt), "yyyy-MM-dd"))).size;
    const avgSessionsPerDay = daysWithSessions > 0 ? (totalSessions / daysWithSessions).toFixed(1) : "0";

    return {
      totalSessions,
      totalTime,
      totalCycles,
      thisWeekSessions: thisWeekSessions.length,
      thisMonthSessions: thisMonthSessions.length,
      weeklyData,
      monthlyData,
      weeklyChange,
      monthlyChange,
      avgDuration,
      avgSessionsPerDay,
    };
  }, [sessions]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const chartData = period === "week" ? stats.weeklyData : stats.monthlyData;
  const currentCount = period === "week" ? stats.thisWeekSessions : stats.thisMonthSessions;
  const change = period === "week" ? stats.weeklyChange : stats.monthlyChange;

  if (sessions.length === 0) {
    return (
      <Card className={cn("", className)}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <BarChart3 className="h-4 w-4 text-primary" />
            Breathing Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-6">
            Complete breathing sessions to see your statistics and trends here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <BarChart3 className="h-4 w-4 text-primary" />
          Breathing Statistics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Activity className="h-3.5 w-3.5" />
              <span className="text-xs">Total Sessions</span>
            </div>
            <p className="text-2xl font-bold">{stats.totalSessions}</p>
            <p className="text-xs text-muted-foreground">{stats.avgSessionsPerDay} avg/day</p>
          </div>
          <div className="p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Clock className="h-3.5 w-3.5" />
              <span className="text-xs">Total Time</span>
            </div>
            <p className="text-2xl font-bold">{formatTime(stats.totalTime)}</p>
            <p className="text-xs text-muted-foreground">{formatTime(stats.avgDuration)} avg</p>
          </div>
        </div>

        {/* Period Tabs with Chart */}
        <Tabs value={period} onValueChange={(v) => setPeriod(v as "week" | "month")}>
          <div className="flex items-center justify-between mb-3">
            <TabsList className="h-8">
              <TabsTrigger value="week" className="text-xs px-3 h-6">
                <Calendar className="h-3 w-3 mr-1" />
                This Week
              </TabsTrigger>
              <TabsTrigger value="month" className="text-xs px-3 h-6">
                <Calendar className="h-3 w-3 mr-1" />
                Monthly
              </TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold">{currentCount}</span>
              {change !== 0 && (
                <Badge 
                  variant="secondary" 
                  className={cn(
                    "text-xs",
                    change > 0 ? "bg-green-500/20 text-green-700 dark:text-green-300" : "bg-red-500/20 text-red-700 dark:text-red-300"
                  )}
                >
                  <TrendingUp className={cn("h-3 w-3 mr-0.5", change < 0 && "rotate-180")} />
                  {change > 0 ? "+" : ""}{change}%
                </Badge>
              )}
            </div>
          </div>

          <TabsContent value="week" className="mt-0">
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.weeklyData} margin={{ top: 5, right: 5, bottom: 5, left: -25 }}>
                  <XAxis 
                    dataKey="day" 
                    tick={{ fontSize: 10 }} 
                    axisLine={false} 
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fontSize: 10 }} 
                    axisLine={false} 
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-popover border rounded-lg p-2 shadow-lg text-xs">
                            <p className="font-medium">{data.fullDate}</p>
                            <p className="text-muted-foreground">{data.sessions} sessions</p>
                            <p className="text-muted-foreground">{data.minutes} minutes</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="sessions" radius={[4, 4, 0, 0]}>
                    {stats.weeklyData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.sessions > 0 ? "hsl(var(--primary))" : "hsl(var(--muted))"}
                        className="transition-all hover:opacity-80"
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="month" className="mt-0">
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthlyData} margin={{ top: 5, right: 5, bottom: 5, left: -25 }}>
                  <XAxis 
                    dataKey="day" 
                    tick={{ fontSize: 10 }} 
                    axisLine={false} 
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fontSize: 10 }} 
                    axisLine={false} 
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-popover border rounded-lg p-2 shadow-lg text-xs">
                            <p className="font-medium">{data.fullDate}</p>
                            <p className="text-muted-foreground">{data.sessions} sessions</p>
                            <p className="text-muted-foreground">{data.minutes} minutes</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="sessions" radius={[4, 4, 0, 0]}>
                    {stats.monthlyData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.sessions > 0 ? "hsl(var(--primary))" : "hsl(var(--muted))"}
                        className="transition-all hover:opacity-80"
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
        </Tabs>

        {/* Additional Stats */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t">
          <div className="text-center">
            <p className="text-lg font-bold text-primary">{stats.totalCycles}</p>
            <p className="text-xs text-muted-foreground">Total Cycles</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-primary">{stats.thisWeekSessions}</p>
            <p className="text-xs text-muted-foreground">This Week</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-primary">{stats.thisMonthSessions}</p>
            <p className="text-xs text-muted-foreground">This Month</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
