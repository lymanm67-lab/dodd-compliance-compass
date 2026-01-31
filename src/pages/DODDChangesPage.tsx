import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/Layout";
import { PageSEOConfig } from "@/components/seo/PageSEO";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AlertTriangle, Calendar, CheckCircle, Clock, FileText, Filter, Search, ExternalLink, Lock, Settings, ScanLine, Loader2, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { useTierAccess } from "@/components/FeatureGate";
import { Link } from "react-router-dom";
import { DODDSubscriptionDialog } from "@/components/DODDSubscriptionDialog";
import { DODDAlertPreferences } from "@/components/DODDAlertPreferences";
import { toast } from "sonner";
import { useSubscription } from "@/hooks/useSubscription";

interface DODDChange {
  id: string;
  title: string;
  description: string;
  change_type: string;
  impact_level: string;
  effective_date: string | null;
  announcement_date: string | null;
  affected_areas: string[];
  oac_reference: string | null;
  orc_reference: string | null;
  source_url: string | null;
  action_items: string[] | null;
  full_details: string | null;
  status: string;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

const impactColors: Record<string, string> = {
  low: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
  medium: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  high: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20",
  critical: "bg-destructive/10 text-destructive border-destructive/20",
};

const statusColors: Record<string, string> = {
  upcoming: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  effective: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  retired: "bg-muted text-muted-foreground",
  cancelled: "bg-muted/50 text-muted-foreground",
};

const changeTypeLabels: Record<string, string> = {
  new_rule: "New Rule",
  amendment: "Amendment",
  retiring: "Retiring",
  guidance: "Guidance",
  deadline: "Deadline",
};

const statusLabels: Record<string, string> = {
  upcoming: "Upcoming",
  effective: "Effective",
  retired: "Retired",
  cancelled: "Cancelled",
};

// Helper to check if content is a 404 error page
const is404Page = (content: string | null): boolean => {
  if (!content) return false;
  const lower = content.toLowerCase();
  return (
    lower.includes('404') && 
    (lower.includes('page not found') || lower.includes('error-404'))
  );
};

// Helper to clean markdown content for preview
const cleanMarkdownPreview = (content: string | null): string => {
  if (!content) return "No content available";
  if (is404Page(content)) return "⚠️ Page returned 404 error - content unavailable";
  
  return content
    // Remove images (including broken 404 images)
    .replace(/!\[.*?\]\(.*?\)/g, '')
    // Remove links but keep text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove headers
    .replace(/^#{1,6}\s+/gm, '')
    // Remove bold/italic
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    // Remove horizontal rules
    .replace(/^---+$/gm, '')
    // Remove table syntax
    .replace(/\|/g, '')
    // Remove extra whitespace
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 200) + '...';
};


export default function DODDChangesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [impactFilter, setImpactFilter] = useState<string>("all");
  const [selectedChange, setSelectedChange] = useState<DODDChange | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  
  const queryClient = useQueryClient();
  const hasFullAccess = useTierAccess("agency");
  const { hasFeatureAccess } = useSubscription();
  const hasLiveSync = hasFeatureAccess("live_dodd_sync");

  const handleScanDodd = async () => {
    if (!hasLiveSync) {
      toast.error("Live sync requires Professional plan or higher");
      return;
    }
    
    if (!navigator.onLine) {
      toast.error("No internet connection");
      return;
    }
    
    setIsSyncing(true);
    
    try {
      const { data, error } = await supabase.functions.invoke("scrape-dodd");
      
      if (error) throw error;
      
      const newContentCount = data?.newContent || 0;
      const scrapedCount = data?.scraped || 0;
      
      if (newContentCount > 0) {
        toast.success(`Found ${newContentCount} new update${newContentCount > 1 ? 's' : ''}! Refreshing...`);
      } else {
        toast.success(`✓ All ${scrapedCount} sources up to date`, {
          description: "No new DODD changes detected"
        });
      }
      
      // Invalidate queries to refresh data without page reload
      queryClient.invalidateQueries({ queryKey: ["dodd-changes"] });
      queryClient.invalidateQueries({ queryKey: ["dodd-last-scan"] });
      queryClient.invalidateQueries({ queryKey: ["dodd-content"] });
    } catch (error: any) {
      console.error("Sync error:", error);
      toast.error("Sync failed: " + (error.message || "Unknown error"));
    } finally {
      setIsSyncing(false);
    }
  };

  const handleParseContent = async () => {
    if (!hasLiveSync) {
      toast.error("AI parsing requires Professional plan or higher");
      return;
    }
    
    setIsParsing(true);
    toast.info("Analyzing scraped content with AI...", { duration: 5000 });
    
    try {
      const { data, error } = await supabase.functions.invoke("parse-dodd-content");
      
      if (error) throw error;
      
      if (data?.inserted > 0) {
        toast.success(`✓ Created ${data.inserted} new regulatory change entries`, {
          description: `Analyzed ${data.extracted} potential changes`
        });
      } else if (data?.extracted > 0) {
        toast.info("No new unique changes found", {
          description: `${data.extracted} changes already exist in the database`
        });
      } else {
        toast.info("No regulatory changes detected in current content");
      }
      
      queryClient.invalidateQueries({ queryKey: ["dodd-changes"] });
    } catch (error: any) {
      console.error("Parse error:", error);
      toast.error("Parsing failed: " + (error.message || "Unknown error"));
    } finally {
      setIsParsing(false);
    }
  };

  const { data: changes = [], isLoading } = useQuery({
    queryKey: ["dodd-changes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dodd_changes")
        .select("*")
        .order("announcement_date", { ascending: false });
      
      if (error) throw error;
      return data as DODDChange[];
    },
  });

  // Fetch scraped content from dodd_content table
  const { data: scrapedContent = [], isLoading: isLoadingScraped } = useQuery({
    queryKey: ["dodd-content"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dodd_content")
        .select("*")
        .order("last_scraped", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  // Fetch last scan date from dodd_content table
  const { data: lastScanDate } = useQuery({
    queryKey: ["dodd-last-scan"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dodd_content")
        .select("last_scraped")
        .order("last_scraped", { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (error) throw error;
      return data?.last_scraped ? new Date(data.last_scraped) : null;
    },
  });

  const filteredChanges = changes.filter((change) => {
    const matchesSearch = 
      change.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      change.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || change.status === statusFilter;
    const matchesImpact = impactFilter === "all" || change.impact_level === impactFilter;
    return matchesSearch && matchesStatus && matchesImpact;
  });

  const featuredChanges = filteredChanges.filter((c) => c.is_featured);
  const upcomingChanges = filteredChanges.filter((c) => c.status === "upcoming");
  const effectiveChanges = filteredChanges.filter((c) => c.status === "effective");

  return (
    <Layout>
      <PageSEOConfig page="doddChanges" />
      <div className="container py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg sm:text-2xl md:text-3xl font-bold tracking-tight whitespace-nowrap">DODD Changes</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Regulatory updates and compliance requirements
            </p>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 self-start md:self-center">
            <DODDSubscriptionDialog />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7"
                  onClick={handleScanDodd}
                  disabled={isSyncing || !hasLiveSync}
                >
                  {isSyncing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ScanLine className="h-3.5 w-3.5" />
                  )}
                </Button>
              </TooltipTrigger>
            <TooltipContent>
                {hasLiveSync ? "Scan DODD Changes" : "Upgrade to scan (Pro+)"}
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7"
                  onClick={handleParseContent}
                  disabled={isParsing || !hasLiveSync}
                >
                  {isParsing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {hasLiveSync ? "AI Parse Content" : "Upgrade to parse (Pro+)"}
              </TooltipContent>
            </Tooltip>
            <Badge variant="outline" className="gap-1 sm:gap-1.5 text-[10px] sm:text-xs h-6 sm:h-7 px-1.5 sm:px-2">
              <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              <span className="hidden xs:inline">Scanned </span>
              {lastScanDate ? format(lastScanDate, "MMM d, yyyy") : "—"}
            </Badge>
          </div>
        </div>

        {/* Featured Alert */}
        {featuredChanges.length > 0 && (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <CardTitle className="text-lg">Featured Updates</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {featuredChanges.slice(0, 2).map((change) => (
                <div 
                  key={change.id} 
                  className="flex items-start justify-between gap-4 p-3 rounded-lg bg-background/50 cursor-pointer hover:bg-background/80 transition-colors"
                  onClick={() => setSelectedChange(change)}
                >
                  <div>
                    <p className="font-medium">{change.title}</p>
                    <p className="text-sm text-muted-foreground line-clamp-1">{change.description}</p>
                  </div>
                  {change.effective_date && (
                    <Badge variant="outline" className="shrink-0">
                      {format(new Date(change.effective_date), "MMM d")}
                    </Badge>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search changes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[150px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="effective">Effective</SelectItem>
              <SelectItem value="retired">Retired</SelectItem>
            </SelectContent>
          </Select>
          <Select value={impactFilter} onValueChange={setImpactFilter}>
            <SelectTrigger className="w-full sm:w-[150px]">
              <SelectValue placeholder="Impact" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Impact</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{upcomingChanges.length}</div>
              <p className="text-sm text-muted-foreground">Upcoming Changes</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{effectiveChanges.length}</div>
              <p className="text-sm text-muted-foreground">Effective Changes</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">
                {changes.filter((c) => c.impact_level === "critical" || c.impact_level === "high").length}
              </div>
              <p className="text-sm text-muted-foreground">High Priority</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{changes.length}</div>
              <p className="text-sm text-muted-foreground">Total Changes</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="all">All Changes</TabsTrigger>
            <TabsTrigger value="sources">Scraped Sources ({scrapedContent.length})</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="effective">Effective</TabsTrigger>
            <TabsTrigger value="preferences" className="gap-2">
              <Settings className="h-4 w-4" />
              Alert Preferences
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : filteredChanges.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No changes found matching your filters</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredChanges.map((change) => (
                  <ChangeCard 
                    key={change.id} 
                    change={change} 
                    hasFullAccess={hasFullAccess}
                    onClick={() => setSelectedChange(change)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="sources" className="space-y-4">
            {isLoadingScraped ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : scrapedContent.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No scraped content yet. Click the scan button to fetch DODD sources.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {scrapedContent.map((item) => {
                  const isError = is404Page(item.content);
                  return (
                    <Card key={item.id} className={`hover:shadow-md transition-shadow ${isError ? 'opacity-60 border-dashed' : ''}`}>
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1 flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline">
                                {item.category}
                              </Badge>
                              {isError && (
                                <Badge variant="destructive" className="text-xs">
                                  404 Error
                                </Badge>
                              )}
                            </div>
                            <CardTitle className="text-base line-clamp-2">{item.title}</CardTitle>
                          </div>
                          {item.url && (
                            <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8" asChild>
                              <a href={item.url} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {cleanMarkdownPreview(item.content)}
                        </p>
                        <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          Scraped {item.last_scraped ? format(new Date(item.last_scraped), "MMM d, yyyy 'at' h:mm a") : "—"}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="upcoming" className="space-y-4">
            {upcomingChanges.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle className="h-12 w-12 mx-auto text-emerald-500 mb-4" />
                  <p className="text-muted-foreground">No upcoming changes at this time</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {upcomingChanges.map((change) => (
                  <ChangeCard 
                    key={change.id} 
                    change={change} 
                    hasFullAccess={hasFullAccess}
                    onClick={() => setSelectedChange(change)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="effective" className="space-y-4">
            {effectiveChanges.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No effective changes at this time</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {effectiveChanges.map((change) => (
                  <ChangeCard 
                    key={change.id} 
                    change={change} 
                    hasFullAccess={hasFullAccess}
                    onClick={() => setSelectedChange(change)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Alert Preferences Tab */}
          <TabsContent value="preferences" className="space-y-4">
            <DODDAlertPreferences />
          </TabsContent>
        </Tabs>

        {/* Detail Modal */}
        {selectedChange && (
          <ChangeDetailModal 
            change={selectedChange} 
            hasFullAccess={hasFullAccess}
            onClose={() => setSelectedChange(null)} 
          />
        )}
      </div>
    </Layout>
  );
}

function ChangeCard({ 
  change, 
  hasFullAccess, 
  onClick 
}: { 
  change: DODDChange; 
  hasFullAccess: boolean;
  onClick: () => void;
}) {
  return (
    <Card 
      className="cursor-pointer hover:shadow-md transition-all hover:border-primary/30"
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={impactColors[change.impact_level]}>
                {change.impact_level.charAt(0).toUpperCase() + change.impact_level.slice(1)}
              </Badge>
              <Badge variant="outline">
                {changeTypeLabels[change.change_type] || change.change_type}
              </Badge>
              <Badge className={statusColors[change.status]}>
                {change.status.charAt(0).toUpperCase() + change.status.slice(1)}
              </Badge>
            </div>
            <CardTitle className="text-lg">{change.title}</CardTitle>
          </div>
          {change.effective_date && (
            <div className="text-right shrink-0">
              <div className="text-sm text-muted-foreground">Effective</div>
              <div className="font-medium flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {format(new Date(change.effective_date), "MMM d, yyyy")}
              </div>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground line-clamp-2">{change.description}</p>
        
        {change.affected_areas && change.affected_areas.length > 0 && (
          <div className="flex gap-2 mt-3 flex-wrap">
            {change.affected_areas.slice(0, 3).map((area, i) => (
              <Badge key={i} variant="secondary" className="text-xs">
                {area}
              </Badge>
            ))}
            {change.affected_areas.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{change.affected_areas.length - 3} more
              </Badge>
            )}
          </div>
        )}

        {!hasFullAccess && change.full_details && (
          <div className="mt-4 pt-4 border-t border-dashed flex items-center gap-2 text-sm text-muted-foreground">
            <Lock className="h-4 w-4" />
            <span>Upgrade to Agency tier to view full details and action items</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ChangeDetailModal({ 
  change, 
  hasFullAccess,
  onClose 
}: { 
  change: DODDChange;
  hasFullAccess: boolean;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm" onClick={onClose}>
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <CardHeader>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge className={impactColors[change.impact_level]}>
              {change.impact_level.charAt(0).toUpperCase() + change.impact_level.slice(1)} Impact
            </Badge>
            <Badge variant="outline">
              {changeTypeLabels[change.change_type] || change.change_type}
            </Badge>
            <Badge className={statusColors[change.status]}>
              {change.status.charAt(0).toUpperCase() + change.status.slice(1)}
            </Badge>
          </div>
          <CardTitle>{change.title}</CardTitle>
          <CardDescription>{change.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            {change.announcement_date && (
              <div>
                <div className="text-sm text-muted-foreground">Announced</div>
                <div className="font-medium">{format(new Date(change.announcement_date), "MMMM d, yyyy")}</div>
              </div>
            )}
            {change.effective_date && (
              <div>
                <div className="text-sm text-muted-foreground">Effective Date</div>
                <div className="font-medium">{format(new Date(change.effective_date), "MMMM d, yyyy")}</div>
              </div>
            )}
          </div>

          {/* References */}
          {(change.oac_reference || change.orc_reference) && (
            <div className="space-y-2">
              <div className="text-sm font-medium">References</div>
              <div className="flex gap-2 flex-wrap">
                {change.oac_reference && (
                  <Badge variant="outline">OAC: {change.oac_reference}</Badge>
                )}
                {change.orc_reference && (
                  <Badge variant="outline">ORC: {change.orc_reference}</Badge>
                )}
              </div>
            </div>
          )}

          {/* Affected Areas */}
          {change.affected_areas && change.affected_areas.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium">Affected Areas</div>
              <div className="flex gap-2 flex-wrap">
                {change.affected_areas.map((area, i) => (
                  <Badge key={i} variant="secondary">{area}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Premium Content */}
          {hasFullAccess ? (
            <>
              {/* Full Details */}
              {change.full_details && (
                <div className="space-y-2">
                  <div className="text-sm font-medium">Full Details</div>
                  <div className="p-4 rounded-lg bg-muted/50 text-sm whitespace-pre-wrap">
                    {change.full_details}
                  </div>
                </div>
              )}

              {/* Action Items */}
              {change.action_items && change.action_items.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium">Action Items</div>
                  <ul className="space-y-2">
                    {change.action_items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Source Link */}
              {change.source_url && (
                <Button variant="outline" className="w-full gap-2" asChild>
                  <a href={change.source_url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                    View Source Document
                  </a>
                </Button>
              )}
            </>
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-8 text-center space-y-4">
                <Lock className="h-12 w-12 mx-auto text-muted-foreground" />
                <div>
                  <p className="font-medium">Premium Content</p>
                  <p className="text-sm text-muted-foreground">
                    Upgrade to Agency tier to access full details, action items, and source documents
                  </p>
                </div>
                <Button asChild>
                  <Link to="/pricing">View Plans</Link>
                </Button>
              </CardContent>
            </Card>
          )}

          <Button variant="outline" className="w-full" onClick={onClose}>
            Close
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}