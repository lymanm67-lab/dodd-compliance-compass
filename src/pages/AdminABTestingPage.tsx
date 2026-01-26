import { useState, useEffect, useMemo } from "react";
import { Navigate, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { 
  ArrowLeft, 
  Loader2, 
  Trophy,
  TrendingUp,
  Users,
  Target,
  RefreshCw,
  Download,
  BarChart3,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";
import { format, subDays } from "date-fns";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface ABExperiment {
  id: string;
  experiment_name: string;
  variant: string;
  converted: boolean | null;
  conversion_type: string | null;
  created_at: string;
  converted_at: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  anonymous_id: string | null;
  user_id: string | null;
}

interface VariantStats {
  variant: string;
  participants: number;
  conversions: number;
  conversionRate: number;
  conversionsByType: Record<string, number>;
}

interface ExperimentSummary {
  experimentName: string;
  totalParticipants: number;
  totalConversions: number;
  overallConversionRate: number;
  variants: VariantStats[];
  winner: string | null;
  isSignificant: boolean;
  confidence: number;
}

// Statistical significance calculation using chi-squared test approximation
function calculateSignificance(variants: VariantStats[]): { isSignificant: boolean; confidence: number } {
  if (variants.length < 2) return { isSignificant: false, confidence: 0 };
  
  const totalParticipants = variants.reduce((sum, v) => sum + v.participants, 0);
  const totalConversions = variants.reduce((sum, v) => sum + v.conversions, 0);
  
  if (totalParticipants < 100 || totalConversions < 10) {
    return { isSignificant: false, confidence: 0 };
  }
  
  // Calculate expected values and chi-squared
  const expectedRate = totalConversions / totalParticipants;
  let chiSquared = 0;
  
  for (const v of variants) {
    const expectedConversions = v.participants * expectedRate;
    const expectedNonConversions = v.participants * (1 - expectedRate);
    
    if (expectedConversions > 0) {
      chiSquared += Math.pow(v.conversions - expectedConversions, 2) / expectedConversions;
    }
    if (expectedNonConversions > 0) {
      chiSquared += Math.pow((v.participants - v.conversions) - expectedNonConversions, 2) / expectedNonConversions;
    }
  }
  
  // Degrees of freedom = (rows - 1) * (cols - 1) = (variants - 1) * 1
  const df = variants.length - 1;
  
  // Chi-squared critical values for common confidence levels
  const criticalValues: Record<number, Record<number, number>> = {
    1: { 90: 2.71, 95: 3.84, 99: 6.63 },
    2: { 90: 4.61, 95: 5.99, 99: 9.21 },
    3: { 90: 6.25, 95: 7.81, 99: 11.34 },
  };
  
  const dfKey = Math.min(df, 3);
  const critical = criticalValues[dfKey];
  
  if (chiSquared >= critical[99]) return { isSignificant: true, confidence: 99 };
  if (chiSquared >= critical[95]) return { isSignificant: true, confidence: 95 };
  if (chiSquared >= critical[90]) return { isSignificant: true, confidence: 90 };
  
  // Approximate confidence based on chi-squared value
  const confidence = Math.min(89, Math.round((chiSquared / critical[90]) * 89));
  return { isSignificant: false, confidence: Math.max(0, confidence) };
}

// Determine winner
function determineWinner(variants: VariantStats[], isSignificant: boolean): string | null {
  if (!isSignificant || variants.length < 2) return null;
  
  const sorted = [...variants].sort((a, b) => b.conversionRate - a.conversionRate);
  const best = sorted[0];
  const secondBest = sorted[1];
  
  // Require at least 10% relative improvement
  if (best.conversionRate > secondBest.conversionRate * 1.1) {
    return best.variant;
  }
  
  return null;
}

const COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(var(--secondary))", "hsl(var(--muted))"];

export default function AdminABTestingPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [experiments, setExperiments] = useState<ABExperiment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedExperiment, setSelectedExperiment] = useState<string | null>(null);

  useEffect(() => {
    if (isAdmin) {
      fetchExperiments();
    }
  }, [isAdmin]);

  const fetchExperiments = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("ab_experiments")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setExperiments(data || []);
      
      // Auto-select first experiment
      if (data && data.length > 0) {
        const uniqueExperiments = [...new Set(data.map(e => e.experiment_name))];
        setSelectedExperiment(uniqueExperiments[0]);
      }
    } catch (error) {
      console.error("Error fetching experiments:", error);
      toast.error("Failed to load A/B test data");
    } finally {
      setIsLoading(false);
    }
  };

  // Process experiments into summaries
  const experimentSummaries = useMemo((): ExperimentSummary[] => {
    const grouped = experiments.reduce((acc, exp) => {
      if (!acc[exp.experiment_name]) {
        acc[exp.experiment_name] = [];
      }
      acc[exp.experiment_name].push(exp);
      return acc;
    }, {} as Record<string, ABExperiment[]>);

    return Object.entries(grouped).map(([experimentName, exps]) => {
      const variantGroups = exps.reduce((acc, exp) => {
        if (!acc[exp.variant]) {
          acc[exp.variant] = { participants: 0, conversions: 0, conversionsByType: {} };
        }
        acc[exp.variant].participants++;
        if (exp.converted) {
          acc[exp.variant].conversions++;
          const type = exp.conversion_type || "unknown";
          acc[exp.variant].conversionsByType[type] = (acc[exp.variant].conversionsByType[type] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, { participants: number; conversions: number; conversionsByType: Record<string, number> }>);

      const variants: VariantStats[] = Object.entries(variantGroups).map(([variant, stats]) => ({
        variant,
        participants: stats.participants,
        conversions: stats.conversions,
        conversionRate: stats.participants > 0 ? (stats.conversions / stats.participants) * 100 : 0,
        conversionsByType: stats.conversionsByType,
      }));

      const totalParticipants = variants.reduce((sum, v) => sum + v.participants, 0);
      const totalConversions = variants.reduce((sum, v) => sum + v.conversions, 0);
      const { isSignificant, confidence } = calculateSignificance(variants);
      const winner = determineWinner(variants, isSignificant);

      return {
        experimentName,
        totalParticipants,
        totalConversions,
        overallConversionRate: totalParticipants > 0 ? (totalConversions / totalParticipants) * 100 : 0,
        variants,
        winner,
        isSignificant,
        confidence,
      };
    });
  }, [experiments]);

  const selectedSummary = experimentSummaries.find(s => s.experimentName === selectedExperiment);

  // Recent activity (last 7 days)
  const recentActivity = useMemo(() => {
    const last7Days = experiments.filter(e => 
      new Date(e.created_at) >= subDays(new Date(), 7)
    );
    
    const dailyCounts: Record<string, { date: string; participants: number; conversions: number }> = {};
    
    last7Days.forEach(exp => {
      const date = format(new Date(exp.created_at), "MMM dd");
      if (!dailyCounts[date]) {
        dailyCounts[date] = { date, participants: 0, conversions: 0 };
      }
      dailyCounts[date].participants++;
      if (exp.converted) {
        dailyCounts[date].conversions++;
      }
    });
    
    return Object.values(dailyCounts).sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [experiments]);

  const exportData = () => {
    const headers = [
      "Experiment",
      "Variant",
      "Converted",
      "Conversion Type",
      "Created At",
      "UTM Source",
      "UTM Medium",
      "UTM Campaign",
    ];

    const rows = experiments.map(exp => [
      exp.experiment_name,
      exp.variant,
      exp.converted ? "Yes" : "No",
      exp.conversion_type || "",
      format(new Date(exp.created_at), "yyyy-MM-dd HH:mm"),
      exp.utm_source || "",
      exp.utm_medium || "",
      exp.utm_campaign || "",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ab-experiments-${format(new Date(), "yyyy-MM-dd")}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    toast.success("Exported A/B test data to CSV");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/auth" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to="/admin">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Admin
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
                <BarChart3 className="h-8 w-8 text-primary" />
                A/B Testing Dashboard
              </h1>
              <p className="text-muted-foreground mt-1">
                Monitor experiment performance and conversion rates
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={fetchExperiments} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={exportData} className="gap-2">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : experiments.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Experiments Yet</h3>
              <p className="text-muted-foreground">
                A/B test data will appear here once users start visiting your site.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-primary/10">
                      <Users className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Participants</p>
                      <p className="text-2xl font-bold text-foreground">{experiments.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-accent/10">
                      <Target className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Conversions</p>
                      <p className="text-2xl font-bold text-foreground">
                        {experiments.filter(e => e.converted).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-secondary/10">
                      <TrendingUp className="h-6 w-6 text-secondary-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Avg. Conversion Rate</p>
                      <p className="text-2xl font-bold text-foreground">
                        {experiments.length > 0 
                          ? ((experiments.filter(e => e.converted).length / experiments.length) * 100).toFixed(1)
                          : "0"}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-muted">
                      <Trophy className="h-6 w-6 text-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Active Experiments</p>
                      <p className="text-2xl font-bold text-foreground">{experimentSummaries.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Experiment Selector Tabs */}
            <Tabs value={selectedExperiment || ""} onValueChange={setSelectedExperiment} className="mb-8">
              <TabsList className="mb-4">
                {experimentSummaries.map(summary => (
                  <TabsTrigger key={summary.experimentName} value={summary.experimentName} className="gap-2">
                    {summary.experimentName}
                    {summary.winner && <Trophy className="h-3 w-3 text-accent" />}
                  </TabsTrigger>
                ))}
              </TabsList>

              {selectedSummary && (
                <TabsContent value={selectedSummary.experimentName}>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Variant Performance Chart */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BarChart3 className="h-5 w-5 text-primary" />
                          Variant Performance
                        </CardTitle>
                        <CardDescription>
                          Conversion rates by variant
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={selectedSummary.variants}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis dataKey="variant" stroke="hsl(var(--muted-foreground))" />
                            <YAxis stroke="hsl(var(--muted-foreground))" />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: "hsl(var(--popover))", 
                                border: "1px solid hsl(var(--border))",
                                borderRadius: "8px"
                              }}
                              formatter={(value: number) => [`${value.toFixed(2)}%`, "Conversion Rate"]}
                            />
                            <Legend />
                            <Bar 
                              dataKey="conversionRate" 
                              name="Conversion Rate (%)" 
                              fill="hsl(var(--primary))"
                              radius={[4, 4, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>

                    {/* Participant Distribution */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5 text-primary" />
                          Participant Distribution
                        </CardTitle>
                        <CardDescription>
                          How traffic is split across variants
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={selectedSummary.variants}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={100}
                              paddingAngle={5}
                              dataKey="participants"
                              nameKey="variant"
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                              {selectedSummary.variants.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: "hsl(var(--popover))", 
                                border: "1px solid hsl(var(--border))",
                                borderRadius: "8px"
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>

                    {/* Winner Detection Card */}
                    <Card className={selectedSummary.isSignificant ? "border-accent" : ""}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Trophy className="h-5 w-5 text-accent" />
                          Statistical Analysis
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Confidence Level</span>
                          <Badge variant={selectedSummary.isSignificant ? "default" : "secondary"}>
                            {selectedSummary.confidence}%
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Statistical Significance</span>
                          <div className="flex items-center gap-2">
                            {selectedSummary.isSignificant ? (
                              <>
                                <CheckCircle className="h-4 w-4 text-accent" />
                                <span className="text-accent font-medium">Significant</span>
                              </>
                            ) : (
                              <>
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <span className="text-muted-foreground">Needs more data</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Winner</span>
                          {selectedSummary.winner ? (
                            <Badge className="bg-accent text-accent-foreground">
                              🏆 {selectedSummary.winner}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">No clear winner yet</span>
                          )}
                        </div>
                        {!selectedSummary.isSignificant && (
                          <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                            💡 Need at least 100 participants and 10 conversions for reliable results.
                            Currently: {selectedSummary.totalParticipants} participants, {selectedSummary.totalConversions} conversions.
                          </p>
                        )}
                      </CardContent>
                    </Card>

                    {/* Variant Details Table */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Variant Details</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Variant</TableHead>
                              <TableHead className="text-right">Participants</TableHead>
                              <TableHead className="text-right">Conversions</TableHead>
                              <TableHead className="text-right">Rate</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {selectedSummary.variants.map((v) => (
                              <TableRow key={v.variant}>
                                <TableCell className="font-medium">
                                  <div className="flex items-center gap-2">
                                    {v.variant}
                                    {selectedSummary.winner === v.variant && (
                                      <Trophy className="h-4 w-4 text-accent" />
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell className="text-right">{v.participants}</TableCell>
                                <TableCell className="text-right">{v.conversions}</TableCell>
                                <TableCell className="text-right font-semibold">
                                  {v.conversionRate.toFixed(2)}%
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              )}
            </Tabs>

            {/* Recent Activity Chart */}
            {recentActivity.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Last 7 Days Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={recentActivity}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--popover))", 
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                      />
                      <Legend />
                      <Bar dataKey="participants" name="Participants" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="conversions" name="Conversions" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
