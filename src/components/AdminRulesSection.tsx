import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Scale, 
  ExternalLink, 
  RefreshCw, 
  Search, 
  Calendar, 
  Gavel,
  AlertTriangle,
  Sparkles
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AdminRule {
  rule_number: string;
  title: string;
  effective_date: string;
  category: string;
  description: string;
  url: string;
}

// 2026 Rule Changes - manually curated based on DODD announcements
const ruleChanges2026: AdminRule[] = [
  {
    rule_number: "5123-2-02",
    title: "Provider Certification Requirements Update",
    effective_date: "2026-01-01",
    category: "Provider Certification",
    description: "Updated requirements for initial certification and renewal processes, including enhanced training documentation.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-02",
  },
  {
    rule_number: "5123-9-33",
    title: "Service Documentation Standards",
    effective_date: "2026-01-15",
    category: "Waiver Services",
    description: "Revised documentation requirements for waiver services to ensure compliance with CMS guidelines.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-9-33",
  },
  {
    rule_number: "5123-17-02",
    title: "MUI Reporting Timeframes",
    effective_date: "2026-02-01",
    category: "MUI/UI",
    description: "Clarified reporting timeframes and investigation requirements for Major Unusual Incidents.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-17-02",
  },
  {
    rule_number: "5123-2-08",
    title: "Staff Training Requirements",
    effective_date: "2026-03-01",
    category: "Provider Certification",
    description: "Enhanced training requirements including new competency assessments for direct support professionals.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-2-08",
  },
  {
    rule_number: "5123-6-02",
    title: "Rights Restriction Documentation",
    effective_date: "2026-01-01",
    category: "Individual Rights",
    description: "Updated requirements for documenting and reviewing individual rights restrictions.",
    url: "https://codes.ohio.gov/ohio-administrative-code/rule-5123-6-02",
  },
];

const categoryColors: Record<string, string> = {
  "Provider Certification": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  "County Boards": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  "ICFs": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  "Home Services": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  "Individual Rights": "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
  "Supported Living": "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
  "Waiver Services": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
  "Early Intervention": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  "MUI/UI": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  "Employment": "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
  "General": "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

export function AdminRulesSection() {
  const [rules, setRules] = useState<AdminRule[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [lastSynced, setLastSynced] = useState<string | null>(null);

  useEffect(() => {
    fetchCachedRules();
  }, []);

  const fetchCachedRules = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("dodd_content")
        .select("*")
        .eq("category", "admin_rules")
        .single();

      if (data && !error) {
        setLastSynced(data.last_scraped);
        // Parse rules from stored content (this is simplified - real parsing happens in edge function)
      }
    } catch (error) {
      console.error("Error fetching cached rules:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("scrape-admin-rules");
      
      if (error) throw error;
      
      if (data?.success) {
        setRules(data.rules || []);
        setLastSynced(data.lastScraped);
        toast.success(`Synced ${data.rulesFound} administrative rules from DODD`);
      } else {
        throw new Error(data?.error || "Sync failed");
      }
    } catch (error) {
      console.error("Error syncing rules:", error);
      toast.error("Failed to sync administrative rules");
    } finally {
      setSyncing(false);
    }
  };

  const filteredRules = rules.filter(
    (rule) =>
      rule.rule_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rule.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rule.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedRules = filteredRules.reduce((acc, rule) => {
    if (!acc[rule.category]) acc[rule.category] = [];
    acc[rule.category].push(rule);
    return acc;
  }, {} as Record<string, AdminRule[]>);

  return (
    <div className="space-y-6">
      {/* 2026 Rule Changes Alert */}
      <Alert className="border-primary/50 bg-primary/5">
        <Sparkles className="h-4 w-4 text-primary" />
        <AlertTitle className="text-primary">2026 Rule Changes</AlertTitle>
        <AlertDescription>
          {ruleChanges2026.length} administrative rule updates are scheduled for 2026. 
          Review these changes to ensure continued compliance.
        </AlertDescription>
      </Alert>

      {/* 2026 Rule Changes Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <CardTitle>2026 Rule Changes</CardTitle>
              <CardDescription>
                Upcoming and recently effective administrative rule updates
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {ruleChanges2026.map((rule) => (
              <a
                key={rule.rule_number}
                href={rule.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors group"
              >
                <div className="p-2 rounded-lg bg-destructive/10 text-destructive">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-mono text-sm font-medium text-primary">
                      {rule.rule_number}
                    </span>
                    <Badge className={categoryColors[rule.category] || categoryColors["General"]}>
                      {rule.category}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      Effective: {new Date(rule.effective_date).toLocaleDateString()}
                    </Badge>
                  </div>
                  <h4 className="font-medium text-foreground">{rule.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{rule.description}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary flex-shrink-0 mt-2" />
              </a>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Administrative Rules Sync Section */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent/10 text-accent">
                <Gavel className="w-5 h-5" />
              </div>
              <div>
                <CardTitle>Administrative Rules (OAC 5123)</CardTitle>
                <CardDescription>
                  {lastSynced 
                    ? `Last synced: ${new Date(lastSynced).toLocaleDateString()}`
                    : "Sync to load current administrative rules from DODD"
                  }
                </CardDescription>
              </div>
            </div>
            <Button 
              onClick={handleSync} 
              disabled={syncing}
              variant="outline"
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing..." : "Sync Rules"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search rules by number, title, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : rules.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Scale className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">No rules loaded</p>
              <p className="text-sm">Click "Sync Rules" to fetch the latest administrative rules from DODD</p>
            </div>
          ) : (
            <Accordion type="multiple" className="w-full">
              {Object.entries(groupedRules).map(([category, categoryRules]) => (
                <AccordionItem key={category} value={category}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-3">
                      <Badge className={categoryColors[category] || categoryColors["General"]}>
                        {category}
                      </Badge>
                      <span className="text-muted-foreground text-sm">
                        {categoryRules.length} rules
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2 pt-2">
                      {categoryRules.map((rule) => (
                        <a
                          key={rule.rule_number}
                          href={rule.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-sm font-medium text-primary">
                              {rule.rule_number}
                            </span>
                            <span className="text-sm">{rule.title}</span>
                          </div>
                          <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                        </a>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}

          {/* Quick Link to Official Source */}
          <div className="mt-6 p-4 rounded-lg bg-muted/50 border">
            <div className="flex items-center gap-3">
              <Scale className="w-5 h-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="font-medium text-sm">View All Rules on Ohio Codes</p>
                <p className="text-xs text-muted-foreground">
                  Access the complete Ohio Administrative Code Chapter 5123
                </p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <a
                  href="https://codes.ohio.gov/ohio-administrative-code/chapter-5123"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View OAC 5123
                  <ExternalLink className="w-3 h-3 ml-2" />
                </a>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
