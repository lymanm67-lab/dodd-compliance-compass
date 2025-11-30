import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { IdeaPDFExport } from "@/components/IdeaPDFExport";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { toast } from "sonner";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { 
  Lightbulb,
  Plus,
  Trash2,
  Share2,
  Bell,
  CalendarIcon,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowLeftRight,
  Eye,
  Copy,
  Mail,
  Clock,
  Filter,
  Search,
  TrendingUp,
  FileText,
  DollarSign,
  Users,
  Shield,
  Brain,
  Loader2
} from "lucide-react";

interface EvaluationResult {
  overallStatus: "green" | "yellow" | "red";
  overallScore: number;
  summary: string;
  dimensions: {
    complianceRisk: { score: number; label: string; explanation: string };
    operationalCapacity: { score: number; label: string; explanation: string };
    financialReality: { score: number; label: string; explanation: string };
    documentationLoad: { score: number; label: string; explanation: string };
    leadershipImpact: { score: number; label: string; explanation: string };
  };
  actionItems: {
    fixFirst: { title: string; description: string };
    monitoringStep: { title: string; description: string };
    trainingGap: { title: string; description: string };
  };
  recommendedCTA: "strategy_call" | "checklist" | "course";
}

interface SavedIdea {
  id: string;
  idea_name: string;
  idea_category: string;
  description: string;
  form_data: Record<string, unknown>;
  result: EvaluationResult | null;
  status: string;
  created_at: string;
  updated_at: string;
}

const IDEA_CATEGORY_LABELS: Record<string, string> = {
  new_service: "Add a new service",
  expand_county: "Expand to a new county",
  staffing_change: "Change staffing model",
  new_program_location: "New program/location",
  citation_response: "Citation response",
};

export default function SavedIdeasPage() {
  const { user } = useAuth();
  const [ideas, setIdeas] = useState<SavedIdea[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [selectedIdeas, setSelectedIdeas] = useState<string[]>([]);
  const [compareMode, setCompareMode] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);
  const [selectedIdeaForAction, setSelectedIdeaForAction] = useState<SavedIdea | null>(null);
  const [reminderDate, setReminderDate] = useState<Date | undefined>();
  const [reminderNote, setReminderNote] = useState("");
  const [shareEmail, setShareEmail] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchIdeas();
    }
  }, [user]);

  const fetchIdeas = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("evaluated_ideas")
        .select("*")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      const typedData = (data || []).map(item => ({
        ...item,
        form_data: item.form_data as unknown as Record<string, unknown>,
        result: item.result as unknown as EvaluationResult | null
      }));
      
      setIdeas(typedData);
    } catch (err) {
      console.error("Error fetching ideas:", err);
      toast.error("Failed to load saved ideas");
    } finally {
      setLoading(false);
    }
  };

  const deleteIdea = async (id: string) => {
    try {
      const { error } = await supabase
        .from("evaluated_ideas")
        .delete()
        .eq("id", id);

      if (error) throw error;
      
      setIdeas(ideas.filter(i => i.id !== id));
      toast.success("Idea deleted");
    } catch (err) {
      console.error("Error deleting idea:", err);
      toast.error("Failed to delete idea");
    }
  };

  const handleScheduleReminder = async () => {
    if (!selectedIdeaForAction || !reminderDate) return;
    
    setActionLoading(true);
    try {
      // Create a notification/reminder in the database
      const { error } = await supabase
        .from("notifications")
        .insert({
          user_id: user?.id,
          title: `Reminder: Review "${selectedIdeaForAction.idea_name}"`,
          message: reminderNote || `Time to revisit your idea evaluation for "${selectedIdeaForAction.idea_name}"`,
          type: "idea_reminder",
          scheduled_for: reminderDate.toISOString(),
          metadata: { idea_id: selectedIdeaForAction.id }
        });

      if (error) throw error;
      
      toast.success(`Reminder scheduled for ${format(reminderDate, "PPP")}`);
      setReminderDialogOpen(false);
      setReminderDate(undefined);
      setReminderNote("");
      setSelectedIdeaForAction(null);
    } catch (err) {
      console.error("Error scheduling reminder:", err);
      toast.error("Failed to schedule reminder");
    } finally {
      setActionLoading(false);
    }
  };

  const handleShare = async () => {
    if (!selectedIdeaForAction || !shareEmail) return;
    
    setActionLoading(true);
    try {
      // Call edge function to send share email
      const { error } = await supabase.functions.invoke("send-notification", {
        body: {
          type: "idea_share",
          to_email: shareEmail,
          idea_name: selectedIdeaForAction.idea_name,
          idea_category: IDEA_CATEGORY_LABELS[selectedIdeaForAction.idea_category] || selectedIdeaForAction.idea_category,
          result_summary: selectedIdeaForAction.result?.summary || "No evaluation yet",
          overall_status: selectedIdeaForAction.result?.overallStatus || "pending",
          sender_message: shareMessage,
        }
      });

      if (error) throw error;
      
      toast.success(`Idea shared with ${shareEmail}`);
      setShareDialogOpen(false);
      setShareEmail("");
      setShareMessage("");
      setSelectedIdeaForAction(null);
    } catch (err) {
      console.error("Error sharing idea:", err);
      toast.error("Failed to share idea");
    } finally {
      setActionLoading(false);
    }
  };

  const copyToClipboard = (idea: SavedIdea) => {
    const text = `
Idea: ${idea.idea_name}
Category: ${IDEA_CATEGORY_LABELS[idea.idea_category] || idea.idea_category}
Description: ${idea.description}
Status: ${idea.result?.overallStatus || "Not evaluated"}
Summary: ${idea.result?.summary || "N/A"}
    `.trim();
    
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const toggleIdeaSelection = (id: string) => {
    if (selectedIdeas.includes(id)) {
      setSelectedIdeas(selectedIdeas.filter(i => i !== id));
    } else if (selectedIdeas.length < 3) {
      setSelectedIdeas([...selectedIdeas, id]);
    } else {
      toast.error("You can compare up to 3 ideas at a time");
    }
  };

  const getStatusConfig = (status: string | undefined) => {
    switch (status) {
      case "green":
        return {
          icon: CheckCircle2,
          color: "text-[hsl(var(--traffic-green))]",
          bg: "bg-[hsl(var(--traffic-green))]/10",
          border: "border-[hsl(var(--traffic-green))]/30",
          label: "Looking Good",
        };
      case "yellow":
        return {
          icon: AlertTriangle,
          color: "text-[hsl(var(--traffic-yellow))]",
          bg: "bg-[hsl(var(--traffic-yellow))]/10",
          border: "border-[hsl(var(--traffic-yellow))]/30",
          label: "Proceed With Caution",
        };
      case "red":
        return {
          icon: XCircle,
          color: "text-[hsl(var(--traffic-red))]",
          bg: "bg-[hsl(var(--traffic-red))]/10",
          border: "border-[hsl(var(--traffic-red))]/30",
          label: "High Risk",
        };
      default:
        return {
          icon: Clock,
          color: "text-muted-foreground",
          bg: "bg-muted",
          border: "border-border",
          label: "Not Evaluated",
        };
    }
  };

  const getDimensionIcon = (dimension: string) => {
    switch (dimension) {
      case "complianceRisk": return Shield;
      case "operationalCapacity": return Users;
      case "financialReality": return DollarSign;
      case "documentationLoad": return FileText;
      case "leadershipImpact": return Brain;
      default: return TrendingUp;
    }
  };

  const filteredIdeas = ideas.filter(idea => {
    const matchesSearch = idea.idea_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         idea.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || idea.result?.overallStatus === filterStatus || 
                         (filterStatus === "pending" && !idea.result);
    const matchesCategory = filterCategory === "all" || idea.idea_category === filterCategory;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const comparedIdeas = ideas.filter(i => selectedIdeas.includes(i.id));

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-grow py-16 px-4">
          <div className="container mx-auto max-w-2xl text-center">
            <Lightbulb className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h1 className="font-display text-2xl font-bold mb-4">Sign In Required</h1>
            <p className="text-muted-foreground mb-6">
              Please sign in to view and manage your saved ideas.
            </p>
            <Button asChild>
              <Link to="/auth">Sign In</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-accent/60 flex items-center justify-center">
                  <Lightbulb className="h-6 w-6 text-accent-foreground" />
                </div>
                Saved Ideas Dashboard
              </h1>
              <p className="text-muted-foreground mt-2">
                View, compare, and track all your evaluated ideas
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant={compareMode ? "default" : "outline"}
                onClick={() => {
                  setCompareMode(!compareMode);
                  if (compareMode) setSelectedIdeas([]);
                }}
              >
                <ArrowLeftRight className="h-4 w-4 mr-2" />
                {compareMode ? `Compare (${selectedIdeas.length})` : "Compare Mode"}
              </Button>
              <Button asChild>
                <Link to="/evaluate">
                  <Plus className="h-4 w-4 mr-2" />
                  New Idea
                </Link>
              </Button>
            </div>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative md:col-span-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search ideas..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="green">Looking Good</SelectItem>
                    <SelectItem value="yellow">Proceed With Caution</SelectItem>
                    <SelectItem value="red">High Risk</SelectItem>
                    <SelectItem value="pending">Not Evaluated</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {Object.entries(IDEA_CATEGORY_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Comparison View */}
          {compareMode && selectedIdeas.length >= 2 && (
            <Card className="mb-6 border-accent/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ArrowLeftRight className="h-5 w-5 text-accent" />
                  Side-by-Side Comparison
                </CardTitle>
                <CardDescription>
                  Comparing {selectedIdeas.length} ideas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-3 font-semibold text-muted-foreground">Metric</th>
                        {comparedIdeas.map(idea => (
                          <th key={idea.id} className="text-left p-3 font-semibold min-w-[200px]">
                            {idea.idea_name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b">
                        <td className="p-3 font-medium">Overall Status</td>
                        {comparedIdeas.map(idea => {
                          const config = getStatusConfig(idea.result?.overallStatus);
                          const Icon = config.icon;
                          return (
                            <td key={idea.id} className="p-3">
                              <div className="flex items-center gap-2">
                                <Icon className={`h-5 w-5 ${config.color}`} />
                                <span className={config.color}>{config.label}</span>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                      {["complianceRisk", "operationalCapacity", "financialReality", "documentationLoad", "leadershipImpact"].map(dim => {
                        const Icon = getDimensionIcon(dim);
                        return (
                          <tr key={dim} className="border-b">
                            <td className="p-3 font-medium flex items-center gap-2">
                              <Icon className="h-4 w-4 text-muted-foreground" />
                              {dim.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            </td>
                            {comparedIdeas.map(idea => {
                              const score = idea.result?.dimensions?.[dim as keyof typeof idea.result.dimensions]?.score;
                              const scoreColor = score !== undefined 
                                ? score >= 7 ? "text-[hsl(var(--traffic-green))]" 
                                : score >= 4 ? "text-[hsl(var(--traffic-yellow))]" 
                                : "text-[hsl(var(--traffic-red))]"
                                : "text-muted-foreground";
                              return (
                                <td key={idea.id} className="p-3">
                                  <span className={`font-bold ${scoreColor}`}>
                                    {score !== undefined ? `${score}/10` : "N/A"}
                                  </span>
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                      <tr>
                        <td className="p-3 font-medium">Category</td>
                        {comparedIdeas.map(idea => (
                          <td key={idea.id} className="p-3">
                            <Badge variant="secondary">
                              {IDEA_CATEGORY_LABELS[idea.idea_category] || idea.idea_category}
                            </Badge>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Ideas Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredIdeas.length === 0 ? (
            <Card className="text-center py-16">
              <CardContent>
                <Lightbulb className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Ideas Yet</h3>
                <p className="text-muted-foreground mb-6">
                  Start evaluating your compliance ideas to see them here.
                </p>
                <Button asChild>
                  <Link to="/evaluate">
                    <Plus className="h-4 w-4 mr-2" />
                    Evaluate Your First Idea
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredIdeas.map(idea => {
                const statusConfig = getStatusConfig(idea.result?.overallStatus);
                const StatusIcon = statusConfig.icon;
                const isSelected = selectedIdeas.includes(idea.id);
                
                return (
                  <Card 
                    key={idea.id} 
                    className={`transition-all ${
                      compareMode 
                        ? isSelected 
                          ? "ring-2 ring-accent" 
                          : "hover:ring-2 hover:ring-accent/50 cursor-pointer"
                        : ""
                    } ${statusConfig.border} border-l-4`}
                    onClick={() => compareMode && toggleIdeaSelection(idea.id)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg truncate">{idea.idea_name}</CardTitle>
                          <CardDescription className="mt-1">
                            <Badge variant="outline" className="text-xs">
                              {IDEA_CATEGORY_LABELS[idea.idea_category] || idea.idea_category}
                            </Badge>
                          </CardDescription>
                        </div>
                        <div className={`w-10 h-10 rounded-full ${statusConfig.bg} flex items-center justify-center flex-shrink-0`}>
                          <StatusIcon className={`h-5 w-5 ${statusConfig.color}`} />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                        {idea.description}
                      </p>
                      
                      {idea.result && (
                        <div className="grid grid-cols-5 gap-1 mb-4">
                          {Object.entries(idea.result.dimensions).map(([key, dim]) => {
                            const scoreColor = dim.score >= 7 ? "bg-[hsl(var(--traffic-green))]" 
                              : dim.score >= 4 ? "bg-[hsl(var(--traffic-yellow))]" 
                              : "bg-[hsl(var(--traffic-red))]";
                            return (
                              <div 
                                key={key} 
                                className={`h-2 rounded-full ${scoreColor}`}
                                title={`${key}: ${dim.score}/10`}
                              />
                            );
                          })}
                        </div>
                      )}
                      
                      <div className="text-xs text-muted-foreground mb-4">
                        Created {format(new Date(idea.created_at), "PPP")}
                      </div>
                      
                      {!compareMode && (
                        <div className="flex gap-2 flex-wrap">
                          <IdeaPDFExport idea={idea} size="sm" />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedIdeaForAction(idea);
                              setReminderDialogOpen(true);
                            }}
                          >
                            <Bell className="h-3 w-3 mr-1" />
                            Remind
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedIdeaForAction(idea);
                              setShareDialogOpen(true);
                            }}
                          >
                            <Share2 className="h-3 w-3 mr-1" />
                            Share
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(idea);
                            }}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm("Delete this idea?")) deleteIdea(idea.id);
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Stats Summary */}
          {ideas.length > 0 && (
            <Card className="mt-6">
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-foreground">{ideas.length}</div>
                    <div className="text-sm text-muted-foreground">Total Ideas</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-[hsl(var(--traffic-green))]">
                      {ideas.filter(i => i.result?.overallStatus === "green").length}
                    </div>
                    <div className="text-sm text-muted-foreground">Looking Good</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-[hsl(var(--traffic-yellow))]">
                      {ideas.filter(i => i.result?.overallStatus === "yellow").length}
                    </div>
                    <div className="text-sm text-muted-foreground">Use Caution</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-[hsl(var(--traffic-red))]">
                      {ideas.filter(i => i.result?.overallStatus === "red").length}
                    </div>
                    <div className="text-sm text-muted-foreground">High Risk</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-muted-foreground">
                      {ideas.filter(i => !i.result).length}
                    </div>
                    <div className="text-sm text-muted-foreground">Pending</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Reminder Dialog */}
      <Dialog open={reminderDialogOpen} onOpenChange={setReminderDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-accent" />
              Schedule Reminder
            </DialogTitle>
            <DialogDescription>
              Set a reminder to revisit "{selectedIdeaForAction?.idea_name}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Reminder Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {reminderDate ? format(reminderDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={reminderDate}
                    onSelect={setReminderDate}
                    disabled={(date) => date < new Date()}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Note (optional)</Label>
              <Textarea
                placeholder="Add a note for your future self..."
                value={reminderNote}
                onChange={(e) => setReminderNote(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReminderDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleScheduleReminder} disabled={!reminderDate || actionLoading}>
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Schedule Reminder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5 text-accent" />
              Share Idea
            </DialogTitle>
            <DialogDescription>
              Share "{selectedIdeaForAction?.idea_name}" with a colleague
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Recipient Email</Label>
              <Input
                type="email"
                placeholder="colleague@agency.org"
                value={shareEmail}
                onChange={(e) => setShareEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Message (optional)</Label>
              <Textarea
                placeholder="Add a personal message..."
                value={shareMessage}
                onChange={(e) => setShareMessage(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShareDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleShare} disabled={!shareEmail || actionLoading}>
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Mail className="h-4 w-4 mr-2" />}
              Send
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
