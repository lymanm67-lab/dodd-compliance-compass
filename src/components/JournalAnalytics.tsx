import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  LineChart,
  Line,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Target,
  Brain,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { format, startOfWeek, startOfMonth, subWeeks, subMonths, isWithinInterval, parseISO } from "date-fns";

interface JournalEntry {
  id: string;
  date: string;
  type: "leadership" | "staff";
  icantReflection: string;
  iwillCommitment: string;
  gratitude: string;
  todaysFocus: string;
  wins: string;
  challenges: string;
  tomorrowIntention: string;
}

interface JournalAnalyticsProps {
  entries: JournalEntry[];
}

// Common I CAN'T themes to detect
const ICANT_THEMES = [
  { keyword: ["time", "busy", "schedule"], label: "Time Management", color: "hsl(var(--traffic-yellow))" },
  { keyword: ["staff", "team", "employee"], label: "Staff Issues", color: "hsl(var(--traffic-red))" },
  { keyword: ["money", "budget", "cost", "afford"], label: "Financial", color: "hsl(var(--gold))" },
  { keyword: ["fear", "scared", "worry", "anxious"], label: "Fear/Anxiety", color: "hsl(220 70% 50%)" },
  { keyword: ["overwhelm", "too much", "can't handle"], label: "Overwhelm", color: "hsl(280 60% 50%)" },
  { keyword: ["compliance", "regulation", "dodd"], label: "Compliance", color: "hsl(var(--primary))" },
  { keyword: ["train", "learn", "know how"], label: "Knowledge Gap", color: "hsl(150 60% 45%)" },
  { keyword: ["support", "help", "alone"], label: "Lack of Support", color: "hsl(340 65% 50%)" },
];

export function JournalAnalytics({ entries }: JournalAnalyticsProps) {
  const analytics = useMemo(() => {
    const now = new Date();
    const oneWeekAgo = subWeeks(now, 1);
    const fourWeeksAgo = subWeeks(now, 4);
    const oneMonthAgo = subMonths(now, 1);
    const threeMonthsAgo = subMonths(now, 3);

    // Filter entries by time period
    const weeklyEntries = entries.filter(e => {
      const entryDate = parseISO(e.date);
      return isWithinInterval(entryDate, { start: oneWeekAgo, end: now });
    });

    const monthlyEntries = entries.filter(e => {
      const entryDate = parseISO(e.date);
      return isWithinInterval(entryDate, { start: oneMonthAgo, end: now });
    });

    // Analyze I CAN'T themes
    const analyzeThemes = (entriesSet: JournalEntry[]) => {
      const themeCount: Record<string, number> = {};
      
      entriesSet.forEach(entry => {
        const text = entry.icantReflection.toLowerCase();
        ICANT_THEMES.forEach(theme => {
          if (theme.keyword.some(kw => text.includes(kw))) {
            themeCount[theme.label] = (themeCount[theme.label] || 0) + 1;
          }
        });
      });

      return Object.entries(themeCount)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
    };

    // Calculate I WILL completion rate (based on entries with commitments)
    const calculateCompletionRate = (entriesSet: JournalEntry[]) => {
      const withCommitments = entriesSet.filter(e => e.iwillCommitment.trim());
      const withWins = entriesSet.filter(e => e.wins.trim());
      
      if (withCommitments.length === 0) return 0;
      return Math.round((withWins.length / withCommitments.length) * 100);
    };

    // Entries per day trend (last 4 weeks)
    const entriesPerWeek = Array.from({ length: 4 }, (_, i) => {
      const weekStart = subWeeks(now, 3 - i);
      const weekEnd = subWeeks(now, 2 - i);
      const count = entries.filter(e => {
        const entryDate = parseISO(e.date);
        return isWithinInterval(entryDate, { start: weekStart, end: i === 3 ? now : weekEnd });
      }).length;
      return {
        week: `Week ${i + 1}`,
        entries: count,
        label: format(weekStart, "MMM d"),
      };
    });

    // Entry type distribution
    const typeDistribution = [
      { name: "Leadership", value: entries.filter(e => e.type === "leadership").length, color: "hsl(var(--gold))" },
      { name: "Staff", value: entries.filter(e => e.type === "staff").length, color: "hsl(var(--primary))" },
    ];

    // Gratitude consistency
    const gratitudeEntries = entries.filter(e => e.gratitude.trim()).length;
    const gratitudeRate = entries.length > 0 ? Math.round((gratitudeEntries / entries.length) * 100) : 0;

    // Current streak
    let streak = 0;
    const sortedEntries = [...entries].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const hasEntry = sortedEntries.some(e => {
        const entryDate = new Date(e.date);
        entryDate.setHours(0, 0, 0, 0);
        return entryDate.getTime() === checkDate.getTime();
      });
      if (hasEntry) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    return {
      totalEntries: entries.length,
      weeklyEntries,
      monthlyEntries,
      weeklyThemes: analyzeThemes(weeklyEntries),
      monthlyThemes: analyzeThemes(monthlyEntries),
      allTimeThemes: analyzeThemes(entries),
      weeklyCompletionRate: calculateCompletionRate(weeklyEntries),
      monthlyCompletionRate: calculateCompletionRate(monthlyEntries),
      entriesPerWeek,
      typeDistribution,
      gratitudeRate,
      streak,
      leadershipCount: entries.filter(e => e.type === "leadership").length,
      staffCount: entries.filter(e => e.type === "staff").length,
    };
  }, [entries]);

  if (entries.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center">
          <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            Start journaling to see your analytics and patterns
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Calendar className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold">{analytics.totalEntries}</p>
            <p className="text-xs text-muted-foreground">Total Entries</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Sparkles className="h-6 w-6 text-gold mx-auto mb-2" />
            <p className="text-2xl font-bold">{analytics.streak}</p>
            <p className="text-xs text-muted-foreground">Day Streak</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Target className="h-6 w-6 text-traffic-green mx-auto mb-2" />
            <p className="text-2xl font-bold">{analytics.monthlyCompletionRate}%</p>
            <p className="text-xs text-muted-foreground">Monthly Progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Brain className="h-6 w-6 text-purple-500 mx-auto mb-2" />
            <p className="text-2xl font-bold">{analytics.gratitudeRate}%</p>
            <p className="text-xs text-muted-foreground">Gratitude Rate</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="weekly" className="space-y-4">
        <TabsList>
          <TabsTrigger value="weekly">This Week</TabsTrigger>
          <TabsTrigger value="monthly">This Month</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="weekly" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Weekly I CAN'T Themes */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-traffic-red" />
                  I CAN'T Themes This Week
                </CardTitle>
                <CardDescription>
                  Patterns in your limiting beliefs ({analytics.weeklyEntries.length} entries)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {analytics.weeklyThemes.length > 0 ? (
                  <div className="space-y-3">
                    {analytics.weeklyThemes.slice(0, 5).map((theme, i) => {
                      const themeConfig = ICANT_THEMES.find(t => t.label === theme.name);
                      const maxValue = Math.max(...analytics.weeklyThemes.map(t => t.value));
                      return (
                        <div key={theme.name} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{theme.name}</span>
                            <span className="text-muted-foreground">{theme.value}x</span>
                          </div>
                          <Progress 
                            value={(theme.value / maxValue) * 100} 
                            className="h-2"
                            style={{ 
                              // @ts-ignore
                              "--progress-background": themeConfig?.color || "hsl(var(--primary))" 
                            } as React.CSSProperties}
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No I CAN'T reflections this week
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Weekly Completion Rate */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-traffic-green" />
                  I WILL Progress This Week
                </CardTitle>
                <CardDescription>
                  Commitment completion rate
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center justify-center py-4">
                  <div className="relative w-32 h-32">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="hsl(var(--muted))"
                        strokeWidth="12"
                        fill="none"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="hsl(var(--traffic-green))"
                        strokeWidth="12"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${(analytics.weeklyCompletionRate / 100) * 352} 352`}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold">{analytics.weeklyCompletionRate}%</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    {analytics.weeklyEntries.filter(e => e.wins.trim()).length} of {analytics.weeklyEntries.length} entries with wins
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="monthly" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Monthly I CAN'T Themes */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-traffic-yellow" />
                  I CAN'T Themes This Month
                </CardTitle>
                <CardDescription>
                  Top limiting belief patterns ({analytics.monthlyEntries.length} entries)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {analytics.monthlyThemes.length > 0 ? (
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.monthlyThemes.slice(0, 5)} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" />
                        <YAxis 
                          dataKey="name" 
                          type="category" 
                          width={100}
                          tick={{ fontSize: 12 }}
                        />
                        <Tooltip />
                        <Bar 
                          dataKey="value" 
                          fill="hsl(var(--traffic-red))" 
                          radius={[0, 4, 4, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No I CAN'T reflections this month
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Monthly Stats */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Monthly Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Entries with I WILL</span>
                    <span className="font-medium">
                      {analytics.monthlyEntries.filter(e => e.iwillCommitment.trim()).length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Entries with Wins</span>
                    <span className="font-medium text-traffic-green">
                      {analytics.monthlyEntries.filter(e => e.wins.trim()).length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Entries with Challenges</span>
                    <span className="font-medium text-traffic-yellow">
                      {analytics.monthlyEntries.filter(e => e.challenges.trim()).length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Completion Rate</span>
                    <Badge variant={analytics.monthlyCompletionRate >= 70 ? "default" : "outline"}>
                      {analytics.monthlyCompletionRate}%
                    </Badge>
                  </div>
                </div>

                {/* Entry Type Distribution */}
                <div className="pt-2">
                  <p className="text-sm font-medium mb-2">Entry Type Distribution</p>
                  <div className="h-[100px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.typeDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={25}
                          outerRadius={40}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {analytics.typeDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 text-xs">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-gold" />
                      Leadership ({analytics.leadershipCount})
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-primary" />
                      Staff ({analytics.staffCount})
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          {/* Entries Over Time */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Journaling Trend (Last 4 Weeks)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.entriesPerWeek}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="entries" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--primary))" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* All-Time Top Themes */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Brain className="h-4 w-4 text-purple-500" />
                All-Time I CAN'T Patterns
              </CardTitle>
              <CardDescription>
                Your most common limiting beliefs across all entries
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analytics.allTimeThemes.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {analytics.allTimeThemes.slice(0, 8).map((theme, i) => {
                    const themeConfig = ICANT_THEMES.find(t => t.label === theme.name);
                    return (
                      <div 
                        key={theme.name}
                        className="p-3 rounded-lg border text-center"
                        style={{ borderColor: themeConfig?.color }}
                      >
                        <p className="text-lg font-bold" style={{ color: themeConfig?.color }}>
                          {theme.value}
                        </p>
                        <p className="text-xs text-muted-foreground">{theme.name}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Add I CAN'T reflections to see patterns
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
