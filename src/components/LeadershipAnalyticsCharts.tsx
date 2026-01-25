import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend, Area, AreaChart } from "recharts";
import { TrendingUp, Target, AlertTriangle, CheckCircle2, BarChart3 } from "lucide-react";

interface JournalEntry {
  id: string;
  date: string;
  barrier: string;
  barrierType: string;
  action: string;
  actionType: string;
  reflection: string;
}

interface LeadershipAnalyticsChartsProps {
  journalEntries: JournalEntry[];
  icantResponses: Record<string, string>;
}

const COLORS = {
  Inaction: "#ef4444",
  Cost: "#f59e0b",
  Authority: "#8b5cf6",
  Need: "#3b82f6",
  Trust: "#10b981",
};

const ACTION_COLORS = {
  Intention: "#22c55e",
  Worthiness: "#f59e0b",
  Integrity: "#8b5cf6",
  Learning: "#3b82f6",
  Leverage: "#ec4899",
};

export function LeadershipAnalyticsCharts({ journalEntries, icantResponses }: LeadershipAnalyticsChartsProps) {
  // Calculate barrier type distribution
  const getBarrierDistribution = () => {
    const counts: Record<string, number> = {
      Inaction: 0,
      Cost: 0,
      Authority: 0,
      Need: 0,
      Trust: 0,
    };
    
    journalEntries.forEach(entry => {
      if (counts[entry.barrierType] !== undefined) {
        counts[entry.barrierType]++;
      }
    });
    
    return Object.entries(counts)
      .map(([name, value]) => ({ 
        name, 
        value, 
        color: COLORS[name as keyof typeof COLORS] || "#6b7280" 
      }))
      .filter(item => item.value > 0);
  };

  // Calculate action completion trends over time
  const getWeeklyTrends = () => {
    const now = new Date();
    const weeks: { week: string; barriers: number; actions: number; completionRate: number }[] = [];
    
    for (let i = 5; i >= 0; i--) {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - (i * 7 + now.getDay()));
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      
      const weekEntries = journalEntries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= weekStart && entryDate <= weekEnd;
      });
      
      const barriers = weekEntries.length;
      const actions = weekEntries.filter(e => e.action && e.action.trim().length > 0).length;
      
      weeks.push({
        week: `Wk ${6 - i}`,
        barriers,
        actions,
        completionRate: barriers > 0 ? Math.round((actions / barriers) * 100) : 0,
      });
    }
    
    return weeks;
  };

  // Calculate action type distribution
  const getActionDistribution = () => {
    const counts: Record<string, number> = {
      Intention: 0,
      Worthiness: 0,
      Integrity: 0,
      Learning: 0,
      Leverage: 0,
    };
    
    journalEntries.forEach(entry => {
      if (counts[entry.actionType] !== undefined) {
        counts[entry.actionType]++;
      }
    });
    
    return Object.entries(counts)
      .map(([name, value]) => ({ 
        name, 
        value,
        color: ACTION_COLORS[name as keyof typeof ACTION_COLORS] || "#6b7280"
      }))
      .filter(item => item.value > 0);
  };

  // Calculate reflection completion rate
  const getReflectionStats = () => {
    const total = journalEntries.length;
    const withReflection = journalEntries.filter(e => e.reflection && e.reflection.trim().length > 0).length;
    const withAction = journalEntries.filter(e => e.action && e.action.trim().length > 0).length;
    
    return {
      total,
      withReflection,
      withAction,
      reflectionRate: total > 0 ? Math.round((withReflection / total) * 100) : 0,
      actionRate: total > 0 ? Math.round((withAction / total) * 100) : 0,
    };
  };

  // Get most common barrier type
  const getMostCommonBarrier = () => {
    const distribution = getBarrierDistribution();
    if (distribution.length === 0) return null;
    return distribution.reduce((max, item) => item.value > max.value ? item : max, distribution[0]);
  };

  const barrierDistribution = getBarrierDistribution();
  const weeklyTrends = getWeeklyTrends();
  const actionDistribution = getActionDistribution();
  const reflectionStats = getReflectionStats();
  const mostCommonBarrier = getMostCommonBarrier();

  if (journalEntries.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="p-12 text-center">
          <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">No Analytics Data Yet</h3>
          <p className="text-muted-foreground">
            Start adding journal entries to see your transformation analytics and patterns.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Transformations</p>
                <p className="text-2xl font-bold">{reflectionStats.total}</p>
              </div>
              <Target className="w-8 h-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Action Rate</p>
                <p className="text-2xl font-bold">{reflectionStats.actionRate}%</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-amber-500/10 to-amber-500/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Reflection Rate</p>
                <p className="text-2xl font-bold">{reflectionStats.reflectionRate}%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-amber-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-red-500/10 to-red-500/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Top Barrier</p>
                <p className="text-xl font-bold">{mostCommonBarrier?.name || "N/A"}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* I CAN'T Barrier Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              I CAN'T Barrier Patterns
            </CardTitle>
            <CardDescription>
              Distribution of barrier types you've identified
            </CardDescription>
          </CardHeader>
          <CardContent>
            {barrierDistribution.length > 0 ? (
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={barrierDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {barrierDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No barrier data yet</p>
            )}
            
            {/* Legend */}
            <div className="flex flex-wrap gap-2 mt-4 justify-center">
              {Object.entries(COLORS).map(([name, color]) => (
                <Badge key={name} variant="outline" className="gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                  {name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* I WILL Action Types */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              I WILL Action Types
            </CardTitle>
            <CardDescription>
              Types of transformative actions you're taking
            </CardDescription>
          </CardHeader>
          <CardContent>
            {actionDistribution.length > 0 ? (
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={actionDistribution} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={80} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {actionDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No action data yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Weekly Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Weekly Transformation Trends
          </CardTitle>
          <CardDescription>
            Your I CAN'T → I WILL journey over the past 6 weeks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyTrends}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-background border rounded-lg p-3 shadow-lg">
                          <p className="font-medium">{label}</p>
                          <p className="text-sm text-red-500">Barriers: {payload[0]?.value}</p>
                          <p className="text-sm text-green-500">Actions: {payload[1]?.value}</p>
                          <p className="text-sm text-primary">Completion: {payload[2]?.value}%</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="barriers" 
                  name="Barriers Identified"
                  stroke="#ef4444" 
                  fill="#ef4444" 
                  fillOpacity={0.2}
                />
                <Area 
                  type="monotone" 
                  dataKey="actions" 
                  name="Actions Taken"
                  stroke="#22c55e" 
                  fill="#22c55e" 
                  fillOpacity={0.2}
                />
                <Line 
                  type="monotone" 
                  dataKey="completionRate" 
                  name="Completion Rate %"
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--primary))" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      <Card className="bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
        <CardHeader>
          <CardTitle className="text-lg">💡 Transformation Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {mostCommonBarrier && (
              <div className="p-4 rounded-lg bg-background/50">
                <h4 className="font-medium mb-2">Your Primary Barrier Pattern</h4>
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">{mostCommonBarrier.name}</strong> appears most frequently in your journal.
                  {mostCommonBarrier.name === "Inaction" && " Focus on setting specific deadlines and breaking tasks into smaller steps."}
                  {mostCommonBarrier.name === "Cost" && " Challenge your assumptions about what things 'cost' - often the cost of inaction is higher."}
                  {mostCommonBarrier.name === "Authority" && " Remember: most decisions don't need permission. Ask yourself 'what CAN I do right now?'"}
                  {mostCommonBarrier.name === "Need" && " Consider what you can learn with available resources before seeking more."}
                  {mostCommonBarrier.name === "Trust" && " Build trust through small experiments and consistent check-ins."}
                </p>
              </div>
            )}
            
            <div className="p-4 rounded-lg bg-background/50">
              <h4 className="font-medium mb-2">Growth Opportunity</h4>
              <p className="text-sm text-muted-foreground">
                {reflectionStats.reflectionRate < 50 
                  ? "Adding more reflections will help you track what's working and accelerate your growth."
                  : reflectionStats.actionRate < 80
                  ? "Great reflection habit! Now focus on converting more barriers into concrete actions."
                  : "Excellent progress! You're consistently transforming barriers into actions. Keep up the momentum!"
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
