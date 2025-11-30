import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useDemo } from "@/contexts/DemoContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import {
  DollarSign,
  TrendingUp,
  Users,
  FileText,
  Trash2,
  ExternalLink,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Calculator,
  Sparkles,
  RefreshCw,
} from "lucide-react";

export interface RevenueItem {
  id: string;
  serviceName: string;
  clientCount: number;
  hoursPerWeek: number;
  estimatedAnnual: number;
  evaluationStatus?: "green" | "yellow" | "red" | "pending";
  evaluationScore?: number;
  addedAt: string;
}

interface RevenueDashboardProps {
  items: RevenueItem[];
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
}

// Demo data for logged-out users
const demoRevenueItems: RevenueItem[] = [
  {
    id: "demo-1",
    serviceName: "Participant-Directed HPC",
    clientCount: 8,
    hoursPerWeek: 20,
    estimatedAnnual: 124800,
    evaluationStatus: "green",
    evaluationScore: 78,
    addedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-2",
    serviceName: "Community Respite",
    clientCount: 12,
    hoursPerWeek: 8,
    estimatedAnnual: 74880,
    evaluationStatus: "yellow",
    evaluationScore: 62,
    addedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-3",
    serviceName: "Career Planning",
    clientCount: 6,
    hoursPerWeek: 4,
    estimatedAnnual: 15600,
    evaluationStatus: "green",
    evaluationScore: 85,
    addedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-4",
    serviceName: "Money Management",
    clientCount: 15,
    hoursPerWeek: 2,
    estimatedAnnual: 27300,
    evaluationStatus: "pending",
    addedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export function RevenueDashboard({ items, onRemoveItem, onClearAll }: RevenueDashboardProps) {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const [open, setOpen] = useState(false);
  const [evaluatedIdeas, setEvaluatedIdeas] = useState<Array<{
    id: string;
    idea_name: string;
    idea_category: string;
    result: { overallStatus: string; overallScore: number } | null;
    created_at: string;
  }>>([]);
  
  // Use demo items if in demo mode or no user, otherwise use real items
  const displayItems = isDemoMode ? demoRevenueItems : items;
  
  // Fetch evaluated ideas from Supabase
  useEffect(() => {
    if (user && !isDemoMode) {
      fetchEvaluatedIdeas();
    }
  }, [user, isDemoMode]);
  
  const fetchEvaluatedIdeas = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from("evaluated_ideas")
      .select("id, idea_name, idea_category, result, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10);
    
    if (error) {
      console.error("Error fetching evaluated ideas:", error);
    } else if (data) {
      setEvaluatedIdeas(data.map(item => ({
        ...item,
        result: item.result as { overallStatus: string; overallScore: number } | null
      })));
    }
  };
  
  const totalRevenue = displayItems.reduce((sum, item) => sum + item.estimatedAnnual, 0);
  const totalClients = displayItems.reduce((sum, item) => sum + item.clientCount, 0);
  const evaluatedCount = displayItems.filter(i => i.evaluationStatus && i.evaluationStatus !== "pending").length;
  const averageScore = displayItems
    .filter(i => i.evaluationScore)
    .reduce((sum, item) => sum + (item.evaluationScore || 0), 0) / (evaluatedCount || 1);
  
  const getStatusIcon = (status?: string) => {
    switch (status) {
      case "green": return <CheckCircle2 className="h-4 w-4 text-[hsl(var(--traffic-green))]" />;
      case "yellow": return <AlertTriangle className="h-4 w-4 text-[hsl(var(--traffic-yellow))]" />;
      case "red": return <XCircle className="h-4 w-4 text-[hsl(var(--traffic-red))]" />;
      default: return <RefreshCw className="h-4 w-4 text-muted-foreground" />;
    }
  };
  
  const getStatusLabel = (status?: string) => {
    switch (status) {
      case "green": return "Low Risk";
      case "yellow": return "Moderate";
      case "red": return "High Risk";
      default: return "Pending";
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <BarChart3 className="h-4 w-4" />
          Revenue Dashboard
          {displayItems.length > 0 && (
            <Badge variant="secondary" className="ml-1">
              {displayItems.length}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            Revenue Opportunity Dashboard
          </DialogTitle>
          <DialogDescription>
            Track potential revenue from billable services you're considering adding
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto space-y-6 py-4">
          {/* Demo Mode Notice */}
          {isDemoMode && (
            <div className="p-3 rounded-lg bg-accent/10 border border-accent/20 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              <span className="text-sm text-muted-foreground">
                Demo mode: Showing sample data. <Link to="/auth" className="text-primary hover:underline">Sign in</Link> to track your own services.
              </span>
            </div>
          )}
          
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign className="h-4 w-4 text-primary" />
                  <span className="text-xs text-muted-foreground">Total Potential</span>
                </div>
                <p className="text-2xl font-bold text-primary">
                  ${totalRevenue.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">per year</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Total Clients</span>
                </div>
                <p className="text-2xl font-bold">{totalClients}</p>
                <p className="text-xs text-muted-foreground">across services</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Services Added</span>
                </div>
                <p className="text-2xl font-bold">{displayItems.length}</p>
                <p className="text-xs text-muted-foreground">{evaluatedCount} evaluated</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Avg SCALE Score</span>
                </div>
                <p className="text-2xl font-bold">
                  {evaluatedCount > 0 ? Math.round(averageScore) : "-"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {averageScore >= 70 ? "Good standing" : averageScore >= 50 ? "Needs attention" : "High risk"}
                </p>
              </CardContent>
            </Card>
          </div>
          
          {/* Services Table */}
          {displayItems.length > 0 ? (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Services Under Consideration</CardTitle>
                  {!isDemoMode && (
                    <Button variant="ghost" size="sm" onClick={onClearAll} className="text-destructive">
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear All
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Service</TableHead>
                        <TableHead className="text-center">Clients</TableHead>
                        <TableHead className="text-center">Hours/Week</TableHead>
                        <TableHead className="text-right">Est. Annual</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {displayItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.serviceName}</TableCell>
                          <TableCell className="text-center">{item.clientCount}</TableCell>
                          <TableCell className="text-center">{item.hoursPerWeek}</TableCell>
                          <TableCell className="text-right font-semibold">
                            ${item.estimatedAnnual.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-1">
                              {getStatusIcon(item.evaluationStatus)}
                              <span className="text-xs">{getStatusLabel(item.evaluationStatus)}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {!isDemoMode && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onRemoveItem(item.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center">
                <Calculator className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                <p className="text-muted-foreground mb-4">
                  No services added yet. Explore billable services and click "Add to Dashboard" to start tracking revenue potential.
                </p>
              </CardContent>
            </Card>
          )}
          
          {/* Evaluated Ideas Section */}
          {(evaluatedIdeas.length > 0 || isDemoMode) && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Recent Evaluations from Idea Evaluator
                </CardTitle>
                <CardDescription>
                  Ideas you've evaluated that may relate to billable services
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {(isDemoMode ? [
                    { id: "1", idea_name: "Add Remote Support Services", idea_category: "new_service", result: { overallStatus: "green", overallScore: 78 }, created_at: new Date().toISOString() },
                    { id: "2", idea_name: "Expand Employment Services to Franklin County", idea_category: "expand_county", result: { overallStatus: "yellow", overallScore: 62 }, created_at: new Date().toISOString() },
                  ] : evaluatedIdeas).map((idea) => (
                    <div key={idea.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(idea.result?.overallStatus)}
                        <div>
                          <p className="font-medium text-sm">{idea.idea_name}</p>
                          <p className="text-xs text-muted-foreground capitalize">
                            {idea.idea_category.replace("_", " ")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {idea.result?.overallScore && (
                          <Badge variant="secondary">
                            Score: {idea.result.overallScore}
                          </Badge>
                        )}
                        <Link to="/saved-ideas">
                          <Button variant="ghost" size="sm">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* CTA */}
          <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-foreground mb-1">
                    Ready to Maximize Your Revenue?
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Schedule a billing review with our compliance experts
                  </p>
                </div>
                <Link to="/consultation">
                  <Button className="gap-2">
                    Schedule Review
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
